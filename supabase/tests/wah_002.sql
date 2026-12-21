-- Isolated local Supabase database ONLY. psql -v ON_ERROR_STOP=1 -f ...
-- Use a clean database with all migrations applied. No live accounts needed.
begin;
set local plpgsql.check_asserts = on;
insert into auth.users(id, aud, role) values
 ('00000000-0000-4000-8000-000000000001', 'authenticated','authenticated'),
 ('00000000-0000-4000-8000-000000000002', 'authenticated','authenticated');

do $$
begin
  assert not has_function_privilege('anon','public.set_ai_choice(text,boolean,integer)','execute');
  assert not has_function_privilege('anon','public.reserve_ai_request(text,integer)','execute');
  assert not has_table_privilege('authenticated','wah_private.ai_usage','update');
  assert not has_table_privilege('authenticated','wah_private.ai_permissions','insert');
end $$;

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated","is_anonymous":false}',true);
do $$
declare
  p uuid := '10000000-0000-4000-8000-000000000001';
begin
  assert public.ai_choices() = '{}'::jsonb;
  assert public.reserve_ai_request('chat',1) = 'consent_required';
  assert public.set_ai_choice('chat',true,1);
  assert public.reserve_ai_request('chat',2) = 'consent_required';
  assert public.reserve_ai_request('journal',1) = 'consent_required';
  assert public.set_ai_choice('recovery',true,1);
  for i in 1..6 loop
    assert public.reserve_ai_request(case when i%2=0 then 'chat' else 'recovery' end, 1) = 'allowed';
  end loop;
  assert public.reserve_ai_request('chat',1) = 'rate_limited';
  assert not public.set_ai_choice('chat',false,1);
  assert public.reserve_ai_request('chat',1) = 'consent_required';
  assert public.set_ai_choice('chat',true,1);
  assert public.reserve_ai_request('chat',1) = 'rate_limited';
  begin
    perform public.set_ai_choice('research',true,1);
    raise exception 'invalid scope accepted';
  exception when invalid_parameter_value then null;
  end;
  insert into public.user_onboarding(user_id, completed) values (auth.uid(),true);
  insert into public.recovery_programs(id,user_id,addiction_type) values (p,auth.uid(),'gambling');
  assert public.record_recovery_checkin(p,'holding_on','Asia/Kolkata');
  assert not public.record_recovery_checkin(p,'holding_on','Asia/Kolkata');
  assert (select count(*) from public.recovery_checkins where program_id=p) = 1;
  perform public.save_custom_recovery_plan('Synthetic habit','Example plan');
  perform public.save_custom_recovery_plan('Synthetic habit','New plan');
  assert (select count(*) from public.recovery_programs where addiction_type='custom') = 1;
  insert into public.recovery_chat_sessions(user_id,addiction_type) values (auth.uid(),'custom');
end $$;

reset role;
-- Advance the minute while keeping the daily budget exhausted.
update wah_private.ai_usage set minute_start=statement_timestamp()-interval '2 minutes',day_count=60
  where user_id='00000000-0000-4000-8000-000000000001';
set local role authenticated;
do $$ begin assert public.reserve_ai_request('chat',1) = 'rate_limited'; end $$;
reset role;
update wah_private.ai_usage set utc_day=utc_day - 1
  where user_id='00000000-0000-4000-8000-000000000001';
set local role authenticated;
do $$ begin assert public.reserve_ai_request('chat',1) = 'allowed'; end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated","is_anonymous":false}',true);
do $$
declare p uuid := '10000000-0000-4000-8000-000000000001';
begin
  assert public.ai_choices() = '{}'::jsonb;
  assert public.reserve_ai_request('chat',1) = 'consent_required';
  assert public.set_ai_choice('chat',true,1);
  assert public.reserve_ai_request('chat',1) = 'allowed';
  assert not exists (select 1 from public.user_onboarding);
  assert not exists (select 1 from public.custom_recovery_plans);
  begin
    insert into public.recovery_checkins(user_id,program_id,feeling) values(auth.uid(),p,'holding_on');
    raise exception 'wrong owner check-in accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.recovery_triggers(user_id,program_id,trigger_text) values(auth.uid(),p,'Synthetic trigger');
    raise exception 'wrong owner trigger accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.record_recovery_checkin(p,'holding_on','Asia/Kolkata');
    raise exception 'wrong owner RPC accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000002","role":"authenticated","is_anonymous":true}',true);
do $$
begin
  begin
    perform public.set_ai_choice('chat',true,1);
    raise exception 'anonymous choice accepted';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;
