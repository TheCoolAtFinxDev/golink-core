# Card (iVeri) Testing Guide

> **Current status (10 Nov 2026): card charges can't complete on the sandbox yet.** The sandbox's iVeri settings still hold placeholder QA credentials, and Golink is waiting for iVeri/Nedbank to issue real QA ones. You can test everything up to the bank step (creating links, the payment page, form validation, error handling). The charge itself will be declined until the credentials are in. You'll be told when card testing is open.

## 1. How card payments work

Card payments need **3-D Secure**, the bank's one-time-PIN check. Golink handles it on its **hosted payment page**, so integrating systems never touch card numbers.

```
Create a payment link ─► customer opens /pay/{shortCode} ─► chooses Card, enters card details
        ─► bank 3-D Secure check (OTP) ─► iVeri charges the card ─► success or failure page
                                                     └─► payment SUCCEEDED / FAILED (+ webhook)
```

The card number is entered only on Golink's page and is encrypted. Integrating systems are kept out of card-data (PCI) scope.

## 2. Test cards (once card testing opens)

| Card | Number | Expiry | CVV |
|---|---|---|---|
| Visa | 4111 1111 1111 1111 | any future date, e.g. 12/28 | any 3 digits |
| Mastercard | 5500 0055 5555 5559 | any future date | any 3 digits |

Use only these test numbers on the sandbox. **Never enter a real card.**

## 3. Step by step

### Option A: Payment link from the portal (easiest)

1. In the portal, open **Payment Links** and click **Create Payment Link**.
2. Fill in the form:
   - **Merchant:** Batlokoa (`1b12c499-129d-4b1b-a7f6-fb67792e2f7b`)
   - **Title:** e.g. "Card test 1"
   - **Amount:** in **lisente**, e.g. `1000` = LSL 10.00. Leave it empty to let the payer type an amount.
   - **Max uses:** `1`, for a one-off test
3. Click **Generate Link**. Copy the short code and open `https://sandbox.transact.golink.co.ls/pay/{shortCode}`.
4. On the payment page choose **Card**, enter a test card, and follow the 3-D Secure prompt.
5. You land on the success or failure page. Check the result under **Payments**.

### Option B: Payment link from the API

The payment-link endpoint uses your portal login token (see the Getting Started guide):

```bash
curl -s -X POST https://sandbox.transact.golink.co.ls/api/admin/payment-links \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "merchantId": "1b12c499-129d-4b1b-a7f6-fb67792e2f7b",
    "title": "Card test 1",
    "amountMinor": 1000,
    "currency": "LSL",
    "allowedRails": ["CARD"],
    "maxUses": 1
  }'
# → { "shortCode": "ABC123", … }  →  open https://sandbox.transact.golink.co.ls/pay/ABC123
```

### Option C: Direct card API

`POST /api/payments` with `rail: "CARD"` and `cardData` exists, but only for card-data (PCI) certified systems. Don't build an integration on it. Use payment links.

## 4. What to check

- The payment page shows the right merchant, title and amount.
- Card form validation rejects bad numbers and expired dates before submitting.
- The 3-D Secure screen appears and returns to Golink afterwards.
- The success page shows a receipt. The failure page shows a clear reason and a **Try again** option.
- The payment appears under **Payments** with the right status, and a webhook arrives if you registered one.
- A one-use link (`maxUses: 1`) can't be paid twice.

## 5. Refunds

Once a card payment has succeeded, open it under **Payments** and use **Refund**. Refunds may need a second person to approve them; they appear under **Approvals**. Card refunds go back to the card through iVeri. Mobile-money refunds aren't supported yet.

## 6. Common errors

| Message | Meaning |
|---|---|
| Card declined / Do Not Honour | The bank refused the card. While the placeholder credentials are in place, **every** card attempt ends like this. |
| 3DS authentication failed | The OTP step failed or was abandoned. Try again. |
| Link not found (404) | The link expired, was cancelled, or reached its max uses. |
