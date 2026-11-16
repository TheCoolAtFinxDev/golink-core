# Golink Transact Admin Portal Guide (Sandbox)

**Sign in:** https://sandbox.transact.golink.co.ls/auth/login

Use the email and password from your credentials email. Sessions last 24 hours, after which you're asked to sign in again. If the site doesn't load, add the hosts-file line from *Getting Started*.

The sidebar has two groups, **Operations** and **Admin**. With the **OPERATOR** role you can use everything under Operations. Under Admin you can view, but not change.

## Dashboard

An overview of the platform:

- **Quick Stats:** total merchants, total payments and payment volume.
- **Payment Status:** how payments split across PENDING, PROCESSING, SUCCEEDED, FAILED and CANCELLED.
- **Recent Payments:** the latest payments. Click one to open it.
- **Partner Readiness:** which merchants have finished onboarding (KYB).

## Merchants

Every business that collects money through Golink. For testing, use **Batlokoa Financial Services**.

Click a merchant to see its details and which payment rails are configured (Card, M-PESA, EcoCash, EFT, C-Pay). Provider credentials and API keys are managed by Golink admins, so as an OPERATOR you can see but not change them.

## Payments

- **List:** every payment. Search by ID, reference, payer or merchant, and filter by status and rail (Card, M-PESA, EcoCash, EFT). Click a row for the full detail: payer and payee, provider reference, attempts, and status history.
- **Create Payment:** starts a payment by hand. You choose:
  - the merchant
  - the rail (EcoCash, M-PESA, Card, EFT/CPS)
  - the amount, **in lisente** (`50000` = LSL 500.00)
  - the payer's name, phone and email

  > For **EFT** use the API (see the EFT guide). This form has no bank-account fields yet.
- **On a payment's page:**
  - **Retry** re-runs a failed payment.
  - **Cancel** stops a pending one.
  - **Refund** returns a succeeded card payment.

  Some of these actions need a second person to approve them (see Approvals).

## Payment Links

Shareable links that open Golink's hosted payment page (`/pay/{shortCode}`). This is how card payments are tested.

1. Click **Create Payment Link**.
2. Fill in:
   - merchant, title and description
   - **amount in lisente** (leave it empty for open amount)
   - allowed rails
   - expiry
   - **max uses** (`1` for a single invoice)
   - optional recipient name, phone and email
3. Click **Generate Link**, then copy or open the link.
4. **Notify** sends the link to the recipient by SMS, WhatsApp or email.
5. **Cancel** deactivates a link.

## CPS Batches (EFT)

Where EFT payments become Nedbank CPS files. See the *EFT CPS Testing Guide* for the full walkthrough.

- **Generate now:** choose the merchant, the action date (today) and whether to upload to Nedbank SPEG, then generate **one** file from every queued item due by that date. The counter shows how many items and what total will go in.
- **Queue:** EFT items waiting for a file, with scheduled date, account holder, branch/account, reference and amount.
- **Files:** every file generated, with:
  - **Download:** the exact file, for emailing to Nedbank.
  - **Upload:** sends a generated file to the SFTP. Only on its action date.
  - **Discard:** returns a never-uploaded file's items to the queue so they can be regenerated.

  The status shows Nedbank's progress (SENT → ACK_RECEIVED / REJECTED → SETTLED). Errors show under the file name.

## Approvals

Sensitive actions (some refunds, cancellations and retries) need a **second person** to approve them, known as "four-eyes". Requests wait here. Open one to see what's being asked, then **Approve** or **Reject**. You can't approve your own requests.

## Users and Roles (Admin)

View-only for you.

- **Users** lists portal accounts and which merchants they belong to.
- **Roles & Permissions** shows what each role (OWNER, ADMIN, OPERATOR, …) can do.

Ask Mohau for any change.

## Tips

- **Amounts in the portal are always in lisente:** 100 = LSL 1.00.
- If a page shows *Missing permission*, that action isn't part of the OPERATOR role.
- Use **Refresh** on the CPS page after generating or uploading.
- Sign out from the profile menu (top right) when you've finished on a shared computer.
