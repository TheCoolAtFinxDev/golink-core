-- CreateEnum
CREATE TYPE "VetxClientType" AS ENUM ('INTERNAL', 'EXTERNAL');

-- CreateEnum
CREATE TYPE "KycSubjectType" AS ENUM ('INDIVIDUAL', 'BUSINESS');

-- CreateEnum
CREATE TYPE "KycVerificationType" AS ENUM ('IDENTITY', 'DOCUMENT', 'LIVENESS', 'AML_SCREENING', 'ADDRESS', 'BUSINESS_VERIFICATION');

-- CreateEnum
CREATE TYPE "KycCaseStatus" AS ENUM ('DRAFT', 'PENDING', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "KycDecisionStatus" AS ENUM ('UNKNOWN', 'APPROVE', 'REJECT', 'MANUAL_REVIEW');

-- CreateTable
CREATE TABLE "VetxClient" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "VetxClientType" NOT NULL DEFAULT 'EXTERNAL',
    "keyHash" TEXT NOT NULL,
    "keyPrefix" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VetxClient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebhookEndpoint" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "secret" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebhookEndpoint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KycCase" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "externalRef" TEXT,
    "subjectType" "KycSubjectType" NOT NULL,
    "verificationType" "KycVerificationType" NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'BALLERINE',
    "status" "KycCaseStatus" NOT NULL DEFAULT 'DRAFT',
    "decisionStatus" "KycDecisionStatus" NOT NULL DEFAULT 'UNKNOWN',
    "subject" JSONB NOT NULL,
    "providerEntityId" TEXT,
    "providerWorkflowRuntimeId" TEXT,
    "correlationId" TEXT,
    "collectionFlowUrl" TEXT,
    "riskScore" DOUBLE PRECISION,
    "riskLabels" JSONB,
    "decisionPayload" JSONB,
    "metadata" JSONB,
    "lastWebhookAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KycCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KycWebhookEvent" (
    "id" TEXT NOT NULL,
    "kycCaseId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KycWebhookEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VetxClient_keyPrefix_idx" ON "VetxClient"("keyPrefix");

-- CreateIndex
CREATE INDEX "WebhookEndpoint_clientId_idx" ON "WebhookEndpoint"("clientId");

-- CreateIndex
CREATE UNIQUE INDEX "KycCase_providerWorkflowRuntimeId_key" ON "KycCase"("providerWorkflowRuntimeId");

-- CreateIndex
CREATE UNIQUE INDEX "KycCase_correlationId_key" ON "KycCase"("correlationId");

-- CreateIndex
CREATE INDEX "KycCase_clientId_idx" ON "KycCase"("clientId");

-- CreateIndex
CREATE INDEX "KycCase_status_idx" ON "KycCase"("status");

-- CreateIndex
CREATE INDEX "KycCase_externalRef_idx" ON "KycCase"("externalRef");

-- CreateIndex
CREATE INDEX "KycWebhookEvent_kycCaseId_idx" ON "KycWebhookEvent"("kycCaseId");

-- AddForeignKey
ALTER TABLE "WebhookEndpoint" ADD CONSTRAINT "WebhookEndpoint_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "VetxClient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KycCase" ADD CONSTRAINT "KycCase_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "VetxClient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KycWebhookEvent" ADD CONSTRAINT "KycWebhookEvent_kycCaseId_fkey" FOREIGN KEY ("kycCaseId") REFERENCES "KycCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
