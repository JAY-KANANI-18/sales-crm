/*
  Warnings:

  - You are about to drop the column `unit` on the `sales_line_items` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "logs" ADD COLUMN     "salesOrderId" INTEGER;

-- AlterTable
ALTER TABLE "sales_line_items" DROP COLUMN "unit";

-- AlterTable
ALTER TABLE "sales_orders" ADD COLUMN     "userId" INTEGER;

-- AddForeignKey
ALTER TABLE "logs" ADD CONSTRAINT "logs_salesOrderId_fkey" FOREIGN KEY ("salesOrderId") REFERENCES "sales_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
