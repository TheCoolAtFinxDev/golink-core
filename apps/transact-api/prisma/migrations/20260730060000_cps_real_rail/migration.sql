-- Phase-1 shell/test rows only (no production EFT traffic yet) — this batch is being
-- replaced by the real file-based schema below, so the old placeholder row can't carry
-- forward (its fileContent/sequenceNumber shape no longer exists, and its old status
-- values like SUBMITTED don't exist in the new CpsBatchStatus enum).
DELETE FROM "CpsBatch";

-- CreateEnum
CREATE TYPE "CpsFileType" AS ENUM ('PAYMENTS', 'COLLECTIONS');

-- CreateEnum
CREATE TYPE "CpsChannel" AS ENUM ('SFTP', 'CONNECT_DIRECT');

-- CreateEnum
CREATE TYPE "CpsTransactionType" AS ENUM ('DEBIT_0000', 'CREDIT_9999');

-- CreateEnum
CREATE TYPE "CpsTransactionStatus" AS ENUM ('PENDING', 'VALIDATED', 'SENT', 'ACCEPTED', 'REJECTED', 'UNPAID', 'REDIRECTED', 'SETTLED', 'FAILED');

-- CreateEnum
CREATE TYPE "CpsFileDirection" AS ENUM ('OUTBOUND', 'INBOUND');

-- CreateEnum
CREATE TYPE "CpsFileCategory" AS ENUM ('INPUT', 'ACK', 'NACK', 'UNPAID', 'STATEMENT');

-- CreateEnum
CREATE TYPE "CpsParseStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'QUARANTINED');

-- AlterEnum
BEGIN;
CREATE TYPE "CpsBatchStatus_new" AS ENUM ('PENDING', 'VALIDATED', 'FILE_GENERATED', 'SENT', 'ACK_RECEIVED', 'PARTIALLY_ACCEPTED', 'REJECTED', 'SETTLED', 'COMPLETED', 'FAILED', 'RESPONSE_PROCESSING_FAILED');
ALTER TABLE "CpsBatch" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "CpsBatch" ALTER COLUMN "status" TYPE "CpsBatchStatus_new" USING ("status"::text::"CpsBatchStatus_new");
ALTER TYPE "CpsBatchStatus" RENAME TO "CpsBatchStatus_old";
ALTER TYPE "CpsBatchStatus_new" RENAME TO "CpsBatchStatus";
DROP TYPE "CpsBatchStatus_old";
ALTER TABLE "CpsBatch" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;

-- DropForeignKey
ALTER TABLE "CpsUnpaid" DROP CONSTRAINT "CpsUnpaid_cpsBatchId_fkey";

-- DropForeignKey
ALTER TABLE "CpsUnpaid" DROP CONSTRAINT "CpsUnpaid_paymentInstructionId_fkey";

-- DropForeignKey
ALTER TABLE "PaymentExecution" DROP CONSTRAINT "PaymentExecution_cpsBatchId_fkey";

-- DropIndex
DROP INDEX "CpsBatch_merchantId_sequenceNumber_key";

-- AlterTable
ALTER TABLE "CpsBatch" DROP COLUMN "ackFileContent",
DROP COLUMN "acknowledgedAt",
DROP COLUMN "fileContent",
DROP COLUMN "sequenceNumber",
DROP COLUMN "submittedAt",
ADD COLUMN     "ackReceivedAt" TIMESTAMP(3),
ADD COLUMN     "batchReference" TEXT NOT NULL,
ADD COLUMN     "channel" "CpsChannel" NOT NULL DEFAULT 'SFTP',
ADD COLUMN     "chargesAccount" TEXT,
ADD COLUMN     "clientBatchReference" TEXT NOT NULL,
ADD COLUMN     "clientProfileNumber" TEXT NOT NULL,
ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "errorSummary" TEXT,
ADD COLUMN     "fileName" TEXT NOT NULL,
ADD COLUMN     "fileSequenceNumber" INTEGER NOT NULL,
ADD COLUMN     "fileType" "CpsFileType" NOT NULL DEFAULT 'PAYMENTS',
ADD COLUMN     "hashTotal" BIGINT,
ADD COLUMN     "nominatedAccount" TEXT NOT NULL,
ADD COLUMN     "requestedActionDate" TEXT NOT NULL,
ADD COLUMN     "sentAt" TIMESTAMP(3),
ADD COLUMN     "totalAmount" DECIMAL(18,2) NOT NULL,
ADD COLUMN     "totalTransactions" INTEGER NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "PaymentExecution" DROP COLUMN "cpsBatchId",
ADD COLUMN     "cpsTransactionId" TEXT;

-- DropTable
DROP TABLE "CpsUnpaid";

-- CreateTable
CREATE TABLE "CpsTransaction" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "internalReference" TEXT NOT NULL,
    "paymentReferenceNumber" TEXT NOT NULL,
    "transactionType" "CpsTransactionType" NOT NULL,
    "destinationBranchCode" TEXT NOT NULL,
    "destinationAccount" TEXT NOT NULL,
    "destinationAccountName" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "actionDate" TEXT NOT NULL,
    "narrative" TEXT NOT NULL,
    "clientType" TEXT,
    "serviceType" TEXT NOT NULL,
    "status" "CpsTransactionStatus" NOT NULL DEFAULT 'PENDING',
    "cpsStatus" TEXT,
    "rejectionReason" TEXT,
    "unpaidReason" TEXT,
    "externalStatementRef" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CpsTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CpsFileLog" (
    "id" TEXT NOT NULL,
    "batchId" TEXT,
    "fileName" TEXT NOT NULL,
    "direction" "CpsFileDirection" NOT NULL,
    "fileCategory" "CpsFileCategory" NOT NULL,
    "rawContentPath" TEXT NOT NULL,
    "checksum" TEXT NOT NULL,
    "processedFlag" BOOLEAN NOT NULL DEFAULT false,
    "processedAt" TIMESTAMP(3),
    "parseStatus" "CpsParseStatus" NOT NULL DEFAULT 'PENDING',
    "parseError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CpsFileLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CpsStatusHistory" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "oldStatus" TEXT,
    "newStatus" TEXT NOT NULL,
    "sourceFile" TEXT,
    "sourceRecordType" TEXT,
    "reasonCode" TEXT,
    "reasonText" TEXT,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CpsStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CpsReconciliation" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "statementRef" TEXT,
    "matchedFlag" BOOLEAN NOT NULL DEFAULT false,
    "matchedAt" TIMESTAMP(3),
    "settlementDate" TEXT,
    "settlementAmount" DECIMAL(18,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CpsReconciliation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CpsFileSequence" (
    "id" TEXT NOT NULL,
    "clientProfileNumber" TEXT NOT NULL,
    "businessDate" TEXT NOT NULL,
    "sequenceNo" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CpsFileSequence_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CpsTransaction_internalReference_key" ON "CpsTransaction"("internalReference");

-- CreateIndex
CREATE UNIQUE INDEX "CpsTransaction_paymentReferenceNumber_key" ON "CpsTransaction"("paymentReferenceNumber");

-- CreateIndex
CREATE INDEX "CpsTransaction_batchId_status_idx" ON "CpsTransaction"("batchId", "status");

-- CreateIndex
CREATE INDEX "CpsTransaction_actionDate_idx" ON "CpsTransaction"("actionDate");

-- CreateIndex
CREATE UNIQUE INDEX "CpsFileLog_fileName_key" ON "CpsFileLog"("fileName");

-- CreateIndex
CREATE INDEX "CpsFileLog_direction_fileCategory_createdAt_idx" ON "CpsFileLog"("direction", "fileCategory", "createdAt");

-- CreateIndex
CREATE INDEX "CpsFileLog_processedFlag_createdAt_idx" ON "CpsFileLog"("processedFlag", "createdAt");

-- CreateIndex
CREATE INDEX "CpsFileLog_checksum_idx" ON "CpsFileLog"("checksum");

-- CreateIndex
CREATE INDEX "CpsStatusHistory_transactionId_changedAt_idx" ON "CpsStatusHistory"("transactionId", "changedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CpsReconciliation_transactionId_key" ON "CpsReconciliation"("transactionId");

-- CreateIndex
CREATE INDEX "CpsFileSequence_businessDate_idx" ON "CpsFileSequence"("businessDate");

-- CreateIndex
CREATE UNIQUE INDEX "CpsFileSequence_clientProfileNumber_businessDate_sequenceNo_key" ON "CpsFileSequence"("clientProfileNumber", "businessDate", "sequenceNo");

-- CreateIndex
CREATE UNIQUE INDEX "CpsBatch_clientBatchReference_key" ON "CpsBatch"("clientBatchReference");

-- CreateIndex
CREATE UNIQUE INDEX "CpsBatch_batchReference_key" ON "CpsBatch"("batchReference");

-- CreateIndex
CREATE UNIQUE INDEX "CpsBatch_fileName_key" ON "CpsBatch"("fileName");

-- CreateIndex
CREATE INDEX "CpsBatch_status_createdAt_idx" ON "CpsBatch"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CpsBatch_merchantId_createdAt_idx" ON "CpsBatch"("merchantId", "createdAt");

-- CreateIndex
CREATE INDEX "CpsBatch_clientProfileNumber_createdAt_idx" ON "CpsBatch"("clientProfileNumber", "createdAt");

-- AddForeignKey
ALTER TABLE "PaymentExecution" ADD CONSTRAINT "PaymentExecution_cpsTransactionId_fkey" FOREIGN KEY ("cpsTransactionId") REFERENCES "CpsTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CpsTransaction" ADD CONSTRAINT "CpsTransaction_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "CpsBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CpsFileLog" ADD CONSTRAINT "CpsFileLog_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "CpsBatch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CpsStatusHistory" ADD CONSTRAINT "CpsStatusHistory_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "CpsTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CpsReconciliation" ADD CONSTRAINT "CpsReconciliation_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "CpsTransaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;

