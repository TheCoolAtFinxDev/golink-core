-- KYC/KYB moved to Golink VetX (apps/vetx-api); Collect's kyc module now
-- proxies to it, so these local tables have no readers or writers.
-- CustomerKycProfile (Collect's own customer ID data) and KycDecisionStatus
-- (still used by Customer / OrganizationBillingProfile) are kept.

-- DropForeignKey
ALTER TABLE "KycCase" DROP CONSTRAINT "KycCase_customerId_fkey";

-- DropForeignKey
ALTER TABLE "KycCase" DROP CONSTRAINT "KycCase_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "KycWebhookEvent" DROP CONSTRAINT "KycWebhookEvent_kycCaseId_fkey";

-- DropTable
DROP TABLE "KycWebhookEvent";

-- DropTable
DROP TABLE "KycCase";

-- DropEnum
DROP TYPE "KycCaseStatus";

-- DropEnum
DROP TYPE "KycSubjectType";

-- DropEnum
DROP TYPE "KycVerificationType";
