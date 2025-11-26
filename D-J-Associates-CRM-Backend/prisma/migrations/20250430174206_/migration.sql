/*
  Warnings:

  - You are about to drop the column `message` on the `logs` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `logs` table. All the data in the column will be lost.
  - Added the required column `action` to the `logs` table without a default value. This is not possible if the table is not empty.

*/
-- Drop the existing table first
DROP TABLE IF EXISTS "logs";

-- Create LogAction enum
CREATE TYPE "LogAction" AS ENUM ('CREATE', 'UPDATE', 'DELETE');

-- Create the logs table with new schema
CREATE TABLE "logs" (
  "id" SERIAL PRIMARY KEY,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "action" "LogAction" NOT NULL,
  "userId" INTEGER,
  "updatedById" INTEGER,
  "productId" INTEGER,
  "customerId" INTEGER,
  "stockGroupId" INTEGER,
  "stockCategoryId" INTEGER,
  "groupId" INTEGER,
  "newValues" JSONB,
  "previousValues" JSONB
);

-- Create indexes
CREATE INDEX "logs_userId_idx" ON "logs"("userId");
CREATE INDEX "logs_createdAt_idx" ON "logs"("createdAt");

-- Add foreign key constraints
ALTER TABLE "logs" ADD CONSTRAINT "logs_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "logs" ADD CONSTRAINT "logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "logs" ADD CONSTRAINT "logs_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "logs" ADD CONSTRAINT "logs_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "logs" ADD CONSTRAINT "logs_stockGroupId_fkey" FOREIGN KEY ("stockGroupId") REFERENCES "stock_groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "logs" ADD CONSTRAINT "logs_stockCategoryId_fkey" FOREIGN KEY ("stockCategoryId") REFERENCES "stock_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "logs" ADD CONSTRAINT "logs_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "groups"("id") ON DELETE SET NULL ON UPDATE CASCADE;
