DELETE FROM "products"
WHERE "stockGroupId" IS NULL
   OR "unitId" IS NULL;

-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_stockGroupId_fkey";

-- DropForeignKey
ALTER TABLE "products" DROP CONSTRAINT "products_unitId_fkey";

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "boxPackingQty" DOUBLE PRECISION,
ADD COLUMN     "rackLocation" TEXT,
ADD COLUMN     "unitSize" TEXT,
ADD COLUMN     "unitWeight" DOUBLE PRECISION,
ALTER COLUMN "stockGroupId" SET NOT NULL,
ALTER COLUMN "unitId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_stockGroupId_fkey" FOREIGN KEY ("stockGroupId") REFERENCES "stock_groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
