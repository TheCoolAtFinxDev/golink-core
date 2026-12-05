# GoLink Sandbox Deployment Runbook — 2026-12-05

Scope: deploying the current `dev` baseline (49 unpushed commits: transact hardening, VetX V1/V2, durable events, Collect authorization + portal, identity-api scaffold) to the **sandbox** environment. Production is out of scope except where noted. Everything in section 1 was verified by live read-only inspection on 2026-12-05 (`docker ps`/`docker inspect`, `pm2 ls`/`pm2 jlist`, `_prisma_migrations` queries, port listeners). Do not run anything in this document from a dirty working tree — the sandbox executes whatever is built in `/home/developer/golink-suite` (see the shared-working-tree caveat in `GoLink_Sandbox_Runtime.md`).

Related documents: `GoLink_Sandbox_Runtime.md` (container topology, recreate commands), `GoLink_Durable_Events_2026-09-29.md` (event schema + recovery runbook), `GoLink_Payment_Idempotency_2026-10-13.md` (transact migration prerequisites), `GoLink_Collect_Portal_2026-10-13.md` (portal proxy requirements), `GoLink_Completion_Plan.md` (Phase 7 release gates).

## 1. Runtime inventory (verified 2026-12-05)

### PM2 (host)

| App | PM2 status | Port | Actually serving? |
|---|---|---|---|
| `glk-collect-api` | online (0 restarts) | 4002 | **No.** Nothing listens on 4002. Last bootstrap (2026-12-03 17:23) failed with `PrismaClientInitializationError: Can't reach database server at localhost:5432` and the process never bound the port. Treat Collect as down. |
| `glk-transact-api` | stopped | 4001 | No (deliberately stopped) |
| `glk-transact-portal` | stopped | 4200 | No (deliberately stopped) |
| `golink-transact-v2`, `transact-web`, `utility-hub` | online | — | Unrelated apps; do not touch |

### Docker (sandbox components)

All sandbox app containers run `node:20` / `node:20-alpine` and bind-mount the repo `/home/developer/golink-suite` at `/workspace`; they execute the built `dist/` output from that mount. None are in `docker/docker-compose.yml` (that file only defines a `golink-redis` container which is **exited**); they were created with the `docker run` commands in `GoLink_Sandbox_Runtime.md`.

| Container | Status | Command | Ports | Network / notes |
|---|---|---|---|---|
| `transact-api-sandbox` | Up | `node /workspace/apps/transact-api/dist/main.js` | none published (internal 4011) | `odoo_stack_default` (172.18.0.12); mounts repo rw, `/home/octoadmin/golink-secrets` ro at `/secrets`, CPS archive rw. Reached via NPM at `https://sandbox.transact.golink.co.ls/api` |
| `transact-portal-sandbox` | Up | `node /workspace/apps/transact-portal/portal-server.js` | none published | `odoo_stack_default`; repo mounted ro. Env: `PORTAL_PORT`, `API_TARGET` |
| `vetx-api-sandbox` | Up | `node /workspace/apps/vetx-api/dist/main.js` | `127.0.0.1:4003` | `odoo_stack_default`; repo ro |
| `vetx-portal-sandbox` | Up | `node /workspace/apps/vetx-portal/portal-server.js` | `127.0.0.1:4203` | `odoo_stack_default`; repo ro |
| `golink-redis-v2` | Up | `redis-server /usr/local/etc/redis/redis.conf` | none published | `odoo_stack_default` + `docker_default`; config (incl. password) mounted ro from secrets dir. Sandbox uses logical DB 1 |
| `pg` | Up | `postgres` (postgres:16) | `0.0.0.0:5432` | `odoo_stack_default` + `golink_default`; superuser `payfac`; volume `golink_pgdata`. **Published on all interfaces** — see §6 firewall review |
| `npm` (nginx-proxy-manager) | Up | — | `80`, `443`, `81` | Fronts all public hostnames |

Kept stopped for rollback: `transact-api-sandbox-prev-20261116`, `transact-api-sandbox-prev-20261109`, `vetx-api-sandbox-prev-20261116`, `transact-api-sandbox-old`. Exited legacy: `transact-api`, `transact-portal`, `golink-redis`, `golink-api-postgres`.

### Databases in `pg` (superuser `payfac`)

| Database | Owner service | Migration state (verified via `_prisma_migrations`) |
|---|---|---|
| `golink_transact_sandbox` | transact-api-sandbox | **Fully migrated** — all 18 migrations applied, including `20261013060000_payment_split_table`, `20261013061000_payment_rails` (the two the idempotency report verified only on a disposable DB) and everything through `20261202150000_approval_resource_version` |
| `golink_collect` | collect-api (single environment — there is no collect sandbox DB) | **Anomalous**: `20261026130000_drop_legacy_kyc_cases` is applied, but the *earlier* `20260929090000_durable_domain_events` is **not**. No `DomainEventOutbox`/`DomainEventReceipt`/`DomainEventCursor`/`DomainEventFailure` tables exist. This is the only pending migration |
| `golink_transact` (production) | glk-transact-api (stopped) | 9 of 18 applied; 9 behind, incl. durable events and both idempotency migrations. Out of sandbox scope but do not confuse with the sandbox DB |
| `golink_vetx` | vetx-api-sandbox | Fully migrated (8 migrations through `20261116230000_edge_hardening`) |
| `golink_identity` | identity-api | Empty; no `_prisma_migrations` table, no schema exists |

### Corrections to the assumed baseline

1. `glk-collect-api` shows "online" in PM2 but is **not serving** — no listener on 4002; its last boot (2026-12-03, around the time `pg` restarted) failed to reach Postgres and it never recovered. Any plan that assumes a working Collect API must first restart and verify it.
2. The transact sandbox database is **not** missing migrations — all 18 are applied. The two "outstanding" idempotency migrations are outstanding only on production `golink_transact`.
3. The collect database has an **out-of-order migration anomaly**: the later `drop_legacy_kyc_cases` was applied without the earlier `durable_domain_events`. See §3 before running `migrate deploy` there.
4. No host Redis listens on 6379 (`golink-redis` exited; `golink-redis-v2` publishes nothing). The PM2 collect-api's `REDIS_URL=redis://localhost:6379` points at nothing — even after it regains its DB it has no event stream until this is resolved (§4, §7).
5. `pg` publishes 5432 on `0.0.0.0`; hardening scripts exist (`docker/firewall/`) but their applied state was not verified from this lane.
6. `apps/identity-api` has no source at all (no `src/`, no `prisma/`, no `jest.config.cts` despite the target referencing it) — it cannot build and has nothing to deploy.

## 2. Pre-flight

Run from `/home/developer/golink-suite` on the host. All commands are additive/read-only until §4.

### 2.1 Record current state

```bash
git rev-parse HEAD > /tmp/deploy-baseline-commit.txt   # the commit you are deploying FROM
git status --short                                      # must be clean-ish; sandbox runs this tree
docker ps --format '{{.Names}}\t{{.Status}}' > /tmp/deploy-baseline-docker.txt
pm2 ls
```

### 2.2 Database backups (pg_dump inside the `pg` container)

```bash
BACKUP_DIR=/home/octoadmin/backups/$(date +%Y%m%d-%H%M%S)
mkdir -p "$BACKUP_DIR"

docker exec pg pg_dump -U payfac -Fc golink_transact_sandbox > "$BACKUP_DIR/golink_transact_sandbox.dump"
docker exec pg pg_dump -U payfac -Fc golink_collect          > "$BACKUP_DIR/golink_collect.dump"
docker exec pg pg_dump -U payfac -Fc golink_vetx             > "$BACKUP_DIR/golink_vetx.dump"

# Verify each dump is readable before proceeding:
for f in "$BACKUP_DIR"/*.dump; do pg_restore --list "$f" | head -3; done
```

(`pg_restore` runs on the host against the dump file; if the host lacks it, use `docker exec -i pg pg_restore --list < "$f" | head -3`.) Dumps contain bank configuration and personal data — keep them in the operator backup location with restrictive permissions, never in the repo.

### 2.3 Rollback capture (code)

The sandbox containers use the generic `node:20`/`node:20-alpine` images with code bind-mounted from the working tree, so **image tagging is not the rollback unit** — there is no per-release image to tag. Rollback units are:

- **Git commit** recorded in §2.1 (rebuild the previous commit to roll code back).
- **Previous containers**: before any recreate, keep the outgoing container stopped and renamed (`<name>-prev-YYYYMMDD`, restart policy `no`) per the runtime doc. The existing `-prev-20261116` containers are the current rollback targets.
- Optional belt-and-braces dist snapshot: `tar czf "$BACKUP_DIR/dist-snapshot.tgz" apps/transact-api/dist apps/transact-portal/dist apps/vetx-api/dist apps/vetx-portal/dist apps/collect-api/dist`.

## 3. Migration procedure

Never use `prisma migrate dev` or `db push` against these databases (`db push` skips the outbox triggers that durable events depend on). Apply each service's chain only to its own database.

Current pending state (verified 2026-12-05):

| Database | Pending | Notes |
|---|---|---|
| `golink_transact_sandbox` | none | All 18 applied. The two migrations flagged in `GoLink_Payment_Idempotency_2026-10-13.md` (`20261013060000_payment_split_table`, `20261013061000_payment_rails`) **are applied** — no action needed |
| `golink_vetx` | none | — |
| `golink_collect` | `20260929090000_durable_domain_events` only | Out-of-order anomaly — see below |
| `golink_identity` | n/a | No schema or migrations exist yet |

### 3.1 Transact sandbox (verification run — expected no-op)

Runs inside the container, which already carries the correct `DATABASE_URL`:

```bash
docker exec transact-api-sandbox npx prisma migrate deploy \
  --schema apps/transact-api/prisma/schema.prisma
```

Expected output: `No pending migrations to apply.` Anything else means drift — stop and investigate.

Verify:

```bash
docker exec pg psql -U payfac -d golink_transact_sandbox -Atc \
  "SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NULL;"
# must return zero rows
```

### 3.2 VetX sandbox (verification run — expected no-op)

```bash
docker exec vetx-api-sandbox npx prisma migrate deploy \
  --schema apps/vetx-api/prisma/schema.prisma
```

### 3.3 Collect (the one real migration)

There is no collect container, so run from the host. Supply the `golink_collect` URL through the operator's normal secret handling (user `payfac`, host `localhost:5432`, database `golink_collect`); do not paste it into logs or the repo:

```bash
export DATABASE_URL='postgresql://payfac:<password>@localhost:5432/golink_collect?schema=public'
npm exec prisma -- migrate deploy --schema apps/collect-api/prisma/schema.prisma
```

**Out-of-order anomaly warning.** `20261026130000_drop_legacy_kyc_cases` (applied) is *newer* than the pending `20260929090000_durable_domain_events`. `migrate deploy` applies pending migrations in name order and should apply only the durable-events one. Before running it:

1. Confirm the two migrations are independent: `drop_legacy_kyc_cases` drops `KycCase`/`KycDocument` tables; `durable_domain_events` creates outbox/receipt/cursor/failure tables and a trigger on `BillerCollectionRailConfig`. They touch disjoint objects (verified by reading both `migration.sql` files), so applying the older one second is safe.
2. If `migrate deploy` errors on ordering or checksum instead of applying, **stop** — do not use `prisma migrate resolve` without a reviewed decision, and never hand-edit `_prisma_migrations`.

Verify (all must pass):

```bash
docker exec pg psql -U payfac -d golink_collect -Atc \
  "SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL ORDER BY 1;"
# expect 6 rows including 20260929090000_durable_domain_events

docker exec pg psql -U payfac -d golink_collect -Atc \
  "SELECT to_regclass('public.\"DomainEventOutbox\"'), to_regclass('public.\"DomainEventReceipt\"'),
          to_regclass('public.\"DomainEventCursor\"'), to_regclass('public.\"DomainEventFailure\"');"
# all four non-null

docker exec pg psql -U payfac -d golink_collect -Atc \
  "SELECT tgname FROM pg_trigger WHERE tgname = 'golink_biller_rail_outbox_trigger';"
# one row — the trigger only exists if the migration (not db push) was used
```

### 3.4 After-migration event backfill (per durable-events runbook)

Once collect runs the new code, queue authoritative snapshots so existing rows reach the streams (uses `scripts/domain-events.cjs`, which requires an explicit `DATABASE_URL` and loads no `.env`):

```bash
node scripts/domain-events.cjs snapshot collect-api '' 100    # repeat with returned `after` cursor until queued = 0
node scripts/domain-events.cjs snapshot transact-api '' 100   # against golink_transact_sandbox
```

## 4. Sandbox deploy steps

### 4.1 Build

From `/home/developer/golink-suite` (the tree the containers mount), committed code only:

```bash
npm exec nx -- run-many -t build -p transact-api transact-portal vetx-api vetx-portal collect-api collect-portal
```

(`transact-portal`'s `portal-server.js` is plain Node and ships from the repo; the build produces the Angular bundle it serves.)

`./deploy.sh sandbox` is **not sufficient** for this release: it builds and restarts only `transact-api` and health-checks only Swagger. Use it for a transact-only hotfix; for a full deploy follow the steps below.

### 4.2 How the sandbox containers get new code

The containers bind-mount `/home/developer/golink-suite` at `/workspace` and run `node /workspace/apps/<app>/dist/main.js`. A rebuild followed by `docker restart` is the entire code deploy. Only an **env or mount change** requires recreating the container — use the `docker run` commands in `GoLink_Sandbox_Runtime.md` §Recreate, renaming the old container to `<name>-prev-YYYYMMDD` (stopped, `--restart no`) first.

### 4.3 Restart order

1. **Redis** — only if the deploy requires it: `docker restart golink-redis-v2`. Streams are AOF-persisted but consumers rejoin groups on boot; avoid restarting it casually. Do **not** touch `golink-redis` (exited legacy) or `pg`.
2. **APIs**: `docker restart vetx-api-sandbox` → `docker restart transact-api-sandbox` → collect-api (see below).
3. **Portals**: `docker restart vetx-portal-sandbox` → `docker restart transact-portal-sandbox`.

Wait for each API's health check (§5) before restarting its dependents.

**Collect-api is the broken leg of this deploy.** Its PM2 process is up but not serving (§1), and its configured `REDIS_URL=redis://localhost:6379` has no listener. Before restarting it you must decide (this is an operator decision, not scripted here):

- Point it at the sandbox Redis. `golink-redis-v2` publishes no host port and requires a password, so from the host it is reachable only via `docker exec`, or you must publish `127.0.0.1:6379` on the container (a recreate — keep a `-prev`). Whichever is chosen, update the PM2 env and `pm2 restart glk-collect-api --update-env` (or delete + `pm2 start ecosystem.config.js --only glk-collect-api`).
- Confirm the durable-events migration (§3.3) is applied first — the new workers deliberately fail startup if the event tables are missing.

### 4.4 Where collect-portal and identity-api would slot in (not wired — do not improvise)

Neither has any sandbox wiring today. What each needs, in order:

**collect-portal**
1. A serving mechanism. The other portals use a hand-written `portal-server.js`; collect-portal has none. Either add an equivalent static server with SPA fallback, or serve `apps/collect-portal/dist` via its `serve-static` target behind nginx.
2. A **same-origin reverse proxy for `/api/**`** — the browser uses relative `/api` URLs (dev proxy `apps/collect-portal/proxy.conf.json` targets `http://127.0.0.1:4002`). In a container on `odoo_stack_default` the target must be a network-reachable address, but collect-api runs on the **host** under PM2, and containers cannot reach host ports (the host firewall drops bridge→host traffic — the reason VetX runs containerised). So a collect-portal container is blocked until collect-api is itself containerised on `odoo_stack_default` (preferred, mirrors the other services) or an equivalent bridge is engineered.
3. A container (`node:20-alpine`, repo mounted ro, `odoo_stack_default`, loopback-published port) plus an NPM proxy host — `collect.golink.co.ls` is already reserved in the firewall script's allow-list comments but has no confirmed NPM entry.
4. Only then a read-only portal walk (§5).

**identity-api**
1. Source code — the project is a build scaffold only (no `src/`, no `prisma/`, missing `jest.config.cts`). It cannot build; there is nothing to deploy.
2. Then: Prisma schema + initial migration against `golink_identity` (database already exists, empty), secrets/env, a PM2 or container entry, and an NPM route. Track as a gap (§7); do not create placeholder wiring in this deploy.

## 5. Smoke checks

Run in order; do not announce the deploy until all pass.

1. **Transact API health** (from inside the container network):
   ```bash
   docker exec transact-api-sandbox node -e \
     "fetch('http://localhost:4011/api/health/ready').then(r=>r.text()).then(console.log)"
   ```
   Expect `{"status":"ready",...}`. `degraded` = Redis or CPS SFTP down; HTTP 503 = database down. Public path: `curl -sf https://sandbox.transact.golink.co.ls/api/docs-json` → 200.
2. **VetX API health**: `curl -sf http://127.0.0.1:4003/api/health/ready`.
3. **Collect API health** (once §4.3 is resolved): `curl -sf http://localhost:4002/api/health/ready` and `/api/docs-json` → 200.
4. **Startup logs** (`docker logs --tail 100 <container>`, `pm2 logs glk-collect-api`): expect `Nest application successfully started`; for transact also `Verified CPS SFTP connectivity`. One `Event processing interrupted` line at startup is normal; repeated lines are not.
5. **Event flow (transact → collect via Redis Streams)** — after both APIs run the new build:
   ```bash
   # password from the operator secret store (redis.conf in the secrets dir); never print it
   docker exec golink-redis-v2 redis-cli -a "$REDIS_PASSWORD" -n 1 XINFO GROUPS golink.transact.events
   # expect group collect-api with consumers and lag trending to 0
   docker exec golink-redis-v2 redis-cli -a "$REDIS_PASSWORD" -n 1 XPENDING golink.transact.events collect-api
   ```
   Trigger a sandbox biller rail-config change (or run the §3.4 snapshot), then confirm the outbox drains and the collect projection updates:
   ```sql
   SELECT count(*) AS pending, max(attempts) FROM "DomainEventOutbox" WHERE "publishedAt" IS NULL;
   SELECT stream, "messageId", attempts, "lastError" FROM "DomainEventFailure" ORDER BY "failedAt" DESC;
   ```
6. **Transact portal gate** (deploy gate from the runtime doc — do not skip): run the access e2e against `https://sandbox.transact.golink.co.ls` in the Playwright container:
   ```bash
   BASE_URL=https://sandbox.transact.golink.co.ls E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… \
   E2E_MERCHANT_EMAIL=… E2E_MERCHANT_PASSWORD=… \
   npx playwright test -c apps/transact-portal-e2e/playwright.config.ts access --project=chromium
   ```
   (run in `mcr.microsoft.com/playwright:v1.61.0-noble` with the repo mounted; credentials from the environment only).
7. **Collect portal read-only walk** — blocked until §4.4 is done; record as not-run, not passed.

## 6. Rollback

### 6.1 Database restore

Migrations here are additive, so prefer rolling code back and leaving schema in place. If a restore is genuinely required (and no new writes have occurred since backup — never restore over newly executed payments):

```bash
docker exec pg psql -U payfac -d postgres -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '<db>' AND pid <> pg_backend_pid();"
cat "$BACKUP_DIR/<db>.dump" | docker exec -i pg pg_restore -U payfac -d <db> --clean --if-exists
```

### 6.2 Code / containers

```bash
docker stop <name> && docker rename <name> <name>-failed-$(date +%Y%m%d)
docker rename <name>-prev-YYYYMMDD <name>
docker update --restart unless-stopped <name>
docker start <name>
```

For PM2 apps: `git checkout <baseline-commit>` (§2.1), rebuild via `npm exec nx -- run-many -t build -p <app>`, `pm2 restart <app>`. The dist snapshot from §2.3 can shortcut the rebuild.

### 6.3 Firewall rollback

`docker/firewall/rollback-public-ports.sh` restores the UFW config captured by the hardening script and empties the `DOCKER-USER` chain:

```bash
sudo bash docker/firewall/rollback-public-ports.sh /root/firewall-backup-<stamp>
```

If hardening was applied but not confirmed (`sudo touch /run/golink-firewall-confirmed`) within 5 minutes, it rolls itself back automatically; the manual command above is for after confirmation.

### 6.4 Safety review — `docker/firewall/harden-public-ports.sh`

**What it changes** (all host-wide, as root):
- UFW defaults to deny-incoming/allow-outgoing; allows 22, 80, 443 on the public interface `ens18`; allows everything from `172.16.0.0/12` (Docker networks); inserts explicit denies for internal TCP ports 81, 3000, 3309, 4001–4003, 4011, 4200, 4203, 4211, 4301, 5432, 5437, 8000.
- Appends a `DOCKER-USER` iptables block to `/etc/ufw/after.rules` (via in-place `sed` delete + append) that drops all new inbound traffic arriving on `ens18` for Docker-published ports except 80/443. This layer is required because Docker's DNAT bypasses UFW.
- Enables/reloads UFW, then starts a 5-minute dead-man switch: unless `/run/golink-firewall-confirmed` appears, `rollback-public-ports.sh` runs automatically.

**Risks:**
- Blast radius is the whole host, not just GoLink: the same box runs Odoo instances, Lago (currently stopped), `npm-db` (3309), `odoo-dtb` (5437) and `pg` (5432, currently published on `0.0.0.0`). Anything legitimately reaching those ports from outside Docker bridges — remote psql, off-box backups, admin tooling — is cut off.
- The design assumes NPM reaches host apps via Docker bridges (`172.18.0.1`); if any NPM upstream targets the public IP `102.209.117.154`, those sites break the moment the `DOCKER-USER` DROP lands.
- It mutates `/etc/ufw/after.rules` in place; a bad edit plus `ufw --force enable` on a production box risks lockout. The 5-minute auto-rollback mitigates but depends on the `nohup` sleeper surviving and on out-of-band verification from an external machine.
- Interface (`ens18`), IP and port list are hardcoded — re-verify against the live host before running.

**Why separate approval is required:** it is a production-wide network change on a shared host, irreversible only by its own rollback path, and unrelated to the application deploy itself. Run it as its own change window with the confirmation checklist in the script's output (external SSH check, portal checks, `nc -vz` against closed ports), not as a step inside this deploy.

## 7. Gaps register

Everything missing for a complete, repeatable deploy. Checkboxes are deliberately unchecked — none of these are done.

- [ ] **`deploy.sh` covers only transact-api** — no collect-api/vetx builds or restarts, no portal restarts, no migrations, no backups; health check is Swagger-only (`deploy.sh:38-77`).
- [ ] **`glk-collect-api` is online-but-dead** — PM2 reports online, nothing listens on 4002, last boot failed on DB connectivity and it never recovered (§1). Needs restart + a real readiness check, not just PM2 status.
- [ ] **Collect has no Redis** — PM2 `REDIS_URL=redis://localhost:6379` has no listener; `golink-redis` is exited and `golink-redis-v2` publishes no host port and requires auth. Event flow to collect is impossible until resolved (§4.3).
- [ ] **Collect DB missing `20260929090000_durable_domain_events`** with an out-of-order history anomaly (later `drop_legacy_kyc_cases` already applied) — apply per §3.3.
- [ ] **No collect sandbox environment** — single shared `golink_collect` database and a single (production-labelled) PM2 entry; no sandbox container, no sandbox DB. Sandbox testing of collect currently *is* the only environment.
- [ ] **collect-portal unwired** — no `portal-server.js`, no PM2 entry, no container, no NPM host; needs the same-origin `/api` proxy and a container-reachable collect-api (§4.4).
- [ ] **identity-api undeployable** — scaffold without source (`apps/identity-api` has no `src/` or `prisma/`; `test` target references a missing `jest.config.cts`); `golink_identity` DB exists but is empty.
- [ ] **`ecosystem.config.js` drift** — placeholder DB credentials, no sandbox entries, no collect-portal/identity-api/vetx entries; production transact entries describe stopped processes.
- [ ] **Sandbox containers not in IaC** — created by hand-documented `docker run` commands; `docker/docker-compose.yml` defines only the exited legacy `golink-redis`. A host reboot depends on `--restart unless-stopped` and memory, not on a reproducible definition.
- [ ] **Production transact DB 9 migrations behind** and `transact-api`/`transact-portal` production containers exited for 2 months — `deploy.sh production` would restart a stale container against an unmigrated DB. Out of sandbox scope; flag before any production push.
- [ ] **49 commits on `dev` unpushed** — the deployed sandbox code has no off-box git copy.
- [ ] **No backup automation** — §2.2 is manual; no scheduled dumps or retention policy found.
- [ ] **Firewall hardening state unverified** — scripts exist and are reviewed (§6.4) but whether they have been applied to the live host was not confirmed in this lane (`sudo ufw status` needed).
- [ ] **Collect portal smoke walk and browser coverage** — collect portal e2e not runnable against a deployed target until §4.4; the transact portal access e2e remains a manual deploy gate.
