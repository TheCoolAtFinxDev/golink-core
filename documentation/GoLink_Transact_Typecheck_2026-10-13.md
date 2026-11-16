# Transact typecheck recovery

Date: 2026-10-13. The current Transact API source now passes its Nx typecheck, test and production-build targets in the isolated validation workspace.

## Changes

- Corrected Prisma JSON write types in merchant configuration, payments, payouts, subscriptions and webhook creation. Copied nullable payment JSON uses `Prisma.JsonNull` explicitly; existing JSON object boundaries use Prisma's input object type. These annotations do not introduce new runtime validation or change stored object content.
- Used the existing transaction-type resolver before subscription and payout provider execution. Card 3DS execution explicitly identifies itself as `CARD_CIT`.
- Replaced the subscription cycle's invalid `typeof this` query type with Prisma's relation-aware subscription payload type.
- Corrected decorated type imports, DTO definite-assignment declarations, unused imports/properties and M-PESA HTTP error response types.
- Included the existing iVeri JSON codes file in both application and test TypeScript projects. Strictness checks remain enabled; no generated Prisma files were edited for this batch.
- Made the legacy direct subscription 3DS onboarding route explicitly unavailable. It previously required `PENDING`, which is absent from the subscription enum, so every valid subscription state was already rejected. Existing subscriptions still receive HTTP 422; missing records retain 404. The unreachable charging path was removed rather than assigning a different lifecycle state. A supported, authorized onboarding lifecycle remains separate work.

## Verification

Validation ran in `/tmp/golink-baseline-b8du4y89`, explicitly selected with `NX_WORKSPACE_ROOT_PATH`. Database-backed payment tests used disposable PostgreSQL 16 at local port 55439 with all 12 existing migrations applied. No live database, deployment or provider was used.

```sh
NX_WORKSPACE_ROOT_PATH=/tmp/golink-baseline-b8du4y89 \
NX_DAEMON=false NX_ISOLATE_PLUGINS=false \
TRANSACT_IDEMPOTENCY_TEST_DATABASE_URL='<dedicated disposable test URL>' \
npm exec nx -- run-many -t typecheck test build -p transact-api --parallel=1 --skipNxCache
```

| Check | Result |
|---|---|
| Transact typecheck and required dependency targets | Passed |
| Transact tests | 185 passed, 14 opt-in cases skipped |
| Production build | Passed; existing generated-Prisma source-map warning remains |
| Whitespace check for edited Transact source/config | Passed |

Nine new regression cases verify card/mobile subscription classification, wallet/business/bank payout classification, and rejection of the unsupported onboarding flow for all four existing subscription states. The run also includes the current workspace's provider tests and 24 PostgreSQL payment-consistency cases. Skipped durable-event/provider-sandbox cases were not certified by this run. Evidence: `/tmp/golink-types-final.log`; migration output: `/tmp/golink-types-migrations.log`.

The disposable database was removed after verification. Unrelated working-tree changes were preserved, including pre-existing generated-file whitespace that is outside this batch.

## Remaining work

Passing typecheck does not certify provider contracts or scheduler safety. Provider/gateway authentication configuration and sandbox acceptance remain required before portal payments. Subscription, payout, 3DS and refund concurrency/uncertain-outcome handling still require their dedicated execution-hardening work. This batch does not change their retry or completion policies, enable the portal payment button, or complete the platform-wide release checklist.
