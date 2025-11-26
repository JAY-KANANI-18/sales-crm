/*
  Warnings:

  - The `contactName` column on the `customers` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `phoneNo` column on the `customers` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "alterAddress" TEXT,
ADD COLUMN     "alterAddressType" TEXT,
ADD COLUMN     "alterCountry" TEXT,
ADD COLUMN     "alterCstNo" TEXT,
ADD COLUMN     "alterGstRegistrationType" TEXT,
ADD COLUMN     "alterGstin" TEXT,
ADD COLUMN     "alterPanNo" TEXT,
ADD COLUMN     "alterPincode" TEXT,
ADD COLUMN     "alterState" TEXT,
ADD COLUMN     "alterTinNo" TEXT,
ADD COLUMN     "isAlterMaingDetails" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "setAdditionalGSTDetails" BOOLEAN NOT NULL DEFAULT false,
DROP COLUMN "contactName",
ADD COLUMN     "contactName" TEXT[],
DROP COLUMN "phoneNo",
ADD COLUMN     "phoneNo" TEXT[];
