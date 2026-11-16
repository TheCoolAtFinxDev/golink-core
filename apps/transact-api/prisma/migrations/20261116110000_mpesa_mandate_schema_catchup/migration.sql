-- The M-PESA mandate fields were added to schema.prisma (and to the existing
-- sandbox/production databases) without a migration, so a database built from
-- migrations alone was missing them. Idempotent: a no-op where they exist.

ALTER TYPE "PaymentMethodKind" ADD VALUE IF NOT EXISTS 'MPESA_MANDATE';

ALTER TABLE "StoredPaymentMethod" ADD COLUMN IF NOT EXISTS "isSettlementAccount" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "mandateId" TEXT,
ADD COLUMN IF NOT EXISTS "mandateReference" TEXT,
ADD COLUMN IF NOT EXISTS "msisdnToken" TEXT;

ALTER TABLE "Subscription" ADD COLUMN IF NOT EXISTS "description" TEXT,
ADD COLUMN IF NOT EXISTS "metadata" JSONB,
ADD COLUMN IF NOT EXISTS "payer" JSONB,
ADD COLUMN IF NOT EXISTS "sourceReference" TEXT;
