-- The original creation migration was reverted. Hosted databases may still
-- have this table. Keep their existing records and use distinct policy names.
create table if not exists public.user_onboarding (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  current_feeling text,
  primary_need text,
  chosen_persona text,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.user_onboarding enable row level security;
revoke all on public.user_onboarding from public, anon, authenticated;
grant select, insert, update, delete on public.user_onboarding to authenticated;
create policy wah_onboarding_owner on public.user_onboarding for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- Keep any older permissive policies from expanding owner access.
create policy wah_onboarding_owner_required on public.user_onboarding as restrictive for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
