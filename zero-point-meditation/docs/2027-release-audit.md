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

### Second Order 10 development pass
- Added a dedicated password recovery route, fixed production redirect destination, legacy recovery fallback routing and link-session validation. Recovery landings and private initial routes skip Google Analytics initialization; this does not establish a complete SPA telemetry audit.
- Added an administrator-only session roster and attendance API under the existing function route. Staff can create/cancel sessions, record attendance, queue/cancel individual reminders and withdraw consent. No mail sender or scheduler is enabled.
- Added duplicate-registration handling for SQL unique-constraint conflicts, with indistinguishable acknowledgements and no overwrite of prior consent; database unique index is a review-only candidate, not deployed.
- Audited actual function roles: three trigger helpers, one event-trigger helper, and one authenticated policy helper. Draft SQL in order10-database-review.sql is commented and requires isolated testing/approval.
- Tests use local fixture clients, not production database writes.

### Outstanding release gates
1. Retest corrected Order 9 preview using administrator account and reconcile totals against the database.
2. Session/attendance/consent/queue interface is implemented; test with an isolated database, approve unique-registration index, and implement atomic claim/consent recheck plus a verified scheduler and sender before activating delivery. Do not send live test messages.
3. External website/social report APIs are not connected. Leave unavailable rather than fabricate counts; integrate only with approved read-only credentials.
4. Recovery page and canonical redirect are implemented on this branch; add the exact production /password-recovery URL to the Supabase allowlist and test after deployment. Previous preview reset fell back to the production homepage. No tokens or passwords should be shared.
5. Review-only permission SQL is prepared; test it in an isolated database and approve before applying. Preserve authenticated policy execution and do not modify vendor event-trigger grants without checking platform behavior. Review leaked-password protection availability without activating a paid plan.
6. Verify unauthenticated and nonadmin restrictions against deployed API, authenticated reports, signup, donation and merchandise flows, and mobile views. Recheck build and deployment health.
7. Merge dependencies in reviewed order only after the required tests and approval; do not merge this draft to main prematurely.

No production data writes or permission changes were performed in this audit.


## Approved phased release — 26 December 2026

- User confirmed 10/10 Order 10 manual preview checks (35/35 automated fixture checks). User approved release of Orders 6–10 with automated reminder delivery, external analytics and paid leaked-password protection deferred.
- The three approved Supabase migrations were applied and verified: 20261226154743 order10_prevent_duplicate_programme_registrations; 20261226154824 order10_restrict_public_security_definer_execute; 20261226154905 order10_preserve_existing_backend_function_access. Duplicate test rolled back, preserved service-role access and all four programme table protections.
- Exact production password-recovery redirect was saved and verified in the Supabase dashboard. The existing wildcard and correct ConfirmationURL email template remain in place. Leaked-password protection requires Pro; no upgrade made. Live recovery completion remains to be tested after deploying.
- Reconciled the previously approved Order 6 public-facing monthly-class copy with the integrated registration feature. Two free sessions monthly in Nepali and English; confirmed dates and times to be announced. No new payment, attendance or reminder behavior.
- Release as a single integrated production change, not partial intermediate branch deployments. Verify deployed code and live access controls. Authenticated end-to-end tests need an approved test account; do not claim they passed without evidence.
