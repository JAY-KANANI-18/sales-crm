import { Status } from '@prisma/client';
import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(6),
});

export const userSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(6),
  email: z.string().nullable().optional(),
  roleId: z.coerce.number(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  whatsappNumber: z.string().optional(),
});

export const companySchema = z.object({
  name: z.string().min(1),
  notes: z.string().optional(),
  address: z.string().optional().nullable(),
  mobile: z.string().optional().nullable(),
  salesEmails: z.array(z.string()),
  marketingEmails: z.array(z.string()),
  website: z.string().optional().nullable(),
  pinCode: z.string().optional(),
  GSTno: z.string().optional(),
  landlineNo: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
});

export const roleSchema = z.object({
  name: z.string().min(1),
  permissions: z.any(),
});


export const taskSchema = z.object({
  title: z.string(),
  description: z.string(),
  assignedToId: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
  status: z.enum([
    Status.TODO,
    Status.IN_PROGRESS,
    Status.COMPLETED,
    Status.CANCELED,
    Status.ON_HOLD,
  ]),
  order: z.coerce.number(),
  regarding: z.string().optional().nullable(),
  createdById: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
  updatedById: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
  notes: z.array(z.any()),
});

export const groupSchema = z.object({
  name: z.string().min(1),
  alias: z.string().optional().nullable(),
  type: z.enum(['LEDGER_TYPE', 'STATE', 'COUNTRY', 'UNIT', 'BUSINESS_TYPE', 'INDUSTRY_TYPE']),
});

export const stockGroupSchema = z.object({
  name: z.string().min(1),
  alias: z.string().optional().nullable(),
  parentGroupId: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
});

export const stockCategorySchema = z.object({
  name: z.string().min(1),
  alias: z.string().optional().nullable(),
  parentCategoryId: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
});

// Define a schema for alternate address objects
export const alterAddressSchema = z.object({
  addressType: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
  pinCode: z.string().optional().nullable(),
  area: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  landmark: z.string().optional().nullable(),
  panNo: z.string().optional().nullable(),
  tinNo: z.string().optional().nullable(),
  cstNo: z.string().optional().nullable(),
  gstRegistrationType: z.string().optional().nullable(),
  gstin: z.string().optional().nullable(),
  iecCode: z.string().optional().nullable(),
  msmeNumber: z.string().optional().nullable(),
});

export const contactDetailSchema = z.object({
  name: z.string().optional().nullable(),
  phoneNo: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  designation: z.string().optional().nullable(),
  whatsappNo: z.string().optional().nullable(),
});

export const otherBankDetailSchema = z.object({
  bankName: z.string().optional().nullable(),
  accountNo: z.string().optional().nullable(),
  ifscCode: z.string().optional().nullable(),
  branchName: z.string().optional().nullable(),
});

export const ledgerSchema = z.object({
  ledgerTypeId: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
  name: z.string().min(1),
  alias: z.string().optional().nullable(),
  maintainBalance: z.boolean().optional().default(false),
  defaultCreditPeriod: z.coerce.number().optional().default(30),
  checkCreditDays: z.boolean().optional().default(false),
  activeInterest: z.boolean().optional().default(false),
  isTDSDeductable: z.boolean().optional().default(false),
  isTCSApplication: z.boolean().optional().default(false),
  address: z.string().optional().nullable(),
  stateId: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
  countryId: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
  pinCode: z.string().optional().nullable(),
  area: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  landmark: z.string().optional().nullable(),
  primaryMobile: z.string().optional().nullable(),
  provideContactDetails: z.boolean().optional().default(false),
  gstRegistrationType: z.string().optional().nullable(),
  gstin: z.string().optional().nullable(),
  panNo: z.string().optional().nullable(),
  tinNo: z.string().optional().nullable(),
  provideBank: z.boolean().optional().default(false),
  accountNo: z.string().optional().nullable(),
  bankName: z.string().optional().nullable(),
  ifscCode: z.string().optional().nullable(),
  branchName: z.string().optional().nullable(),
  placeOfSupply: z.string().optional().nullable(),
  isTransporter: z.boolean().optional().default(false),
  description: z.string().optional().nullable(),
  note: z.string().optional().nullable(),
  creditLimit: z.coerce.number().optional().nullable(),
  openingBalance: z.coerce.number().optional().nullable(),
  positionIndex: z.coerce.number().optional().nullable(),
  email: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  whatsappNo: z.string().optional().nullable(),
  setAdditionalGSTDetails: z.boolean().optional().default(false),
  isAlterMaingDetails: z.boolean().optional().default(false),
  alterAddresses: z.array(alterAddressSchema).optional().nullable().default([]),
  contactDetails: z.array(contactDetailSchema).optional().nullable().default([]),
  customerType: z.string().optional().nullable(),
  msmeNumber: z.string().optional().nullable(),
  iecCode: z.string().optional().nullable(),
  natureOfBusiness: z.string().optional().nullable(),
  otherBankDetails: z.array(otherBankDetailSchema).optional().nullable(),
  phoneNo: z.string().optional().nullable(),
  designation: z.string().optional().nullable(),
  contactName: z.string().optional().nullable(),
});

export const taxabilityTypeEnum = z.enum(['EXEMPT', 'NIL_RATED', 'NON_GST', 'TAXABLE']);
export const supplyTypeEnum = z.enum(['CAPITAL_GOODS', 'GOODS', 'SERVICES']);
export const importDutyTypeEnum = z.enum(['IMPORT', 'SWATCH_BHARAT_TAX', 'NOTES']);

export const productSchema = z.object({
  name: z.string().min(1),
  alias: z.string().optional().nullable(),
  partNo: z.string().optional().nullable(),
  description: z.string().optional().nullable(),

  // Relations
  stockGroupId: z.coerce.number(),
  stockCategoryId: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val))
    .nullable()
    .optional()
    .default(null),
  unitId: z
    .coerce
    .number(),
  alternateUnitId: z
    .coerce
    .number()
    .transform((val) => (val === 0 ? null : val)),

  // Tax information
  gstApplicable: z.boolean().default(true),
  hsnSacDetails: z.string().optional().nullable(),
  taxabilityType: taxabilityTypeEnum.default('TAXABLE'),
  gstRate: z.coerce.number().optional().nullable().default(0),
  supplyType: supplyTypeEnum.default('GOODS'),
  rateOfDuty: z.coerce.number().optional().nullable(),

  // Other details
  notes: z.string().optional().nullable(),
  openingBalance: z.coerce.number().optional().nullable(),
  mrpDetail: z.coerce.number().optional().nullable(),
  mrpHistory: z.string().optional().nullable(),
  dataSheetUrl: z.string().optional().nullable(),
  minStockLevel: z.coerce.number().optional().nullable(),
  maxStockLevel: z.coerce.number().optional().nullable(),
  value: z.coerce.number().optional().nullable(),
  stock: z.coerce.number().optional().nullable().default(0),
  importDutyType: importDutyTypeEnum.optional().nullable(),
  catNo: z.string().optional().nullable(),
  customDutyPercentage: z.coerce.number().optional().nullable(),
  swattchBharatTaxPercentage: z.coerce.number().optional().nullable(),
  isCustomDuty: z.boolean().optional().default(false),

  rackLocation: z.string().optional().nullable(),
  boxPackingQty: z.coerce.number().optional().nullable(),
  unitWeight: z.coerce.number().optional().nullable(),
  unitSize: z.string().optional().nullable(),
});
