# CPS and iVeri QA/production configuration audit

Date: 2026-10-13 (Africa/Maseru). Verdict: **the configurations are not complete across both environments**. Saved credentials and runtime overrides exist, but field presence and successful network connections alone were misleading. This report supersedes the earlier read-only configuration report where noted below.

## Summary

| Rail/environment | Confirmed | Remaining configuration blockers |
|---|---|---|
| iVeri production | Active LIVE configuration; all required fields present; certificate, CIT/MIT IDs and merchant profile match the legacy monolith; verified TLS to the transaction and 3DS endpoints | Checkout return/success/failure domain does not resolve from this host; deployment stopped. Provider authentication, current credential validity and payment/3DS acceptance remain untested. |
| iVeri QA | Two active TEST rows; separate database and card-session key; saved return URLs | Both rows contain placeholder-marked certificate, CIT/MIT and merchant-profile identifiers. Saved Lite transaction URL answers HEAD with 404 and differs from the Enterprise WebAPI payload used by the adapter; confirm the provider-approved endpoint. QA checkout domain does not resolve. |
| CPS QA | Distinct private/public key pair; effective Docker host/pin/user/key mount found; pinned SSH authentication and listing of outbound, inbound, ACK, NACK, UNPAID and STATEMENT directories succeeded | Bank-assigned file prefix/indicator and bank-side routing are not confirmed. Onboarding documents explicitly label filenames as placeholders. The documented QA account rejects the saved QA key; the working runtime account differs. Archive is not persistent across container replacement. |
| CPS production | Separate valid private/public key pair exists; active merchant profile contains required fields with valid local shapes | Production-selected environment points to the QA key/account. Production container cannot access that key path and has no CPS secret mount. Documented production account rejects the saved production key. Bank naming/routing and persistent archive remain unresolved. |

No live credential changes, deployments, database writes, payment requests, uploads, remote downloads, renames or deletes were performed. Directory listings and unauthenticated HTTPS HEAD requests were the only external service probes, in addition to SSH authentication and DNS queries.

## Configuration sources and precedence

Inspected sources:

- `apps/transact-api/.env` and `.env.sandbox`, workspace root environment, application environment selection, PM2 ecosystem and deployment script.
- Saved and backup PM2 process definitions; relevant process identities; Docker running and stopped containers, environment overrides and mount mappings.
- Both configured Transact databases' `MerchantPspConfig` CARD/EFT rows.
- `/home/octoadmin/golink/transact/api/.env` and legacy provider configuration code, plus configuration file discovery under the monolith and suite.
- `/home/octoadmin/golink-secrets/cps-sftp/{qa,prod}/`, corresponding public keys, and the QA/production bank onboarding CSVs.

The current source selects `.env.sandbox` only when process `NODE_ENV=sandbox`; otherwise it selects `.env`. Process variables override file values. The default file itself says `development`, while the saved production Docker and PM2 definitions explicitly select `production`.

Both `transact-api` and `transact-api-sandbox` Docker containers are stopped. They were inspected without starting them. Their database names and authentication identities match the corresponding workspace configuration; Docker uses hostname `pg` while host-side access uses the local database endpoint. The QA and production databases are distinct. The saved sandbox card-session encryption key differs from the file's key; both have valid 32-byte hexadecimal shape. Preserve the effective runtime key when recreating the service: silently replacing it could invalidate encrypted sessions.

The sandbox container supplies the CPS host and fingerprint that are blank in `.env.sandbox`. Its read-only `/home/octoadmin/golink-secrets` → `/secrets` mount makes `/secrets/cps-sftp/qa/id_ed25519` valid **inside that container**. Its absence at the same path on the host does not mean the QA key is missing. This corrects the earlier host-only assessment.

The production container mounts only the workspace. Its effective CPS key path is `/home/octoadmin/golink-secrets/cps-sftp/qa/id_ed25519`, which is not mounted and was also confirmed absent from the stopped container's filesystem. Starting that container cannot fix the missing mount or establish production account isolation.

## iVeri details

The production configuration has distinct CIT and MIT application IDs, GUID-shaped certificate/application identifiers, and all four values match the existing legacy production settings. This supports configuration provenance; it does not prove that the bank currently authorizes them.

Both QA rows have placeholder-marked values in `certId`, `appIdCit`, `appIdMit` and `merchantProfileId`. The identifiers are not GUID-shaped. No provider-issued QA replacements were found in the inspected environment/deployment/secret locations. They must not be replaced by copying production identifiers or simply changing LIVE to TEST without provider confirmation.

The adapter sends an Enterprise WebAPI transaction payload. Production points to `https://portal.nedsecure.co.za/api/transactions`; QA points to `https://portal.iveri.net/Lite/Transactions/Execute.aspx`. The latter is inconsistent with the adapter's selected product and needs provider validation; no guessed replacement was applied. Verified-TLS HEAD results were 405 for the production transaction and 3DS enrollment endpoints and 404 for the QA transaction endpoint. These are reachability observations, not authentication tests.

Both environments have HTTPS return/success/failure URL strings and valid-format card-session keys. DNS queries for A, AAAA and CNAME returned `ENOTFOUND` for `transact.golink.co.ls` and `sandbox.transact.golink.co.ls` from this host. Therefore public 3DS return reachability is not established. No enrollment or debit request was made to test it.

## CPS details

Both saved key pairs parse successfully, match their public-key files, are distinct, and have private-file mode `0600`. Thus neither QA nor production key material is missing from the host secret store.

The effective sandbox account authenticated using the trusted SHA-256 host pin. All six configured directories existed and allowed listing. This verifies application-side SFTP access only. It does not establish that Nedbank collects from or delivers to that account.

The account names in the onboarding documents differ from the runtime account. One pinned-host public-key authentication attempt per documented account, using its matching QA/production key, was rejected. No alternate-key guessing or repeated retries were performed. Resolve the account/key registration discrepancy with the SFTP owner before changing deployment identities.

The QA CSV is malformed for standard parsing: its header has 11 columns while the data row yields 20 because comma-containing fields are not consistently quoted. The QA username was recovered from the split row and checked for valid account-name characters; the production file parses as 11 columns. Do not use positional automation against the QA file without correcting its format.

Both database CPS profiles contain `clientProfileNumber`, `nominatedAccountNumber`, `fileNamePrefix` and `clientIndicator`; configured account/field lengths pass local shape checks, and the profiles differ between environments. These checks do not verify bank assignment. Both bank documents explicitly describe the filename convention as **“PLACEHOLDER - NOT CONFIRMED”**, copied from a reference implementation, and say Nedbank confirmation is needed. The destination-server and source-path cells are blank. Therefore those documents cannot certify complete bank-side routing or naming.

Both containers archive CPS files under unmounted `/tmp` directories. Archives survive neither container replacement nor an image recreation that discards the writable layer. No write-permission probes were performed.

## Required corrections, in order

1. Recover provider-issued iVeri QA certificate/application/profile identifiers and the supported Enterprise/3DS endpoint contract from the approved provider credential source. Replace the placeholder rows only after confirming the intended merchant mapping.
2. Restore/confirm QA and production checkout DNS and reverse-proxy routing before attempting 3DS. The stopped containers and PM2/deployment references need a deliberate deployment choice; this audit does not restart them.
3. Confirm which CPS SSH accounts are application bridge accounts and which are bank accounts. Register the matching QA/production public keys where needed, and establish the bank pickup/return mapping. The already-working sandbox account must not be silently treated as a production account.
4. Make production CPS configuration explicitly use the verified production account, production key and read-only secret mount. Do not merely repoint its key until authentication and directory mappings are verified.
5. Obtain assigned CPS profile/account/naming values and inbound/outbound routes for each environment. Repair the malformed QA onboarding CSV using confirmed source data, not guessed fields.
6. Add persistent CPS archive storage and preserve the effective per-environment card-session encryption keys in the chosen deployment configuration.
7. Only then run approved CPS sample-file and iVeri test-card/3DS acceptance scenarios. Production credential validity and bank processing cannot be certified by these read-only probes.

Configuration corrections were not guessed or applied to live settings because the missing values and account mapping are not established by the discovered evidence. The exact row IDs, environment-field checks, mount mappings and redacted probe results are in [the audit evidence](GoLink_Provider_Config_Audit_2026-10-13.json). No secret values or account numbers are included.
