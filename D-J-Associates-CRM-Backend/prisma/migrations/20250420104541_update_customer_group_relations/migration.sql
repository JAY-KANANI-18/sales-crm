/*
  Warnings:

  - You are about to drop the column `country` on the `customers` table. All the data in the column will be lost.
  - You are about to drop the column `state` on the `customers` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "customers" DROP COLUMN "country",
DROP COLUMN "state",
ADD COLUMN     "countryId" INTEGER,
ADD COLUMN     "stateId" INTEGER,
ADD COLUMN     "unitId" INTEGER;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_stateId_fkey" FOREIGN KEY ("stateId") REFERENCES "groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;
