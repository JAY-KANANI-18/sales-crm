/*
  Warnings:

  - You are about to drop the column `contactName` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `phoneNo` on the `customers` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "customers" DROP COLUMN "contactName",
DROP COLUMN "phoneNo",
ADD COLUMN     "bankName" TEXT,
ADD COLUMN     "contactDetails" JSONB DEFAULT '[]';
