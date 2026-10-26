-- CreateEnum
CREATE TYPE "RequirementLevel" AS ENUM ('NOT_REQUIRED', 'OPTIONAL', 'MANDATORY_NON_BLOCKING', 'MANDATORY_BLOCKING');

-- CreateEnum
CREATE TYPE "DecisionActorType" AS ENUM ('CLIENT_API', 'CLIENT_USER', 'STAFF', 'SYSTEM');

-- AlterTable: isMandatory -> level, preserving existing config
ALTER TABLE "DocumentRequirement" ADD COLUMN     "level" "RequirementLevel" NOT NULL DEFAULT 'MANDATORY_BLOCKING';
UPDATE "DocumentRequirement" SET "level" = CASE WHEN "isMandatory" THEN 'MANDATORY_BLOCKING'::"RequirementLevel" ELSE 'OPTIONAL'::"RequirementLevel" END;
ALTER TABLE "DocumentRequirement" DROP COLUMN "isMandatory";

-- AlterTable
ALTER TABLE "KycCase" ADD COLUMN     "tierId" TEXT;

-- AlterTable
ALTER TABLE "KycCaseDocument" ADD COLUMN     "label" TEXT,
ADD COLUMN     "level" "RequirementLevel" NOT NULL DEFAULT 'MANDATORY_BLOCKING';

-- Backfill existing case checklists from the requirement they were seeded from
UPDATE "KycCaseDocument" d SET "level" = r."level", "label" = r."label"
FROM "KycCase" c, "DocumentRequirement" r
WHERE d."kycCaseId" = c.id AND r."clientId" = c."clientId"
  AND r."entityType" = c."kybEntityType" AND r."documentType" = d."documentType";

-- AlterTable
ALTER TABLE "WebhookEndpoint" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateTable
CREATE TABLE "VerificationTier" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "rank" INTEGER NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VerificationTier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentRequirementTierLevel" (
    "id" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "tierId" TEXT NOT NULL,
    "level" "RequirementLevel" NOT NULL,

    CONSTRAINT "DocumentRequirementTierLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KycCaseDecision" (
    "id" TEXT NOT NULL,
    "kycCaseId" TEXT NOT NULL,
    "decision" "KycDecisionStatus" NOT NULL,
    "reason" TEXT,
    "actorType" "DecisionActorType" NOT NULL,
    "actorId" TEXT,
    "tierId" TEXT,
    "riskScore" DOUBLE PRECISION,
    "outstanding" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KycCaseDecision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VerificationTier_clientId_code_key" ON "VerificationTier"("clientId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationTier_clientId_rank_key" ON "VerificationTier"("clientId", "rank");

-- CreateIndex
CREATE INDEX "DocumentRequirementTierLevel_tierId_idx" ON "DocumentRequirementTierLevel"("tierId");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentRequirementTierLevel_requirementId_tierId_key" ON "DocumentRequirementTierLevel"("requirementId", "tierId");

-- CreateIndex
CREATE INDEX "KycCaseDecision_kycCaseId_idx" ON "KycCaseDecision"("kycCaseId");

-- AddForeignKey
ALTER TABLE "VerificationTier" ADD CONSTRAINT "VerificationTier_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "VetxClient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentRequirementTierLevel" ADD CONSTRAINT "DocumentRequirementTierLevel_requirementId_fkey" FOREIGN KEY ("requirementId") REFERENCES "DocumentRequirement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentRequirementTierLevel" ADD CONSTRAINT "DocumentRequirementTierLevel_tierId_fkey" FOREIGN KEY ("tierId") REFERENCES "VerificationTier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KycCase" ADD CONSTRAINT "KycCase_tierId_fkey" FOREIGN KEY ("tierId") REFERENCES "VerificationTier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KycCaseDecision" ADD CONSTRAINT "KycCaseDecision_kycCaseId_fkey" FOREIGN KEY ("kycCaseId") REFERENCES "KycCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

