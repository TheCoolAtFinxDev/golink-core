# GoLink payment execution idempotency

Date: 2026-10-13. Scope: core Transact submission and result handling. Implemented in the working tree; not deployed. Existing unrelated work was preserved.

## Behavior and compatibility

- Submission requires a nonblank idempotency key and a positive safe-integer minor-unit amount. The database reserves the instruction, splits and first execution in one transaction before provider dispatch. Only the successful reservation calls the provider.
- Reusing the same key and persisted business intent returns the current payment state, including while processing. Different intent returns HTTP 409. JSON object ordering and split ordering do not affect comparison. Raw card and OTP authentication values are excluded from the comparison and are not retained for replay; a reused key never initiates a replacement charge.
- Interrupted provider execution remains PROCESSING with a PENDING execution. Network exception handling was changed in C-Pay, M-PESA, EcoCash and iVeri financial request paths. Explicit provider business rejection remains a failure. This is conservative uncertainty handling, not proof of every provider's response semantics.
- The retry endpoint now rejects re-execution with HTTP 409, including historical failed instructions. Cancellation rejects any attempted instruction. Consumers must reconcile the original request before considering a new key; generating a new key to bypass uncertainty can duplicate a charge.
- OTP confirmation durably claims one execution before dispatch, under the same payment lock used for completion. Duplicate confirmation returns 409, including after service recreation. A crash after this claim requires reconciliation; the claim does not automatically expire. The OTP itself is not stored in that claim.
- Submit, OTP, supported callbacks and polling share transactional finalization. The first terminal result wins; stale attempts and later pending or contradictory results cannot overwrite it. Execution state, instruction state, durable status events and split credit reservations commit together. Split credits are recorded once; this does not execute their payout.
- Polling no longer marks a payment failed solely because 24 hours elapsed. Provider query errors leave it unresolved. Payments without a usable provider reference require operational reconciliation and are never automatically resent.
- Core execution request payloads now retain only payment ID, amount and currency rather than provider credentials or card details. Existing historical payloads are not scrubbed by this change.
- Webhook dispatch failure does not invalidate a committed core payment result. HTTP webhook delivery is still best effort and needs a durable recovery path.
- Pending refunds now remain PROCESSING and block a subsequent sequential refund. Concurrent refund creation and other refund failure windows are not fully covered by the core submission guarantee.

## Database migrations

Fresh-database verification exposed two schema definitions already used by the application but missing from its migration history:

1. `20261013060000_payment_split_table`: creates `SplitStatus`, `PaymentSplit`, indexes and foreign keys.
2. `20261013061000_payment_rails`: adds CPAY and PAYSLIP to `PspRail`.

All 12 Transact migrations applied on a disposable PostgreSQL 16 database. Before applying to an existing environment, inspect migration history and schema drift. In particular, environments where `PaymentSplit` was created outside migrations need a reviewed baseline; the table migration intentionally fails instead of silently accepting an unknown existing definition. No live migration was applied.

## Verification

Validation ran from `/tmp/golink-baseline-b8du4y89`, with `NX_WORKSPACE_ROOT_PATH` explicitly set to that snapshot, `NX_DAEMON=false` and `NX_ISOLATE_PLUGINS=false`. PostgreSQL was disposable, bound to local port 55439, and providers/webhooks were mocked. No external payment was attempted.

```sh
NX_WORKSPACE_ROOT_PATH=/tmp/golink-baseline-b8du4y89 \
NX_DAEMON=false NX_ISOLATE_PLUGINS=false \
TRANSACT_IDEMPOTENCY_TEST_DATABASE_URL='<dedicated local test database URL>' \
npm exec nx -- run-many -t test typecheck build -p transact-api --parallel=1 --skipNxCache
```

The integration suite refuses database URLs outside its dedicated local host, port and database name. It truncates that test database; never point it at application data.

| Check | Result |
|---|---|
| Transact tests | 56 passed; 7 opt-in durable-event tests skipped |
| New real-database cases | 13 passed |
| Production build | Passed with one existing webpack warning |
| Typecheck | Failed; no new source-file/error-code pairs compared with the prior durable-events validation log |
| Migration deployment | All 12 applied; subsequent deployment reported no pending migrations |

The 13 cases cover 20 simultaneous identical submissions, canonical replay and changed intent, competing payloads, reservation rollback, thrown provider execution with service recreation, a crash simulated by failure after provider success, webhook failure, duplicate and contradictory callbacks, finalization rollback including outbox and splits, overdue polling with provider query failure, concurrent/interrupted OTP confirmation, unresolved refund blocking and request payload minimization. The existing C-Pay test now verifies that an HTTP 504 is unresolved. Service recreation and injected failures are deterministic simulations; a deployed multi-process kill/restart rehearsal remains necessary.

Detailed local output: `/tmp/golink-idempotency-verified.log`. Existing typecheck failures include Prisma JSON typing, decorated type imports, subscription/payout/3DS execution parameters and iVeri JSON inclusion. The overall Nx command exits unsuccessfully because typecheck remains failing.

## Remaining gates and next batch

1. Authenticate provider callbacks and validate trusted payment/merchant/rail correlation. Current public callbacks must not be treated as verified financial evidence merely because finalization is idempotent.
2. Provide controlled reconciliation and operator visibility for unresolved payments, especially those without provider references. Define handling of reversals and corrections after a terminal result.
3. Extend reservation and restart guarantees to subscriptions, payouts, CPS, 3DS, administrative creation and concurrent refunds. This report does not certify those execution paths.
4. Make outbound webhook delivery durable, with observable retries and replay.
5. Verify provider-specific timeout, rejection, callback and status-query contracts in approved sandboxes; complete the remaining typecheck and release checks.

The next concrete batch is callback authentication/correlation and reconciliation design. Portal payment initiation remains unavailable until these gates are addressed; the existing customer, bill and payment-history journey remains the verified portal scope.

## Follow-up batch

Callback authentication, provider-query reconciliation, an admin queue and audited operator queries are implemented in the [sixth-batch report](GoLink_Callback_Reconciliation_2026-10-13.md). Its deployment prerequisites and remaining provider acceptance gates supersede the next-batch recommendation above.
