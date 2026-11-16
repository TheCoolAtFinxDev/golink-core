-- AlterEnum
ALTER TYPE "CpsFileType" ADD VALUE 'MIXED';

-- AlterEnum
ALTER TYPE "CpsTransactionStatus" ADD VALUE 'QUEUED';

-- AlterTable
ALTER TABLE "CpsTransaction" ADD COLUMN     "merchantId" TEXT,
ALTER COLUMN "batchId" DROP NOT NULL,
ALTER COLUMN "paymentReferenceNumber" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "CpsTransaction_merchantId_status_actionDate_idx" ON "CpsTransaction"("merchantId", "status", "actionDate");

