-- Add contactDetails field
ALTER TABLE "customers" ADD COLUMN IF NOT EXISTS "contactDetails" JSONB DEFAULT '[]'; 