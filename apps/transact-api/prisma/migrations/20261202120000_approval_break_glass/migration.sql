-- AlterTable
ALTER TABLE "ApprovalRequest" ADD COLUMN     "acknowledgedAt" TIMESTAMP(3),
ADD COLUMN     "acknowledgedById" TEXT,
ADD COLUMN     "breakGlass" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "breakGlassReason" TEXT,
ADD COLUMN     "executedAt" TIMESTAMP(3),
ADD COLUMN     "executionError" TEXT,
ADD COLUMN     "executionResult" JSONB;

-- CreateIndex
CREATE INDEX "ApprovalRequest_breakGlass_acknowledgedAt_idx" ON "ApprovalRequest"("breakGlass", "acknowledgedAt");

