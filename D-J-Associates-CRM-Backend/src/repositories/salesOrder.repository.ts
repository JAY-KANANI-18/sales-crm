import { SalesOrder, SalesOrderLineItem, Prisma, SalesOrderStatus } from '@prisma/client';
import { prisma } from '../db';

export const salesOrderRepository = {
  create: async (data: Prisma.SalesOrderUncheckedCreateInput): Promise<SalesOrder> => {
    return prisma.salesOrder.create({
      data,
      include: {
        customer: true,
        assignedTo: true,
        createdBy: true,
        updatedBy: true,
        lineItems: {
          include: {
            product: {
              include: {
                unit: true,
                stockGroup: true,
                alternateUnit: true,
              },
            },
          },
        },
      },
    });
  },

  findAll: async (
    page?: number,
    pageSize?: number,
    search?: string,
    status?: SalesOrderStatus,
    customerId?: number,
    assignedToId?: number,
  ) => {
    const where: Prisma.SalesOrderWhereInput = {
      AND: [
        { isObsolete: false },
        search
          ? {
              OR: [
                { customer: { name: { contains: search, mode: 'insensitive' } } },
                { notes: { contains: search, mode: 'insensitive' } },
                { soNumber: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
        status ? { status } : {},
        customerId ? { customerId } : {},
        assignedToId ? { assignedToId } : {},
      ],
    };

    const include = {
      customer: true,
      assignedTo: true,
      createdBy: true,
      updatedBy: true,
      lineItems: {
        include: {
          product: true,
        },
      },
    };

    // If both page and pageSize are provided, return paginated results
    if (page !== undefined && pageSize !== undefined) {
      const [total, items] = await Promise.all([
        prisma.salesOrder.count({ where }),
        prisma.salesOrder.findMany({
          where,
          include,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: { id: 'desc' },
        }),
      ]);

      return {
        items,
        total,
        page,
        pageSize,
        totalPages: Math.ceil(total / pageSize),
      };
    }

    // If pagination is not requested, return all sales orders
    const items = await prisma.salesOrder.findMany({
      where,
      include,
      orderBy: { id: 'desc' },
    });

    return items;
  },

  findById: async (id: number): Promise<SalesOrder | null> => {
    return prisma.salesOrder.findUnique({
      where: { id },
      include: {
        customer: true,
        assignedTo: true,
        createdBy: true,
        updatedBy: true,
        lineItems: {
          include: {
            product: {
              include: {
                unit: true,
                stockGroup: true,
                alternateUnit: true,
              },
            },
          },
        },
      },
    });
  },

  update: async (id: number, data: Prisma.SalesOrderUncheckedUpdateInput): Promise<SalesOrder> => {
    return prisma.salesOrder.update({
      where: { id },
      data,
      include: {
        customer: true,
        assignedTo: true,
        createdBy: true,
        updatedBy: true,
        lineItems: {
          include: {
            product: {
              include: {
                unit: true,
                stockGroup: true,
                alternateUnit: true,
              },
            },
          },
        },
      },
    });
  },

  softDelete: async (id: number, userId: number): Promise<SalesOrder> => {
    return prisma.salesOrder.update({
      where: { id },
      data: {
        isObsolete: true,
        obsoleteAt: new Date(),
        obsoleteById: userId,
      },
    });
  },

  getNextSalesOrderNumber: async (financialYear: string): Promise<string> => {
    const counter = await prisma.codeCounter.upsert({
      where: {
        typeCode_financialYear: {
          typeCode: 'SO',
          financialYear,
        },
      },
      update: {
        lastNumber: { increment: 1 },
      },
      create: {
        typeCode: 'SO',
        financialYear,
        lastNumber: 1,
      },
    });

    return `DJ/SO/${financialYear}/${counter.lastNumber.toString().padStart(4, '0')}`;
  },

  deleteLineItems: async (ids: number[]): Promise<void> => {
    await prisma.salesOrderLineItem.deleteMany({
      where: { id: { in: ids } },
    });
  },

  updateLineItem: async (
    id: number,
    data: Prisma.SalesOrderLineItemUncheckedUpdateInput,
  ): Promise<SalesOrderLineItem> => {
    return prisma.salesOrderLineItem.update({
      where: { id },
      data,
      include: {
        product: {
          include: {
            unit: true,
            stockGroup: true,
            alternateUnit: true,
          },
        },
      },
    });
  },

  createLineItem: async (
    data: Prisma.SalesOrderLineItemUncheckedCreateInput,
  ): Promise<SalesOrderLineItem> => {
    return prisma.salesOrderLineItem.create({
      data,
      include: {
        product: {
          include: {
            unit: true,
            stockGroup: true,
            alternateUnit: true,
          },
        },
      },
    });
  },
};
