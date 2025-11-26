import { z } from 'zod';
import { QuotationStatus } from '@prisma/client';

export const lineItemSchema = z.object({
  productId: z.number(),
  rate: z.coerce.number().min(0),
  quantity: z.coerce.number().min(0),
  discount: z.coerce.number().min(0).optional().nullable(),
  description: z.string().optional(),
  gstRate: z.coerce.number().min(0).optional().nullable(),
  remarks: z.string().optional(),
  calculation: z.string().optional(),
});

export const quotationSchema = z.object({
  customerId: z.coerce.number(),
  status: z.nativeEnum(QuotationStatus),
  assignedToId: z.coerce.number().optional().nullable(),
  representativeName: z.string().optional().nullable(),
  date: z.string().transform((str) => new Date(str)),
  referenceDate: z.string().transform((str) => new Date(str)),
  source: z.string().optional(),
  contactNumber: z.string().optional().nullable(),
  termsAndConditions: z.array(
    z.object({
      id: z.number(),
      condition: z.string(),
    }),
  ),
  notes: z.string().optional(),
  cashDiscount: z.coerce.number().min(0).max(100).optional().nullable(),
  lineItems: z.array(lineItemSchema).min(1, 'At least one line item is required'),
  originalQuotationId: z.coerce.number().optional().nullable(),
  timeLineData: z
    .object({
      note: z.string().optional(),
      assignedTo: z.coerce.number().optional().nullable(),
      assignedToName: z.string().optional(),
      sentBy: z.coerce.number().optional().nullable(),
      sentByName: z.string().optional().nullable(),
      reminderDate: z
        .string()
        .transform((str) => new Date(str))
        .optional()
        .nullable(),
    })
    .optional()
    .nullable(),

  reminderDate: z
    .string()
    .transform((str) => new Date(str))
    .optional()
    .nullable(),
});

export const updateQuotationStatusSchema = z.object({
  status: z.nativeEnum(QuotationStatus),
});
