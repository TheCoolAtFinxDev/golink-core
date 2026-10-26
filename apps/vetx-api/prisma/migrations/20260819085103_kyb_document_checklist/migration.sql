-- CreateEnum
CREATE TYPE "KybEntityType" AS ENUM ('SOLE_TRADER', 'COMPANY', 'TRUST', 'PARTNERSHIP');

-- CreateEnum
CREATE TYPE "KycDocumentType" AS ENUM ('ID_OR_PASSPORT', 'RESIDENT_WORK_PERMIT', 'TRADERS_LICENSE', 'TAX_CLEARANCE', 'BANK_STATEMENTS', 'PROOF_OF_TRADING_ADDRESS', 'PROOF_OF_RESIDENTIAL_ADDRESS', 'COMPANY_EXTRACT', 'CERTIFICATE_OF_INCORPORATION', 'BOARD_RESOLUTION', 'TRUST_DEED', 'TRUSTEE_RESOLUTION', 'PARTNERSHIP_AGREEMENT');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('REQUIRED', 'SUBMITTED', 'VERIFIED', 'REJECTED');

-- AlterTable
ALTER TABLE "KycCase" ADD COLUMN     "kybEntityType" "KybEntityType";

-- CreateTable
CREATE TABLE "DocumentRequirement" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "entityType" "KybEntityType" NOT NULL,
    "documentType" "KycDocumentType" NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "isMandatory" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocumentRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KycCaseDocument" (
    "id" TEXT NOT NULL,
    "kycCaseId" TEXT NOT NULL,
    "documentType" "KycDocumentType" NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'REQUIRED',
    "fileRef" TEXT,
    "notes" TEXT,
    "submittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KycCaseDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DocumentRequirement_clientId_entityType_idx" ON "DocumentRequirement"("clientId", "entityType");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentRequirement_clientId_entityType_documentType_key" ON "DocumentRequirement"("clientId", "entityType", "documentType");

-- CreateIndex
CREATE INDEX "KycCaseDocument_kycCaseId_idx" ON "KycCaseDocument"("kycCaseId");

-- CreateIndex
CREATE UNIQUE INDEX "KycCaseDocument_kycCaseId_documentType_key" ON "KycCaseDocument"("kycCaseId", "documentType");

-- AddForeignKey
ALTER TABLE "DocumentRequirement" ADD CONSTRAINT "DocumentRequirement_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "VetxClient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KycCaseDocument" ADD CONSTRAINT "KycCaseDocument_kycCaseId_fkey" FOREIGN KEY ("kycCaseId") REFERENCES "KycCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
