/*
  Warnings:

  - You are about to drop the column `parentGroupId` on the `stock_categories` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "stock_categories" DROP CONSTRAINT "stock_categories_parentGroupId_fkey";

-- DropForeignKey
ALTER TABLE "stock_groups" DROP CONSTRAINT "stock_groups_parentGroupId_fkey";

-- AlterTable
ALTER TABLE "stock_categories" DROP COLUMN "parentGroupId",
ADD COLUMN     "parentCategoryId" INTEGER;

-- AddForeignKey
ALTER TABLE "stock_groups" ADD CONSTRAINT "stock_groups_parentGroupId_fkey" FOREIGN KEY ("parentGroupId") REFERENCES "stock_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_categories" ADD CONSTRAINT "stock_categories_parentCategoryId_fkey" FOREIGN KEY ("parentCategoryId") REFERENCES "stock_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
