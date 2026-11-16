# Provider sandbox acceptance readiness

Date: 2026-10-13. Status: local acceptance harness verified; external provider acceptance blocked on configuration and provider evidence.

## Existing evidence

The existing `GoLink_Provider_Sandbox_Evidence_2026-10-13.json` records M-PESA HTTP 401 failures for collection, invalid-MSISDN and disbursement scenarios. Its unknown-reference results have no provider code. Those records do not establish successful authentication, business rejection or working reconciliation. The historical evidence file was preserved unchanged.

Neither sandbox provider configuration nor callback credentials were configured in this session's environment. No new external provider request or payment was attempted. Working sandbox credential locations and required launch providers have been requested from the user; secrets should remain in the approved secret store, not chat or source control.

## Harness changes

- Sandbox URL validation requires HTTPS and an exact `sandbox` or `uat` path segment, and rejects embedded credentials, query strings and fragments. A path marker is a guard against accidental configuration mistakes, not proof that a host is a provider sandbox; verify the hostname and account before use.
- Configuration alone no longer triggers payment requests. Financial-request scenarios additionally require `PSP_SANDBOX_ALLOW_PAYMENTS=true`.
- M-PESA collection/disbursement checks require `INS-0` and a reference. Invalid-MSISDN verification requires `INS-2051`, so an authentication failure cannot pass as a business rejection.
- Known successful payment verification requires a successful provider query and `SUCCESS`; `PENDING` is no longer accepted as proof of final-state reconciliation. Asynchronous completion may require a later read-only run with the saved reference; the harness does not resend or automatically retry a payment.
- Unknown-reference checks require the expected code supplied from the confirmed provider contract. An empty body, authentication failure or generic unresolved result is insufficient. Do not configure an authentication or unsupported-operation code as the expected unknown-reference code.
- Evidence records now include `verified`, reflecting whether scenario assertions passed. Free-form provider descriptions and failure messages are omitted from new evidence records. References remain operational identifiers and should be handled accordingly.

## Required configuration

| Variable | Purpose |
|---|---|
| `PSP_SANDBOX_MPESA_CONFIG` | Approved M-PESA sandbox configuration JSON |
| `PSP_SANDBOX_ECOCASH_CONFIG` | Approved EcoCash UAT configuration JSON |
| `PSP_SANDBOX_MPESA_KNOWN_REFERENCE` | Existing successful payment reference for a read-only status check |
| `PSP_SANDBOX_MPESA_UNKNOWN_CODE` | Confirmed M-PESA unknown-reference response code |
| `PSP_SANDBOX_ECOCASH_UNKNOWN_CODE` | Confirmed EcoCash unknown-reference response code |
| `PSP_SANDBOX_ALLOW_PAYMENTS` | Explicit `true` enables collection/disbursement scenarios |
| `PSP_SANDBOX_ECOCASH_MSISDN` | Approved test phone; EcoCash collection requires this and the payment flag |
| `PSP_SANDBOX_EVIDENCE_FILE` | Separate output path for new evidence; preserve previous runs |

Use the existing Nx Transact test target in an isolated workspace. Supply secrets through its environment without printing them. Leave payment enablement unset for status-only checks. With no provider configuration, the suite is skipped. Missing scenario-specific inputs also skip those cases; a green Nx result with skipped cases is not provider acceptance.

## Verification and next steps

`npm exec nx -- run-many -t typecheck test -p transact-api --parallel=1 --skipNxCache` passed in `/tmp/golink-baseline-b8du4y89`, with `NX_WORKSPACE_ROOT_PATH` explicitly set and Nx daemon/plugin isolation disabled. Results: 176 tests passed, 38 opt-in cases skipped. This includes 15 new local harness checks. Database-backed payment tests and external sandbox tests were not enabled for this harness-only change. Evidence: `/tmp/golink-sandbox-checks.log`.

Next, confirm required launch rails and working sandbox configuration; repair M-PESA authentication before interpreting financial results. Capture provider-confirmed success, failure, unknown-reference and delayed-result behavior, then exercise authenticated callback delivery through the configured provider or verified gateway. C-Pay/iVeri acceptance, amount/currency/merchant correlation, reversals and the other release gates remain open. No claim of production readiness or portal payment enablement follows from these local checks.
