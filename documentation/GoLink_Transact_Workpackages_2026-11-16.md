# Transact — Pending Work Packages

Date: 2026-11-16. Baseline: `63bb275` on `dev`, deployed to the sandbox (see [Sandbox Runtime](GoLink_Sandbox_Runtime.md)).

These packages gather the remaining Transact items from the [Completion Plan](GoLink_Completion_Plan.md), the merchant-portal work packages (WP2–WP6), the known payer-page gaps and the defects found while committing the baseline. Each package is developed, committed, built and deployed to the sandbox on its own. Items blocked on third parties are listed separately and are not developed.

Every package is done when: committed on `dev`, Transact build + typecheck + tests pass, sandbox migrated and restarted, and a sandbox smoke check for the package passes.

| WP | Title | Why | Status |
|---|---|---|---|
| T1 | Quality gates | transact-portal typecheck fails (TS5069) and 28 stock-theme specs fail on `HEAD`; `npm ci` needs `--legacy-peer-deps`, which isn't recorded anywhere | Done |
| T2 | Merchant webhook delivery hardening | Immediate send and the 30 s retry job can both deliver a new event; signature has no timestamp (replayable); no SSRF guard; no delivery log or redeliver | Done |
| T3 | Subscription scheduler robustness | A duplicate-cycle unique-key error aborts the rest of a run; a crash between creating a cycle and advancing `nextRunAt` leaves the subscription stuck | Done |
| T4 | Staff portal: merchant KYB | KYB exists only as API; staff need to see status, open a case, submit documents and re-sync from the merchant screen | Done |
| T5 | Merchant portal shell (merchant WP2) | No merchant-facing UI exists; WSO2 OIDC backend (WP1) is done | Done — live WSO2 login needs the sandbox redirect URI registered on the WSO2 app |
| T6 | Merchant portal: transactions and reporting (merchant WP3) | Merchants can't see their own payments without the API | Done |
| T7 | Merchant portal: webhooks and API keys (merchant WP4 + WP5) | Self-service for keys and endpoints; backend needs merchant-JWT-scoped routes | Done |
| T8 | Merchant portal: team management (merchant WP6) | Merchant admins can't invite or manage their own users | Done |
| T9 | Payer page gaps | EFT shows no bank instructions; mobile-money result doesn't poll; open-amount links take cents; pay form lacks branding | Done — EFT is a CPS debit, so the page now collects the payer's account + authorisation (it previously always failed) |
| T10 | Operational readiness | Swagger 200 is the only health signal; no readiness check for DB/Redis/SFTP or backlog metrics | Planned |

## T1 — Quality gates

- Fix the transact-portal `tsconfig` conflict (`emitDeclarationOnly` without `declaration`).
- Fix or remove the 28 generated "should create" specs for unused theme pages (missing imports/providers), keeping the specs for screens that are actually used.
- Record the `--legacy-peer-deps` requirement in `.npmrc` (the `@ng-bootstrap/ng-bootstrap` ↔ `@angular/localize` peer conflict), so `npm ci` works from a clean checkout.
- Acceptance: `nx run-many -t typecheck test build -p transact-api transact-portal domain-events` is green; `npm ci --dry-run` passes from a clean checkout.

## T2 — Merchant webhook delivery hardening

- Claim events before sending (`FOR UPDATE SKIP LOCKED` plus a lease), so the immediate send, the retry job and any second instance never deliver the same event twice.
- Timestamped signature `X-Golink-Signature: t=<unix>,v1=<hmac(secret, "<t>.<body>")>`. Keep the old `sha256=` header during a deprecation window so existing integrators don't break.
- Refuse private/loopback/link-local targets and redirects for merchant endpoints (re-checked per attempt).
- Merchant API: delivery log per endpoint and manual redeliver. Admin view for support.
- Acceptance: unit tests for claiming, signing and SSRF rejection; on the sandbox, a payment event is delivered exactly once to a test receiver with a valid signature.

## T3 — Subscription scheduler robustness

- Treat a duplicate-cycle unique-key violation as "already fired" instead of aborting the batch.
- When a cycle's instruction already exists, reconcile from it: advance `nextRunAt` if it succeeded, apply retry rules if it failed, leave it alone while it's pending.
- Overlapping runs or instances: the per-cycle unique idempotency key already means only one run can create (and charge) a cycle, and every schedule advance is conditional on the cycle's `nextRunAt`, so no explicit claim (or lock held across a provider call) is needed.
- Create the instruction and its first attempt atomically; treat a thrown provider call as an uncertain outcome (as core submission does), never as a failure to retry.
- Acceptance: unit tests for each branch; a stuck subscription advances after the fix; no double instruction under concurrent runs.

## T4 — Staff portal: merchant KYB

- Merchant detail screen gains a KYB panel: status, reason, decision date, VetX checklist with levels and document status, decision history.
- Actions (by permission): open a KYB case (entity type, tier, business details), submit a document reference, re-sync from VetX.
- Merchant list shows KYB status; merchants that can't take payments are flagged.
- Acceptance: build passes; on the sandbox, a staff user can open a case for a test merchant and see it approved after the VetX decision.

## T5–T8 — Merchant portal

As scoped in the merchant-portal work packages: a separate `/merchant/*` namespace and guard (never an extension of the staff `/portal/*`), WSO2-only login through the existing `/merchant-auth/*` endpoints, and visibility plus account admin only. PSP configuration stays staff-only.

- **T5** — login via WSO2 (authorize URL → callback → session), accept-invite page, merchant layout and guard, sign-out and expiry.
- **T6** — dashboard (volume, success rate, by rail) and payments list/detail with CSV export, backed by merchant-JWT-scoped endpoints.
- **T7** — API keys (prefix only, raw key shown once, generate and revoke) and webhook endpoints (register, list, delete, delivery log from T2).
- **T8** — team list, invite (link returned, since no mailer exists yet), role change, deactivate. ADMIN-only actions.
- Acceptance per package: backend endpoints scoped by merchant JWT with cross-merchant denial tests; portal builds; sandbox reachable at `/merchant`. Full WSO2 browser login needs a real user and is verified manually.

## T9 — Payer page gaps

- EFT: on a payment link EFT is a Nedbank CPS *debit* from the payer's account, and CPS rejects it without the payer's branch code and account number, which the form never asked for. So the form collects them with an explicit one-off debit authorisation, and the result explains the next debit run.
- M-PESA/EcoCash: the result page polls payment status until final, with a timeout message.
- Open-amount links: amount entered in major units (LSL), converted to minor units.
- Golink branding on the pay form itself.

## T10 — Operational readiness

- `GET /api/health/ready`: DB, Redis, CPS SFTP (when enabled), with per-dependency status, and no secrets in the output.
- `GET /api/admin/ops/summary`: stale pending payments, unresolved payments, outbox backlog, failed webhook deliveries, CPS files awaiting processing.

## Blocked on third parties (not developed)

| Item | Waiting on |
|---|---|
| iVeri acceptance (test cards, 3DS scenarios, refunds/recurring) | iVeri sandbox configuration and approved test scenarios |
| CPS bank acceptance (ACK/NACK, unpaid returns, settlement semantics) | Nedbank QA sample files and confirmation of accepted-vs-settled mapping |
| M-PESA / EcoCash re-validation | Working sandbox credentials (not in launch scope) |
| Payer email receipts, merchant invite emails | A mail provider decision |
| Production promotion (Transact + VetX) | The pending production steps: secret rotation, the firewall script, production CPS key |
