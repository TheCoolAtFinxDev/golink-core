# GoLink callback authentication and reconciliation

Implemented 2026-10-13 in the working tree. No deployment, live migration, provider call or credential change was performed.

## Changed 2026-12-04: callbacks no longer need GoLink credentials

The credential check described below (`PSP_CALLBACK_CREDENTIALS`, `X-Callback-Merchant-Id`, `X-Callback-Key`) has been removed. C-Pay, M-PESA and EcoCash cannot send those headers, no verifying gateway was ever put in front of them, and the variable was never set, so every real provider callback would have been rejected with 401. C-Pay UAT on 3–4 December 2026 found no provider callback had reached the sandbox at all.

What stays the same: a callback is only a prompt to query provider status. Its claimed status, amount and merchant are never evidence; the payment is settled only by GoLink's own status lookup, through the same transactional path as the poller and operator reconciliation.

What changed:

- Any caller may post to `/api/psp/{mpesa,ecocash,cpay}/callback`. The payment is found by rail and provider reference alone (C-Pay also accepts `CPayTransactionId`/`ExtTransactionId`).
- Malformed bodies and references still get HTTP 400. Unknown, ambiguous and superseded references get the normal acknowledgement (HTTP 200, M-PESA shape on the M-PESA route) and trigger no lookup, so the route cannot be used to probe which references exist.
- A callback triggers at most one status lookup per payment attempt every 10 seconds (in-process), so replayed or forged callbacks cannot flood a provider.
- The worst a forged callback can do is make a real payment's status lookup happen early.

Sections below about the credential contract are kept for history.

## Implemented behavior

The MPESA, ECOCASH and CPAY callback routes authenticate a credential scoped to both merchant and rail before accessing payment records. Missing, malformed, ambiguous or incorrect credential configuration fails closed with HTTP 401.

After authentication, callback references must identify exactly one execution belonging to the authenticated merchant and route's rail. Unknown or ambiguous references and superseded attempts return 409; malformed bodies/references return 400. Multiple reference fields are treated as lookup aliases; if they identify multiple executions, the callback is rejected. An unmatched alias does not establish a new financial reference.

A callback is only a prompt to query provider status. Its success/failure fields, amounts and merchant claims never finalize a payment. The query uses the stored execution reference and its associated merchant PSP configuration, with explicit merchant/rail checks. Finalization preserves the original query reference even if the provider returns a separate transaction ID. Reconciliation, polling and callbacks use the same transactional completion path, so concurrent results cannot repeat split settlement or overwrite an existing terminal state.

Only MPESA, ECOCASH and CPAY status lookups are supported by this reconciliation path. It never invokes execute, refund, OTP confirmation or retry. Refund records are excluded because their status-query semantics require separate verification. Provider errors, pending/unknown results, missing references, inactive/mismatched configuration and unsupported rails leave the payment unresolved.

Explicit provider base URLs must use HTTPS. C-Pay now verifies TLS certificates; a private UAT CA must be installed through `NODE_EXTRA_CA_CERTS` rather than disabling verification.

## Callback deployment contract

Set `PSP_CALLBACK_CREDENTIALS` to a JSON array in the secret store:

```json
[
  {
    "rail": "CPAY",
    "merchantId": "<merchant-id>",
    "key": "<unique-random-secret-at-least-32-characters>"
  }
]
```

Each merchant/rail pair must appear exactly once. Use independently generated secrets, 32–512 characters long. The callback request must carry `X-Callback-Merchant-Id` and `X-Callback-Key` over TLS. Do not put secrets in URLs, log headers, or commit real values. Rotation requires coordinating the sender and application configuration; overlapping keys are not implemented.

This is a GoLink ingress contract, **not a claim that these PSPs natively support these headers**. Configure a provider that supports them, or a gateway that first verifies the provider's documented authentication and then forwards the credential. An unauthenticated public proxy that blindly adds the headers is not acceptable. Native signature/certificate adapters and provider acceptance evidence remain deployment prerequisites where required. Existing unauthenticated callbacks will be rejected after deployment until this integration is configured.

Valid notifications return HTTP 200 (including the M-PESA acknowledgement shape) after checking status. A pending or unavailable provider query may still receive 200; the periodic poller and operator queue provide subsequent recovery. This is not a durable callback inbox. A crash before completion relies on callback retries or later reconciliation. Callback replay can repeat status queries, but cannot cause another financial execution. Production ingress rate limits remain an operational requirement.

## Operator workflow

1. With an admin JWT and `payments.read`, call `GET /api/admin/payments/reconciliation?limit=100&offset=0`. The queue lists attempted PENDING/PROCESSING instructions, oldest first. Limit is 1–500; offset must be a nonnegative integer. Results expose payment identifiers, merchant, rail, amount/currency, timestamps and latest execution reference/status, excluding request/response payloads and provider credentials. Unattempted pending split credits are excluded.
2. With `payments.reconcile`, call `POST /api/admin/payments/:id/reconcile`. No caller-supplied outcome, replacement reference or payment payload is accepted. An `ApiLog` record retains actor, payment ID and action before the provider query; failure to write that audit prevents the query. Completion records the structured result and duration. If the process dies, the initial 202 audit entry remains for investigation.
3. Inspect the returned `{ id, status, reason }`:

| Reason | Operator action |
|---|---|
| `RESOLVED`, `UNCHANGED`, `ALREADY_TERMINAL` | Review the recorded payment state; do not resend it. |
| `PROVIDER_UNRESOLVED`, `PROVIDER_UNAVAILABLE` | Leave unresolved and repeat the status query later; inspect provider availability. Some adapters normalize transport errors to an unresolved result. |
| `MISSING_PROVIDER_REFERENCE` | Investigate using the original payment ID and provider records. No reference-injection or manual status override is supplied here. |
| `INACTIVE_PROVIDER_CONFIG`, `PROVIDER_CONFIG_MISMATCH`, `RAIL_MISMATCH`, `INSECURE_PROVIDER_URL` | Correct configuration/data through the separately authorized process before querying again. |
| `UNSUPPORTED_RAIL`, `MANUAL_REVIEW_REQUIRED` | Use the rail/refund-specific investigation process; do not apply collection results. |
| `RESOLVED_WEBHOOK_RECOVERY_REQUIRED` | Financial state committed; investigate outbound notification recovery separately. |

Unknown payment IDs return 404. Existing admin RBAC bootstrap registers the new permission for OWNER, ADMIN and OPERATOR; VIEWER retains read-only queue access. Custom roles need an explicit permission assignment. This is a provider status query permission, not permission to force a financial outcome. The new workflow is API-based; an operator portal screen is not included.

For missing references or disputed terminal results, record the investigation and obtain provider evidence before any separately authorized action. Do not create a new idempotency key as a workaround. Reversals, financial corrections, durable outbound webhook recovery and a formal manual-adjustment approval flow remain separate work.

## Verification

Validation used the isolated source snapshot `/tmp/golink-baseline-b8du4y89`, explicitly selected via `NX_WORKSPACE_ROOT_PATH`, and a fresh disposable PostgreSQL 16 database at local port 55439. All 12 existing migrations applied. No new migration is required by this batch. Providers and outbound webhooks were mocked.

```sh
NX_WORKSPACE_ROOT_PATH=/tmp/golink-baseline-b8du4y89 \
NX_DAEMON=false NX_ISOLATE_PLUGINS=false \
TRANSACT_IDEMPOTENCY_TEST_DATABASE_URL='<dedicated local test database URL>' \
npm exec nx -- run-many -t test typecheck build -p transact-api --parallel=1 --skipNxCache
```

The database suite truncates its dedicated test database; its URL guard requires localhost/127.0.0.1, port 55439 and database `golink_idempotency_test`.

- 84 tests passed, including 24 PostgreSQL cases, 11 callback credential cases and six HTTP boundary cases. Seven opt-in durable-event cases were skipped.
- Coverage includes forged credentials, rail/merchant mismatch, malformed and ambiguous references, stale attempts, untrusted callback status, all three callback routes, simultaneous callback/poller/operator completion, missing references, audit failure, provider outage, inactive configuration and permission denial.
- HTTP tests use real Nest routing and the real permission guard, with a test principal replacing JWT authentication. They do not retest production JWT verification.
- Production build passed with the existing generated-Prisma source-map warning.
- Typecheck still fails. Comparison against the preceding idempotency validation found no new source-file/error-code pairs; it is not a claim that the repository typechecks cleanly.
- Local evidence: `/tmp/golink-callback-verified.log`.

## Next gates

Configure and verify provider/gateway callback authentication, then capture sandbox evidence that each enabled provider status endpoint reports the correct transaction, merchant, amount/currency and final state, including old payments, failed lookups and refunds. Current adapter status interpretations were reused, not independently certified in this batch. In particular, callback trust no longer compensates for an unavailable or incomplete status API: such payments stay unresolved.

Portal payment initiation remains unavailable. Provider acceptance, other execution paths (subscriptions, payouts, CPS, 3DS and concurrent refunds), durable outbound notification recovery, typecheck cleanup and the remaining release checklist are still open.
