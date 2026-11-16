# Durable domain events — 2026-09-29

Implemented in the working tree; **not deployed**. Existing unrelated changes are preserved. This completes the durable-event implementation batch, not all of Phase 2 or production readiness.

## Behavior

Both APIs now retain events in PostgreSQL before attempting Redis delivery. Database triggers insert an outbox snapshot in the same transaction as each Transact `PaymentInstruction` insert/update or Collect `BillerCollectionRailConfig` insert/update. A failed transaction retains neither the business change nor its event. This covers payment writes from ordinary requests, polling, subscriptions, 3DS, CPS and payouts without requiring each path to remember a publish call.

Each snapshot has a stable event ID and a monotonically increasing source-row version. Payment snapshots include amount in minor units, currency, bill association, creation time and current status, so a status update arriving before creation can build the projection. The bill comes from payment metadata, falling back to the subscription. Existing two-decimal payment amount semantics are retained.

`OutboxRelay` uses transaction row locks with `SKIP LOCKED`. Failed publication retains the row with exponential retry delay capped at 60 seconds. If Redis accepts a message but the database transaction fails, redelivery uses the original event ID. Delivery is at least once; receipts make committed projection effects idempotent.

Consumers use unique worker identities, create new groups at stream position `0`, and reclaim idle pending messages with `XAUTOCLAIM` (Redis 6.2 or later). A message gets five failed processing attempts before its original fields and a safe error category remain in `DomainEventFailure` as a dead letter. Database failure while recording that failure leaves the Redis message pending. ACK happens after the projection transaction commits, or after a dead letter is durably recorded.

Receipts, ordering cursors and domain changes commit together. Per-payment locks serialize competing updates, and bill locks serialize aggregate recalculation across different payments. Lower versions cannot overwrite higher versions; duplicate event IDs do not reapply effects. Legacy unversioned messages use timestamps and cannot override a versioned snapshot. A legacy status without enough data waits for creation/recovery rather than creating a partial projection.

Collect recalculates bill status from successful payments in the bill's currency. Returns/failures remove previously successful amounts; canceled/expired bill lifecycle states are preserved. Missing bills and currency mismatches retry and become inspectable dead letters. Transact applies biller configuration transactionally, validates active BANK configuration before creating merchant records, and can disable EFT configuration without requiring credentials.

Provider reference/failure details supplied by existing payment paths enrich the source row in a separate update, queuing a newer snapshot. The primary payment status is already durable. An enrichment failure logs a fixed message and cannot change the provider outcome; optional details may need reconciliation. No payment/provider execution or merchant HTTP webhook delivery is made transactional by this change.

## Schema and rollout

Both services have `20260929090000_durable_domain_events/migration.sql`, adding outbox, receipt, cursor and failure tables. Transact adds payment event version/outcome fields; Collect adds a rail-config event version. Generated clients are refreshed. Do not use `db push` in place of migrations: it does not install these triggers.

Before a controlled release:

1. Review existing migration history/schema drift, back up each database, and rehearse on restored data. This change was tested on fresh disposable databases, not production data volumes.
2. Pause the old API/consumer processes and scheduled writers under the release runbook. Avoid old and new consumers sharing a group during the transition. These workers currently start with their API modules; there is no separate consumer-only deployment switch.
3. Apply each API's reviewed migration chain to its own database. Deploy matching generated clients, shared domain-events build and API artifacts. The new workers deliberately fail startup if their event tables are missing.
4. Start both updated APIs with the intended Redis endpoint, persistence and access controls. A Redis outage may delay delivery but does not discard committed source events. Confirm relay progress, pending recovery and dead-letter visibility before restoring normal traffic/schedules.
5. Queue authoritative snapshots in bounded batches for existing rail configurations and payments; inspect exceptions and reconcile destination state. New groups read retained history, but existing groups are not rewound and previously lost/trimmed history cannot be recovered from Redis alone.
6. Compare source and destination counts, payment IDs, statuses, amounts/currencies, bill associations and bill totals. Investigate unmatched records before accepting cutover. Automated cross-service discrepancy reporting remains open.

Rollback must retain the additive tables and queued events. Restoring old binaries also restores their delivery limitations; stop competing consumers and plan a forward recovery/backfill. Do not delete receipts/cursors or restore an old database over newly executed payments.

## Operator recovery

Run from a release checkout with generated Prisma clients and a built `@golink-suite/domain-events` package. `scripts/domain-events.cjs` requires an explicit `DATABASE_URL` and does not load `.env`. Obtain the correct URL through the operator's normal secret handling; do not paste it into logs.

Queue a bounded batch of current source snapshots (default 100, maximum 1000):

```sh
node scripts/domain-events.cjs snapshot transact-api '' 100
node scripts/domain-events.cjs snapshot collect-api '' 100
```

Use the returned `after` ID as the next invocation's second positional argument, and continue until `queued` is zero. Use each service's own database. Snapshot generation only advances the trigger-owned event version: it does not execute PSP calls, dispatch HTTP webhooks or change payment status/schedules. A full scan is not a consistent database snapshot under concurrent creation; use a controlled reconciliation window or repeat scans and comparisons. It cannot repair destination-only orphan records or deleted source rows automatically.

After fixing a dead letter's cause, queue its original event through the receiving service's outbox:

```sh
node scripts/domain-events.cjs replay collect-api golink.transact.events '<redis-message-id>'
node scripts/domain-events.cjs replay transact-api golink.collect.events '<redis-message-id>'
```

Replay preserves event identity/version; an already applied or superseded event is safe to deliver again. A malformed envelope cannot be replayed blindly: repair the source and queue a fresh snapshot. `replayedAt` means queued for retry, not successfully processed. Historical failure rows are retained even if a later retry succeeds; inspect the event receipt/current projection when resolving incidents.

## Monitoring and retention

Run in each service database:

```sql
SELECT count(*) AS pending, min("createdAt") AS oldest_pending,
       max(attempts) AS maximum_attempts
FROM "DomainEventOutbox" WHERE "publishedAt" IS NULL;

SELECT stream, "messageId", attempts, "lastError", "failedAt", "deadAt", "replayedAt"
FROM "DomainEventFailure" ORDER BY "failedAt" DESC;
```

Use Redis `XPENDING`/`XINFO GROUPS` for `golink.transact.events` group `collect-api` and `golink.collect.events` group `transact-api`. Alert on backlog age/growth, repeated relay failures and dead letters. Automatic alert wiring and retention jobs remain open.

This implementation does not trim streams or delete published outbox rows, receipts, cursors or failure records. Establish retention only after agreeing the recovery window; trimming pending entries loses the stream copy. Redis persistence loss after publication requires source snapshot reconciliation. Outbox/failure payloads can contain bank configuration: restrict database/operator access and backups, and do not dump payloads into application logs.

## Validation

Validation ran in an isolated source/build copy, using disposable PostgreSQL 16 and Redis 7 on ports 55439/56379. No live database migration, provider request, service restart or deployment was performed.

- Both complete migration chains deploy successfully to fresh test databases.
- Collect: build and typecheck pass; 92 tests pass, including authorization and real PostgreSQL/Redis recovery cases.
- Transact: build passes; 50 tests pass, including payment-trigger atomicity, snapshot generation, outcome enrichment, configuration deduplication/ordering and abandoned-worker recovery.
- Shared domain-events build/typecheck pass.
- Transact typecheck remains blocked by pre-existing errors in payment/provider/controller code. No diagnostics remain in the new event transport/consumer/tests. The final log is `/tmp/golink-events-final.log` (local evidence, not a checked-in artifact).
- Tests inject Redis outage, Redis acceptance followed by publisher transaction rollback, ACK loss, processing transaction rollback, abandoned consumers, malformed events, missing bills, currency mismatch, legacy ordering, concurrent bill totals and dead-letter replay.
- Recovery CLI argument/bootstrap paths were smoke-tested against disposable databases; nonempty snapshot behavior and replay effects are covered by integration tests.

Integration suites are deliberately opt-in. Use `COLLECT_AUTHZ_TEST_DATABASE_URL` for a local `golink_authz_test` database; `COLLECT_EVENT_TEST_DATABASE_URL` for local `golink_events_collect_test` with `EVENT_TEST_REDIS_URL=redis://localhost:56379/13`; and `TRANSACT_EVENT_TEST_DATABASE_URL` for local `golink_events_transact_test` with `TRANSACT_EVENT_TEST_REDIS_URL=redis://localhost:56379/14`. Apply migrations first. These suites truncate their dedicated tables/Redis database and enforce local test database names. Ordinary tests without those variables skip integration suites.

With those test-only variables set:

```sh
NX_DAEMON=false npm exec nx -- run-many -t build typecheck test -p collect-api transact-api --parallel=1 --skipNxCache
```

## Remaining scope

Payment request idempotency under concurrency/ambiguous provider timeouts, subscription/CPS execution deduplication, outbound webhook recovery, automated discrepancy reporting, hard-delete propagation, biller-profile changes without rail-config writes, capacity/retention tuning and deployment rehearsal remain separate work. BANK/EFT mapping is preserved; this change does not implement new PSP configuration mappings for other rails. The next ordered product batch is the first complete authorized Collect portal journey.
