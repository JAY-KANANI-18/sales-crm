/*
  Warnings:

  - You are about to drop the column `alterAddress` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterAddressType` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterCountry` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterCstNo` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterGstRegistrationType` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterGstin` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterPanNo` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterPincode` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterState` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `alterTinNo` on the `customers` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "customers" DROP COLUMN "alterAddress",
DROP COLUMN "alterAddressType",
DROP COLUMN "alterCountry",
DROP COLUMN "alterCstNo",
DROP COLUMN "alterGstRegistrationType",
DROP COLUMN "alterGstin",
DROP COLUMN "alterPanNo",
DROP COLUMN "alterPincode",
DROP COLUMN "alterState",
DROP COLUMN "alterTinNo",
ADD COLUMN     "alterAddresses" JSONB DEFAULT '[]';
