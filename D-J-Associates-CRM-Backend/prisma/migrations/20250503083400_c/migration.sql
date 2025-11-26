-- AlterTable
ALTER TABLE "products" ADD COLUMN     "catNo" TEXT,
ADD COLUMN     "customDutyPercentage" DOUBLE PRECISION,
ADD COLUMN     "isCustomDuty" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "swattchBharatTaxPercentage" DOUBLE PRECISION;
