-- CreateEnum
CREATE TYPE "TaxabilityType" AS ENUM ('EXEMPT', 'NIL_RATED', 'NON_GST', 'TAXABLE');

-- CreateEnum
CREATE TYPE "SupplyType" AS ENUM ('CAPITAL_GOODS', 'GOODS', 'SERVICES');

-- CreateTable
CREATE TABLE "products" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "alias" TEXT,
    "partNo" TEXT,
    "description" TEXT,
    "stockGroupId" INTEGER,
    "stockCategoryId" INTEGER,
    "unitId" INTEGER,
    "alternateUnitId" INTEGER,
    "gstApplicable" BOOLEAN NOT NULL DEFAULT true,
    "hsnSacDetails" TEXT,
    "taxabilityType" "TaxabilityType" NOT NULL DEFAULT 'TAXABLE',
    "gstRate" DOUBLE PRECISION DEFAULT 0,
    "supplyType" "SupplyType" NOT NULL DEFAULT 'GOODS',
    "rateOfDuty" DOUBLE PRECISION,
    "notes" TEXT,
    "openingBalance" DOUBLE PRECISION,
    "mrpDetail" DOUBLE PRECISION,
    "dataSheetUrl" TEXT,
    "minStockLevel" DOUBLE PRECISION,
    "value" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" INTEGER,
    "userId" INTEGER,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_stockGroupId_fkey" FOREIGN KEY ("stockGroupId") REFERENCES "stock_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_stockCategoryId_fkey" FOREIGN KEY ("stockCategoryId") REFERENCES "stock_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_alternateUnitId_fkey" FOREIGN KEY ("alternateUnitId") REFERENCES "groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
