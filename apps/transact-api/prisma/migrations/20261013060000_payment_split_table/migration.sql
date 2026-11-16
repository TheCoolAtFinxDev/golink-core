-- PaymentSplit already exists in schema.prisma, but had no checked-in migration.
-- Fail on conflicting pre-existing objects so schema drift is reviewed explicitly.
CREATE TYPE "SplitStatus" AS ENUM ('PENDING', 'SETTLED', 'FAILED');
CREATE TABLE "PaymentSplit" (
  "id" TEXT NOT NULL,
  "paymentInstructionId" TEXT NOT NULL,
  "merchantId" TEXT NOT NULL,
  "amountMinor" INTEGER NOT NULL,
  "description" TEXT,
  "status" "SplitStatus" NOT NULL DEFAULT 'PENDING',
  "creditInstructionId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PaymentSplit_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PaymentSplit_creditInstructionId_key" ON "PaymentSplit"("creditInstructionId");
CREATE INDEX "PaymentSplit_paymentInstructionId_status_idx" ON "PaymentSplit"("paymentInstructionId", "status");
ALTER TABLE "PaymentSplit" ADD CONSTRAINT "PaymentSplit_paymentInstructionId_fkey" FOREIGN KEY ("paymentInstructionId") REFERENCES "PaymentInstruction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaymentSplit" ADD CONSTRAINT "PaymentSplit_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PaymentSplit" ADD CONSTRAINT "PaymentSplit_creditInstructionId_fkey" FOREIGN KEY ("creditInstructionId") REFERENCES "PaymentInstruction"("id") ON DELETE SET NULL ON UPDATE CASCADE;
