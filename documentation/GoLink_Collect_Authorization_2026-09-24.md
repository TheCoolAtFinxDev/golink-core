# Collect authorization — second implementation batch

Date: 2026-09-24

This extends the customer/bank-account work in [the first progress report](GoLink_Progress_2026-09-24.md). It completes organization scoping for the currently implemented Collect resource endpoints. It does not complete all of Phase 1 or establish production readiness.

## Implemented behavior

| Resource | Access enforced |
|---|---|
| Organizations | Lists, totals, details, updates and nested billers require current active membership in an active organization. Creation requires an active INTERNAL OWNER/ADMIN membership and an active `organization.create` permission grant for that role/type. Authorized creation adds an OWNER membership for the creator. |
| Billers | Lists/details are scoped. Source/rail configuration and discovery require write access before provider calls or events. Config upserts and related connects also carry database access predicates. Read responses expose source/rail metadata, not credential configuration. |
| Bills | Lists, totals, ID/external-ID lookups, status changes and payment initiation are scoped. Creation connects only a biller and optional customer belonging to the supplied authorized organization, including for users with multiple memberships. |
| Payment initiation | Requires write access before calling Transact. Uses bill-derived organization/biller/customer identifiers. A supplied payer customer ID cannot replace the bill's customer. Historical bills with inconsistent customer/biller ownership are rejected for detail/payment operations. |
| Payment projections | Access follows the associated bill's organization. Projections without a bill are hidden until a trustworthy ownership mapping exists. |
| Bill discovery | Local lookups and provider-result upserts are restricted to the selected biller. A colliding external ID belonging to another biller cannot return or overwrite that bill; conflicting references produce a generic 409. |
| KYC | Lists require an explicit customer or organization `externalRef` authorized against Collect before calling VetX. Details are returned only after checking the case's reference. Missing/unmapped/foreign references are denied. An upstream list containing cases outside the requested reference is rejected. |

All existing affected controllers pass the JWT-resolved actor to the services. Direct membership policy remains: OWNER/ADMIN/OPERATOR may write, VIEWER may read. Active user, membership and organization checks occur in scoped resource queries; missing/revoked membership does not imply platform access. Viewer bill discovery is denied because discovery can create/update bills.

## Compatibility and provisioning

- `GET /api/kyc-cases` now requires `externalRef`. An unfiltered list returns 400. A consolidated staff dashboard needs a future authorized multi-subject query contract; it must not revert to unrestricted use of the VetX service key.
- Biller detail returns source/rail identifiers, method/rail and active flags, without `config`. Configuration writes still return their saved result to authorized writers.
- Organization creation is restricted to explicitly granted internal administrators. This change does not seed grants or create production memberships. The bootstrap user's missing membership still needs controlled provisioning before rollout.
- Newly created organizations are accessible to the authorized creator through the OWNER membership created in the same transaction. No cross-tenant or PSO delegation is inferred from an organization type or JWT claim.
- Orphan payment projections and inconsistent legacy relationships require reconciliation. Inactive organizations cannot be reactivated through ordinary active-membership-scoped routes; trusted recovery/administration remains a separate workflow.
- Unavailable scoped details/mutations return 404, lists return only accessible records, ungranted organization creation returns 403, and external-reference conflicts return a generic 409.

## Validation

Checks ran through npm/Nx in `/tmp/golink-baseline-b8du4y89`, preserving the deployed application outputs. The database tests used a disposable PostgreSQL 16 container on `127.0.0.1:55439`, database `golink_authz_test`, initialized using the four existing Collect migrations. No live schema or records were changed.

The test suite now includes 20 additional database-backed tests, including two HTTP-level cases using real Nest routing, validation, Passport/JWT guards and signed test tokens. Alongside the previous 14 authorization tests and 35 existing unit tests, the total is 69 tests across nine suites.

Coverage includes:

- Scoped lists/totals and guessed foreign IDs across all resource controllers.
- Viewer writes, missing grants, membership/organization/user revocation, and stale JWT use.
- Cross-organization customer/biller relationships even when the caller belongs to both organizations.
- Authorized bill creation, status changes, biller configuration and organization provisioning.
- Payment calls with trusted identifiers, and no payment/provider/event calls on denied paths.
- Bill discovery with foreign external IDs and conflicting provider results.
- KYC subject authorization, missing references, foreign results and permitted customer/organization case lists.

Provider, Transact and VetX calls are mocked; these tests prove application access behavior, not provider acceptance. The local HTTP tests start an ephemeral loopback server. The suite remains opt-in through `COLLECT_AUTHZ_TEST_DATABASE_URL`; CI database provisioning remains outstanding.

Validation result: Collect build passed; final typecheck and all 69 tests passed (nine suites). The final rerun followed a test-only response typing correction. Changed tracked source files passed `git diff --check`. The disposable database was stopped after validation. Logs are `/tmp/golink-scope-validation.log` and `/tmp/golink-scope-final.log`. Existing broad lint failures and other services' baseline failures remain outside this batch.

## Remaining work

Phase 1 still requires shared identity/platform-admin/PSO delegation decisions, controlled membership provisioning, equivalent Transact/VetX isolation review, login/invitation/session review and sensitive-action auditing. Existing customer/bank-account and the current Collect resource scopes are now implemented and tested; the full platform authorization model is not complete.

The next implementation item in the first-batch sequence is durable event publication and consumer recovery. It should include transactional publication, pending-message replay, duplicate/out-of-order handling and reconciliation tests before payment projections are relied on for operational accuracy.
