-- No existing account is opted in. Only the current decision and two counters
-- are stored. This schema must stay outside the Data API exposed schemas.
create schema wah_private;
revoke all on schema wah_private from public, anon, authenticated;
create table wah_private.ai_permissions (
  user_id uuid not null references auth.users(id) on delete cascade,
  scope text not null check (scope in ('chat','recovery','journal','mood')),
  notice_version integer not null,
  enabled boolean not null,
  decided_at timestamptz not null default now(),
  primary key (user_id, scope)
);
create table wah_private.ai_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  minute_start timestamptz not null,
  minute_count integer not null check (minute_count >= 0),
  utc_day date not null,
  day_count integer not null check (day_count >= 0)
);
alter table wah_private.ai_permissions enable row level security;
alter table wah_private.ai_usage enable row level security;
revoke all on wah_private.ai_permissions, wah_private.ai_usage from public, anon, authenticated;

-- Narrow definer functions in the private schema. No caller-specified user ids,
-- timestamps, counts, or limits. Public RPC wrappers use invoker rights.
create function wah_private.member_id() returns uuid
language plpgsql stable security invoker set search_path = '' as $$
declare
  who uuid := auth.uid();
begin
  if who is null or auth.jwt()->>'role' is distinct from 'authenticated'
     or coalesce(auth.jwt()->>'is_anonymous','false') <> 'false' then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  return who;
end;
$$;

create function wah_private.ai_choices() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(scope, enabled), '{}'::jsonb)
    from wah_private.ai_permissions
    where user_id = wah_private.member_id() and notice_version = 1;
$$;

create function wah_private.set_ai_choice(p_scope text, p_enabled boolean, p_version integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  who uuid := wah_private.member_id();
begin
  if p_scope is null or p_scope not in ('chat','recovery','journal','mood')
     or p_enabled is null or p_version is distinct from 1 then
    raise exception 'Invalid consent choice' using errcode = '22023';
  end if;
  insert into wah_private.ai_permissions(user_id, scope, notice_version, enabled)
    values (who, p_scope, p_version, p_enabled)
    on conflict (user_id, scope) do update
    set enabled = excluded.enabled, notice_version = excluded.notice_version, decided_at = now();
  return p_enabled;
end;
$$;

create function wah_private.reserve_ai_request(p_scope text, p_version integer)
returns text language plpgsql security definer set search_path = '' as $$
declare
  who uuid := wah_private.member_id();
  allowed boolean;
  minute_bucket timestamptz := date_trunc('minute', statement_timestamp(), 'UTC');
  day_bucket date := (statement_timestamp() at time zone 'UTC')::date;
begin
  if p_version is distinct from 1 then return 'consent_required'; end if;
  -- Serialize a withdrawal with admission for the same scope.
  select enabled into allowed from wah_private.ai_permissions
    where user_id = who and scope = p_scope and notice_version = p_version for update;
  if allowed is distinct from true then return 'consent_required'; end if;

  -- All scopes and functions compete for the same row. Fixed UTC windows.
  -- Never move counters backwards if older requests acquire the lock later.
  insert into wah_private.ai_usage as u(user_id, minute_start, minute_count, utc_day, day_count)
    values (who, minute_bucket, 1, day_bucket, 1)
    on conflict (user_id) do update set
      minute_start = greatest(u.minute_start, excluded.minute_start),
      minute_count = case when u.minute_start < excluded.minute_start then 1 else u.minute_count + 1 end,
      utc_day = greatest(u.utc_day, excluded.utc_day),
      day_count = case when u.utc_day < excluded.utc_day then 1 else u.day_count + 1 end
    where (u.minute_start < excluded.minute_start or u.minute_count < 6)
      and (u.utc_day < excluded.utc_day or u.day_count < 60);
  if not found then return 'rate_limited'; end if;
  return 'allowed';
end;
$$;

create function public.ai_choices() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select wah_private.ai_choices();
$$;
create function public.set_ai_choice(p_scope text, p_enabled boolean, p_version integer)
returns boolean language sql security invoker set search_path = '' as $$
  select wah_private.set_ai_choice(p_scope, p_enabled, p_version);
$$;
create function public.reserve_ai_request(p_scope text, p_version integer)
returns text language sql security invoker set search_path = '' as $$
  select wah_private.reserve_ai_request(p_scope, p_version);
$$;

revoke execute on all functions in schema wah_private from public, anon, authenticated;
revoke execute on function public.ai_choices(), public.set_ai_choice(text,boolean,integer),
  public.reserve_ai_request(text,integer) from public, anon, authenticated;
grant usage on schema wah_private to authenticated;
grant execute on function wah_private.ai_choices(), wah_private.set_ai_choice(text,boolean,integer),
  wah_private.reserve_ai_request(text,integer), public.ai_choices(),
  public.set_ai_choice(text,boolean,integer), public.reserve_ai_request(text,integer) to authenticated;
