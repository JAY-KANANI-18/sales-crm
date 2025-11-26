-- CreateEnum
CREATE TYPE "ImportDutyType" AS ENUM ('IMPORT', 'SWATCH_BHARAT_TAX', 'NOTES');

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "importDutyType" "ImportDutyType",
ADD COLUMN     "maxStockLevel" DOUBLE PRECISION;
