# M-PESA coverage — Golink Transact (sandbox, 3 December 2026)

Every M-PESA operation in `apps/transact-api/src/psp/mpesa/mpesa.provider.ts`, tested two ways:

- **Direct**: the harness calls Vodacom's sandbox with the same payloads the provider builds (`run-all.sh`, `results.jsonl`, and the filled Vodacom template).
- **Through Transact**: `transact-e2e.js` drives Transact's public API as the sandbox merchant Golink Charlie (`transact-e2e-results.json`).

| Operation | Vodacom endpoint | Direct | Through Transact | Status |
|---|---|---|---|---|
| Session | `GET /getSession/` | Pass | Pass (every call) | Proven |
| C2B (customer approves on phone) | `POST /c2bPayment/singleStage/` | 8/8 scenarios | Success, wrong PIN, insufficient balance, timeout | Proven |
| B2C (payout to wallet) | `POST /b2cPayment/` | 7/7 scenarios | Success, failure | Proven |
| B2B (pay a shortcode) | `POST /b2bPayment/` | 7 scenarios (receiver `0000NN`) | Success, failure | Proven |
| Transaction status | `GET /queryTransactionStatus/` | 7/7 scenarios | Timeout left PROCESSING for the poller | Proven with sandbox references; querying a real transaction ID can only be proven live |
| Reversal | `PUT /reversal/` | 7/7 scenarios (TransactionID `00000000000NN`, 13 digits) | Reaches Vodacom; the sandbox answers INS-999 for any real TransactionID | Request format proven; full flow needs live |
| Direct Debit: create mandate | `POST /directDebitCreation/` | Success, internal error, rejected | Success, rejection with readable reason | Proven |
| Direct Debit: query mandate | `GET /queryDirectDebit/` | INS-999 for every value tried | INS-999 | **Blocked: need Vodacom sandbox test values** |
| Direct Debit: charge mandate | `POST /directDebitPayment/` | INS-999 for every value tried | INS-999 | **Blocked: need Vodacom sandbox test values** |
| Direct Debit: cancel mandate | `PUT /directDebitCancel/` | INS-999 for every value tried | INS-999 | **Blocked: need Vodacom sandbox test values** |
| Beneficiary name | `GET /queryBeneficiaryName/` | 503 from Vodacom (same 503 as a made-up path) | 503, reported as a readable reason; B2C carries on without it | **Blocked: service not available on our sandbox app** |

## Sandbox test values found

- C2B MSISDN `0000000000NN`: 01 success, 02/03 INS-9 timeout, 04 INS-6 (HTTP 401), 05 INS-1, 07 INS-15, 08 INS-2006, 09 INS-1.
- B2C MSISDN: 01 success, 02 INS-1, 03 INS-6, 04 INS-9, 05 INS-15, 06 INS-2006, 07 INS-1.
- B2B receiver shortcode `0000NN`: 01 success, 02 INS-1, 03 INS-6, 04 INS-9, 05 INS-15, 06 INS-2006, 07 INS-1.
- Status query reference: 12-digit 01 Completed, 02 INS-1, 03 INS-6, 07 INS-1; 21-digit …01 Completed + reversed, …02 INS-45, …05 INS-1.
- Reversal TransactionID (13 digits): 01 success, 02 INS-1, 03 INS-6, 04 INS-15, 05 INS-2006, 06 INS-35, 07 INS-1, 08 INS-44.
- Mandate creation MSISDN: 01 success, 02 INS-1, 03 INS-6.
- Anything else answers INS-999 "Invalid Use Case".
- The sandbox app only accepts `Origin: http://102.209.117.154`.

## Fixes made while testing

- `903ca8c`: an HTTP 401 that carries INS-6 is no longer retried as an expired session, so a customer is not prompted twice after a wrong PIN.
- `716bd37`: mandate and beneficiary failures report Vodacom's reason instead of "Request failed with status code N".

## Needed from Vodacom

1. Sandbox test values (or test cases) for Direct Debit query, charge and cancel.
2. The Query Beneficiary Name service enabled on our sandbox app, or confirmation it is not offered in Lesotho.
3. For live: credentials per merchant shortcode, the live public key, Direct Debit enabled on the live app, and our production Origin registered.
