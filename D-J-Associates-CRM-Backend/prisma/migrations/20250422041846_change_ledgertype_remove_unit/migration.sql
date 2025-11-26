/*
  Warnings:

  - You are about to drop the column `ledgerType` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `unitId` on the `customers` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "customers" DROP CONSTRAINT "customers_unitId_fkey";

-- AlterTable
ALTER TABLE "customers" DROP COLUMN "ledgerType",
DROP COLUMN "unitId",
ADD COLUMN     "ledgerTypeId" INTEGER;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_ledgerTypeId_fkey" FOREIGN KEY ("ledgerTypeId") REFERENCES "groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;
