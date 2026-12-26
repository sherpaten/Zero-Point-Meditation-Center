# Order 10 — 2027 release audit (in progress)

## Review scope

Order 9 preview was manually approved. The stacked feature branches still require integration and release review. This audit does not approve a production merge.

### Verified from the live Supabase database
- All four programme tables have RLS enabled.
- anon and authenticated lack SELECT, INSERT, UPDATE and DELETE grants on those four tables.
- service_role has SELECT, INSERT and UPDATE but no DELETE on those tables.
- The four programme tables contain no records at the time of review; zero is not proof of complete attendance/reminder operations.
- The administrator allowlist uses RLS; authenticated users cannot insert, update or delete allowlist records.
- members SELECT is provided to authenticated administrators via RLS, not service_role. Order 9 now uses the verified administrator's scoped client rather than granting extra privileges.

### Corrected in the Order 9 branch
- Restored the approved live teaching interest card and no-payment flow after conflicting changes in stacked branches.
- Aligned interest emails with participant management (no booking approval link or implied confirmed reservation).
- Read-only membership aggregate queries use administrator RLS, without wider database grants.

### Order 10 changes
- Validate participant-admin request methods, authorization header, report name, pagination and mutation payload.
- Prevent stale participant lookups from repopulating UI after sign-out or changing sessions.
- Do not log raw email provider errors containing possible personal data.
- Add simulated authorization and registration/report regression checks. These are not live authenticated integration tests.

### Outstanding release gates
1. Retest corrected Order 9 preview using administrator account and reconcile totals against the database.
2. Order 8 currently supplies the schema, not the full staff session, attendance and reminder workflow. Build and test staff UI, consent withdrawal, deduplication, safe reminder scheduling and idempotency before activating sending. Do not send live test messages.
3. External website/social report APIs are not connected. Leave unavailable rather than fabricate counts; integrate only with approved read-only credentials.
4. Resolve administrator recovery redirect allowlist: previous preview request fell back to production homepage. Test new reset request from the approved production origin without sharing recovery tokens.
5. Review five SECURITY DEFINER function grant warnings, including trigger/event-trigger functions and the administrator policy helper. Confirm dependencies before revoking any permissions; preserve authenticated policy execution. Review leaked-password protection availability without activating a paid plan.
6. Verify unauthenticated and nonadmin restrictions against deployed API, authenticated reports, signup, donation and merchandise flows, and mobile views. Recheck build and deployment health.
7. Merge dependencies in reviewed order only after the required tests and approval; do not merge this draft to main prematurely.

No production data writes or permission changes were performed in this audit.
