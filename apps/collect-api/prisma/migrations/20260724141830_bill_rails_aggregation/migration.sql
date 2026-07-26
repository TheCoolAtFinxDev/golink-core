-- CreateEnum
CREATE TYPE "BillSourceMethod" AS ENUM ('COLLECT_UPLOAD', 'QUERY_API', 'SFTP_FILE');

-- AlterTable
ALTER TABLE "Biller" ADD COLUMN     "activeSourceMethod" "BillSourceMethod" NOT NULL DEFAULT 'COLLECT_UPLOAD';

-- CreateTable
CREATE TABLE "BillSourceConfig" (
    "id" TEXT NOT NULL,
    "billerId" TEXT NOT NULL,
    "method" "BillSourceMethod" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BillSourceConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BillerCollectionRailConfig" (
    "id" TEXT NOT NULL,
    "billerId" TEXT NOT NULL,
    "rail" "CollectionRail" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BillerCollectionRailConfig_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BillSourceConfig_billerId_idx" ON "BillSourceConfig"("billerId");

-- CreateIndex
CREATE UNIQUE INDEX "BillSourceConfig_billerId_method_key" ON "BillSourceConfig"("billerId", "method");

-- CreateIndex
CREATE INDEX "BillerCollectionRailConfig_billerId_idx" ON "BillerCollectionRailConfig"("billerId");

-- CreateIndex
CREATE UNIQUE INDEX "BillerCollectionRailConfig_billerId_rail_key" ON "BillerCollectionRailConfig"("billerId", "rail");

-- AddForeignKey
ALTER TABLE "BillSourceConfig" ADD CONSTRAINT "BillSourceConfig_billerId_fkey" FOREIGN KEY ("billerId") REFERENCES "Biller"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillerCollectionRailConfig" ADD CONSTRAINT "BillerCollectionRailConfig_billerId_fkey" FOREIGN KEY ("billerId") REFERENCES "Biller"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
