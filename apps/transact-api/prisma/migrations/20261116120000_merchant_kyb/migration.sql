-- Merchant KYB via Golink VetX. New merchants start NOT_STARTED and can't take
-- live payments until approved; every merchant that already exists is
-- grandfathered to APPROVED so this doesn't switch off live merchants.

-- CreateEnum
CREATE TYPE "MerchantKybStatus" AS ENUM ('NOT_STARTED', 'PENDING', 'IN_REVIEW', 'APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "Merchant" ADD COLUMN     "kybDecidedAt" TIMESTAMP(3),
ADD COLUMN     "kybReason" TEXT,
ADD COLUMN     "kybStatus" "MerchantKybStatus" NOT NULL DEFAULT 'NOT_STARTED',
ADD COLUMN     "vetxCaseId" TEXT;

-- Grandfather existing merchants
UPDATE "Merchant" SET "kybStatus" = 'APPROVED';

-- CreateIndex
CREATE UNIQUE INDEX "Merchant_vetxCaseId_key" ON "Merchant"("vetxCaseId");
