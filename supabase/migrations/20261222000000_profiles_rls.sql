-- DRAFT: review before running in the Supabase SQL editor (or `supabase db push`).
-- Assumes public.profiles(id uuid primary key references auth.users, full_name text, role text).
-- A profile row with a valid role is what makes someone staff.

-- 1. Only the four admin roles are allowed (NULL = account exists but has no admin access).
alter table public.profiles
  drop constraint if exists profiles_role_check,
  add constraint profiles_role_check
    check (role is null or role in ('super_admin', 'editor', 'accounts', 'viewer'));

-- 2. Helpers for policies on this and other tables.
--    security definer so they can read profiles without hitting profiles' own RLS (avoids recursion).
create or replace function public.current_admin_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_admin_role() is not null;
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_admin_role() = 'super_admin';
$$;

revoke all on function public.current_admin_role(), public.is_staff(), public.is_super_admin() from public, anon;
grant execute on function public.current_admin_role(), public.is_staff(), public.is_super_admin() to authenticated;

-- 3. RLS on profiles.
alter table public.profiles enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Super admins read all profiles" on public.profiles;
drop policy if exists "Super admins manage profiles" on public.profiles;

-- Everyone signed in can read their own row (the admin app needs this to check access).
create policy "Users read own profile"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

create policy "Super admins read all profiles"
  on public.profiles for select
  to authenticated
  using ((select public.is_super_admin()));

-- Only super admins can create, change or remove profiles (and so grant roles).
-- No policy lets users update their own row, so nobody can promote themselves.
create policy "Super admins manage profiles"
  on public.profiles for all
  to authenticated
  using ((select public.is_super_admin()))
  with check ((select public.is_super_admin()));

-- 4. Other tables: gate staff-only data with is_staff(), e.g.
--   create policy "Staff read enquiries" on public.enquiries
--     for select to authenticated using ((select public.is_staff()));
