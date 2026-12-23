-- DRAFT: review before running in the Supabase SQL editor (or `supabase db push`).
-- Requires 20261222000000_profiles_rls.sql (for public.is_staff()).
--
-- Events and the daily schedule. Columns match AshramEvent and ScheduleEntry in
-- packages/types/src/content.ts (snake_case here, camelCase in the data layer).
-- Multilingual text is jsonb shaped like LocalizedText: {"en": "...", "hi"?: "...", "te"?: "..."}.
-- As with public.announcements, the app sets updated_at when it saves a change.
--
-- Access:
--   * anyone (anon or signed in) can read rows with status = 'published'
--   * staff (public.is_staff()) can read every row and add, edit and delete rows
-- This migration creates new objects only; it does not alter any existing table or function.

-- ---------------------------------------------------------------------------
-- 1. Events
-- ---------------------------------------------------------------------------

create table if not exists public.events (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique
                 check (char_length(slug) between 1 and 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        jsonb not null
                 check (jsonb_typeof(title) = 'object'
                        and coalesce(jsonb_typeof(title -> 'en'), '') = 'string'
                        and btrim(title ->> 'en') <> ''),
  summary      jsonb not null
                 check (jsonb_typeof(summary) = 'object'
                        and coalesce(jsonb_typeof(summary -> 'en'), '') = 'string'),
  description  jsonb
                 check (description is null
                        or (jsonb_typeof(description) = 'object'
                            and coalesce(jsonb_typeof(description -> 'en'), '') = 'string')),
  starts_at    timestamptz not null,
  ends_at      timestamptz,
  location     jsonb
                 check (location is null
                        or (jsonb_typeof(location) = 'object'
                            and coalesce(jsonb_typeof(location -> 'en'), '') = 'string')),
  image_url    text check (image_url is null or char_length(image_url) <= 2000),
  status       text not null default 'draft'
                 check (status in ('draft', 'published', 'archived')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint events_ends_after_starts check (ends_at is null or ends_at > starts_at)
);

-- Public list: published events by date.
create index if not exists events_status_starts_at_idx on public.events (status, starts_at);

alter table public.events enable row level security;

drop policy if exists "Public read published events" on public.events;
drop policy if exists "Staff read all events" on public.events;
drop policy if exists "Staff add events" on public.events;
drop policy if exists "Staff edit events" on public.events;
drop policy if exists "Staff delete events" on public.events;

create policy "Public read published events"
  on public.events for select
  to anon, authenticated
  using (status = 'published');

create policy "Staff read all events"
  on public.events for select
  to authenticated
  using ((select public.is_staff()));

create policy "Staff add events"
  on public.events for insert
  to authenticated
  with check ((select public.is_staff()));

create policy "Staff edit events"
  on public.events for update
  to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Staff delete events"
  on public.events for delete
  to authenticated
  using ((select public.is_staff()));

-- Supabase grants everything on new tables by default; narrow it to what the policies use.
revoke all on table public.events from anon, authenticated;
grant select on table public.events to anon;
grant select, insert, update, delete on table public.events to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Daily schedule
-- ---------------------------------------------------------------------------

create table if not exists public.schedule_entries (
  id            uuid primary key default gen_random_uuid(),
  -- Days the entry applies to; empty = every day. 0 = Sunday … 6 = Saturday.
  days_of_week  smallint[] not null default '{}'
                  check (days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  -- Postgres returns time as "HH:mm:ss"; the data layer trims it to "HH:mm".
  start_time    time not null,
  end_time      time,
  title         jsonb not null
                  check (jsonb_typeof(title) = 'object'
                         and coalesce(jsonb_typeof(title -> 'en'), '') = 'string'
                         and btrim(title ->> 'en') <> ''),
  description   jsonb
                  check (description is null
                         or (jsonb_typeof(description) = 'object'
                             and coalesce(jsonb_typeof(description -> 'en'), '') = 'string')),
  sort_order    integer not null default 0,
  status        text not null default 'draft'
                  check (status in ('draft', 'published', 'archived')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint schedule_entries_end_after_start check (end_time is null or end_time > start_time)
);

-- Public list: published entries in display order.
create index if not exists schedule_entries_status_order_idx
  on public.schedule_entries (status, sort_order, start_time);

alter table public.schedule_entries enable row level security;

drop policy if exists "Public read published schedule" on public.schedule_entries;
drop policy if exists "Staff read all schedule" on public.schedule_entries;
drop policy if exists "Staff add schedule" on public.schedule_entries;
drop policy if exists "Staff edit schedule" on public.schedule_entries;
drop policy if exists "Staff delete schedule" on public.schedule_entries;

create policy "Public read published schedule"
  on public.schedule_entries for select
  to anon, authenticated
  using (status = 'published');

create policy "Staff read all schedule"
  on public.schedule_entries for select
  to authenticated
  using ((select public.is_staff()));

create policy "Staff add schedule"
  on public.schedule_entries for insert
  to authenticated
  with check ((select public.is_staff()));

create policy "Staff edit schedule"
  on public.schedule_entries for update
  to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Staff delete schedule"
  on public.schedule_entries for delete
  to authenticated
  using ((select public.is_staff()));

revoke all on table public.schedule_entries from anon, authenticated;
grant select on table public.schedule_entries to anon;
grant select, insert, update, delete on table public.schedule_entries to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Tell PostgREST (the Supabase API) about the new tables.
-- ---------------------------------------------------------------------------

notify pgrst, 'reload schema';
