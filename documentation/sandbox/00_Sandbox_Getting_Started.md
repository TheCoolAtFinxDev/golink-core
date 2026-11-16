# Golink Transact Sandbox: Getting Started

The sandbox is a separate copy of Golink Transact for development and testing. It has its own database, containers and test merchant. Payments go to the providers' test environments, so no real money moves.

Your login and API key were sent in a separate email. This guide has no secrets in it.

## 1. Before you start: reach the sandbox

The public DNS record for `sandbox.transact.golink.co.ls` hasn't been created yet. Until it is, add this line to your computer's hosts file:

```
102.209.117.154  sandbox.transact.golink.co.ls
```

- **Windows:** open Notepad as Administrator and edit `C:\Windows\System32\drivers\etc\hosts`.
- **macOS / Linux:** run `sudo nano /etc/hosts`.

Then open <https://sandbox.transact.golink.co.ls>. The HTTPS certificate is valid, so you should get no browser warning. Remove the line once the DNS record exists.

## 2. Addresses

| What | URL |
|---|---|
| Admin portal (log in here) | https://sandbox.transact.golink.co.ls/auth/login |
| API base URL | https://sandbox.transact.golink.co.ls/api |
| Interactive API docs (Swagger) | https://sandbox.transact.golink.co.ls/api/docs |
| OpenAPI spec (import into Postman or Insomnia) | https://sandbox.transact.golink.co.ls/api/docs-json |
| Hosted payment page (card, payment links) | https://sandbox.transact.golink.co.ls/pay/{shortCode} |

## 3. Your access

| Item | Value |
|---|---|
| Test merchant | **Batlokoa Financial Services** (`1b12c499-129d-4b1b-a7f6-fb67792e2f7b`) |
| Portal role | **OPERATOR** on Batlokoa: payments, refunds, payment links, CPS files, approvals. You can view users and roles but not change them. API keys and provider settings are managed by Golink. |
| API key | Your own `glk_test_…` key on Batlokoa. It can be revoked without affecting anyone else. |

To change your portal password or get another key, ask Mohau.

## 4. Two ways to authenticate

**Merchant API (what an integrating system uses):** send your key in a header.

```
X-Api-Key: glk_test_…
```

**Admin endpoints (what the portal uses, `/api/admin/...`):** log in to get a token, then send it as a Bearer token.

```bash
curl -s -X POST https://sandbox.transact.golink.co.ls/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"<your email>","password":"<your password>"}'
# → { "token": "eyJ…", "user": { … } }   (the field is "token"; Swagger wrongly calls it access_token)

curl -s https://sandbox.transact.golink.co.ls/api/admin/cps-batches/queue \
  -H 'Authorization: Bearer eyJ…'
```

Tokens last 24 hours. If you get a 401, log in again.

## 5. Rules that apply to every payment

- **Amounts are in minor units (lisente).** `amountMinor: 1000` is LSL 10.00.
- **`idempotencyKey` is required.** If you resend the same key, you get the existing payment back and nothing runs twice. If you send the same key with different details, you get HTTP 409. Use a new key for each new test payment.
- **Statuses:** `PENDING → PROCESSING → SUCCEEDED | FAILED | CANCELLED`. Async rails (EFT, M-PESA, EcoCash, C-Pay) return `PROCESSING` first. Check the result later with `GET /api/payments/{id}` or a webhook.
- **Webhooks (optional):** `POST /api/webhooks` registers your endpoint. Keep the secret it returns, because it's shown only once. Each delivery carries `X-Golink-Signature: sha256=<hmac>`.

## 6. What works on the sandbox today

| Rail | Status | Guide |
|---|---|---|
| **EFT (Nedbank CPS)** | Works up to file delivery. You can queue items, generate the file, download it and upload it to Nedbank's QA SFTP. Nedbank's replies (ACK/NACK/unpaid) only start arriving after Nedbank switches on Connect Direct. Until then they test our files by email. | `01_EFT_CPS_Testing_Guide.md` |
| **Card (iVeri)** | **Not yet chargeable.** The flow and pages are in place, but the sandbox still has placeholder iVeri QA credentials, so a card charge will fail at the bank step. | `02_Card_Testing_Guide.md` |
| M-PESA, EcoCash, C-Pay | Configured but not re-verified for this handover. Ask before relying on them. | Swagger docs |

## 7. Good habits

- Use clear, unique references, for example `MATSEPE-EFT-2026-11-10-01`, so your test payments are easy to find.
- Don't put real customer data into the sandbox. Use the test accounts in the guides.
- Keep the API key out of code repositories and screenshots.
- Report problems with the payment ID, the time, and the request you sent.
