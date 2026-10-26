-- CreateEnum
CREATE TYPE "VetxUserRole" AS ENUM ('ADMIN', 'VIEWER');

-- CreateEnum
CREATE TYPE "VetxUserStatus" AS ENUM ('PENDING', 'ACTIVE');

-- CreateTable
CREATE TABLE "VetxSystemUser" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isSuperAdmin" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VetxSystemUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VetxUser" (
    "id" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "VetxUserRole" NOT NULL DEFAULT 'VIEWER',
    "status" "VetxUserStatus" NOT NULL DEFAULT 'PENDING',
    "inviteTokenHash" TEXT,
    "inviteExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VetxUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VetxSystemUser_email_key" ON "VetxSystemUser"("email");

-- CreateIndex
CREATE UNIQUE INDEX "VetxUser_email_key" ON "VetxUser"("email");

-- CreateIndex
CREATE INDEX "VetxUser_clientId_idx" ON "VetxUser"("clientId");

-- AddForeignKey
ALTER TABLE "VetxUser" ADD CONSTRAINT "VetxUser_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "VetxClient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
