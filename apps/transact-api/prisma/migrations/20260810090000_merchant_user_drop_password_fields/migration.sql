-- AlterTable
ALTER TABLE "MerchantUser" DROP COLUMN "passwordHash",
DROP COLUMN "resetExpiresAt",
DROP COLUMN "resetTokenHash";

