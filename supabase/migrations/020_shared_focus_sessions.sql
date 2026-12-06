create table if not exists public.shared_focus_sessions (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique,
  host_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  target_seconds integer not null check (target_seconds between 300 and 10800),
  status text not null default 'planned'
    check (status in ('planned', 'running', 'paused', 'completed', 'ended')),
  started_at timestamptz,
  elapsed_seconds integer not null default 0 check (elapsed_seconds >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shared_focus_participants (
  session_id uuid not null references public.shared_focus_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_url text not null default '',
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

create table if not exists public.shared_focus_tasks (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.shared_focus_sessions (id) on delete cascade,
  title text not null,
  completed boolean not null default false,
  position integer not null default 0,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.shared_focus_completions (
  session_id uuid not null references public.shared_focus_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  duration_seconds integer not null check (duration_seconds > 0),
  completed_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

create index if not exists shared_focus_tasks_order_idx
  on public.shared_focus_tasks (session_id, position, created_at);

create or replace function public.normalize_shared_focus_text(p_value text, p_max_length integer)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$
  select left(
    btrim(regexp_replace(
      translate(
        coalesce(p_value, ''),
        chr(8234) || chr(8235) || chr(8236) || chr(8237) || chr(8238)
          || chr(8294) || chr(8295) || chr(8296) || chr(8297),
        ''
      ),
      '[[:cntrl:]]+', ' ', 'g'
    )),
    greatest(0, least(coalesce(p_max_length, 0), 5000))
  )
$$;

revoke all on function public.normalize_shared_focus_text(text, integer) from public, anon;
grant execute on function public.normalize_shared_focus_text(text, integer) to authenticated;

create or replace function public.set_shared_focus_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists set_shared_focus_updated_at on public.shared_focus_sessions;
create trigger set_shared_focus_updated_at
  before update on public.shared_focus_sessions
  for each row execute function public.set_shared_focus_updated_at();

create or replace function public.limit_shared_focus_tasks()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_count integer;
begin
  perform 1
  from public.shared_focus_sessions
  where id = new.session_id
  for update;

  select count(*) into v_count
  from public.shared_focus_tasks
  where session_id = new.session_id;

  if v_count >= 10 then
    raise exception 'A shared focus plan can have up to 10 items';
  end if;
  return new;
end $$;

drop trigger if exists limit_shared_focus_tasks on public.shared_focus_tasks;
create trigger limit_shared_focus_tasks
  before insert on public.shared_focus_tasks
  for each row execute function public.limit_shared_focus_tasks();

create or replace function public.shared_focus_is_member(p_session_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.shared_focus_participants p
    where p.session_id = p_session_id
      and p.user_id = auth.uid()
  )
$$;

revoke all on function public.shared_focus_is_member(uuid) from public, anon;
grant execute on function public.shared_focus_is_member(uuid) to authenticated;

alter table public.shared_focus_sessions enable row level security;
alter table public.shared_focus_participants enable row level security;
alter table public.shared_focus_tasks enable row level security;
alter table public.shared_focus_completions enable row level security;

drop policy if exists "shared focus members can read sessions" on public.shared_focus_sessions;
create policy "shared focus members can read sessions"
  on public.shared_focus_sessions for select to authenticated
  using (public.shared_focus_is_member(id));

drop policy if exists "shared focus members can read participants" on public.shared_focus_participants;
create policy "shared focus members can read participants"
  on public.shared_focus_participants for select to authenticated
  using (public.shared_focus_is_member(session_id));

drop policy if exists "shared focus members can read tasks" on public.shared_focus_tasks;
create policy "shared focus members can read tasks"
  on public.shared_focus_tasks for select to authenticated
  using (public.shared_focus_is_member(session_id));

drop policy if exists "shared focus members can add tasks" on public.shared_focus_tasks;
create policy "shared focus members can add tasks"
  on public.shared_focus_tasks for insert to authenticated
  with check (
    public.shared_focus_is_member(session_id)
    and created_by = auth.uid()
    and length(btrim(title)) between 1 and 120
  );

drop policy if exists "shared focus members can update tasks" on public.shared_focus_tasks;
create policy "shared focus members can update tasks"
  on public.shared_focus_tasks for update to authenticated
  using (public.shared_focus_is_member(session_id))
  with check (public.shared_focus_is_member(session_id));

drop policy if exists "shared focus members can delete tasks" on public.shared_focus_tasks;
create policy "shared focus members can delete tasks"
  on public.shared_focus_tasks for delete to authenticated
  using (
    public.shared_focus_is_member(session_id)
    and (
      created_by = auth.uid()
      or exists (
        select 1
        from public.shared_focus_sessions s
        where s.id = shared_focus_tasks.session_id
          and s.host_id = auth.uid()
      )
    )
  );

drop policy if exists "users can read their shared focus completions" on public.shared_focus_completions;
create policy "users can read their shared focus completions"
  on public.shared_focus_completions for select to authenticated
  using (user_id = auth.uid());

grant select on public.shared_focus_sessions to authenticated;
grant select on public.shared_focus_participants to authenticated;
grant select on public.shared_focus_tasks to authenticated;
grant select on public.shared_focus_completions to authenticated;
grant insert (session_id, title, position, created_by), delete on public.shared_focus_tasks to authenticated;
grant update (completed) on public.shared_focus_tasks to authenticated;

create or replace function public.create_shared_focus_session(
  p_title text,
  p_duration_seconds integer,
  p_display_name text,
  p_avatar_url text,
  p_tasks jsonb
)
returns table (session_id uuid, invite_code text)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid := gen_random_uuid();
  v_code text := replace(gen_random_uuid()::text, '-', '');
  v_title text := public.normalize_shared_focus_text(p_title, 80);
  v_name text := coalesce(nullif(public.normalize_shared_focus_text(p_display_name, 60), ''), 'Focus buddy');
  v_task jsonb;
  v_position integer := 0;
  v_task_title text;
begin
  if auth.uid() is null then
    raise exception 'Sign in to create a shared focus session';
  end if;
  if v_title = '' then
    raise exception 'Add a title for this session';
  end if;
  if p_duration_seconds is null or p_duration_seconds < 300 or p_duration_seconds > 10800 then
    raise exception 'Session duration must be between 5 minutes and 3 hours';
  end if;
  if p_tasks is null or jsonb_typeof(p_tasks) <> 'array' or jsonb_array_length(p_tasks) > 10 then
    raise exception 'Add no more than 10 session plan items';
  end if;

  insert into public.shared_focus_sessions (id, invite_code, host_id, title, target_seconds)
  values (v_id, v_code, auth.uid(), v_title, p_duration_seconds);

  insert into public.shared_focus_participants (session_id, user_id, display_name, avatar_url)
  values (
    v_id,
    auth.uid(),
    v_name,
    left(coalesce(p_avatar_url, ''), 2000)
  );

  for v_task in select value from jsonb_array_elements(p_tasks)
  loop
    v_task_title := public.normalize_shared_focus_text(v_task ->> 'title', 120);
    if v_task_title <> '' then
      insert into public.shared_focus_tasks (session_id, title, position, created_by)
      values (v_id, v_task_title, v_position, auth.uid());
      v_position := v_position + 1;
    end if;
  end loop;

  return query select v_id, v_code;
end $$;

create or replace function public.join_shared_focus_session(
  p_invite_code text,
  p_display_name text,
  p_avatar_url text
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.shared_focus_sessions%rowtype;
  v_name text := coalesce(nullif(public.normalize_shared_focus_text(p_display_name, 60), ''), 'Focus buddy');
  v_next_host uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in to join a shared focus session';
  end if;
  if p_invite_code is null or p_invite_code !~ '^[a-f0-9]{32}$' then
    raise exception 'This invite link is invalid';
  end if;

  select * into v_session
  from public.shared_focus_sessions
  where shared_focus_sessions.invite_code = p_invite_code
  for update;

  if not found then
    raise exception 'This invite link is invalid or the session has ended';
  end if;
  if v_session.status in ('completed', 'ended') then
    raise exception 'This shared session has ended';
  end if;

  if exists (
    select 1 from public.shared_focus_participants
    where session_id = v_session.id and user_id = auth.uid()
  ) then
    update public.shared_focus_participants
    set display_name = v_name,
        avatar_url = left(coalesce(p_avatar_url, ''), 2000),
        last_seen_at = now()
    where session_id = v_session.id and user_id = auth.uid();
    return v_session.id;
  end if;

  if exists (
    select 1 from public.shared_focus_participants
    where session_id = v_session.id
      and user_id = v_session.host_id
      and last_seen_at < now() - interval '90 seconds'
  ) then
    select user_id into v_next_host
    from public.shared_focus_participants
    where session_id = v_session.id
      and user_id <> v_session.host_id
      and last_seen_at >= now() - interval '90 seconds'
    order by joined_at
    limit 1;

    if v_next_host is not null then
      update public.shared_focus_sessions
      set host_id = v_next_host
      where id = v_session.id;
      v_session.host_id := v_next_host;
    else
      update public.shared_focus_sessions
      set host_id = auth.uid()
      where id = v_session.id;
      v_session.host_id := auth.uid();
    end if;
  end if;

  delete from public.shared_focus_participants
  where session_id = v_session.id
    and user_id <> v_session.host_id
    and last_seen_at < now() - interval '90 seconds';

  if (select count(*) from public.shared_focus_participants where session_id = v_session.id) >= 8 then
    raise exception 'This focus room is full (8 people maximum)';
  end if;

  insert into public.shared_focus_participants (session_id, user_id, display_name, avatar_url)
  values (v_session.id, auth.uid(), v_name, left(coalesce(p_avatar_url, ''), 2000));

  return v_session.id;
end $$;

create or replace function public.control_shared_focus_session(
  p_session_id uuid,
  p_action text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.shared_focus_sessions%rowtype;
  v_elapsed integer;
begin
  if auth.uid() is null then
    raise exception 'Sign in to control a shared focus session';
  end if;

  select * into v_session
  from public.shared_focus_sessions
  where id = p_session_id
  for update;

  if not found or v_session.host_id <> auth.uid() then
    raise exception 'Only the session host can control the timer';
  end if;

  if p_action = 'start' and v_session.status = 'planned' then
    update public.shared_focus_sessions
    set status = 'running', started_at = clock_timestamp(), elapsed_seconds = 0
    where id = p_session_id;
  elsif p_action = 'pause' and v_session.status = 'running' then
    v_elapsed := v_session.elapsed_seconds
      + greatest(0, floor(extract(epoch from (clock_timestamp() - v_session.started_at)))::integer);
    update public.shared_focus_sessions
    set status = 'paused', started_at = null, elapsed_seconds = v_elapsed
    where id = p_session_id;
  elsif p_action = 'resume' and v_session.status = 'paused' then
    update public.shared_focus_sessions
    set status = 'running', started_at = clock_timestamp()
    where id = p_session_id;
  elsif p_action = 'complete' and v_session.status = 'running' then
    v_elapsed := v_session.elapsed_seconds
      + greatest(0, floor(extract(epoch from (clock_timestamp() - v_session.started_at)))::integer);
    if v_elapsed < v_session.target_seconds then
      raise exception 'The focus timer has not reached its end';
    end if;
    update public.shared_focus_sessions
    set status = 'completed', started_at = null, elapsed_seconds = v_session.target_seconds
    where id = p_session_id;
  elsif p_action = 'end' and v_session.status in ('planned', 'running', 'paused') then
    if v_session.status = 'running' then
      v_elapsed := v_session.elapsed_seconds
        + greatest(0, floor(extract(epoch from (clock_timestamp() - v_session.started_at)))::integer);
    else
      v_elapsed := v_session.elapsed_seconds;
    end if;
    update public.shared_focus_sessions
    set status = 'ended', started_at = null, elapsed_seconds = v_elapsed
    where id = p_session_id;
  else
    raise exception 'That timer action is not available right now';
  end if;
end $$;

create or replace function public.heartbeat_shared_focus_session(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.shared_focus_participants
  set last_seen_at = now()
  where session_id = p_session_id and user_id = auth.uid();
  if not found then
    raise exception 'You are no longer in this focus room';
  end if;
end $$;

create or replace function public.record_shared_focus_completion(p_session_id uuid)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_duration integer;
begin
  if auth.uid() is null or not public.shared_focus_is_member(p_session_id) then
    raise exception 'You are not a participant in this focus room';
  end if;

  insert into public.shared_focus_completions (session_id, user_id, duration_seconds)
  select id, auth.uid(), target_seconds
  from public.shared_focus_sessions
  where id = p_session_id and status = 'completed'
  on conflict (session_id, user_id) do nothing
  returning duration_seconds into v_duration;

  return v_duration;
end $$;

create or replace function public.get_shared_focus_weekly_count()
returns integer
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select count(*)::integer
  from public.shared_focus_completions
  where user_id = auth.uid()
    and completed_at >= date_trunc('week', now())
$$;

create or replace function public.leave_shared_focus_session(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_session public.shared_focus_sessions%rowtype;
  v_next_host uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in to leave a shared focus session';
  end if;
  select * into v_session
  from public.shared_focus_sessions
  where id = p_session_id
  for update;
  if not found then
    return;
  end if;

  delete from public.shared_focus_participants
  where session_id = p_session_id and user_id = auth.uid();

  if v_session.host_id = auth.uid() then
    select user_id into v_next_host
    from public.shared_focus_participants
    where session_id = p_session_id
    order by joined_at
    limit 1;

    if v_next_host is null then
      update public.shared_focus_sessions
      set status = case when status in ('completed', 'ended') then status else 'ended' end,
          started_at = null
      where id = p_session_id;
    else
      update public.shared_focus_sessions
      set host_id = v_next_host
      where id = p_session_id;
    end if;
  end if;
end $$;

revoke all on function public.create_shared_focus_session(text, integer, text, text, jsonb) from public, anon;
revoke all on function public.join_shared_focus_session(text, text, text) from public, anon;
revoke all on function public.control_shared_focus_session(uuid, text) from public, anon;
revoke all on function public.heartbeat_shared_focus_session(uuid) from public, anon;
revoke all on function public.record_shared_focus_completion(uuid) from public, anon;
revoke all on function public.get_shared_focus_weekly_count() from public, anon;
revoke all on function public.leave_shared_focus_session(uuid) from public, anon;
grant execute on function public.create_shared_focus_session(text, integer, text, text, jsonb) to authenticated;
grant execute on function public.join_shared_focus_session(text, text, text) to authenticated;
grant execute on function public.control_shared_focus_session(uuid, text) to authenticated;
grant execute on function public.heartbeat_shared_focus_session(uuid) to authenticated;
grant execute on function public.record_shared_focus_completion(uuid) to authenticated;
grant execute on function public.get_shared_focus_weekly_count() to authenticated;
grant execute on function public.leave_shared_focus_session(uuid) to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shared_focus_sessions'
    ) then
      alter publication supabase_realtime add table public.shared_focus_sessions;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shared_focus_participants'
    ) then
      alter publication supabase_realtime add table public.shared_focus_participants;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'shared_focus_tasks'
    ) then
      alter publication supabase_realtime add table public.shared_focus_tasks;
    end if;
  end if;
end $$;
