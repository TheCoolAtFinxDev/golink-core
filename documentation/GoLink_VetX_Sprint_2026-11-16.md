# VetX — External Testing Sprint

Date: 2026-11-16 (re-planned the same day against the VetX 2.0 specifications). Baseline: `7b5ab14` on `dev`. VetX runs as a test environment (see [Sandbox Runtime](GoLink_Sandbox_Runtime.md)) and is promoted to production with the Transact sandbox.

**Goal:** external organisations can sign up as test clients on `https://vetx.golink.co.ls`, integrate against the API, send their (synthetic) applicants through a hosted verification journey, and see document intelligence, screening and policy rules drive cases to a reviewable decision.

## Source specifications

In `documentation/vetx-2.0/` (both AI-drafted, reviewed here and adopted with the deviations listed below):

- *KYC/KYB System Description* v0.3: document intelligence (OCR/VLM extraction with evidence, MRZ and checksum validation, proceed/recapture/review/escalate routing), GoRules ZEN policy, case status model (Appendix B), event catalogue, KYB ownership and linked KYC cases.
- *Local PEP and Sanctions Screening System* draft 0.1: self-hosted yente over a local search index, official list ingestion with versioned releases, re-screening, analyst dispositions, no external screening calls, and no silent bypass on failure.

## Decisions

- **Hosted applicant journey is in scope** (signed, expiring per-case link; consent; guided capture; applicant corrections kept alongside extracted values).
- **Synthetic data only** during testing. Files encrypted at rest, purged after 30 days.
- **Extraction is VLM-first.** A vision-language model (open models via **Hugging Face** inference, behind a provider interface so the model/host can change) is the primary extractor, in the sandbox and in production. Local OCR (Tesseract) and MRZ parsing run alongside as automated cross-checks: MRZ check digits and OCR-vs-VLM agreement raise confidence or flag a field for review, they don't gate the VLM. Prompts are schema-constrained and document text is treated as untrusted input.
- **Lesotho first.** VetX (and Golink Remit, the Lesotho counterpart of MyZaca, as a future VetX client) runs in Lesotho. Initial document set: Lesotho national ID and passport, then South African ID and other SADC documents. Regulatory questions are worked through with the Central Bank of Lesotho as the product matures rather than gating development.
- **Screening: sanctions only for now** (OFAC, UN, UK, EU from the official files, converted by VetX — no OpenSanctions data licence needed). **PEP is reported as "not covered"** on every screening result until a source is licensed.
- **Screening runs on a bigger host**, and **VetX as a whole may move to another host.** VetX is therefore packaged as one self-contained Compose stack (API, portal, vision sidecar, yente, OpenSearch, its own Postgres option) with storage paths, URLs and peers configured, not assumed.
- **Rules:** GoRules ZEN (`@gorules/zen-engine`, MIT) evaluates versioned JDM decisions into a route + reason codes; VetX's orchestrator owns state transitions. No automated decline.
- **Review workspace is built in the VetX portal** behind an adapter seam. sochub (named in the spec) could not be verified and is not integrated.
- **Case status model** adopts the spec's Appendix B. Existing statuses are migrated, and Transact's KYB consumer is updated in the same package.
- No mailer yet: invite and verification links are returned to the caller or shown in the portal.

Every package is done when it is committed on `dev`, VetX build + typecheck + tests pass, the VetX database is migrated, VetX is restarted where it runs, and a smoke check for the package passes.

| WP | Title | Why | Status |
|---|---|---|---|
| V1 | Quality gates and health | vetx-portal typecheck broken since its first commit; only 5 API specs; no health/readiness endpoint | Done |
| V2 | Public-edge hardening | No rate limiting, security headers, CORS policy, pagination or idempotency; staff account on dev default password | Done |
| V3 | Portable stack and document intake | VetX can't move hosts cleanly; it only records a caller's `fileRef` | Planned |
| V4 | Document intelligence | Uploads are never inspected, classified or read | Planned |
| V5 | Checks, ZEN policy and case states | Nothing automated drives a case; status model is thinner than the spec's | Planned |
| V6 | Sanctions screening | No AML screening exists | Planned — needs the bigger host |
| V7 | Liveness and face match | Selfies are accepted unchecked | Planned |
| V8 | Hosted applicant journey | Applicants can't submit anything themselves | Planned |
| V9 | KYB entities, ownership and linked cases | Businesses are a JSON blob; directors/UBOs aren't modelled or verified | Planned |
| V10 | Review workspace and client self-service | Reviewers can't see evidence or dispositions; keys, webhooks, requirements and tiers are API-only | Planned |
| V11 | Sandbox triggers, docs and tester onboarding | Testers can't force outcomes; no integration guide | Planned |
| V12 | Go live for testers | Public hostname returns 502; target host, WSO2 redirect, backups and acceptance outstanding | Planned |

## V3 — Portable stack and document intake

- `deploy/vetx/compose.yaml`: vetx-api, vetx-portal, vetx-vision (later yente + OpenSearch), with an optional bundled Postgres. All secrets in one env file; every peer (Transact callback URL, public base URL, DB URL) configurable. Runbook for moving hosts: dump/restore `golink_vetx`, copy the document volume and master key, repoint DNS.
- Upload sessions (spec 10.1): `POST /kyc-cases/:id/documents/:type/upload-session` returns a short-lived, single-use, single-requirement upload URL; direct multipart upload for API callers too. `fileRef` path kept.
- Intake security (spec 5.2 stage 1): magic-byte allowlist (JPEG, PNG, PDF), size and page caps per document class, EXIF/metadata stripped from images, SHA-256, malware scan with ClamAV once on the larger host (until then, files are marked `scan: not_performed`, never "clean").
- Encrypted store: AES-256-GCM per file with a wrapped data key; master key from the env file; files only ever served through authenticated, audited, tenant-scoped downloads.
- `Document` record per spec 9.1 (hash, classification slot, quality slot, retention class). Retention classes (document image, biometric, extracted data, screening evidence, audit) with a purge job; 30 days for images and biometrics in the sandbox.
- Events: `document.accepted`, `document.rejected` (intake failure).

## V4 — Document intelligence

- vetx-vision sidecar (Python, OpenCV, Tesseract): preprocessing (edge detection, crop, de-skew), quality scoring (blur, glare, resolution, cropping) → RECAPTURE with an applicant-safe reason.
- VLM extraction (primary): classification (document family, issuing country, side) and field extraction to the Appendix A schema in one constrained call; Lesotho national ID and Lesotho passport first, then South African ID and other SADC documents.
- OCR with word boxes and MRZ parsing (TD1/TD3) with check digits as cross-checks; agreement raises confidence, disagreement flags the field; normalisation (ISO dates, country codes, names preserved with diacritics plus a transliteration).
- Validation (spec 5.5): chronology, expiry, MRZ checksums, visual-zone vs MRZ, extracted vs declared values.
- Output exactly per spec Appendix A (value, raw text, confidence, evidence region, validation, `null_reason`), stored as an immutable, versioned `ExtractionResult`; reprocessing creates a new one.
- VLM provider interface with a Hugging Face provider (model configurable); per-field model confidence recorded with model version.
- Events: `document.quality_failed`, `extraction.completed`.

## V5 — Checks, ZEN policy and case states

- `VerificationCheck` (spec 9.1) on a durable queue (claim + lease, bounded retries, poison isolation). Technical failures are explicit check states — never a pass or fail.
- ZEN JDM decision definitions stored and versioned per client (Golink default provided); input built from extraction, validation, screening, liveness and declarations; result = route + reason codes + definition version, recorded on the case.
- Case status model per Appendix B (DRAFT, COLLECTING, PROCESSING, ADDITIONAL_INFO_REQUIRED, REVIEW_REQUIRED, ESCALATED, APPROVED, DECLINED, UNABLE_TO_COMPLETE, EXPIRED). Data migration from today's statuses; Transact KYB mapping updated; old webhook event names kept alongside the new ones for one deprecation window.
- Events per spec 10.2 (`verification.completed`, `rules.evaluated`, `case.review_required`, `case.additional_info_required`, `case.decided`) with event id, case id, schema version and correlation id.

## V6 — Sanctions screening (bigger host)

- Converters from the official OFAC SDN + consolidated, UN SC consolidated, UK Sanctions List and EU FSF files to FollowTheMoney entities; raw snapshots, checksums and converter versions kept; release validated before activation.
- yente + single-node OpenSearch on the screening host, reachable only from vetx-api over a private link; no outbound runtime traffic.
- Screening orchestrator in vetx-api: screening events, party snapshots, candidate results, alerts, dispositions (false positive / confirmed / unresolved / escalated) with rationale, narrow suppressions with expiry.
- Re-screen on release activation and on material subject changes, without duplicate open alerts. Fail closed: yente down → screening `UNAVAILABLE`, case can't pass the screening gate.
- Every result states `pep: not_covered` until a PEP dataset is licensed.

## V7 — Liveness and face match

- In vetx-vision: one face, size/pose, sharpness and passive anti-spoof signals (moiré, texture, reflection, print edges) → liveness score; selfie-to-portrait face match against the identity document. Permissively licensed models only; model versions recorded.
- Advisory: below threshold → review, never auto-decline. Biometric artefacts in their own retention class.

## V8 — Hosted applicant journey

- Verification sessions: signed, expiring, revocable, single-case token; optional allowlisted `redirectUrl`.
- Mobile-first pages: consent (versioned text, timestamp, IP, user agent) → per-requirement guided capture with immediate quality feedback → selfie with live camera → review extracted fields with permitted corrections (both values kept; material mismatch is a review signal) → submit → done/redirect.
- Additional-information requests reopen only the items asked for.

## V9 — KYB entities, ownership and linked cases

- `BusinessEntity`, `AssociatedPerson` (director, signatory, shareholder, UBO), `OwnershipRelationship` (direct/indirect, percentage or unknown, control type, evidence) per spec 7.2 and 9.1. UBOs are never inferred from a director list.
- Linked KYC cases for required natural persons; KYB case waits on them. Discrepancies kept as separate source assertions and resolved by a reviewer with rationale.

## V10 — Review workspace and client self-service

- Review queues (my queue, ageing, SLA), case timeline, evidence viewer with extracted fields and source regions side by side, screening alerts and dispositions, reason-coded decisions, dual control for configured high-risk actions. Built behind a case-management adapter interface.
- Client self-service: API keys (prefix, last use, rotate), webhook endpoints and delivery log, requirements and tiers editor, ZEN policy version selection, create case + send verification link.

## V11 — Sandbox triggers, docs and tester onboarding

- Documented test values forcing each route and check outcome (recapture, MRZ fail, expired, screening hit, liveness fail, provider timeout), active only in the test environment.
- Public docs at `/docs`: quickstart, auth, upload sessions, webhooks and signature verification, statuses and reason codes, triggers, errors, rate limits; OpenAPI tidy-up and a Postman collection.
- Tester terms (synthetic data only) accepted on first sign-in; staff onboarding runbook.

## V12 — Go live for testers

- Stand VetX up on its target host from the V3 Compose stack; migrate `golink_vetx` and the document volume; Transact's `VETX_API_URL` and the VetX→Transact webhook URL repointed.
- NPM/DNS for `vetx.golink.co.ls` to the new host (today it forwards to the host gateway, which the firewall drops → 502); register `https://vetx.golink.co.ls/client/callback` on the "Golink VetX Client Portal" WSO2 application.
- Backups of the database, document volume and master key; purge job verified.
- Acceptance as a fresh test client on the public host, end to end on a phone.

## Open questions

| Question | Affects |
|---|---|
| Target host for VetX and for the screening stack (same box or two?) | V3, V6, V12 |
| Hugging Face access token and which open VLM to use | V4 |
| PEP dataset (deferred; results say "not covered") | V6 |
| Mailer for invites and verification links | V8, V11 |

## Running the VetX tests

Unit specs run with `npm exec nx -- test vetx-api`. Integration specs (`*.int.spec.ts`) use a real, disposable database and are skipped unless `VETX_TEST_DATABASE_URL` names a `*_test` database (the helper refuses anything else, because it truncates every table):

```bash
set -a; . apps/vetx-api/.env; set +a
export VETX_TEST_DATABASE_URL="${DATABASE_URL/golink_vetx/golink_vetx_test}"; unset DATABASE_URL
(cd apps/vetx-api && DATABASE_URL="$VETX_TEST_DATABASE_URL" npx prisma migrate deploy)
npm exec nx -- test vetx-api --skip-nx-cache
```
