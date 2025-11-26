import { Request, Response } from 'express';
import { salesOrderService } from '../services/salesOrder.service';
import { SalesOrderLineItem, SalesOrder, SalesOrderStatus, User, Customer } from '@prisma/client';
import { salesOrderSchema } from '../types/salesOrder';
import { Prisma } from '@prisma/client';

// Define a type that includes relations
type SalesOrderWithRelations = SalesOrder & {
  lineItems: (SalesOrderLineItem & { product: { id: number; name: string; price: number } })[];
  customer: Customer;
  assignedTo: User | null;
  createdBy: User | null;
  updatedBy: User | null;
};

export const salesOrderController = {
  createSalesOrder: async (req: Request, res: Response) => {
    try {
      const data = salesOrderSchema.parse(req.body);
      const salesOrder = await salesOrderService.createSalesOrder(
        {
          ...data,
          lineItems: {
            create: data.lineItems.map((item) => ({
              ...item,
              discount: item.discount ?? 0, // Ensure discount has a default value
              // product: { connect: { id: item.productId } },
            })),
          },
        },
        req.user?.id as number,
      );
      res.status(201).json(salesOrder);
    } catch (error) {
      console.error('Error creating sales order:', error);
      res.status(500).json({ message: 'Error creating sales order', error });
    }
  },

  getSalesOrders: async (req: Request, res: Response) => {
    try {
      const { page, pageSize, search, status, customerId, assignedToId } = req.query;
      const salesOrders = await salesOrderService.getSalesOrders(
        page ? parseInt(page as string) : undefined,
        pageSize ? parseInt(pageSize as string) : undefined,
        search as string,
        status as SalesOrderStatus,
        customerId ? parseInt(customerId as string) : undefined,
        assignedToId ? parseInt(assignedToId as string) : undefined,
      );
      res.json(salesOrders);
    } catch (error) {
      console.error('Error getting sales orders:', error);
      res.status(500).json({ message: 'Error getting sales orders', error });
    }
  },

  getSalesOrder: async (req: Request, res: Response) => {
    try {
      const salesOrder = await salesOrderService.getSalesOrder(parseInt(req.params.id));
      if (!salesOrder) {
        return res.status(404).json({ message: 'Sales Order not found' });
      }
      res.json(salesOrder);
    } catch (error) {
      console.error('Error getting sales order:', error);
      res.status(500).json({ message: 'Error getting sales order', error });
    }
  },

  updateSalesOrder: async (req: Request, res: Response) => {
    try {
      // First validate the line items separately
      const lineItems = req.body.lineItems?.map((item: { id?: number; deliveryNote?: string }) => ({
        ...item,
        deliveryNote: item.deliveryNote ?? undefined,
      }));

      // Then validate the rest of the data
      const data = salesOrderSchema.partial().parse({
        ...req.body,
        lineItems,
      }) as Partial<SalesOrderWithRelations>;

      const { lineItems: validatedLineItems, ...rest } = data;
      const oldSalesOrder = (await salesOrderService.getSalesOrder(
        parseInt(req.params.id),
      )) as SalesOrderWithRelations;
      if (!oldSalesOrder) throw new Error('Sales Order not found');

      // Handle line items
      if (validatedLineItems) {
        const deletedLineItems = oldSalesOrder.lineItems.filter(
          (line: SalesOrderLineItem) =>
            !validatedLineItems.some((newLine: { id?: number }) => newLine.id === line.id),
        );

        const updateOrCreateLineItems = validatedLineItems.map((lineItem: any) => {
          const { id, ...lineItemData } = lineItem;
          return id
            ? salesOrderService.updateLineItem(id, lineItemData)
            : salesOrderService.createLineItem({
                ...lineItemData,
                salesOrderId: parseInt(req.params.id),
              });
        });

        if (updateOrCreateLineItems.length > 0) {
          await Promise.all([
            ...updateOrCreateLineItems,
            ...(deletedLineItems.length > 0
              ? [
                  salesOrderService.deleteLineItems(
                    deletedLineItems.map((line: SalesOrderLineItem) => line.id),
                  ),
                ]
              : []),
          ]);
        }
      }

      // Update sales order
      const updateData: Prisma.SalesOrderUncheckedUpdateInput = {
        status: rest.status,
        referenceDate: rest.referenceDate,
        source: rest.source,
        customerPONumber: rest.customerPONumber,
        customerPODate: rest.customerPODate,
        termsAndConditions: rest.termsAndConditions || [],
        notes: rest.notes,
        cashDiscount: rest.cashDiscount,
        freightCharge: rest.freightCharge,
        roundOff: rest.roundOff,
        customerId: rest.customerId,
        assignedToId: rest.assignedToId,
        deliveryAddress: rest.deliveryAddress ?? Prisma.JsonNull,
        updatedById: req.user?.id,
        updatedAt: new Date(),
      };

      const salesOrder = await salesOrderService.updateSalesOrder(
        parseInt(req.params.id),
        updateData,
        req.user?.id as number,
      );

      res.json(salesOrder);
    } catch (error) {
      console.error('Error updating sales order:', error);
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: error.message });
        }
        if (error.message.includes('Cannot edit')) {
          return res.status(400).json({ message: error.message });
        }
      }
      res.status(500).json({ message: 'Error updating sales order', error });
    }
  },

  deleteSalesOrder: async (req: Request, res: Response) => {
    try {
      await salesOrderService.deleteSalesOrder(parseInt(req.params.id), req.user?.id as number);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting sales order:', error);
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: error.message });
        }
        if (error.message.includes('Cannot delete')) {
          return res.status(400).json({ message: error.message });
        }
      }
      res.status(500).json({ message: 'Error deleting sales order', error });
    }
  },

  updateSalesOrderStatus: async (req: Request, res: Response) => {
    try {
      const { status } = req.body;
      if (!status || !Object.values(SalesOrderStatus).includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
      }

      const salesOrder = await salesOrderService.updateSalesOrderStatus(
        parseInt(req.params.id),
        status,
        req.user?.id as number,
      );
      res.json(salesOrder);
    } catch (error) {
      console.error('Error updating sales order status:', error);
      if (error instanceof Error) {
        if (error.message.includes('not found')) {
          return res.status(404).json({ message: error.message });
        }
        if (error.message.includes('Invalid status transition')) {
          return res.status(400).json({ message: error.message });
        }
      }
      res.status(500).json({ message: 'Error updating sales order status', error });
    }
  },
};
