-- CreateEnum
CREATE TYPE "SalesOrderStatus" AS ENUM ('PENDING', 'REJECT', 'DISPATCH');

-- DropForeignKey
ALTER TABLE "line_items" DROP CONSTRAINT "line_items_quotationId_fkey";

-- DropIndex
DROP INDEX "stock_groups_name_key";

-- AlterTable
ALTER TABLE "customers" ADD COLUMN     "contactName" TEXT,
ADD COLUMN     "designation" TEXT,
ADD COLUMN     "phoneNo" TEXT;

-- AlterTable
ALTER TABLE "line_items" ADD COLUMN     "calculation" TEXT,
ADD COLUMN     "remarks" TEXT;

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "stock" DOUBLE PRECISION DEFAULT 0;

-- AlterTable
ALTER TABLE "quotations" ADD COLUMN     "cashDiscount" DOUBLE PRECISION DEFAULT 0,
ADD COLUMN     "contactNumber" TEXT,
ADD COLUMN     "reminderDate" TIMESTAMP(3),
ADD COLUMN     "timeline" JSONB DEFAULT '[]';

-- AlterTable
ALTER TABLE "stock_groups" ADD COLUMN     "createdById" INTEGER,
ADD COLUMN     "description" TEXT;

-- CreateTable
CREATE TABLE "sales_orders" (
    "id" SERIAL NOT NULL,
    "customerId" INTEGER NOT NULL,
    "deliveryAddress" JSONB DEFAULT '[]',
    "status" "SalesOrderStatus" NOT NULL DEFAULT 'PENDING',
    "soDate" TIMESTAMP(3) NOT NULL,
    "soNumber" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "referenceDate" TIMESTAMP(3) NOT NULL,
    "customerPONumber" TEXT,
    "customerPODate" TIMESTAMP(3),
    "termsAndConditions" JSONB NOT NULL DEFAULT '[]',
    "notes" TEXT,
    "cashDiscount" DOUBLE PRECISION DEFAULT 0,
    "freightCharge" DOUBLE PRECISION DEFAULT 0,
    "roundOff" DOUBLE PRECISION DEFAULT 0,
    "assignedToId" INTEGER,
    "createdById" INTEGER,
    "updatedById" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "dispatchedAt" TIMESTAMP(3),
    "isObsolete" BOOLEAN NOT NULL DEFAULT false,
    "obsoleteAt" TIMESTAMP(3),
    "obsoleteById" INTEGER,

    CONSTRAINT "sales_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sales_line_items" (
    "id" SERIAL NOT NULL,
    "salesOrderId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "rate" DOUBLE PRECISION NOT NULL,
    "gstRate" DOUBLE PRECISION DEFAULT 0,
    "discount" DOUBLE PRECISION NOT NULL,
    "deliveryDate" TIMESTAMP(3) NOT NULL,
    "deliveryNote" TEXT,

    CONSTRAINT "sales_line_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sales_orders_soNumber_key" ON "sales_orders"("soNumber");

-- AddForeignKey
ALTER TABLE "stock_groups" ADD CONSTRAINT "stock_groups_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "line_items" ADD CONSTRAINT "line_items_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "quotations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_obsoleteById_fkey" FOREIGN KEY ("obsoleteById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_line_items" ADD CONSTRAINT "sales_line_items_salesOrderId_fkey" FOREIGN KEY ("salesOrderId") REFERENCES "sales_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sales_line_items" ADD CONSTRAINT "sales_line_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
