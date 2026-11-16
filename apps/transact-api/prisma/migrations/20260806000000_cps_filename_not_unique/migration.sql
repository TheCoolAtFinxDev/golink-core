-- DropIndex
DROP INDEX "CpsBatch_fileName_key";

-- DropIndex
DROP INDEX "CpsFileLog_fileName_key";

-- CreateIndex
CREATE INDEX "CpsBatch_fileName_idx" ON "CpsBatch"("fileName");

-- CreateIndex
CREATE INDEX "CpsFileLog_fileName_idx" ON "CpsFileLog"("fileName");
