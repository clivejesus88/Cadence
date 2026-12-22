alter table public.shared_focus_sessions
  add column if not exists expires_at timestamptz not null default (now() + interval '24 hours');

create table if not exists public.user_age_verifications (
  user_id uuid primary key references auth.users (id) on delete cascade,
  date_of_birth date not null,
  verified_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_age_verifications enable row level security;
revoke all on public.user_age_verifications from anon, authenticated;

create or replace function public.set_user_age_verification(p_date_of_birth text)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_dob date;
begin
  if auth.uid() is null then
    raise exception 'Sign in to verify your age';
  end if;
  begin
    v_dob := p_date_of_birth::date;
  exception when others then
    raise exception 'Enter a valid date of birth';
  end;
  if v_dob > current_date or v_dob < (current_date - interval '120 years')::date then
    raise exception 'Enter a valid date of birth';
  end if;
  if v_dob > (current_date - interval '13 years')::date then
    raise exception 'You must be at least 13 years old to use this app';
  end if;

  insert into public.user_age_verifications (user_id, date_of_birth)
  values (auth.uid(), v_dob)
  on conflict (user_id) do update
  set date_of_birth = excluded.date_of_birth,
      verified_at = now(),
      updated_at = now();
  return true;
end $$;

create or replace function public.is_user_age_verified()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.user_age_verifications
    where user_id = auth.uid()
      and date_part('year', age(current_date, date_of_birth)) >= 13
  )
$$;

revoke all on function public.set_user_age_verification(text) from public, anon;
revoke all on function public.is_user_age_verified() from public, anon;
grant execute on function public.set_user_age_verification(text) to authenticated;
grant execute on function public.is_user_age_verified() to authenticated;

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
  if not public.is_user_age_verified() then
    raise exception 'Age verification is required';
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

  insert into public.shared_focus_sessions (id, invite_code, host_id, title, target_seconds, expires_at)
  values (v_id, v_code, auth.uid(), v_title, p_duration_seconds, now() + interval '24 hours');

  insert into public.shared_focus_participants (session_id, user_id, display_name, avatar_url)
  values (v_id, auth.uid(), v_name, left(coalesce(p_avatar_url, ''), 2000));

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
  if auth.uid() is null then raise exception 'Sign in to join a shared focus session'; end if;
  if not public.is_user_age_verified() then raise exception 'Age verification is required'; end if;
  if p_invite_code is null or p_invite_code !~ '^[a-f0-9]{32}$' then raise exception 'This invite link is invalid'; end if;

  select * into v_session
  from public.shared_focus_sessions
  where invite_code = p_invite_code
  for update;
  if not found or v_session.expires_at <= now() then
    raise exception 'This invite link has expired';
  end if;
  if v_session.status in ('completed', 'ended') then
    raise exception 'This shared session has ended';
  end if;

  if exists (
    select 1 from public.shared_focus_participants
    where session_id = v_session.id and user_id = auth.uid()
  ) then
    update public.shared_focus_participants
    set display_name = v_name, avatar_url = left(coalesce(p_avatar_url, ''), 2000), last_seen_at = now()
    where session_id = v_session.id and user_id = auth.uid();
    return v_session.id;
  end if;

  if exists (
    select 1
    from public.shared_focus_participants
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
      update public.shared_focus_sessions set host_id = v_next_host where id = v_session.id;
      v_session.host_id := v_next_host;
    else
      update public.shared_focus_sessions set host_id = auth.uid() where id = v_session.id;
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

create or replace function public.remove_shared_focus_participant(p_session_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare v_host_id uuid;
begin
  select host_id into v_host_id from public.shared_focus_sessions where id = p_session_id;
  if not found or v_host_id <> auth.uid() then
    raise exception 'Only the session host can remove participants';
  end if;
  if p_user_id = v_host_id then
    raise exception 'The session host cannot remove themselves';
  end if;
  delete from public.shared_focus_participants where session_id = p_session_id and user_id = p_user_id;
end $$;

revoke all on function public.remove_shared_focus_participant(uuid, uuid) from public, anon;
grant execute on function public.remove_shared_focus_participant(uuid, uuid) to authenticated;

revoke all on function public.create_shared_focus_session(text, integer, text, text, jsonb) from public, anon;
revoke all on function public.join_shared_focus_session(text, text, text) from public, anon;
grant execute on function public.create_shared_focus_session(text, integer, text, text, jsonb) to authenticated;
grant execute on function public.join_shared_focus_session(text, text, text) to authenticated