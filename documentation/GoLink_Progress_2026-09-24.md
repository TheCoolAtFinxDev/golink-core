# GoLink completion progress — 2026-09-24

This is the first execution batch of [the completion plan](GoLink_Completion_Plan.md). The full migration and Phase 0 are not complete.

Follow-up: [the second implementation batch](GoLink_Collect_Authorization_2026-09-24.md) extends scoping to the remaining Collect resource endpoints. This report preserves the first batch's historical results.

## Baseline and method

- Starting commit: `afbe9e89d11b83d3d82f062fca8f80c06ff0ec6d`.
- Starting working tree: 77 status entries, including existing modified and untracked application work. Existing work was preserved; no commit, deployment or live database migration was performed.
- Runtime used for checks: Node `24.12.0`, npm `11.7.0`. CI currently specifies Node 20; compatibility must still be established with a clean CI install.
- Checks ran in `/tmp/golink-baseline-b8du4y89`, a source snapshot excluding application environment files and build outputs. Third-party dependencies were linked to the installed packages; workspace package links pointed into the snapshot. This is output isolation, not a clean dependency installation.
- Command: `NX_DAEMON=false npm exec nx -- run-many -t build typecheck lint test -p collect-api transact-api collect-portal transact-portal vetx-api vetx-portal identity-api domain-events transact-client vetx-client --parallel=2`.
- Result before changes: 37 scheduled targets, 18 failures. Resolved defaults included a development Transact portal build, so this does not establish production-portal build readiness. See [target results](GoLink_Baseline_Targets_2026-09-24.json).
- Original full diagnostic log: `/tmp/golink-baseline-checks.log` (temporary local artifact).

## Baseline failures and disposition

| Area | Observed failure | Disposition |
|---|---|---|
| Collect/Transact Jest tests | `clearMocksOnScope is not a function`; no tests executed. Installed Jest environment 30.3.0 supplied an older mock implementation than the runtime expected. | Pinned `jest-environment-node` to 30.4.1, compatible with installed mock/runtime dependencies. Collect rerun below; Transact regression rerun remains outstanding. |
| Collect typecheck | Optional JWT secret and overly broad expiration type. | Required secret via `getOrThrow`; typed expiration using `JwtSignOptions`. |
| Collect portal | Missing DOM typings broke build, typecheck and tests. | Open: correct browser compiler configuration before portal work. |
| Transact API | Typecheck errors include Prisma JSON values, missing `transactionType` on provider calls, missing publisher method, decorated type imports and other strictness issues. | Open: fix separately with payment regression tests. Bundling success did not imply type safety. |
| Transact portal | Lint failure; 28 failed and 11 passed tests, including stale template assertions and incomplete Angular test setup. | Open: separate obsolete scaffold tests from required journeys. |
| VetX portal | Declaration/DOM type errors, lint failures and no matching tests. | Open. |
| Identity | Missing entry point/source inputs and missing Jest configuration. | Open architecture decision: complete the shared entitlement service or remove it from release scope explicitly. |
| API lint | Thousands of errors/warnings, including generated Prisma files. | Open: establish generated-code exclusions and then fix actual application findings. Do not treat all findings as generated noise. |
| Dependency installation | Normal npm resolution failed on the existing Angular compiler/localize peer mismatch. | Jest-only dependency update used `--legacy-peer-deps --ignore-scripts`; the underlying Angular conflict remains open. A clean install is still a release gate. |

## Implemented customer authorization slice

Customer and bank-account operations now carry the authenticated actor into Prisma queries. Access requires an active user, active membership and active organization. OWNER/ADMIN/OPERATOR may write; VIEWER may read. JWT role/organization claims do not grant access. Disabled or deleted users are rejected when authenticating an existing token.

Creation now requires an explicit accessible `organizationId`. Detail, update and bank mutation queries enforce the scope inside the database operation, including nested connects. List totals and nested bills are scoped too. Inaccessible detail/mutations produce 404; inaccessible list queries return no rows. Unassigned legacy customers are not exposed through these endpoints.

This is an interim direct-membership policy, not a completed shared Identity design. No implicit platform-wide privilege was added. Collect's schema lacks the original system-owner scope and PSO managed-organization relationship. Platform-wide and delegated PSO access still require explicit modeling and tests.

Deployment compatibility: the current bootstrap user script creates a user without a membership. Such a user will have no customer access until an authorized membership is provisioned. Clients creating customers must send `organizationId`; existing unassigned customer records need a migration/ownership decision. No production memberships or records were changed.

Security scope: bills, billers, organizations, payment projections and KYC endpoints still need their own authorization work. This slice must not be represented as complete API isolation or readiness to expose Collect to untrusted tenants.

## Validation of this batch

The authorization suite uses real Prisma queries against a disposable PostgreSQL 16 instance on localhost:55439 with an ephemeral data directory, separate from the live database. All four Collect migrations applied successfully there. Test fixtures cover two organizations, an operator, viewer, user without membership and unassigned customer. Tests use controllers directly for actor forwarding and service/database calls; they are not full HTTP/browser tests.

Run the tests only against an isolated migrated database:

```bash
COLLECT_AUTHZ_TEST_DATABASE_URL=postgresql://TEST_USER:TEST_PASSWORD@127.0.0.1:TEST_PORT/golink_authz_test npm exec nx -- run collect-api:test
```

The suite deliberately does not read `DATABASE_URL`; it skips when its dedicated variable is absent and rejects nonlocal hosts or other database names. Fixtures have unique IDs and cleanup removes only those fixtures. CI provisioning of this test database remains to be added.

Final focused validation: `collect-api:build`, `collect-api:typecheck` and `collect-api:test` all passed in the isolated snapshot, along with four dependency tasks. Eight test suites passed: 49 tests, including 14 real-database authorization tests. The build retained the pre-existing generated Prisma source-map warning. Focused log: `/tmp/golink-collect-validation.log`. Changed tracked source/config files passed `git diff --check`. Broader lint and other baseline failures remain open. The disposable database container was stopped after validation.

## Workflow parity matrix — initial inventory

“Partial” means source exists but workflow acceptance is incomplete. No row is marked verified solely because files or tables exist. This inventory still needs confirmation against actual live callers and operational usage.

| Workflow | Legacy evidence | Destination / owner | Status | Acceptance still required |
|---|---|---|---|---|
| Customer CRUD and bank accounts | `customers/customers.controller.ts` | Collect customers | Partial; access slice tested | Full HTTP access tests and portal journey; ownership migration. |
| Customer search and merge | `customers` search/merge endpoints | Collect, coordinated with Transact/VetX references | Missing equivalents located in initial review | Search works within scope; merge preserves all references/history. |
| Organizations and memberships | `organizations`, `users` controllers | Collect / identity boundary decision | Partial | Lifecycle and authorized membership administration. |
| Biller configuration and discovery | `billers` controller | Collect bill-sources | Partial | Scoped source/rail configuration and discovery by permitted users. |
| Bills and ad hoc onboarding | `bills`, `use-cases` controllers | Collect bills plus Transact initiation | Partial | Bill creation to payment result, including failures and retries. |
| Billing/pricing/usage and Lago | Organization profile/usage/Lago routes | Collect | Missing routes in reviewed replacement | Idempotent provisioning and usage synchronization. |
| Readiness reporting | `readiness` controller | Collect with VetX/provider state | Missing equivalent located | Accurate readiness by organization/customer/bill. |
| KYC/compliance | `kyc` and organization compliance routes | VetX authoritative cases; Collect references | Partial | Scoped lifecycle, evidence migration and decision propagation. |
| Payment orchestration | `payments` controller | Transact | Partial | Provider acceptance, concurrency, ambiguous timeout recovery. |
| 3DS and stored methods | `3ds`, `payment-methods` | Transact | Partial | Successful/failed/expired challenge and reusable token ownership. |
| Recurring setup/execution | `subscriptions`, `use-cases` | Collect setup; Transact execution | Partial | Scheduling and retries execute once; accessible management screens. |
| Mandates and payouts | Legacy/live usage requires confirmation | Transact | Partial | Validate enabled rails and reconcile results. |
| CPS batches/returns | Required bank workflow; legacy use to confirm | Transact CPS | Partial | Bank samples, duplicate-file protection, ACK/NACK and unpaid returns. |
| Webhooks | `webhooks` controller | Transact | Partial | Signature, retries, replay and status visibility. |
| Payment projections/events | New service boundary | Transact events / Collect projection | Partial, known recovery gaps | Outbox, pending-message recovery, ordering and reconciliation. |
| Users, roles and approvals | `users`, auth, organization memberships | Transact admin / Collect membership boundary | Partial | Agreed entitlement ownership and negative access cases. |
| Collect operations portal | Original portal paths and monolith workflows | Collect portal | Missing application UI | Required journeys usable without original portal. |
| Transact operations portal | Original payment administration | Transact portal | Partial | Resolve legacy redirects and verify complete payment/admin journeys. |
| Historical data and in-flight work | `payfac` schema and operational records | Split service databases | Unverified; full importer not located | Repeatable transfer, reference/financial reconciliation and delta cutover. |
| Deployment and operational recovery | Existing services/proxies | Release operations | Partial / runtime inventory incomplete | Tested artifacts, real readiness, late callbacks and rollback rehearsal. |

Source paths in the legacy column are relative to `/home/octoadmin/golink/transact/api/src`.

## Runtime inventory observed so far

Read-only Docker listing found `pg` on host port 5432 and `golink-redis` on 6379, plus the existing Odoo and proxy containers. It did not show the Transact containers referenced by `deploy.sh`. This does not establish where live APIs run; PM2, processes, proxy mappings and callback routing must still be inspected. No live services were restarted.

## Next work

1. Finish Phase 0 runtime/caller inventory and confirm the identity/platform-admin/PSO delegation model.
2. Extend authorization to bills, billers, organizations, payment projections and KYC, with cross-resource tests; add explicit controlled membership provisioning.
3. Fix the remaining reproducibility issues: Angular peers, browser typings, test setup, generated-code lint scope and incomplete Identity targets.
4. Add durable event publication and consumer recovery before relying on payment projections.
5. Implement the first complete Collect portal journey against these scoped APIs.

No claim is made that the full first implementation batch or Phase 1 is complete.
