-- CreateEnum
CREATE TYPE "MerchantType" AS ENUM ('MERCHANT', 'BILLER');

-- AlterTable
ALTER TABLE "Merchant" ADD COLUMN     "collectBillerId" TEXT,
ADD COLUMN     "collectOrganizationId" TEXT,
ADD COLUMN     "type" "MerchantType" NOT NULL DEFAULT 'MERCHANT';

-- CreateIndex
CREATE UNIQUE INDEX "Merchant_collectBillerId_key" ON "Merchant"("collectBillerId");

