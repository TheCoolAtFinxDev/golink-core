# CPS and iVeri read-only verification

Date: 2026-10-13. Authorized scope: configuration inspection and read-only connectivity; no financial submissions.

## Results

- The main and sandbox Transact environment files point to distinct databases. Both were read successfully without printing credentials.
- The sandbox database contains two active CARD/iVeri configurations in test mode, each with certificate ID, CIT/MIT application IDs, merchant profile and URL populated. It also contains an active EFT/CPS profile with profile/account fields populated. Presence does not establish validity with the provider.
- The main database contains an active iVeri configuration in live mode. It was excluded from endpoint testing.
- The saved sandbox iVeri URL completed a verified TLS connection and answered an unauthenticated HEAD request with HTTP 404. This proves HTTPS reachability only, not API authentication, application validity, payment processing or 3DS completion.
- CPS connectivity using the main environment's saved key succeeded: the SSH host fingerprint matched its configured pin, public-key authentication succeeded, and configured inbound/outbound directories existed and permitted listing. No remote filenames or contents were retained in this report.
- The separate sandbox environment has no CPS host/fingerprint and its configured private-key file is absent. The working main environment's CPS account cannot yet be classified as QA versus production from the onboarding spreadsheets: the host appears in both, and neither parsed username matches the configured account. Successful access is not evidence of a bank-side QA handoff.

## Next boundary

Confirm whether the working CPS account is the intended QA account and whether the bank-side routing is enabled. Then use approved CPS sample data and iVeri test-card/3DS scenarios for controlled end-to-end acceptance. iVeri application authentication and CPS bank acknowledgement/reconciliation remain unverified.

No credentials were changed. No database writes, file uploads/downloads/renames/deletes, card requests, OTP prompts or payment submissions were performed.

## Superseding discovery

The [complete QA/production configuration audit](GoLink_Provider_Config_Audit_2026-10-13.md) found Docker overrides and mounts that make the CPS QA connection usable, and placeholder-marked iVeri QA identifiers despite nonempty fields. Use that report for the current completeness verdict.
