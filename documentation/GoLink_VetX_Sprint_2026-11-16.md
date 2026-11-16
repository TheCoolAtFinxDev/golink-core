# VetX — External Testing Sprint

Date: 2026-11-16. Baseline: `7b5ab14` on `dev`. VetX runs as a test environment in the sandbox (see [Sandbox Runtime](GoLink_Sandbox_Runtime.md)) and is promoted to production with the Transact sandbox.

**Goal:** external organisations can sign up as test clients on `https://vetx.golink.co.ls`, integrate against the API, send their (synthetic) applicants through a hosted verification page, and see automated checks drive cases to a decision.

## Decisions for this sprint

- **Hosted verification flow is in scope.** Each case can issue a signed, expiring link (`collectionFlowUrl`). The applicant gives consent and uploads documents and a selfie on a mobile-first page.
- **Synthetic data only.** Tester terms and a banner on every screen say no real identity documents. Files are still encrypted at rest and purged automatically after 30 days.
- **Automated checks are in-house** (the build-vs-buy decision from August stands): sanctions/PEP screening, document quality, passive liveness (OpenCV), and deterministic sandbox outcome triggers.
- VetX owns document storage from now on. A caller-supplied `fileRef` stays supported for integrators who keep files themselves.
- No mailer yet: invite and verification links are returned to the caller or shown in the portal.

Every package is done when it is committed on `dev`, VetX build + typecheck + tests pass, the `golink_vetx` database is migrated, the sandbox containers are restarted, and a sandbox smoke check for the package passes.

| WP | Title | Why | Status |
|---|---|---|---|
| V1 | Quality gates and health | vetx-portal typecheck broken since its first commit; only 5 API specs; no health/readiness endpoint | Done |
| V2 | Public-edge hardening | No rate limiting, security headers, CORS policy, pagination or idempotency; staff account on dev default password | Done — staff password rotation is a user action (see Sandbox Runtime) |
| V3 | Document storage | VetX only records a caller's `fileRef`; testers need real uploads | Planned |
| V4 | Check framework and document quality | Nothing automated touches a case; uploads are never inspected | Planned |
| V5 | Sanctions/PEP screening | No AML screening exists | Planned |
| V6 | Passive liveness | Selfies are accepted unchecked | Planned |
| V7 | Sandbox outcome triggers | Testers can't deterministically reach every outcome and webhook | Planned |
| V8 | Hosted verification flow | Applicants have no way to submit anything themselves | Planned |
| V9 | Client portal self-service | Keys, webhooks, requirements and tiers are API-only; portal can't create cases or show checks | Planned |
| V10 | Developer docs and tester onboarding | No integration guide, webhook verification guide or test-value reference | Planned |
| V11 | Go live for testers | Public hostname returns 502; WSO2 redirect, backups, purge job and end-to-end acceptance outstanding | Planned |

Module documents from the business side may reshape V4–V8; they are folded in when received.

## V1 — Quality gates and health

- Fix the vetx-portal `tsconfig` (TS5069 inferred target, missing `dom` lib) and add an explicit `noEmit` typecheck target, as T1 did for transact-portal.
- Unit tests for case creation/checklist seeding, decisions, tier changes, document review, webhook enqueueing and tenant isolation.
- `GET /api/health/live` and `/api/health/ready` (database required → 503), matching Transact's T10 shape.
- Acceptance: `nx run-many -t build typecheck test -p vetx-api vetx-portal vetx-client` is green from a clean checkout.

## V2 — Public-edge hardening

- `helmet`, explicit CORS allowlist (portal origin only), JSON body limit.
- Rate limits: per-IP on staff login, client OIDC callback and invite acceptance; per-client on API-key routes; `429` with `Retry-After`.
- Staff login lockout after repeated failures; rotate the staff admin password off the dev default; refuse to start in sandbox/production with a seeded default password.
- Cursor pagination on every list endpoint (cases, admin cases, deliveries).
- `Idempotency-Key` on `POST /kyc-cases` (same key + same body → same case; different body → 409).
- One error shape (`{ error: { code, message, requestId } }`), `X-Request-Id` on every response, no stack traces or Prisma messages leaked.
- Access audit log: who read or changed which case (client API, client user, staff).

## V3 — Document storage

- Multipart upload `POST /kyc-cases/:id/documents/:type/file` (API key and client portal), plus the existing `fileRef` path.
- Allowlist by magic bytes (JPEG, PNG, PDF; HEIC converted), size cap, page cap for PDFs, SHA-256 recorded.
- AES-256-GCM encryption at rest on a dedicated volume, per-file data key wrapped by a master key from the env file. Files are never served from a static path.
- Download through an authenticated, tenant-scoped endpoint; staff downloads audited.
- Retention: files and applicant PII purged 30 days after a case closes (sandbox setting), case shell and decision history kept.

## V4 — Check framework and document quality

- `CaseCheck` model: type, status (PENDING/RUNNING/PASSED/FAILED/REVIEW/ERROR), score, structured result, engine version. Checks run from a durable queue (same claim-and-lease pattern as webhook delivery), never inline in a request.
- Case roll-up: all blocking checks passed → case ready for decision (optional per-client auto-approve); any FAILED/REVIEW → `MANUAL_REVIEW`. Automated decisions recorded with `actorType: SYSTEM`.
- Webhooks: `kyc_case.check_completed`, `kyc_case.review_required`.
- Document quality engine: resolution, blur (variance of Laplacian), glare/over-exposure, document edge detection, PDF readability. Runs in a `vetx-vision` sidecar (Python + OpenCV) that V6 shares.

## V5 — Sanctions/PEP screening

- Local screening database fed from UN Security Council consolidated list, OFAC SDN and EU consolidated financial sanctions; daily scheduled refresh with list version and source checksum recorded.
- PEP source to be confirmed (open PEP data is thin and often licensed for non-commercial use only; see Open questions).
- Matching: name normalisation (diacritics, transliteration, token order), Jaro-Winkler plus token-set scoring, date-of-birth and nationality as tie-breakers; configurable threshold per client.
- Screens individuals, and businesses plus their named directors/UBOs. A hit puts the case into review with the matched entries; a staff or client reviewer marks each hit as a true match or a false positive.
- On-demand rescreen endpoint; ongoing monitoring (rescreen approved subjects when lists change) is left for later.

## V6 — Passive liveness

- On the selfie: exactly one face, face size and pose, sharpness, and anti-spoof signals (screen moiré, colour/texture, reflection, print edges) combined into a liveness score.
- Selfie-to-ID face match against the portrait on the identity document (OpenCV DNN face detector + embedding model with a permissive licence).
- Results are advisory in this sprint: below threshold → review, never auto-reject. Thresholds and model versions recorded on each check.
- The hosted flow (V8) captures the selfie with camera guidance (no gallery upload for SELFIE).

## V7 — Sandbox outcome triggers

- In the test environment only, documented magic values force outcomes: e.g. a subject surname or document filename steering screening hit / no hit, quality fail, liveness fail, check error and timeout.
- Real engines still run on everything else, so testers see genuine behaviour too.
- Guarded by the environment: triggers are compiled out of the decision path when `NODE_ENV=production`.

## V8 — Hosted verification flow

- `POST /kyc-cases/:id/verification-link` → single-case, signed, expiring token (default 7 days, revocable); stored hashed; sets `collectionFlowUrl`. Optional `redirectUrl` (https, allowlisted per client).
- Public, token-scoped API `/api/verify/:token/*`: case summary (no other tenant data), consent capture (text version, timestamp, IP, user agent), document upload per checklist item, selfie capture, submit.
- Mobile-first Angular pages at `/verify/:token`: welcome and consent → one step per required document → selfie with live camera → review and submit → done/redirect. Client name shown; Golink VetX branding.
- Webhooks: `kyc_case.applicant_started`, `kyc_case.applicant_submitted`.

## V9 — Client portal self-service

- API keys: see prefix and last use, rotate (raw key shown once). ADMIN only.
- Webhook endpoints: register, test, disable, delivery log, redeliver.
- Requirements and tiers editor (levels per tier).
- Cases: create, send verification link, view documents (in-app viewer), check results, screening hits review, decision with reason.
- Staff side: client detail shows usage, recent errors and webhook health; staff can suspend a client.

## V10 — Developer docs and tester onboarding

- Public docs at `/docs`: quickstart (key → create case → hosted link → webhook → decision), authentication, webhook signature verification (with `verifyVetxWebhook` from `libs/vetx-client` and a language-neutral example), checklists and tiers, checks and statuses, sandbox trigger reference, error codes, rate limits.
- OpenAPI tidied: tags, examples, error schemas; downloadable JSON plus a Postman collection.
- Tester onboarding runbook for staff: provision client → bootstrap invite → testers sign in via Golink Identity.
- Tester terms (synthetic data only, no SLA, data purged) accepted on first portal sign-in and recorded.

## V11 — Go live for testers

- Point the NPM host for `vetx.golink.co.ls` at `vetx-portal-sandbox:4203` (it currently forwards to the host gateway, which the firewall drops → 502).
- Register `https://vetx.golink.co.ls/client/callback` on the "Golink VetX Client Portal" WSO2 application (user action, as with Transact's sandbox merchant callback).
- Encrypted file volume and `golink_vetx` included in backups; purge job verified on a fixture case.
- Acceptance run on the public host as a fresh test client: sign in, create a key, register a webhook, create a case, complete the hosted flow on a phone, see checks and the decision webhook arrive with a valid signature.

## Open questions

| Question | Affects |
|---|---|
| PEP data source and licence (OpenSanctions is free only for non-commercial use; commercial use needs a licence) | V5 |
| Business module documents still to come | V4–V8 |
| Mailer for invites and verification links (currently links are returned, not emailed) | V8, V10 |

## Running the VetX tests

Unit specs run with `npm exec nx -- test vetx-api`. Integration specs (`*.int.spec.ts`) use a real, disposable database and are skipped unless `VETX_TEST_DATABASE_URL` names a `*_test` database (the helper refuses anything else, because it truncates every table):

```bash
set -a; . apps/vetx-api/.env; set +a
export VETX_TEST_DATABASE_URL="${DATABASE_URL/golink_vetx/golink_vetx_test}"; unset DATABASE_URL
(cd apps/vetx-api && DATABASE_URL="$VETX_TEST_DATABASE_URL" npx prisma migrate deploy)
npm exec nx -- test vetx-api --skip-nx-cache
```
