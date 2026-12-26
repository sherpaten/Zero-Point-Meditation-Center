-- REVIEW ONLY. This is not a deployed migration.
-- Run against an isolated test database first, and obtain approval before
-- applying against production. Recheck signup, membership edits and APIs.

-- Preflight: no personal data is returned; any duplicate groups MUST be reviewed
-- before adding a unique index. Do not delete or merge registrations automatically.
select count(*) as duplicate_group_count
from (
  select programme, lower(btrim(email))
  from public.participant_registrations
  group by programme, lower(btrim(email))
  having count(*) > 1
) duplicates;

-- Candidate transaction 1 (requires an empty duplicate-group result):
-- begin;
-- create unique index if not exists participant_registration_programme_email_uidx
-- on public.participant_registrations (programme, lower(btrim(email)));
-- commit;

-- Candidate transaction 2: restrict access to trigger functions after testing.
-- Four privileged functions are trigger/event-trigger functions, not client RPCs.
-- The administrator policy helper is used by authenticated RLS policies and
-- MUST retain EXECUTE for authenticated users. The vendor event trigger
-- rls_auto_enable is excluded from this candidate pending platform review.
-- begin;
-- revoke execute on function public.assign_zpmc_display_member_number() from public, anon, authenticated;
-- revoke execute on function public.guard_member_sensitive_fields() from public, anon, authenticated;
-- revoke execute on function public.handle_new_zpmc_member() from public, anon, authenticated;
-- revoke execute on function public.is_zpmc_admin() from public, anon;
-- grant execute on function public.is_zpmc_admin() to authenticated;
-- commit;

-- After approved migrations: inspect grants without exposing user records.
select proname, has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
       has_function_privilege('authenticated',p.oid,'EXECUTE') as authenticated_execute
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname in
 ('assign_zpmc_display_member_number','guard_member_sensitive_fields','handle_new_zpmc_member','is_zpmc_admin','rls_auto_enable')
order by proname;
