-- DRAFT: review before running in the Supabase SQL editor (or `supabase db push`).
-- Requires 20261222000000_profiles_rls.sql (for public.is_staff()).
--
-- Visit requests from the public "Plan a Visit" form.
-- Rows are inserted only by the serverless function apps/public/api/plan-visit.js,
-- which uses the secret key and so bypasses RLS. Visitors never talk to this table
-- directly, so there is deliberately no insert policy for anon.

create table if not exists public.visit_requests (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 2 and 100),
  phone       text not null check (phone ~ '^\+?[0-9]{10,15}$'),
  email       text check (email is null or char_length(email) <= 200),
  visit_date  date not null,
  visitors    integer not null check (visitors between 1 and 100),
  purpose     text not null check (purpose in ('darshan', 'satsang', 'event', 'stay', 'other')),
  message     text check (message is null or char_length(message) <= 1000),
  -- For the admin screen: 'new' until staff deal with it.
  status      text not null default 'new' check (status in ('new', 'confirmed', 'declined', 'done'))
);

create index if not exists visit_requests_visit_date_idx on public.visit_requests (visit_date);
create index if not exists visit_requests_status_idx on public.visit_requests (status, created_at desc);

alter table public.visit_requests enable row level security;

drop policy if exists "Staff read visit requests" on public.visit_requests;
drop policy if exists "Staff update visit requests" on public.visit_requests;
drop policy if exists "Super admins delete visit requests" on public.visit_requests;

create policy "Staff read visit requests"
  on public.visit_requests for select
  to authenticated
  using ((select public.is_staff()));

create policy "Staff update visit requests"
  on public.visit_requests for update
  to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Super admins delete visit requests"
  on public.visit_requests for delete
  to authenticated
  using ((select public.is_super_admin()));
