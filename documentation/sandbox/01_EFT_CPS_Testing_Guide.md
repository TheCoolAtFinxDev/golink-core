# EFT (Nedbank CPS) Testing Guide

EFT collections and payments go to Nedbank as **CPS files**: fixed-width text files that hold many transactions at once. Golink doesn't send a file per payment. It **queues** each EFT payment and releases them in **one file per merchant**, either when someone presses **Generate now** or on the scheduled run.

## 1. How it works

```
POST /api/payments (rail EFT) ──► queued (payment = PROCESSING)
                                     │
        Generate now (portal) ───────┤  or the scheduled run (off for now)
                                     ▼
              one CPS file: header + one line per item + trailer
                                     │
                       uploaded to Nedbank's QA SFTP (/outbound)
                                     │
        Nedbank replies: ACK / NACK (validation), UNPAID (bounced), STATEMENT (settled)
                                     ▼
                     payments become SUCCEEDED or FAILED (+ webhook)
```

Nedbank's replies only arrive automatically once Nedbank switches on the **Connect Direct** link. For now, Lucas Ntakha (Nedbank) tests our files by email and will approve Connect Direct once he's satisfied.

## 2. Nedbank rules the system enforces

| Rule | What it means for you |
|---|---|
| **The action date must be today** | Nedbank rejects a file whose action date isn't the day it's processed (codes 92/133). Generate and upload on the day. A future-dated file can be generated for review but not uploaded. |
| **The file name must be unique for the day** | Names look like `PNGG00.CDPACK.OLI002.D0.SQ320`. `OL` is Batlokoa's file indicator, `I` means input file, `002` is the day's sequence. The system picks the next free number and skips names already on the SFTP. |
| **Collections can only come from Nedbank or local banks** | Collections (`0000`) to cross-border accounts are rejected. |
| **Names are upper case** | The system upper-cases the account holder's name. |

## 3. Test data from Nedbank

These are Nedbank's own QA test customers, from Lucas's *CPS File Generator v4*. Use them for every EFT test:

| Account holder | Branch | Account | Amount (LSL) | Reference |
|---|---|---|---|---|
| DX Horizon | 390161 | 11990031926 | 250,000.00 | Testing |
| Malulu Pty | 390161 | 21000031927 | 356,000.00 | Money |
| MR MICHAEL WILLIAM MONTSI | 390161 | 12990640198 | 150,000.00 | Salary |

Batlokoa's sandbox CPS profile:

- **Profile:** NEDLES0012
- **Nominated and charges account:** 11990002446. This is Nedbank's QA stand-in for Lelefa's real account, which hasn't been synced to their QA system yet.
- **File indicator:** OL
- **Client type:** 01, **Service type:** 01

## 4. Step by step

### Step 1: Queue the items (API)

The portal's *Create Payment* form has no bank-account fields, so queue EFT items through the API. One call per customer:

```bash
curl -s -X POST https://sandbox.transact.golink.co.ls/api/payments \
  -H "X-Api-Key: $GOLINK_KEY" -H 'Content-Type: application/json' \
  -d '{
    "direction": "DEBIT",
    "rail": "EFT",
    "currency": "LSL",
    "amountMinor": 25000000,
    "idempotencyKey": "matsepe-eft-2026-11-10-dxhorizon",
    "sourceReference": "Testing",
    "payer": { "name": "DX Horizon", "bankCode": "390161", "accountNumber": "11990031926" },
    "scheduledDate": "2026-11-10"
  }'
```

| Field | Notes |
|---|---|
| `direction` | `DEBIT` = collect from the customer (CPS type `0000`). `CREDIT` = pay out to `payee` (type `9999`). |
| `amountMinor` | Lisente. LSL 250,000.00 = `25000000`. |
| `sourceReference` | Goes into the file's 30-character reference. The first 20 characters appear on the customer's statement. |
| `payer` | For a `CREDIT`, put `bankCode`, `accountNumber` and `name` in `payee` instead. |
| `scheduledDate` | The day the item should go to Nedbank (`YYYY-MM-DD`). Defaults to today. It can't be in the past. |

The response has `"status": "PROCESSING"`. The item now waits in the queue.

### Step 2: Check the queue (portal)

Open **CPS Batches** in the portal sidebar. The **Queue** table lists every waiting item with its scheduled date.

### Step 3: Generate the file

In the **Generate now** card:

1. Select **Batlokoa Financial Services**.
2. Leave **Action date** on today.
3. Choose whether to **upload to Nedbank SPEG**. Leave it off if you only want the file to email.
4. Click **Generate now (n)**.

You get one file containing every queued item scheduled on or before the action date.

### Step 4: Get the file to Nedbank

In the **Files** table, click the **download** icon to save the exact file. While Nedbank tests by email, attach it to an email to Lucas Ntakha with:

- the file name
- the action date
- the number of items and the total
- the customers it contains

Send it **on the same day** as its action date.

If the file wasn't uploaded, the **Upload** button sends it to the QA SFTP (only on its action date).

### Step 5: Read the result

| File status | Meaning |
|---|---|
| `FILE_GENERATED` | Built, not uploaded. You can download, upload or discard it. |
| `SENT` | On Nedbank's SFTP, waiting for Nedbank. |
| `ACK_RECEIVED` / `PARTIALLY_ACCEPTED` | Nedbank accepted all or some items. Rejected items show their reason. |
| `REJECTED` | Nedbank NACKed the whole file. The reason is on the batch. |
| `SETTLED` | Confirmed by Nedbank's statement. |

For a collection, a payment stays `PROCESSING` after the ACK. It only becomes `SUCCEEDED` when the statement confirms settlement, or `FAILED` if Nedbank returns it unpaid. A rejected item fails the payment straight away.

### If Nedbank asks for a new file

For example, *"the dates are going to clash"*:

1. In **Files**, click **Discard** on the file. It must never have been uploaded. Its items go back to the queue.
2. Generate again on the day Nedbank will test. The new file takes the next sequence number.

## 5. Common errors

| Message | Fix |
|---|---|
| `requires payer.bankCode, .accountNumber and .name` | Add all three to `payer` (or to `payee` for a CREDIT). |
| `scheduledDate … is in the past` | Use today or a later date. |
| `No queued CPS items due on or before …` | Nothing is queued for that merchant and date. Check the Queue. |
| `Nedbank only processes files whose action date is today` | Turn upload off for future-dated files, or generate on the day. |
| HTTP 409 on POST /payments | You reused an `idempotencyKey` with different details. Use a new key. |

## 6. Nedbank rejection codes you may see

| Code | Meaning |
|---|---|
| 89 | Duplicate file sequence number |
| 92 / 133 | File or action date isn't today |
| 95 / 96 | Trailer count or value doesn't match the items |
| 136 | Invalid destination account (check digit) |
| 151 | No match on nominated account |
| 152 | No match on destination branch code |

Unpaid reason codes include 02 not provided for, 04 payment stopped, 12 account closed, 18 account holder deceased, 26 no such account, and 30 no authority to debit.
