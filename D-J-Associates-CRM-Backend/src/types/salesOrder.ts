import { z } from 'zod';
import { SalesOrderStatus } from '@prisma/client';

export const salesOrderLineItemSchema = z.object({
  productId: z.number(),
  quantity: z.number().positive(),
  rate: z.coerce.number().min(0),
  gstRate: z.number().optional(),
  discount: z.number().optional(),
  deliveryDate: z.string().transform((str) => new Date(str)),
  deliveryNote: z.string().optional(),
});

export const salesOrderSchema = z.object({
  customerId: z.number(),
  deliveryAddress: z.array(z.any()).optional(),
  status: z.nativeEnum(SalesOrderStatus).optional(),
  // soDate: z.date(),
  source: z.string(),
  referenceDate: z.string().transform((str) => new Date(str)),
  customerPONumber: z.string().optional(),
  customerPODate: z
    .string()
    .optional()
    .transform((str) => (str ? new Date(str) : undefined)),
  termsAndConditions: z.array(z.any()).optional(),
  notes: z.string().optional(),
  cashDiscount: z.number().optional(),
  freightCharge: z.number().optional(),
  roundOff: z.number().optional(),
  assignedToId: z.number().optional(),
  lineItems: z.array(salesOrderLineItemSchema),
});
