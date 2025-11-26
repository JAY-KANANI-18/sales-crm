-- CreateTable
CREATE TABLE "customers" (
    "id" SERIAL NOT NULL,
    "ledgerType" TEXT,
    "name" TEXT NOT NULL,
    "alias" TEXT,
    "maintainBalance" BOOLEAN NOT NULL DEFAULT false,
    "defaultCreditPeriod" INTEGER DEFAULT 30,
    "checkCreditDays" BOOLEAN NOT NULL DEFAULT false,
    "activeInterest" BOOLEAN NOT NULL DEFAULT false,
    "isTDSDeductable" BOOLEAN NOT NULL DEFAULT false,
    "isTCSApplication" BOOLEAN NOT NULL DEFAULT false,
    "address" TEXT,
    "state" TEXT DEFAULT 'Gujarat',
    "country" TEXT DEFAULT 'India',
    "pincode" TEXT,
    "primaryMobile" TEXT,
    "provideContactDetails" BOOLEAN NOT NULL DEFAULT false,
    "gstNo" TEXT,
    "gstRegistrationType" TEXT,
    "gstin" TEXT,
    "panNo" TEXT,
    "tinNo" TEXT,
    "provideBank" BOOLEAN NOT NULL DEFAULT false,
    "accountNo" TEXT,
    "ifscCode" TEXT,
    "branchName" TEXT,
    "placeOfSupply" TEXT,
    "isTransporter" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "note" TEXT,
    "creditLimit" DOUBLE PRECISION,
    "openingBalance" DOUBLE PRECISION,
    "positionIndex" INTEGER,
    "contactName" TEXT,
    "phoneNo" TEXT,
    "email" TEXT,
    "website" TEXT,
    "faxNo" TEXT,
    "whatsappNo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" INTEGER,
    "userId" INTEGER,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "customers" ADD CONSTRAINT "customers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
