/*
  Warnings:

  - You are about to drop the column `stockGroupId` on the `stock_categories` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "stock_categories" DROP CONSTRAINT "stock_categories_stockGroupId_fkey";

-- AlterTable
ALTER TABLE "stock_categories" DROP COLUMN "stockGroupId";
