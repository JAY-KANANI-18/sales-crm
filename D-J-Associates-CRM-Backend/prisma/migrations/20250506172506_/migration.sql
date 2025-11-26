/*
  Warnings:

  - You are about to drop the column `quotationId` on the `quotations` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[quotationNumber]` on the table `quotations` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `quotationNumber` to the `quotations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "quotations" DROP COLUMN "quotationId",
ADD COLUMN     "quotationNumber" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "quotations_quotationNumber_key" ON "quotations"("quotationNumber");
