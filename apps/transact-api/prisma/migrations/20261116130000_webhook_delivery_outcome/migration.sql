-- Merchant webhook delivery outcome (delivery log / redeliver) and an index for
-- the per-endpoint delivery log.

-- AlterTable
ALTER TABLE "WebhookEvent" ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "lastError" TEXT,
ADD COLUMN     "lastStatusCode" INTEGER;

-- Backfill delivery time for events already delivered
UPDATE "WebhookEvent" SET "deliveredAt" = "lastAttemptAt" WHERE "status" = 'DELIVERED';

-- CreateIndex
CREATE INDEX "WebhookEvent_endpointId_createdAt_idx" ON "WebhookEvent"("endpointId", "createdAt");
