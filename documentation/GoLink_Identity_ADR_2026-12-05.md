# ADR: Identity API — shared memberships and entitlements, WSO2 stays the IdP

Date: 2026-12-05
Status: Accepted (greenfield first cut)
Context documents: [Completion Plan §2](GoLink_Completion_Plan.md), [Collect authorization report](GoLink_Collect_Authorization_2026-09-24.md)

## Context

The suite (transact-api, collect-api, vetx-api) needs one authoritative answer
to two questions: *who is this person a member of* and *what is an organization
allowed to do in each suite service*. Today each service keeps its own user and
membership tables (e.g. collect-api `SystemUser`/`OrganizationMembership`,
transact-api `MerchantUser`, vetx-api `VetxUser`), and transact-api and
vetx-api already integrate WSO2 for OIDC login. The completion plan leaves
identity ownership as an explicit Phase 0 decision: "WSO2 remains the existing
external authentication integration. Identity API is a decision point for
shared memberships/entitlements, not an assumed replacement identity provider."

`apps/identity-api` existed only as an Nx scaffold with empty source
directories. This ADR records the decisions taken to fill it.

## Decision

1. **WSO2 remains the suite's external identity provider.** identity-api does
   not store passwords, issue tokens, or run login flows. It validates bearer
   tokens issued elsewhere and maps them onto its own identity records.
2. **identity-api owns shared memberships and entitlements.** It is the
   authoritative service for `User` (identity record), `Organization`,
   `Membership` (user ↔ organization with role) and `Entitlement`
   (service-scoped capability grants). Per the suite boundary rule, no other
   service writes these tables; consumers use the API.
3. **Token validation follows the existing WSO2 idiom.** The passport-jwt
   strategy verifies RS256 tokens against `WSO2_JWKS_URL` (via `jose`
   `createRemoteJWKSet`, the same library transact-api and vetx-api use),
   with optional `WSO2_ISSUER` / `WSO2_AUDIENCE` checks. A symmetric
   `JWT_SECRET` fallback exists for local development and tests only.
4. **Access is resolved from the database per request, never from token
   claims.** The token supplies only `(iss, sub)`; roles come from active
   `Membership` rows. A caller-supplied organization ID never confers access —
   every query is scoped through the caller's membership (the same pattern as
   collect-api's `organization-access.ts`).

## Data model

- **User** — identity record keyed by `(externalIssuer, externalSubject)`;
  unique email, display name, `isActive`. No credentials.
- **Organization** — `name`, unique `code`, `contactEmail`, `isActive`.
- **Membership** — user ↔ organization with `role`
  (`OWNER | ADMIN | OPERATOR | VIEWER`), `isActive`, `isPrimary`; unique per
  `(organizationId, userId)`. Write access requires OWNER/ADMIN; the last
  active OWNER cannot be demoted or removed.
- **Entitlement** — `service` (`TRANSACT | COLLECT | VETX | IDENTITY`) +
  `code` (e.g. `organization.create`), scoped to an organization, optionally
  narrowed to a single membership. An active, unexpired row means granted;
  revocation sets `isActive = false` so history is preserved. Re-granting a
  revoked scope re-activates the same row.

Design choices worth noting:

- Entitlements are deliberately minimal: no permission catalog or role-default
  grant matrix yet (collect-api's `Permission`/`PermissionGrant` stays
  collect-local until migration is decided).
- Postgres treats `NULL membershipId` values as distinct, so org-wide
  uniqueness is enforced in `EntitlementsService`, not by the unique index.
- `User` is provisioned just-in-time: the first valid token for an unknown
  `(issuer, subject)` creates the record (email claim required). A new
  external subject is never silently attached to an existing email.

## API surface (all under `/api`, JWT bearer except health)

- `GET /health/live`, `GET /health/ready` (mirrors vetx-api health).
- `GET /auth/me` — current user with active memberships and their entitlements.
- `POST/GET /organizations`, `GET/PATCH /organizations/:id` — CRUD scoped to
  the caller's memberships; creator becomes OWNER.
- `GET/POST /organizations/:id/memberships`,
  `PATCH/DELETE /organizations/:id/memberships/:membershipId` — membership
  administration (OWNER/ADMIN only).
- `GET/POST /organizations/:id/entitlements`,
  `DELETE /organizations/:id/entitlements/:entitlementId` — list/grant/revoke
  (list for any active member; grant/revoke OWNER/ADMIN only).

## How other services consume it

Services call identity-api over HTTP with the end-user's bearer token (or a
future service credential) and enforce results on their own side. The intended
consumption patterns are `GET /auth/me` (session bootstrap for portals) and
`GET /organizations/:id/entitlements?service=<SVC>` (capability checks). A
typed client library (like `libs/transact-client`/`libs/vetx-client`) is
deferred; until then consumers integrate against the Swagger contract at
`/api/docs`.

## Consequences

- One authoritative membership model; collect/transact/vetx user tables become
  migration sources rather than competing authorities.
- Every service that switches to identity-api gains consistent
  disabled-user/membership-revocation behaviour (checked per request).
- identity-api becomes a runtime dependency for authorization decisions;
  its `health/ready` endpoint is the probe for that dependency.
- The existing per-service login flows (collect password login, transact/vetx
  WSO2 OIDC) are untouched; nothing migrates until a later batch.

## Deferred items

- **Typed client library** for suite services (`libs/identity-client`).
- **Service-to-service authentication** for entitlement lookups without an
  end-user token (client credentials or internal API key).
- **Controlled provisioning flow**: JIT user creation is the interim path;
  invitation/onboarding UX, WSO2 user-store sync, and email-conflict handling
  need a product decision.
- **SSO/session decisions**: logout propagation, token lifetimes, and portal
  session strategy stay with the WSO2 integration work.
- **Migration of existing memberships** (collect `SystemUser`, transact
  `MerchantUser`, vetx `VetxUser`) into identity-api, including how
  collect-api's `Permission`/`PermissionGrant` maps onto `Entitlement`.
- **Audit trail** for membership/entitlement changes (suite-wide audit
  decision pending).

## Verification

Against a disposable Postgres (`wtc-identity-pg`, port 55434): initial
migration `20261205184012_init` applied; `build`, `typecheck`, `test` and
`lint` targets green (9 unit tests; 19 database-backed authorization tests
opt-in via `IDENTITY_AUTHZ_TEST_DATABASE_URL`, all passing); service booted
from the production bundle with health endpoints live and `/api/auth/me`
serving a seeded membership through a real signed JWT.
