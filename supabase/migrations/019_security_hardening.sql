-- Keep the shared rate-limit counter atomic under concurrent requests and
-- callable only by trusted server-side code.
create or replace function public.check_rate_limit(
  p_key       text,
  p_max       integer,
  p_window_ms bigint,
  p_lock_ms   bigint
)
returns table (allowed boolean, retry_after_ms bigint)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now    bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  v_start  bigint;
  v_count  integer;
  v_locked bigint;
begin
  if p_key is null or length(p_key) = 0 or length(p_key) > 200
     or p_key ~ '[[:cntrl:]]'
     or p_max is null or p_max < 1 or p_max > 100000
     or p_window_ms is null or p_window_ms < 1 or p_window_ms > 2592000000
     or p_lock_ms is null or p_lock_ms < 0 or p_lock_ms > 2592000000 then
    raise exception 'Invalid rate-limit parameters';
  end if;

  v_start := v_now - mod(v_now, p_window_ms);

  insert into public.rate_limits as rl (key, window_start, count, locked_until)
  values (p_key, v_start, 1, 0)
  on conflict (key, window_start) do update
    set count = case when rl.locked_until > v_now then rl.count else rl.count + 1 end
  returning rl.count, rl.locked_until into v_count, v_locked;

  if v_locked > v_now then
    return query select false, v_locked - v_now;
    return;
  end if;

  if v_count > p_max then
    v_locked := v_now + p_lock_ms;
    update public.rate_limits
      set count = 0, locked_until = v_locked
      where key = p_key and window_start = v_start;
    return query select false, p_lock_ms;
    return;
  end if;

  return query select true, 0::bigint;
end $$;

revoke all on function public.check_rate_limit(text, integer, bigint, bigint)
  from public, anon, authenticated;
grant execute on function public.check_rate_limit(text, integer, bigint, bigint)
  to service_role;

revoke all on function public.prune_rate_limits() from public, anon, authenticated;
grant execute on function public.prune_rate_limits() to service_role;

-- Normalize free text at the database boundary too, since authenticated
-- clients can write directly through PostgREST without using the app helpers.
create or replace function public.normalize_user_text(p_value text, p_max_length integer)
returns text
language sql
immutable
set search_path = public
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

create or replace function public.sanitize_profile_input()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.name := public.normalize_user_text(new.name, 60);
  new.school := public.normalize_user_text(new.school, 80);
  new.email := left(lower(regexp_replace(
    translate(
      coalesce(new.email, ''),
      chr(8234) || chr(8235) || chr(8236) || chr(8237) || chr(8238)
        || chr(8294) || chr(8295) || chr(8296) || chr(8297),
      ''
    ),
    '[[:cntrl:]]', '', 'g'
  )), 254);
  new.timezone := public.normalize_user_text(new.timezone, 64);

  if length(new.avatar_url) > 2000000
     or not (
       new.avatar_url ~* '^preset:[a-z0-9-]{1,60}$'
       or new.avatar_url ~* '^data:image/(png|jpe?g|webp|gif);base64,[a-z0-9+/=]+$'
       or new.avatar_url ~ '^/[a-zA-Z0-9/_%.%-]+\.(png|jpe?g|webp|gif)$'
       or new.avatar_url ~ '^https://[^[:space:]<>"]+$'
     ) then
    new.avatar_url := '';
  end if;

  return new;
end $$;

drop trigger if exists sanitize_profile_input on public.profile;
create trigger sanitize_profile_input
  before insert or update on public.profile
  for each row execute function public.sanitize_profile_input();

create or replace function public.sanitize_task_input()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.title := coalesce(nullif(public.normalize_user_text(new.title, 140), ''), 'Untitled task');
  new.subject := coalesce(nullif(public.normalize_user_text(new.subject, 60), ''), 'General');
  new.due_date := public.normalize_user_text(new.due_date, 10);
  return new;
end $$;

drop trigger if exists sanitize_task_input on public.tasks;
create trigger sanitize_task_input
  before insert or update on public.tasks
  for each row execute function public.sanitize_task_input();
