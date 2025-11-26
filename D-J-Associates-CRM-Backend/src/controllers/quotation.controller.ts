import { Request, Response } from 'express';
import { quotationService } from '../services/quotation.service';
import { LineItem, Quotation, QuotationStatus, User, Customer } from '@prisma/client';
import { quotationSchema } from '../types/quotation';
import { Prisma } from '@prisma/client';

// Define a type that includes relations
type QuotationWithRelations = Quotation & {
  lineItems: (LineItem & { product: any })[];
  customer: Customer;
  assignedTo: User | null;
  createdBy: User | null;
  updatedBy: User | null;
  approvedBy: User | null;
};

export const quotationController = {
  createQuotation: async (req: Request, res: Response) => {
    try {
      const data = quotationSchema.parse(req.body);
      const quotation = await quotationService.createQuotation(
        {
          ...data,
          lineItems: {
            create: data.lineItems,
          },
        },
        req.user?.id as number,
      );
      res.status(201).json(quotation);
    } catch (error) {
      console.error('Error creating quotation:', error);
      res.status(500).json({ message: 'Error creating quotation', error });
    }
  },

  getQuotations: async (req: Request, res: Response) => {
    try {
      const { page, pageSize, search, status, customerId, assignedToId } = req.query;
      const quotations = await quotationService.getQuotations(
        page ? parseInt(page as string) : undefined,
        pageSize ? parseInt(pageSize as string) : undefined,
        search as string,
        status as QuotationStatus,
        customerId ? parseInt(customerId as string) : undefined,
        assignedToId ? parseInt(assignedToId as string) : undefined,
      );
      res.json(quotations);
    } catch (error) {
      console.error('Error getting quotations:', error);
      res.status(500).json({ message: 'Error getting quotations', error });
    }
  },

  getQuotation: async (req: Request, res: Response) => {
    try {
      const quotation = await quotationService.getQuotation(parseInt(req.params.id));
      if (!quotation) {
        return res.status(404).json({ message: 'Quotation not found' });
      }
      res.json(quotation);
    } catch (error) {
      console.error('Error getting quotation:', error);
      res.status(500).json({ message: 'Error getting quotation', error });
    }
  },

  updateQuotation: async (req: Request, res: Response) => {
    try {
      console.log('Update Quotation Request Body:', JSON.stringify(req.body, null, 2));

      // First validate the line items separately
      const lineItems = req.body.lineItems?.map((item: any) => ({
        ...item,
        description: item.description || undefined,
        remarks: item.remarks || undefined,
        calculation: item.calculation || undefined,
      }));
      console.log('Processed Line Items:', JSON.stringify(lineItems, null, 2));

      // Then validate the rest of the data
      const data = quotationSchema.partial().parse({
        ...req.body,
        lineItems,
      }) as Partial<QuotationWithRelations>;
      console.log('Validated Data:', JSON.stringify(data, null, 2));

      const { lineItems: validatedLineItems, ...rest } = data;
      const oldQuotation = (await quotationService.getQuotation(
        parseInt(req.params.id),
      )) as QuotationWithRelations;
      if (!oldQuotation) throw new Error('Quotation not found');

      // Handle line items
      if (validatedLineItems) {
        const deletedLineItems = oldQuotation.lineItems.filter(
          (line: LineItem) => !validatedLineItems.some((newLine: any) => newLine.id === line.id),
        );
        console.log('Deleted Line Items:', JSON.stringify(deletedLineItems, null, 2));

        const updateOrCreateLineItems = validatedLineItems.map((lineItem: any) => {
          const { id, ...lineItemData } = lineItem;
          console.log('Processing Line Item:', { id, lineItemData });
          return id
            ? quotationService.updateLineItem(id, lineItemData)
            : quotationService.createLineItem({
              ...lineItemData,
              quotationId: parseInt(req.params.id),
            });
        });

        if (updateOrCreateLineItems.length > 0) {
          console.log('Updating/Creating Line Items...');
          await Promise.all([
            ...updateOrCreateLineItems,
            ...(deletedLineItems.length > 0
              ? [
                quotationService.deleteLineItems(
                  deletedLineItems.map((line: LineItem) => line.id),
                ),
              ]
              : []),
          ]);
        }
      }

      // Update quotation with proper nested updates
      const updateData: Prisma.QuotationUncheckedUpdateInput = {
        status: rest.status,
        representativeName: rest.representativeName,
        date: rest.date,
        referenceDate: rest.referenceDate,
        source: rest.source,
        contactNumber: rest.contactNumber,
        termsAndConditions: rest.termsAndConditions || [],
        notes: rest.notes,
        cashDiscount: rest.cashDiscount,
        customerId: rest.customerId,
        assignedToId: rest.assignedToId,
        updatedById: req.user?.id,
        updatedAt: new Date(),
      };

      if (req.body?.reminderDate) {
        updateData.reminderDate = new Date(req.body?.reminderDate);
      }

      if (req.body?.timeLineData) {
        // Update timeline data
        let updatedTimeline = [];
        if (oldQuotation.timeline) {
          updatedTimeline =
            typeof oldQuotation.timeline === 'string' ? JSON.parse(oldQuotation.timeline) : []; // Parse existing timeline or initialize as empty array
        }
        const newTimelineEntry = {
          ...req.body?.timeLineData,
          timestamp: new Date().toISOString(),
          updatedBy: req.user?.id,
        };
        updatedTimeline.push(newTimelineEntry); // Add new entry

        // Update quotation with proper nested updates

        updateData.timeline = JSON.stringify(updatedTimeline); // Save updated timeline as a string
      }

      console.log('Updating Quotation with data:', JSON.stringify(updateData, null, 2));
      const quotation = await quotationService.updateQuotation(
        parseInt(req.params.id),
        updateData,
        req.user?.id as number,
      );

      res.json(quotation);
    } catch (error) {
      console.error('Error updating quotation:', error);
      if (error instanceof Error) {
        console.error('Error details:', {
          message: error.message,
          stack: error.stack,
        });
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: error.message });
        }
        if (error.message.includes('Cannot edit')) {
          return res.status(400).json({ message: error.message });
        }
      }
      res.status(500).json({ message: 'Error updating quotation', error });
    }
  },

  deleteQuotation: async (req: Request, res: Response) => {
    try {
      await quotationService.deleteQuotation(parseInt(req.params.id), req.user?.id as number);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting quotation:', error);
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: error.message });
        }
        if (error.message.includes('Cannot delete')) {
          return res.status(400).json({ message: error.message });
        }
      }
      res.status(500).json({ message: 'Error deleting quotation', error });
    }
  },

  updateQuotationStatus: async (req: Request, res: Response) => {
    try {
      const { status } = req.body;
      if (!status || !Object.values(QuotationStatus).includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const quotation = await quotationService.updateQuotationStatus(
        parseInt(req.params.id),
        status,
        req.user?.id as number,
      );
      res.json(quotation);
    } catch (error) {
      console.error('Error updating quotation status:', error);
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: error.message });
        }
        if (error.message.includes('Invalid status transition')) {
          return res.status(400).json({ message: error.message });
        }
      }
      res.status(500).json({ message: 'Error updating quotation status', error });
    }
  },

  reviseQuotation: async (req: Request, res: Response) => {
    try {
      const oldQuotation = await quotationService.getQuotation(parseInt(req.params.id));
      if (!oldQuotation) throw new Error('Quotation not found');
      const { lineItems, ...rest } = req.body;

      const quotation = await quotationService.reviseQuotation(
        parseInt(req.params.id),
        { ...rest, lineItems: { create: lineItems } },
        req.user?.id as number,
      );
      res.status(201).json(quotation);
    } catch (error) {
      console.error('Error revising quotation:', error);
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: error.message });
        }
        if (error.message.includes('Only approved quotations')) {
          return res.status(400).json({ message: error.message });
        }
      }
      res.status(500).json({ message: 'Error revising quotation', error });
    }
  },

  getQuotationHistory: async (req: Request, res: Response) => {
    try {
      const { productId, customerId } = req.params;
      const history = await quotationService.getQuotationHistory(
        parseInt(productId),
        parseInt(customerId),
      );
      res.json(history);
    } catch (error) {
      console.error('Error getting quotation history:', error);
      res.status(500).json({ message: 'Error getting quotation history', error });
    }
  },

  getProductTotalQuantity: async (req: Request, res: Response) => {
    try {
      const { productId } = req.params;
      const { status } = req.query;

      const totalQuantity = await quotationService.getProductTotalQuantity(
        parseInt(productId),
        status as string
      );
      res.json({ totalQuantity });
    } catch (error) {
      console.error('Error getting product total quantity:', error);
      res.status(500).json({ message: 'Error getting product total quantity', error });
    }
  },

  duplicateQuotation: async (req: Request, res: Response) => {
    try {
      const oldQuotation = (await quotationService.getQuotation(
        parseInt(req.params.id),
      )) as QuotationWithRelations;
      if (!oldQuotation) {
        return res.status(404).json({ message: 'Quotation not found' });
      }

      const {
        id,
        createdAt,
        updatedAt,
        customer,
        assignedTo,
        createdBy,
        updatedBy,
        approvedBy,
        ...rest
      } = oldQuotation;

      // quotationNumber
      const duplicatedQuotation = await quotationService.createQuotation(
        {
          ...rest,
          lineItems: {
            create: oldQuotation.lineItems
              .filter((line: LineItem & { product: any }) =>
                (req.body?.lineItems ?? []).includes(line.id),
              )
              .map((item: LineItem & { product: any }) => {
                const { id, quotationId, product, ...lineItemData } = item;
                return lineItemData;
              }),
          },
          termsAndConditions: rest.termsAndConditions || [],
        },
        req.user?.id as number,
      );

      res.status(201).json(duplicatedQuotation);
    } catch (error) {
      console.error('Error duplicating quotation:', error);
      res.status(500).json({ message: 'Error duplicating quotation', error });
    }
  },
};
