import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { rawBody: true });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // NestJS rawBody:true only captures json/urlencoded. The EnrollmentContinue form uses
  // multipart/form-data so we need explicit raw capture for the portal proxy route.
  app.use('/api/3ds/portal', express.raw({ type: '*/*', limit: '10mb' }));

  const config = new DocumentBuilder()
    .setTitle('Golink Transact API')
    .setVersion('2.0')
    .setDescription(
      `
# Golink Transact — Payment Orchestration API

A multi-tenant payment gateway that sits between your applications and the PSPs (M-PESA, EcoCash, iVeri card, Nedbank CPS). Build once against a single uniform API; Transact handles routing, session management, idempotency, retries, and event delivery.

---

## Authentication

### Merchant API \`X-Api-Key\`
All merchant-facing endpoints require an API key in the \`X-Api-Key\` header.
Keys are issued per merchant from the admin console: **Merchants → API Clients → Generate Key**.

| Environment | Key prefix |
|---|---|
| Production | \`glk_live_…\` |
| Sandbox | \`glk_test_…\` |

### Admin API \`Bearer\`
Admin endpoints are protected by a JWT. Call \`POST /api/auth/login\` with email + password to receive a token, then pass it as \`Authorization: Bearer <token>\`.

---

## Environments

| Environment | Base URL |
|---|---|
| **Sandbox** | \`https://sandbox.transact.golink.co.ls/api\` |
| **Production** | \`https://transact.golink.co.ls/api\` |

---

## Core Concepts

### Payment Instruction
The central record. Every collection, disbursement, refund, and subscription cycle creates a \`PaymentInstruction\`. It has a stable \`id\` (UUID) and a \`status\` that moves through the following lifecycle:

\`PENDING\` → \`PROCESSING\` → \`SUCCEEDED\` | \`FAILED\` | \`CANCELLED\`

### Payment Rail
Which PSP network to use. Set once per instruction; the merchant must have an active PSP config for that rail.

| Rail | Network | Direction |
|---|---|---|
| \`MPESA\` | Vodacom M-PESA Lesotho | DEBIT (C2B, Direct Debit) + CREDIT (B2C, B2B) |
| \`ECOCASH\` | Econet EcoCash | DEBIT (C2B) |
| \`CARD\` | iVeri card acquiring | DEBIT (card-present and MIT) |
| \`EFT\` | Nedbank CPS batch | CREDIT (bulk bank transfer) |
| \`CPAY\` | C-Pay payroll | CREDIT (salary disbursement) |
| \`PAYSLIP\` | Payslip employer deduction | CREDIT (payslip-based deduction) |

### Transaction Types (resolved automatically)
The gateway derives the transaction type from your \`direction\`, \`storedPaymentMethodId\`, and \`payee\` shape — you do not pass it explicitly.

| Type | Condition | PSP endpoint |
|---|---|---|
| \`C2B\` | DEBIT, MPESA/ECOCASH, no mandate | USSD push to customer |
| \`DIRECT_DEBIT\` | DEBIT, MPESA, \`storedPaymentMethodId\` with mandate | Silent mandate charge |
| \`B2C\` | CREDIT, MPESA, \`payee.phone\` | Disburse to phone wallet |
| \`B2B\` | CREDIT, MPESA, \`payee.shortCode\` | Pay to business shortcode |
| \`CARD_CIT\` | DEBIT, CARD, \`cardData\` present | Card-present / e-commerce |
| \`CARD_MIT\` | DEBIT, CARD, \`storedPaymentMethodId\` | Merchant-initiated, stored token |

---

## Payer / Payee Fields by Rail

The \`payer\` and \`payee\` objects are free-form JSON. The fields that matter depend on the rail and direction.

### MPESA — DEBIT (C2B)
\`\`\`json
{ "payer": { "phone": "26662227190", "name": "Mohau Ramakhula" },
  "payee": { "name": "IthembaHealth" } }
\`\`\`

### MPESA — DEBIT (Direct Debit — silent)
\`\`\`json
{ "payer": {}, "payee": { "name": "IthembaHealth" },
  "storedPaymentMethodId": "<mandate-uuid>" }
\`\`\`

### MPESA — CREDIT to phone (B2C)
\`\`\`json
{ "payer": { "name": "IthembaHealth" },
  "payee": { "phone": "26662227190", "name": "Patient Name" } }
\`\`\`

### MPESA — CREDIT to shortcode (B2B)
\`\`\`json
{ "payer": { "name": "IthembaHealth" },
  "payee": { "shortCode": "200200", "name": "Healthcare Provider" } }
\`\`\`

### ECOCASH — DEBIT
\`\`\`json
{ "payer": { "phone": "26361234567", "name": "John Doe" },
  "payee": { "name": "Merchant Name" } }
\`\`\`

### CARD — DEBIT (customer-initiated)
\`\`\`json
{ "payer": { "name": "Mohau Ramakhula", "email": "mo@example.com" },
  "payee": { "name": "Merchant Name" } }
\`\`\`
Pass \`cardData\` (PAN + expiryMMYY + optional 3DS) alongside \`payer\`/\`payee\`.

### EFT — CREDIT (bank transfer)
\`\`\`json
{ "payer": { "name": "Merchant Name" },
  "payee": { "name": "Employee Name", "accountNumber": "123456789", "bankCode": "NEDZ" } }
\`\`\`

---

## Idempotency

All \`POST /payments\` calls require an \`idempotencyKey\` (string, scoped per merchant). Submitting the same key twice returns the original response — no second charge. Safe to retry on network timeouts.

---

## Webhooks

Register a URL via \`POST /webhooks\`. The delivery body is signed with \`X-Golink-Signature: sha256=<hmac>\` using the \`secret\` returned at registration time. Verify before processing.

Events: \`payment.created\`, \`payment.succeeded\`, \`payment.failed\`, \`payment.cancelled\`, \`payment.refunded\`

---

## M-PESA Direct Debit Flow

1. **Verify customer** — \`GET /mandates/beneficiary?phone=266XXXXXXXX\` (optional but recommended)
2. **Create mandate** — \`POST /mandates\` — sends USSD consent to customer; returns \`id\` (storedPaymentMethodId)
3. **Check before charging** — \`GET /mandates/:id/check?amount=150\` — verify mandate is Active and balance sufficient
4. **Charge** — \`POST /payments\` with \`storedPaymentMethodId\` set to mandate \`id\`
5. **Cancel** — \`DELETE /mandates/:id\` — cancels on Vodacom and marks inactive locally
      `.trim(),
    )
    .addApiKey({ type: 'apiKey', name: 'X-Api-Key', in: 'header' }, 'ApiKey')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Admin JWT — obtain from POST /api/auth/login' })
    .addServer('https://sandbox.transact.golink.co.ls/api', 'Sandbox')
    .addServer('https://transact.golink.co.ls/api', 'Production')
    .addTag('Payments', 'Submit, list, retrieve, and refund payment instructions')
    .addTag('Mandates', 'M-PESA Direct Debit mandate lifecycle — create, query, check, and cancel')
    .addTag('Stored Payment Methods', 'Card tokens and mobile wallets for recurring and MIT payments')
    .addTag('Subscriptions', 'Recurring billing schedules (DAILY / WEEKLY / MONTHLY)')
    .addTag('Webhooks', 'HTTP webhook endpoint registration and management')
    .addTag('3DS', 'iVeri 3D Secure card enrollment browser flow — not for direct API consumers')
    .addTag('auth', 'Admin authentication — login and user profile')
    .addTag('Payments (Admin)', 'Admin view and actions on payment instructions')
    .addTag('Merchants (Admin)', 'Merchant onboarding, PSP config, and API key management')
    .addTag('Payouts (Admin)', 'Payout runs — settle split instructions to merchant accounts')
    .addTag('Payment Links (Admin)', 'Create and manage shareable payment URLs')
    .addTag('CPS Batches (Admin)', 'Nedbank CPS batch EFT file upload and submission')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      docExpansion: 'none',
      filter: true,
      tryItOutEnabled: true,
    },
    customSiteTitle: 'Golink Transact API Docs',
  });

  const port = Number(process.env['PORT'] ?? 4001);
  await app.listen(port);
  Logger.log(`transact-api running on port ${port}`);
  Logger.log(`Swagger docs at http://localhost:${port}/api/docs`);
}

bootstrap();
