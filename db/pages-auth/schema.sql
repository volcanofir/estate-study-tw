create table public.study_members (
 email text primary key check (email = lower(email)),
 enabled boolean not null default true,
 user_id uuid unique references auth.users(id) on delete cascade
);
alter table public.study_members enable row level security;
revoke all on public.study_members from anon, authenticated;
grant select on public.study_members to authenticated;
create policy member_self_read on public.study_members for select to authenticated
using (enabled and user_id=(select auth.uid()));
create table public.study_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null default 1 check (revision > 0),
 state jsonb not null check (jsonb_typeof(state) = 'object' and octet_length(state::text) <= 5242880),
 updated_at timestamptz not null default now()
);
alter table public.study_progress enable row level security;
revoke all on public.study_progress from anon, authenticated;
grant select, insert, update on public.study_progress to authenticated;
create policy own_progress_read on public.study_progress for select to authenticated
using (user_id = (select auth.uid()) and exists (select 1 from public.study_members));
create policy own_progress_insert on public.study_progress for insert to authenticated
with check (user_id = (select auth.uid()) and exists (select 1 from public.study_members));
create policy own_progress_update on public.study_progress for update to authenticated
using (user_id = (select auth.uid()) and exists (select 1 from public.study_members))
with check (user_id = (select auth.uid()) and exists (select 1 from public.study_members));
