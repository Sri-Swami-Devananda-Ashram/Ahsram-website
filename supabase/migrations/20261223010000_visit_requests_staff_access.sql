-- ALREADY APPLIED to the live database (run in the Supabase SQL editor). Saved here as a record.
-- Requires 20261222010000_visit_requests.sql.
--
-- Staff access to public.visit_requests for the admin "Visit Requests" page:
--   * signed-in users may select and delete; RLS still limits reading to staff and
--     deleting to super admins (policies in 20261222010000_visit_requests.sql);
--   * signed-in users may update only the status column (RLS limits it to staff);
--   * the Plan a Visit serverless function inserts with the secret key (service_role).

alter table public.visit_requests
  alter column id set default gen_random_uuid(),
  alter column status set default 'new',
  alter column created_at set default now();
alter table public.visit_requests
  drop constraint if exists visit_requests_status_check;
alter table public.visit_requests
  add constraint visit_requests_status_check
  check (status in ('new', 'confirmed', 'declined', 'done'));
revoke all on table public.visit_requests from anon, authenticated;
grant select, delete on table public.visit_requests to authenticated;
grant update (status) on table public.visit_requests to authenticated;
grant select, insert on table public.visit_requests to service_role;
notify pgrst, 'reload schema';
