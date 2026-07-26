# Golink Transact — Integration Guide for IthembaHealth

**Scope:** This guide covers only the two rails IthembaHealth is integrating: **M-PESA** and **C-Pay**. For the full platform reference (all rails, all admin endpoints), see `Golink_Transact_Integration_Guide.md` in this same folder.

**Base URL (Sandbox):** `https://sandbox.transact.golink.co.ls/api`
**Base URL (Production):** `https://transact.golink.co.ls/api`
**Swagger UI:** `{baseUrl}/docs`

---

## 1. Before you write any code — onboarding requirements

Golink Transact does not hold its own M-PESA or C-Pay merchant account on your behalf. **IthembaHealth must hold its own merchant relationship with each PSP**, and supply the resulting credentials to Golink so we can configure your `MerchantPspConfig` record. Nothing works until this is done, for either rail.

### M-PESA (Vodacom Lesotho)

You need, per environment (sandbox and live are separate Vodacom relationships):

| Field | What it is | Source |
|---|---|---|
| `shortCode` | Your M-PESA business shortcode | Issued by Vodacom when you register as a merchant |
| `apiKey` | Your OpenAPI application key | Vodacom OpenAPI developer portal, tied to your shortcode |

You do **not** need to supply an RSA public key — Vodacom's platform key is the same for every merchant and is already hardcoded into Golink Transact.

If IthembaHealth also wants **M-PESA Direct Debit** (recommended for recurring member premiums — see §4), there's no additional credential, but Vodacom must have Direct Debit enabled on your shortcode. Ask your Vodacom account manager to confirm this is active before testing mandate creation.

### C-Pay (Chaperone Payments)

| Field | What it is | Source |
|---|---|---|
| `clientCode` | Your C-Pay client identifier | Issued by Chaperone when you register |
| `apiKey` | Your C-Pay API key | Chaperone client portal |
| `merchantCode` | Your C-Pay merchant code | Chaperone client portal |
| `clientSecret` | Used to compute the HMAC-SHA256 checksum on every request | Chaperone client portal — **keep this off any client-side code, server only** |

### What Golink configures (you don't need to supply this)

`baseUrl` and `callbackBaseUrl` for both rails are platform infrastructure — Golink points these at the right PSP environment (sandbox vs production) and routes PSP callbacks back into our infrastructure. You never see or configure these directly.

### Action item

Email your shortcode/apiKey (M-PESA) and clientCode/apiKey/merchantCode/clientSecret (C-Pay) — sandbox values first — to your Golink onboarding contact. We'll provision your `MerchantPspConfig` and issue your `X-Api-Key`.

---

## 2. Authentication

Every request carries your merchant API key:

```
X-Api-Key: glk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

(`glk_test_...` in sandbox.) This single key authorizes calls across both rails — you don't need separate keys per PSP.

---

## 3. The core call: `POST /payments`

One endpoint for every payment, regardless of rail. The gateway resolves which PSP to call and which transaction type to use automatically — you never specify the transaction type yourself.

```json
{
  "idempotencyKey": "premium-2026-07-member042",
  "direction": "DEBIT",
  "rail": "MPESA",
  "amountMinor": 15000,
  "currency": "LSL",
  "payer": { "phone": "26662227190", "name": "Member Name" },
  "payee": {},
  "sourceReference": "MEMBER-042-JUL2026"
}
```

- `amountMinor` is always smallest-unit — LSL 150.00 = `15000`.
- `idempotencyKey` is mandatory and scoped to your merchant. Retry the same key safely on any timeout — it returns the original response, never double-charges.
- **`payee` for DEBIT payments:** omit it, or send `{}`. The gateway automatically fills it with your registered merchant name (`IthembaHealth`) — anything you send is ignored. This exists specifically so reconciliation reports never show a payee mismatch.

---

## 4. M-PESA — what you can do

| Capability | Direction | Use case for IthembaHealth |
|---|---|---|
| `C2B` | DEBIT | One-off premium collection — USSD push to member |
| `DIRECT_DEBIT` | DEBIT | Recurring premium collection — silent, no USSD per cycle |
| `B2C` | CREDIT | Pay a provider/practitioner directly to their phone wallet |
| `B2B` | CREDIT | Pay a provider that has a registered M-PESA business shortcode |

### 4.1 One-off collection (C2B)
```json
{ "direction": "DEBIT", "rail": "MPESA",
  "payer": { "phone": "26662227190", "name": "Member Name" },
  "payee": {},
  "amountMinor": 15000, "currency": "LSL",
  "idempotencyKey": "premium-2026-07-member042" }
```
Async — response is `PROCESSING`. Member gets a USSD prompt; final result via webhook.

### 4.2 Recurring collection — Direct Debit (recommended for monthly premiums)

This is the better fit for subscription-style billing: one consent USSD prompt, then silent charges every cycle with no member interaction.

**Step 1 — create the mandate (once per member):**
```
POST /mandates
{
  "customerPhone": "26662227190",
  "reference": "MEMBER-042",
  "agreedTC": true,
  "frequency": "04",
  "expiryDate": "20271231"
}
→ { "id": "uuid", "mandateId": "15045", ... }
```
Store the returned `id` against the member record — it's the `storedPaymentMethodId` for every future charge.

**Step 2 — charge silently each billing cycle:**
```
GET /mandates/{id}/check?amount=150        ← verify Active + sufficient balance first (recommended)
POST /payments
{ "direction": "DEBIT", "rail": "MPESA",
  "storedPaymentMethodId": "<mandate-id>",
  "payer": {}, "payee": {},
  "amountMinor": 15000, "currency": "LSL",
  "idempotencyKey": "premium-2026-08-member042" }
```
This is **synchronous** — `SUCCEEDED`/`FAILED` comes back in the response immediately, no waiting on a webhook. If the mandate isn't Active, the gateway rejects with `422` before attempting any charge.

**Cancel when a member leaves:**
```
DELETE /mandates/{id}
```

### 4.3 Paying a provider (B2C or B2B)

```json
{ "direction": "CREDIT", "rail": "MPESA",
  "payer": {},
  "payee": { "phone": "26662227190", "name": "Dr. Provider" },
  "amountMinor": 50000, "currency": "LSL",
  "idempotencyKey": "payout-claim-7781" }
```
Use `payee.phone` for a provider paid to their personal/business wallet (`B2C`), or `payee.shortCode` if the provider has a registered M-PESA business shortcode (`B2B`). Both are async — `PROCESSING`, final result via webhook. Before disbursing, the gateway automatically queries Vodacom to log the beneficiary's registered name (non-blocking — informational only, doesn't stop the payment if the lookup fails).

---

## 5. C-Pay — what you can do, and what you can't

| Capability | Direction | Use case for IthembaHealth |
|---|---|---|
| `C2B` | DEBIT | Premium collection — two mechanisms, see below |
| `B2C` | CREDIT | Pay a provider to their wallet (C-Pay, or cross-network into M-PESA/EcoCash) |

**There is no `B2B` on C-Pay.** It's a wallet-to-wallet gateway — there's no business shortcode concept. If you submit `payee.shortCode` on a CREDIT/CPAY payment (mirroring the M-PESA B2B pattern), the gateway rejects it with `422: Rail CPAY does not support transaction type B2B` **before any PSP call is made**. To pay a provider via C-Pay, always use `payee.phone` — that resolves to `B2C` and goes through as a wallet disbursement, which works fine for a business recipient too (C-Pay doesn't distinguish business wallets from personal ones).

### 5.1 Collection — USSD push (default, one-step)
```json
{ "direction": "DEBIT", "rail": "CPAY",
  "payer": { "phone": "26650123456", "name": "Member Name" },
  "payee": {},
  "amountMinor": 15000, "currency": "LSL",
  "idempotencyKey": "premium-2026-07-member042-cpay" }
```
Member confirms via USSD push or by dialing C-Pay USSD and selecting "Pay Merchant." Async — `PROCESSING`, final result via webhook.

### 5.2 Collection — OTP (two-step)
```json
{ "direction": "DEBIT", "rail": "CPAY",
  "payer": { "phone": "26650123456", "name": "Member Name", "otpMedium": "sms" },
  "payee": {},
  "amountMinor": 15000, "currency": "LSL",
  "idempotencyKey": "premium-2026-07-member042-cpay-otp" }
```
Setting `payer.otpMedium` (`sms` / `email` / `ussd`) switches to OTP confirmation instead of USSD push. Response is `PROCESSING`; once the member reads back their code, complete the charge:
```
POST /payments/{id}/confirm-otp
{ "otp": "123456" }
```
This second call returns the **final** `SUCCEEDED`/`FAILED` status directly — no webhook wait for this leg.

### 5.3 Paying a provider (B2C / wallet disbursement)
```json
{ "direction": "CREDIT", "rail": "CPAY",
  "payer": {},
  "payee": { "phone": "26650123456", "name": "Dr. Provider", "walletOperator": "mpesa" },
  "amountMinor": 50000, "currency": "LSL",
  "idempotencyKey": "payout-claim-7781-cpay" }
```
`payee.phone` is the provider's wallet number. `payee.walletOperator` is optional:
- Omit it → credits the provider's **C-Pay** wallet.
- Set `"mpesa"`, `"ecocash"`, `"mywallet"`, or `"khetsi"` → cross-disburses directly into that network's wallet instead.

For a provider with no existing C-Pay account, include KYC details so the wallet can be created:
```json
"payee": { "phone": "26650123456", "name": "Dr. Provider",
  "kyc": { "fullName": "Dr. Provider", "idDocument": [{ "idType": "ID", "idNumber": "123456789", "issuerCountry": "LS" }] } }
```
Async — `PROCESSING`, final result via webhook. **C-Pay has no refund API** — `POST /payments/:id/refund` will tell you to process it through the C-Pay merchant portal instead.

---

## 6. Async results — webhooks

Two callback mechanisms exist; you only ever deal with one of them.

1. **PSP → Golink** (internal): Vodacom and C-Pay call Golink's infrastructure directly. You never see or configure this.
2. **Golink → IthembaHealth** (this is yours): register your endpoint once —
```
POST /webhooks
{ "url": "https://your-app.example.com/golink/webhook",
  "events": ["payment.succeeded", "payment.failed", "payment.refunded"] }
→ { "id": "uuid", "secret": "whsec_..." }
```
Store `secret` — shown once. Verify every delivery:
```js
const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
if (expected !== req.headers['x-golink-signature']) return res.status(401).end();
```
Respond 2xx. Failed deliveries retry up to 5 times (1m → 5m → 30m → 2h → 8h).

### Which calls need a webhook vs. resolve synchronously

| Call | Sync or async |
|---|---|
| MPESA C2B | Async — webhook |
| MPESA Direct Debit charge | **Synchronous** — final status in the response |
| MPESA B2C / B2B | Async — webhook |
| CPAY C2B (USSD push) | Async — webhook |
| CPAY C2B (OTP) | Async to initiate, then **synchronous** at `confirm-otp` |
| CPAY B2C | Async — webhook |

If a PSP callback never arrives, Golink's background poller queries the PSP directly and resolves the payment within ~15 minutes; after 24 hours with no resolution it's marked `FAILED` and the webhook still fires, so you're never left waiting indefinitely.

---

## 7. Error handling

| HTTP | Meaning | What to do |
|---|---|---|
| `400` | PSP rejected — bad phone, declined, insufficient balance | Surface to the user / log; check `failureReason` in the response |
| `401` | Bad/missing API key | Check `X-Api-Key` |
| `404` | Payment/mandate not found | Confirm the ID belongs to your merchant |
| `409` | Same idempotency key reused with different params | Bug in your key generation — keys must be unique per logical payment |
| `422` | Unsupported transaction type for the rail, mandate not active, missing PSP config | Read the message — e.g. `payee.shortCode` on CPAY, or an inactive Direct Debit mandate |
| `5xx` | Platform error | Retry with the **same** idempotency key — safe, never double-charges |

On a synchronous `FAILED` response (e.g. an immediate M-PESA B2C rejection), the response body includes a `failureReason` field directly — you don't need a second `GET /payments/:id` call to find out why.

---

## 8. Quick reference

| Want to... | Call |
|---|---|
| Collect a one-off premium | `POST /payments` — DEBIT, MPESA or CPAY, `payer.phone` |
| Set up recurring premium collection | `POST /mandates` then `POST /payments` with `storedPaymentMethodId` (MPESA only) |
| Pay a provider to their wallet | `POST /payments` — CREDIT, `payee.phone` (B2C on either rail) |
| Pay a provider with an M-PESA business shortcode | `POST /payments` — CREDIT, MPESA, `payee.shortCode` (B2B — **MPESA only**, not CPAY) |
| Confirm a C-Pay OTP collection | `POST /payments/:id/confirm-otp` |
| Check payment status manually | `GET /payments/:id` |
| Refund (MPESA only) | `POST /payments/:id/refund` |
| Register for async results | `POST /webhooks` |
