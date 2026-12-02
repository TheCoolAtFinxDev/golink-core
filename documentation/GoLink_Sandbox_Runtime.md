# GoLink Sandbox Runtime

Last updated: 2026-11-16

The sandbox is the environment that is promoted to production. Golink VetX runs here as a **test environment** in its first dev cycle and is promoted together with the Transact sandbox. Every merchant, biller and VetX client in it (including BeloEd) is test data.

## Components

All sandbox services are Docker containers on the `odoo_stack_default` network. None are managed by PM2. Each container runs the built `dist/` output straight from the `/home/developer/golink-suite` working tree, which is mounted at `/workspace`.

| Container | Runs | Port | Reached by |
|---|---|---|---|
| `transact-api-sandbox` | `apps/transact-api/dist/main.js` | 4011 (not published) | `https://sandbox.transact.golink.co.ls/api` via NPM; `transact-api-sandbox:4011` on the network |
| `transact-portal-sandbox` | `apps/transact-portal/portal-server.js` | 4211 | `https://sandbox.transact.golink.co.ls` via NPM |
| `vetx-api-sandbox` | `apps/vetx-api/dist/main.js` | `127.0.0.1:4003` | `vetx-api-sandbox:4003` on the network; `localhost:4003` from host services (Collect) |
| `vetx-portal-sandbox` | `apps/vetx-portal/portal-server.js` | `127.0.0.1:4203` | `localhost:4203` (no public hostname yet) |

Shared dependencies: Postgres in the `pg` container (`golink_transact_sandbox`, `golink_vetx`), Redis in `golink-redis-v2` (sandbox uses database 1, with a password).

VetX ports are published on loopback only. Containers can't reach host ports (the host firewall drops bridge-to-host traffic), which is why VetX runs as a container rather than under PM2.

## Configuration

| File | Used by |
|---|---|
| `/home/octoadmin/golink-secrets/transact-api-sandbox.env` | `transact-api-sandbox` (`--env-file`) |
| `apps/transact-api/.env.sandbox` | also loaded by Transact when `NODE_ENV=sandbox`; container env wins |
| `/home/octoadmin/golink-secrets/vetx-api-sandbox.env` | `vetx-api-sandbox` (`--env-file`); `apps/vetx-api/.env` supplies the rest |
| `/home/octoadmin/golink-secrets/vetx/*-api-key.txt` | raw VetX client keys (Transact, BeloEd), mode 600 |

Transact ↔ VetX: `VETX_API_URL=http://vetx-api-sandbox:4003`, `VETX_API_KEY` (Golink Transact's `vtx_test_` key) and `VETX_WEBHOOK_SECRET` (from the webhook endpoint registered on Transact's VetX client for `http://transact-api-sandbox:4011/api/vetx/webhooks`, event `kyc_case.decided`).

Merchant portal (`/merchant`): `MERCHANT_JWT_SECRET`, `MERCHANT_PORTAL_URL` and the `WSO2_*` client settings, with `WSO2_REDIRECT_URI=https://sandbox.transact.golink.co.ls/merchant/callback`. That redirect must be registered on the "Golink Transact Merchant Portal" WSO2 application before a real browser login works on the sandbox.

Every JWT signing secret (`ADMIN_JWT_SECRET`, `MERCHANT_JWT_SECRET`, VetX `STAFF_JWT_SECRET` / `CLIENT_JWT_SECRET`) is required: the services refuse to start if one is missing, shorter than 32 characters, or still a `change-in-prod` placeholder.

The VetX test instance only accepts `vtx_test_` keys. Rotate a key with:

```bash
NODE_ENV=sandbox node apps/vetx-api/prisma/rotate-client-key.js "<client name>" /home/octoadmin/golink-secrets/vetx/<name>-api-key.txt
```

### VetX edge settings

| Variable | Default | Purpose |
|---|---|---|
| `TRUST_PROXY` | `loopback, linklocal, uniquelocal` | Proxy hops trusted for `X-Forwarded-For`; the client IP is the first public address |
| `CORS_ORIGINS` | empty (CORS off) | Comma-separated origins; the portal is same-origin and doesn't need it |
| `JSON_BODY_LIMIT` | `1mb` | JSON request body cap (413 above it) |
| `RATE_LIMIT_IP_PER_MIN` / `RATE_LIMIT_KEY_PER_MIN` | `600` / `1200` | Default ceilings; sign-in, OIDC callback and invite acceptance are 10/min per IP |

Staff sign-in locks an account for 15 minutes after 5 failures. Create or reset a staff user (also clears a lockout); a random password is written to the file, never printed:

```bash
node apps/vetx-api/prisma/seed-staff-user.js admin@golink.co.ls /home/octoadmin/golink-secrets/vetx/staff-admin-password.txt
```

The sandbox `admin@golink.co.ls` was still on the old development default when V2 was deployed; run the command above before `vetx.golink.co.ls` is opened to testers.

## Deploying a change

1. Commit, then build: `npm exec nx -- run-many -t build -p transact-api transact-portal vetx-api vetx-portal`.
2. Migrate the sandbox databases from the host (Transact: `golink_transact_sandbox`; VetX: `golink_vetx`) with `npx prisma migrate deploy`. Never run `migrate dev` against them.
3. Code-only change: `docker restart <container>`. Env change: recreate the container (below), keeping the previous one as `<name>-prev-YYYYMMDD` (stopped, restart policy `no`) for rollback.
4. Smoke-test: `/api/health/ready` returns `"status":"ready"` (`degraded` means Redis or CPS SFTP is down; 503 means the database is), and `/api/docs` returns 200; the startup log shows `Nest application successfully started`. For Transact, `Verified CPS SFTP connectivity` should also appear. One `Event processing interrupted` line at startup is normal; repeated ones aren't.
5. Transact portal — deploy gate: run the access e2e against the target and don't announce the deploy until it passes. It checks the sidebar for a super admin and a merchant user, and that merchant users are kept out of admin pages. Credentials come from the environment, never from the repo:
   `BASE_URL=https://sandbox.transact.golink.co.ls E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… E2E_MERCHANT_EMAIL=… E2E_MERCHANT_PASSWORD=… npx playwright test -c apps/transact-portal-e2e/playwright.config.ts access --project=chromium`
   The host lacks Chromium libraries; run it in `mcr.microsoft.com/playwright:v1.61.0-noble` with the repo mounted.

## Recreate commands

```bash
SEC=/home/octoadmin/golink-secrets
docker run -d --name transact-api-sandbox --restart unless-stopped --network odoo_stack_default \
  --env-file $SEC/transact-api-sandbox.env \
  -v $SEC:/secrets:ro -v /home/developer/golink-suite:/workspace \
  -v /home/octoadmin/golink-data/cps-archive-sandbox:/var/lib/golink/cps-archive \
  -w /workspace node:20 node /workspace/apps/transact-api/dist/main.js

docker run -d --name vetx-api-sandbox --restart unless-stopped --network odoo_stack_default \
  -p 127.0.0.1:4003:4003 --env-file $SEC/vetx-api-sandbox.env \
  -v /home/developer/golink-suite:/workspace:ro -w /workspace node:20 node /workspace/apps/vetx-api/dist/main.js

docker run -d --name vetx-portal-sandbox --restart unless-stopped --network odoo_stack_default \
  -p 127.0.0.1:4203:4203 -e PORTAL_PORT=4203 -e API_TARGET=http://vetx-api-sandbox:4003 \
  -v /home/developer/golink-suite:/workspace:ro node:20-alpine node /workspace/apps/vetx-portal/portal-server.js
```

## Rollback

Stop the new container, rename it aside, `docker rename <name>-prev-YYYYMMDD <name>`, `docker update --restart unless-stopped <name>`, `docker start <name>`. Migrations are forward-only. Roll back code only when the previous build is compatible with the migrated schema.

## Technical debt

- **Angular zone change detection (transact-portal).** Angular 21 is zoneless by default. The portal re-enables `provideZoneChangeDetection` (`app.module.ts`) because the Velzon-derived components rely on it (without it the KYB tab stuck on "Loading…" and tabs needed two clicks). That is the opposite of where Angular is going. Move to zoneless page by page (signals, or `ChangeDetectorRef.markForCheck` after async work), then remove the provider.
- **Merchant users call `/api/admin/*` routes.** `/api/admin/payments`, `/api/admin/cps-batches` (and `/queue`) and `/api/merchants` answer merchant users with server-side scoping to their memberships. Long term, merchant users belong on merchant-scoped routes (the merchant portal, see WP2), not routes named "admin".

## Caveat: shared working tree

The sandbox runs whatever is built in the working tree. Building uncommitted work changes what the sandbox runs on its next restart. Deploy from committed code.

## Health and operations

- `GET /api/health/live`: the process is serving.
- `GET /api/health/ready`: database (required), Redis and CPS SFTP (reported, never fail the check; the SFTP result is cached for 5 minutes). Error text is summarised and never includes hostnames or credentials.
- `GET /api/admin/ops/summary` (staff, `payments.read`): unresolved and stale payments, outbox backlog, dead letters, failed and pending merchant webhooks, unprocessed or failed CPS files, and CPS batches with no bank response after 48 h. It leads with an `attention` list.

