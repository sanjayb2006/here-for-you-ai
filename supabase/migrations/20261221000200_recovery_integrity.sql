-- Match the recovery UI's existing 'custom' mode. Retain existing rows.
alter table public.recovery_programs
  drop constraint recovery_programs_addiction_type_check,
  add constraint recovery_programs_addiction_type_check
    check (addiction_type in ('gambling','social_media','pornography','substances','custom'));
alter table public.recovery_chat_sessions
  drop constraint recovery_chat_sessions_addiction_type_check,
  add constraint recovery_chat_sessions_addiction_type_check
    check (addiction_type in ('gambling','social_media','pornography','substances','custom'));

-- Additional restrictive policies apply alongside existing user_id checks.
create policy checkin_program_owner on public.recovery_checkins as restrictive
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.recovery_programs p
      where p.id = recovery_checkins.program_id and p.user_id = (select auth.uid())
    )
  );
create policy trigger_program_owner on public.recovery_triggers as restrictive
  for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (
      select 1 from public.recovery_programs p
      where p.id = recovery_triggers.program_id and p.user_id = (select auth.uid())
    )
  );

-- Write both records together. Reusing a program must not reset its progress.
create function public.save_custom_recovery_plan(p_description text, p_plan text)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  who uuid := auth.uid();
begin
  if who is null or coalesce(auth.jwt()->>'is_anonymous','false') <> 'false' then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if nullif(trim(p_description),'') is null or char_length(p_description) > 7500
     or nullif(trim(p_plan),'') is null or char_length(p_plan) > 16000 then
    raise exception 'Invalid plan' using errcode = '22023';
  end if;
  insert into public.recovery_programs(user_id, addiction_type)
    values (who, 'custom') on conflict (user_id, addiction_type)
    do update set is_active = true;
  insert into public.custom_recovery_plans(user_id, description, ai_plan, addiction_label)
    values (who, p_description, p_plan, 'My recovery');
end;
$$;
revoke execute on function public.save_custom_recovery_plan(text,text) from public, anon;
grant execute on function public.save_custom_recovery_plan(text,text) to authenticated;

-- Complete the check-in and update progress in a single transaction. The
-- caller can supply a time zone but cannot supply a timestamp or a user ID.
create function public.record_recovery_checkin(p_program uuid, p_feeling text, p_zone text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  who uuid := auth.uid();
  local_day date;
  prior date;
  previous_count integer;
  next_count integer;
begin
  if who is null or coalesce(auth.jwt()->>'is_anonymous','false') <> 'false' then
    raise exception 'Sign in required' using errcode = '42501';
  end if;
  if p_zone is null or not exists (select 1 from pg_catalog.pg_timezone_names where name = p_zone) then
    raise exception 'Invalid time zone' using errcode = '22023';
  end if;
  local_day := (statement_timestamp() at time zone p_zone)::date;
  select last_checkin_date, streak_count into prior, previous_count
    from public.recovery_programs
    where id = p_program and user_id = who and is_active for update;
  if not found then raise exception 'Program unavailable' using errcode = '42501'; end if;
  if prior >= local_day then return false; end if;
  next_count := case when prior = local_day - 1 then previous_count + 1 else 1 end;
  insert into public.recovery_checkins(user_id, program_id, feeling)
    values (who, p_program, p_feeling);
  update public.recovery_programs set
    last_checkin_date = local_day,
    streak_count = next_count,
    longest_streak = greatest(longest_streak, next_count),
    current_week = least(4, greatest(1, 1 + (local_day - start_date) / 7))
    where id = p_program and user_id = who;
  return true;
end;
$$;
revoke execute on function public.record_recovery_checkin(uuid,text,text) from public, anon;
grant execute on function public.record_recovery_checkin(uuid,text,text) to authenticated;
