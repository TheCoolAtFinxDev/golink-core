# First Collect portal journey — 2026-10-13

Implemented in the existing Angular Collect portal. The first journey now works against the scoped Collect API: sign in, choose an organization, view/create a customer, create their bill, and view the bill's recorded payment status. This is a local implementation and validation result, not a deployed release.

## Delivered behavior

- Replaced the Nx welcome screen with a responsive GoLink Collect shell, navigation, sign-in and sign-out.
- Added authenticated `GET /api/auth/me`, returning only user ID/email and active memberships in active organizations. Password hashes and configuration credentials are not returned. Existing JWT validation still checks the current user's active state.
- Organization selection includes name/code search. Customer and bill lists use server pagination, scoped by the selected organization.
- OWNER, ADMIN and OPERATOR users can create customers and ad hoc bills. VIEWER users see read-only controls; API checks remain authoritative if a role changes or a request bypasses the UI.
- Bill creation starts from a customer and selects one of that organization's billers. Amounts convert from a decimal string to integer minor units without silent rounding. The accepted range matches the existing database integer field and two-decimal amount convention.
- Bill detail shows the customer, biller, amount, bill status and payment history. Refresh fetches current session access and the latest bill projection. A bill does not charge a customer when created.
- Loading, empty, validation, request-error and missing-access states are included. Sign-out clears the browser session; invalid/expired-token responses redirect to sign-in. Server session checks run on protected navigation, and stale responses cannot restore a cleared identity or overwrite a different route's data.

Routes:

```text
/login
/organizations
/organizations/:organizationId/customers
/organizations/:organizationId/bills
/organizations/:organizationId/bills/:billId
```

The browser uses relative `/api` URLs. The development proxy targets Collect at `http://127.0.0.1:4002`; a deployed portal needs an equivalent same-origin reverse proxy and SPA fallback. No provider or internal service credentials are sent to the browser. The existing bearer token is held in tab-scoped `sessionStorage` to support reloads; this does not introduce refresh tokens, shared SSO, invitations, password reset or server-side token revocation. Those identity decisions remain open.

## Validation evidence

Final validation used `/tmp/golink-baseline-b8du4y89`, explicitly setting `NX_WORKSPACE_ROOT_PATH` to that directory. The inherited environment initially pointed Nx to the main checkout, so earlier checks updated local build artifacts there. That setting was corrected before the final isolated checks. No live process was restarted, no live database was migrated, and no provider charge was made.

| Check | Result |
|---|---|
| Collect portal production build | Pass; initial bundle approximately 266 kB raw / 74 kB estimated transfer |
| Collect portal typecheck | Pass |
| Collect portal unit tests | 12 pass |
| Collect API build and typecheck | Pass; existing missing generated Prisma source-map warning remains |
| Collect API tests | 45 pass; 50 pre-existing opt-in authorization/event integration tests skipped in this run |
| Portal e2e typecheck | Pass |
| Browser acceptance | 10 pass: five scenarios on desktop Chromium and mobile Chromium |

The six real-API browser cases (three scenarios at each viewport) used disposable PostgreSQL 16 and Redis 7. They exercised actual login/JWT checks, active membership filtering, customer pagination and creation, exact bill amounts, and payment projections. A synthetic successful payment event entered Redis; the running Collect consumer updated PostgreSQL and the browser then displayed PAID/SUCCEEDED. This tests the event-to-portal path, not execution by a payment provider.

Negative cases covered viewer mutations through direct HTTP requests, foreign organization navigation, foreign bill retrieval, membership revocation and expired signed JWTs. Four additional browser cases covered protected-route redirection, mobile login layout and a deliberately mocked login failure. Paid-bill screenshots were visually checked at both viewports.

Local logs:

- `/tmp/golink-portal-isolated-final.log`
- `/tmp/golink-portal-e2e-types.log`
- `/tmp/golink-portal-browser-ready.log`

Chromium initially lacked system runtime libraries. Required Ubuntu packages were downloaded/extracted under `/tmp/golink-browser-libs`; no system package installation was performed. The final browser run used that directory through `LD_LIBRARY_PATH`. Earlier browser launch failures explain Nx's historical flaky-task notice; the final run passed without retries. Test containers were removed after verification.

## Running locally

Use the repository package manager and Nx targets:

```sh
npm exec nx -- run collect-portal:serve
npm exec nx -- run-many -t build typecheck test -p collect-portal collect-api --parallel=1
```

Ensure `NX_WORKSPACE_ROOT_PATH`, if set in your environment, points to the checkout you intend to build. In this restricted execution environment, `NX_DAEMON=false NX_ISOLATE_PLUGINS=false` was also needed. The portal now overrides inherited declaration-only compilation settings and adds browser DOM types, fixing its previous Angular build/typecheck failures.

For browser tests, the existing `collect-portal-e2e:e2e` target builds both portal and API and starts its dedicated test server on `127.0.0.1:4400`. It never proxies to the ordinary Collect API port. Without the integration variable it runs UI-only cases and explicitly skips the database cases.

For the complete suite:

1. Start disposable PostgreSQL on local port 55439 with database `golink_portal_test`, and disposable Redis on local port 56379. Redis database 12 is reserved for these tests.
2. Set `DATABASE_URL` explicitly to that disposable database and apply `apps/collect-api/prisma/schema.prisma` migrations using `npm exec prisma -- migrate deploy --schema apps/collect-api/prisma/schema.prisma`.
3. Set `COLLECT_PORTAL_TEST_DATABASE_URL` to the same test URL, then run `npm exec nx -- run collect-portal-e2e:e2e --skipNxCache` with Chromium and its runtime dependencies available.
4. Stop/remove the disposable dependencies when finished.

The test URL must name a local host, port 55439 and `/golink_portal_test`; both the server harness and test fixtures validate it. The API runs on test port 4402, uses a test-only JWT secret, and is launched from the temporary directory to avoid loading checkout `.env` files. Transact/VetX endpoints are disabled in the harness. Tests seed uniquely named records and clean up their domain records; receipts/stream entries may persist until the disposable dependencies are removed. Do not point this suite at a shared database or Redis instance.

## Remaining work

This batch deliberately exposes recorded payment history, not a new payment-initiation button. Existing organization/user/biller provisioning must be completed before an operator can use the portal. Customer editing, customer-wide search, organization/member administration, recurring setup, KYC/readiness, billing/pricing and reports remain open. Payments update through explicit refresh; there is no live push channel.

Before enabling provider execution from this portal, verify the remaining Phase 2 request idempotency and ambiguous-timeout behavior, then add a controlled payment-initiation journey. Production SSO/session policy, deployment/proxy configuration, browser coverage beyond Chromium, and release acceptance remain separate gates.
