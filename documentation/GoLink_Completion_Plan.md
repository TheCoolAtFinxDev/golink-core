# GoLink Suite — Completion Plan

Date: 2026-09-23  
Status: Proposed execution baseline, grounded in the current working tree.  
Purpose: Complete the remaining migration from the original GoLink monolith without rebuilding capabilities already present.

This plan supersedes the execution checklist in `../implementation-plan.md`; that document remains historical context. Source inspected: `/home/octoadmin/golink/transact/api` and `/home/developer/golink-suite`. No runtime, database, provider or build verification has been performed for this plan. “Present” means code exists, not that the capability is production-ready. Existing uncommitted work is part of the baseline and must be preserved.

## Execution update — 2026-09-24

See [the first progress report](GoLink_Progress_2026-09-24.md) and [baseline target results](GoLink_Baseline_Targets_2026-09-24.json). Baseline checks were executed in an isolated source snapshot. Customer/bank-account organization scoping and current-user JWT validation are implemented; Collect build, typecheck and 49 tests pass, including 14 PostgreSQL authorization tests. Full Phase 0, remaining endpoint isolation, platform-admin/PSO access, and later phases remain open. No deployment or live data changes were made.

### Second batch — remaining Collect resource scopes

Bills, billers, organizations, payment projections, bill discovery and KYC now carry actor-aware access checks. See [the authorization implementation report](GoLink_Collect_Authorization_2026-09-24.md) for policy, API compatibility changes and validation. Identity/platform-admin/PSO access, controlled provisioning and the remaining Phase 1 work stay open. Durable event publication and consumer recovery are implemented in the third batch below.

### Third batch — durable events (2026-09-29)

Transactional outboxes, pending-message recovery, receipts/version ordering, durable dead letters, controlled replay and bounded source snapshot backfill are implemented. See [the event implementation and recovery runbook](GoLink_Durable_Events_2026-09-29.md). Collect build/typecheck and 92 tests pass; Transact build and 50 tests pass, while existing Transact typecheck failures remain. No live migration or deployment was performed. Automated cross-service discrepancy reporting and the other payment execution/release gates remain open. The first complete Collect portal journey is implemented in the fourth batch below.

### Fourth batch — first Collect portal journey (2026-10-13)

The portal now supports sign-in, active organization selection, customer lists/creation, bill lists/creation and payment history, using the scoped APIs. Added a current-session endpoint for permission-aware controls. See [the portal implementation and test runbook](GoLink_Collect_Portal_2026-10-13.md). Portal and Collect API builds/typechecks pass, with 12 portal unit tests, 45 API tests and 10 desktop/mobile browser cases passing. The browser journey uses disposable PostgreSQL/Redis and the real event consumer; it does not charge a provider. Existing opt-in API integration suites were not rerun in this batch. No live migration or service restart was performed. Next: verify payment initiation idempotency and ambiguous outcomes before enabling a portal payment action; broader parity/identity decisions remain open.

### Fifth batch — payment execution idempotency (2026-10-13)

Core submission now reserves the instruction, splits and first attempt atomically; concurrent replays execute once and changed intent returns 409. Unknown provider outcomes remain unresolved, retry execution is disabled, and callbacks/polling share transactional finalization. See [the payment implementation and verification report](GoLink_Payment_Idempotency_2026-10-13.md) for compatibility changes and limits. Transact build and 56 tests pass (including 13 database-backed cases); 7 opt-in durable-event tests were skipped. Typecheck still fails with existing error categories. Two missing schema migrations were verified only against a disposable database. Next: authenticate and validate callback correlation, then provide controlled reconciliation for unresolved payments before enabling portal initiation. No live migration, provider charge or deployment was performed.

### Sixth batch — authenticated callback queries and reconciliation (2026-10-13)

Callbacks now require merchant/rail-scoped credentials, reject ambiguous or mismatched correlation, and trigger provider status queries instead of trusting callback outcome fields. Added an admin unresolved-payment queue and an audited `payments.reconcile` action; polling shares the same completion path. C-Pay TLS verification is enabled. See [the callback configuration and operator runbook](GoLink_Callback_Reconciliation_2026-10-13.md). Transact build and 84 tests pass, including 24 database-backed cases and six HTTP boundary cases; seven durable-event cases were skipped. Existing typecheck failures remain with no new source-file/error-code pairs. No live configuration, migration or deployment was changed. Next: configure provider/gateway authentication and validate provider status-query contracts in approved sandboxes; portal payment initiation remains unavailable pending that evidence and the remaining payment gates.

### Transact typecheck recovery (2026-10-13)

The existing Transact typecheck failures are resolved without relaxing compiler checks. Prisma JSON writes, decorated imports, DTO initialization, JSON project inclusion and execution classifications are corrected. The unsupported direct subscription onboarding route remains explicitly unavailable. See [the typecheck recovery report](GoLink_Transact_Typecheck_2026-10-13.md). The isolated Nx run passes typecheck, production build and 185 tests; 14 opt-in cases were skipped. Historical failure statements above describe their original batches and are superseded by this result for the current Transact source. No live migration, provider execution or deployment was performed. Provider sandbox acceptance and the remaining payment execution/release gates stay open.

### Provider acceptance harness review (2026-10-13)

Existing sandbox evidence shows authentication failures, not provider acceptance. Hardened the harness against false positives from generic FAILED/PENDING outcomes, separated status queries from opt-in payment requests, tightened sandbox URL validation and added per-scenario verification results. See [sandbox acceptance readiness](GoLink_Sandbox_Acceptance_Readiness_2026-10-13.md). Local typecheck and 176 tests pass; 38 opt-in cases were skipped. External acceptance remains blocked on working sandbox configuration, confirmed response contracts and launch-provider scope. No external provider request was made in this batch.

### Launch-provider decision — CPS and Card/iVeri (2026-10-13)

The user identified CPS and Card/iVeri as the initial launch providers. Prioritize CPS/Nedbank file generation, duplicate-submission prevention, SFTP delivery uncertainty, ACK/NACK handling, unpaid returns and reconciliation, alongside iVeri card initiation, 3DS completion/expiry, tokenized payments and uncertain-outcome recovery. M-PESA/EcoCash sandbox credentials are not dependencies for this launch scope. Other providers remain outside the confirmed initial scope unless subsequently requested.

Next engineering batch: exercise CPS submission and inbound processing under concurrent workers, interrupted upload/rename and repeated/out-of-order bank files. Existing code has unique transaction references and atomic SFTP rename, but that alone does not establish end-to-end recovery. Confirm bank acceptance versus settlement semantics, especially the current ACCEPTED-to-SUCCESS mapping. External acceptance then needs the approved CPS QA connection/secret location and bank sample files, plus the iVeri sandbox configuration location and approved test-card/3DS scenarios. Verify which iVeri capabilities are required at launch, including refunds and recurring payments. No bank transmission or card charge is authorized merely by finding configuration.

### QA/production provider configuration audit (2026-10-13)

Completed discovery across both environment files, stopped Docker deployments, PM2 definitions, provider database rows, the legacy monolith, saved CPS keys and bank onboarding documents. See [the configuration audit](GoLink_Provider_Config_Audit_2026-10-13.md) and its redacted evidence. Effective QA CPS authentication and six directory listings pass; the container supplies the missing file-level host/pin and mounts the existing QA key. Production CPS is not ready: its effective key path selects QA material and is absent inside its container. Both bank-documented accounts reject the corresponding saved keys; bank filenames are explicitly unconfirmed placeholders. iVeri production identifiers match the legacy settings, but QA rows contain placeholder-marked identifiers. Both checkout domains fail DNS resolution from the audit host. No configuration or runtime was changed. Provider configuration completeness remains open pending the report's exact corrections; earlier field-presence assessments are superseded.

## 1. Starting point

| Area | Current evidence | Remaining work |
|---|---|---|
| Transact API | Modules for payments, merchants, PSPs, 3DS, subscriptions, stored methods, webhooks, payment links, mandates, payouts, CPS, roles and approvals are registered in `apps/transact-api/src/app/app.module.ts`. | Verify behavior and close gaps; do not restart the payment engine. |
| Collect API | Customers, organizations, billers, bills, payment projections and a VetX case view exist. | Restore workflow parity and enforce organization access throughout the API. |
| Collect portal | `apps/collect-portal/src/app/app.routes.ts` is empty; the root template renders the Nx welcome page. | Implement the operations and biller experience against completed Collect APIs. |
| Transact portal | Merchant/payment/admin screens exist. Legacy customers, bills, billers and subscriptions routes redirect to the dashboard. | Keep payment operations here; provide working destinations for collection workflows and subscription management. |
| VetX | API, portal, client library, case management and document requirements exist. | Verify tenant isolation, onboarding, case lifecycle and links to Collect; establish treatment of legacy KYC records. |
| Identity | Nx project/package configuration exists, but inspected source and Prisma directories contain no files. Transact merchant auth and VetX client auth already contain WSO2 OIDC integration. | Decide the ownership of identities, memberships and entitlements before completing or retiring the scaffold. |
| Event delivery | Redis publishers/consumers and payment projections exist. Transact publication errors are logged and swallowed. Collect reads new messages only, creates groups at `$`, and has no pending-message recovery in the inspected consumer. | Durable publication, recovery, ordering, replay and reconciliation. |
| Data transfer | Prisma schema migrations and seed utilities exist. No complete legacy-to-suite transfer pipeline was located. | Verify whether external migration tooling exists; implement any missing transfer and reconciliation steps. |
| Deployment | PM2 configuration describes suite services; `deploy.sh` restarts Transact Docker containers and checks Swagger availability. Identity and Collect portal are absent from that PM2 file. | Inspect actual runtime/proxy configuration, reconcile deployment methods, and add service readiness and rollback procedures. |
| Validation | Unit-test files and CI configuration exist. CI requests lint, test, build, typecheck and e2e-ci targets. | Establish which targets resolve, which tests are substantive and which checks pass from a clean checkout. |

Confirmed parity gaps include organization billing/pricing/compliance operations, Lago integration, readiness reporting and customer merging. Their final scope must be mapped by business outcome: some may move to VetX or another service rather than retain old routes.

## 2. Completion objective and service boundaries

Completion means every required live workflow has a verified replacement, migrated records reconcile, payment operations survive retries/restarts, and the suite can be deployed and recovered using a rehearsed procedure.

Proposed boundaries, to confirm during Phase 0:

- Collect owns customers, organizations, billers, bills, collection onboarding and collection reporting. Its payment views are projections of Transact state.
- Transact owns payment instructions/executions, provider connections, payment methods, recurring execution, mandates, payouts and payment reconciliation.
- VetX owns verification cases, evidence and decisions. Collect stores references and the business readiness state derived from them.
- WSO2 remains the existing external authentication integration. Identity API is a decision point for shared memberships/entitlements, not an assumed replacement identity provider.
- Each entity has one authoritative service. Other services use explicit identifiers, APIs or event projections; no new cross-service database writes.

## 3. Ordered execution phases

### Phase 0 — Establish a reproducible baseline and feature inventory

Priority: immediate. Dependencies: none.

- [ ] Record the current commit and working-tree changes; preserve all existing work and identify which changes belong in the release baseline.
- [ ] Resolve Nx projects/targets using `npm exec nx -- show projects --json` and `npm exec nx -- show project <name> --json`; distinguish application projects from generated Prisma packages.
- [ ] Run available build, typecheck, lint and meaningful test targets through npm/Nx in an isolated environment. Record failures before fixing them; check Node/package compatibility and Prisma generation requirements.
- [ ] Inventory actual running services, database names, ports, proxy destinations, process managers, scheduled jobs and external consumers without exposing credentials.
- [ ] Create a parity matrix: legacy workflow/route, current destination, owner service, status, acceptance scenario, dependency and evidence. Statuses: verified, partial, missing, blocked, deliberately retired.
- [ ] Include organizations, memberships, customer search/merge, bills, billers, billing/pricing, Lago, readiness, KYC, payment initiation, 3DS, subscriptions, mandates, payouts, webhooks, reporting and operational administration.
- [ ] Decide authentication and membership ownership, Identity API scope, required payment rails, historical-data retention and the disposition of each legacy workflow.
- [ ] Give each work item an accountable owner and estimate after the baseline checks; separate provider waiting time from engineering effort.

Deliverables: parity matrix, baseline validation report, deployment inventory and short architecture decision record.

Exit gate: every known live workflow has a destination or explicit retirement decision; all baseline failures are recorded; required services and identity boundaries are agreed. Unknowns remain visible, not counted as completed features.

### Phase 1 — Restore authorization and data isolation

Priority: release blocker. Dependencies: Phase 0 identity/access decisions.

- [ ] Propagate authenticated user, active memberships and permissions into Collect service operations. A caller-supplied organization ID must never confer access.
- [x] Scope list, detail and mutation operations for the currently implemented customers, organizations, billers, bills, bank accounts, payment projections and KYC endpoints. See the second-batch report for compatibility limits.
- [ ] Define explicit platform-admin access and deny access by default for ordinary users without an active authorized membership.
- [ ] Verify equivalent tenant and merchant isolation in Transact and VetX, including internal service credentials and public payment links.
- [ ] Complete the chosen login/invitation/session flow, including disabled users, membership removal, logout/expiry and OIDC state/nonce/PKCE behavior where applicable.
- [ ] Record actor, organization, action and resource for sensitive changes; prevent credentials and sensitive payment data from entering logs.
- [x] Add focused authorization regression tests using at least two organizations and distinct user roles, including HTTP/JWT checks.

Exit gate: a user in organization A cannot enumerate, retrieve or change organization B’s records, including guessed IDs, nested resources and query filters. Authorized staff and merchant workflows still work.

### Phase 2 — Make payment and event processing recoverable

Priority: release blocker. Dependencies: Phase 0 baseline; authorization tests from Phase 1 for service boundaries.

- [x] Add transactional outbox publication, or an equivalently durable design, so committed business changes retain events when Redis is unavailable. Replace log-only publication failure handling.
- [x] Recover pending Redis messages, use unique consumer identities, apply bounded retries, and retain failed messages with a controlled replay mechanism.
- [x] Define bootstrap/backfill behavior so a newly created consumer group does not silently skip required history.
- [x] Make projections resilient to duplicate and out-of-order events, including a status event arriving before payment creation. Persist projection updates and related bill recalculation consistently.
- [ ] Add reconciliation between Transact payment truth and Collect projections, including partial payments, reversals/returns and currency handling. Bounded authoritative snapshot replay and transactional totals are implemented; automated discrepancy detection/reporting and a production rehearsal remain open.
- [ ] Verify payment idempotency under concurrent requests, repeated callbacks, ambiguous provider timeouts and process restarts. An uncertain result must not trigger an automatic duplicate charge. Core submission, duplicate callbacks, uncertain results and service recreation are covered in the fifth batch; other execution paths, callback trust and provider acceptance remain open.
- [ ] Verify subscription scheduling, retry rules and CPS submission cannot execute twice across restarts or overlapping workers.
- [ ] Verify outbound webhook signatures, retries, replay and delivery visibility.

Exit gate: failure-injection tests demonstrate recovery after Redis/worker outages, duplicated/reordered events and provider timeouts without duplicate financial execution or lost final payment state.

### Phase 3 — Complete Collect business APIs and VetX integration

Priority: required workflow parity. Dependencies: Phases 0–1; Phase 2 for payment-related acceptance.

- [ ] Complete organization lifecycle, memberships and user administration using the agreed identity boundary.
- [ ] Restore required billing/pricing profiles, usage events and Lago provisioning/synchronization with retry and idempotency rules.
- [ ] Restore required customer search, profile updates, duplicate handling and merge behavior. Define a resumable cross-service merge workflow that preserves payment history and all references.
- [ ] Complete biller/bill lifecycle and the ad hoc/recurring onboarding workflows formerly served by monolith use-case endpoints.
- [ ] Integrate Collect payment initiation with Transact using trusted merchant mappings, stable source references and authorized bill/customer context.
- [ ] Implement readiness calculations and reports from actual configuration, verification and provider capability state.
- [ ] Map legacy KYC/compliance records to VetX cases, documents and decisions; expose permitted case creation/status/actions from the correct portal.
- [ ] Define API compatibility or explicit client migration for old callers; update integration contracts and error handling.

Exit gate: each required Collect workflow in the parity matrix passes an API-level acceptance scenario, including permission failures, validation errors and downstream outages.

### Phase 4 — Complete the user-facing workflows

Priority: required workflow parity. Dependencies: Phase 1 and corresponding Phase 3 endpoints. Individual screens can proceed as their APIs stabilize.

- [x] Replace the Collect welcome page with the application shell, authentication, navigation and organization context. Uses existing Collect login; production SSO/session-policy decisions remain open.
- [ ] Deliver screens in this order: organizations/memberships; customers; billers/bills; payment initiation/history; recurring setup; KYC/readiness; billing/pricing/usage and reports required by the parity matrix.
- [ ] Include search, pagination, validation, loading/empty/error states and permission-aware actions.
- [ ] Connect each screen to the real scoped API and show consistent bill/payment/verification status.
- [ ] Resolve Transact’s legacy dashboard redirects with an appropriate destination or explicit navigation to Collect. Keep subscription execution management accessible in its agreed portal.
- [ ] Verify existing Transact merchant/admin and VetX staff/client journeys rather than treating existing screens as complete.
- [ ] Add browser acceptance tests for critical complete journeys and cross-organization access failures. First customer → bill → recorded-payment journey and access-failure cases pass on desktop/mobile Chromium; other required journeys remain open.

Exit gate: operations staff and biller/merchant users can complete every required journey without using the original portal; visible navigation has working, authorized destinations.

### Phase 5 — Validate payment rails and external dependencies

Priority: required per launch capability. Dependencies: Phase 2; relevant Phase 3–4 journeys. Track provider dependencies from Phase 0.

- [ ] Create a provider capability matrix covering supported direction, currency, initiation, status query, callbacks, refunds/reversals, mandates and recurring execution.
- [ ] Validate iVeri payment/3DS/tokenized recurring flows, failure/expiry paths and merchant-specific configuration.
- [ ] Recheck M-PESA capabilities. The July 1 report documents successful collection/disbursement calls and failures in several query/mandate/reversal endpoints; it is historical evidence, not proof of current provider status.
- [ ] Validate EcoCash behavior and every enabled direction; do not advertise unsupported capabilities.
- [ ] Validate the existing CPS builder/parser/SFTP flow against agreed bank samples: file identifiers, duplicate prevention, ACK/NACK, partial rejection, unpaid returns and reconciliation.
- [ ] Test credential rotation, expired sessions, invalid callback authentication and callback/polling races.
- [ ] Capture dated sandbox/provider acceptance evidence. Keep externally blocked capabilities disabled and listed with owner, next action and launch impact.

Exit gate: every enabled launch capability has end-to-end evidence and a recovery procedure. An optional unavailable rail can be excluded explicitly; a required blocked rail remains a release blocker.

### Phase 6 — Implement and rehearse data migration

Priority: release blocker. Dependencies: stable data ownership/mapping from Phase 0; schema and workflow stability from Phases 1–3. Start read-only mapping early.

- [ ] Inventory legacy and destination data, including any records already created in the suite; define collision handling and stable legacy-to-new ID mappings.
- [ ] Map organizations, users/memberships, customers, billers, bills, profiles, KYC evidence, payment methods, payments/executions, subscriptions and required audit history.
- [ ] Preserve PSP references, reusable tokens, relationships, timestamps, currency precision and in-flight payment state. Verify whether stored methods remain usable under the destination merchant configuration.
- [ ] Implement a resumable, idempotent importer with dry-run mode, explicit source/destination checks, checkpoints and rejected-row reports. Do not replay charges, send webhooks or start subscriptions during import.
- [ ] Rehearse on an isolated restored backup with payment/provider side effects disabled.
- [ ] Reconcile counts, relationships, monetary totals by merchant/currency/status, subscription next-run dates and sampled complete customer histories. Record all explained transformations and exclusions.
- [ ] Define final delta transfer or write-freeze strategy, ownership of late callbacks and handling of in-flight CPS batches/3DS sessions.
- [ ] Measure migration duration and rehearse restore/recovery with a second run proving idempotency.

Exit gate: no unexplained financial or relationship differences; all rejected rows resolved or explicitly accounted for; migration duration fits the agreed cutover window.

### Phase 7 — Release readiness and controlled cutover

Priority: final release gate. Dependencies: Phases 1–6 for the agreed launch scope.

- [ ] Reconcile Docker/PM2/proxy configuration and deploy every required API, portal, worker and migration dependency through a documented path.
- [ ] Build versioned artifacts in CI and promote the tested artifact; validate production configuration separately from sandbox credentials, databases, Redis, callback URLs and schedules.
- [ ] Add readiness checks for required dependencies and operational monitoring for failed jobs, event backlog, stale payments, webhook delivery and CPS processing. Swagger availability alone is insufficient.
- [ ] Complete a clean-checkout Nx validation run and critical browser/integration acceptance suite against the release candidate.
- [ ] Rehearse the cutover runbook: backup, stop old writers/schedulers as planned, final data transfer, reconciliation, traffic switch, smoke checks and activation of exactly one payment scheduler per responsibility.
- [ ] Define measurable rollback triggers and name the cutover/operator owner. Distinguish rollback before new writes from recovery after new financial activity; never restore an old database over newly executed payments.
- [ ] Prepare a concrete release evidence pack and obtain the business/operator go-live decision before switching live traffic.
- [ ] Monitor for an agreed period covering recurring execution, provider reconciliation and CPS returns—not only an arbitrary 24 hours. Retain the legacy system read-only until reconciliation and retention requirements are satisfied.

Exit gate: live workflows, monetary reconciliation and operational monitoring remain correct through the agreed observation period; recovery documentation is tested and the legacy dependency is retired deliberately.

## 4. First implementation batch

The next engineering batch should produce a secure, measurable baseline, not start with a complete portal rebuild.

| Order | Work item | Concrete result |
|---|---|---|
| 1 | Baseline Nx checks and working-tree inventory | Reproducible failure list and preserved current work. |
| 2 | Parity matrix and identity/data ownership decisions | Explicit release scope with no silently omitted legacy workflows. |
| 3 | Collect customer and bank-account authorization | Scoped queries/mutations and two-organization regression tests. |
| 4 | Extend isolation to bills, billers, organizations, payments and KYC | Consistent authorization across Collect. |
| 5 | Durable events and projection recovery | Demonstrated recovery from Redis outage and consumer restart. |
| 6 | First complete Collect portal journey | Implemented and verified 2026-10-13: authorized user signs in, selects an organization, views/creates a customer and bill, and sees event-driven payment state in a controlled test flow. |

Track each item with status, accountable owner, dependency, acceptance evidence and remaining blocker. Do not mark a phase complete from code presence, screenshots, schema tables or an HTTP 200 alone. Calendar estimates follow Phase 0 once failures, scope and provider constraints are known.

## 5. Release checklist

- [ ] Every required parity-matrix row is verified; retirements and exclusions are explicit.
- [ ] Cross-organization and merchant access tests pass.
- [ ] Payment/event retry and restart tests pass without duplicate financial execution.
- [ ] Required portals support complete operational journeys.
- [ ] Every enabled provider capability has dated acceptance evidence.
- [ ] Migration rehearsal reconciles and repeats safely.
- [ ] Release candidate builds and passes the applicable CI checks from a clean checkout.
- [ ] Deployment, cutover, monitoring and recovery procedures are rehearsed.
- [ ] Business/operator acceptance and cutover ownership are recorded.
