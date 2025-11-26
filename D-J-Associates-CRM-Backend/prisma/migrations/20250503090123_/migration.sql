-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "customerType" TEXT DEFAULT 'END_USER',
ADD COLUMN     "iecCode" TEXT,
ADD COLUMN     "msmeNumber" TEXT,
ADD COLUMN     "natureOfBusiness" TEXT,
ADD COLUMN     "otherBankDetails" JSONB DEFAULT '[]';
