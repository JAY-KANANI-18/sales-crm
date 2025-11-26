import { LineItem, Prisma, Quotation, QuotationStatus } from '@prisma/client';
import { prisma } from '../db';

export const quotationRepository = {
  create: async (data: Prisma.QuotationUncheckedCreateInput): Promise<Quotation> => {
    return prisma.quotation.create({
      data,
      include: {
        customer: true,
        assignedTo: true,
        approvedBy: true,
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
    status?: QuotationStatus,
    customerId?: number,
    assignedToId?: number,
  ) => {
    const where: Prisma.QuotationWhereInput = {
      AND: [
        { isObsolete: false },
        search
          ? {
              OR: [
                { customer: { name: { contains: search, mode: 'insensitive' } } },
                { notes: { contains: search, mode: 'insensitive' } },
                { quotationNumber: { contains: search, mode: 'insensitive' } },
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
      approvedBy: true,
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
        prisma.quotation.count({ where }),
        prisma.quotation.findMany({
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

    // If pagination is not requested, return all quotations
    const items = await prisma.quotation.findMany({
      where,
      include,
      orderBy: { id: 'desc' },
    });

    return items;
  },

  findById: async (id: number): Promise<Quotation | null> => {
    return prisma.quotation.findUnique({
      where: { id },
      include: {
        customer: true,
        assignedTo: true,
        approvedBy: true,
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

  update: async (id: number, data: Prisma.QuotationUncheckedUpdateInput): Promise<Quotation> => {
    return prisma.quotation.update({
      where: { id },
      data,
      include: {
        customer: true,
        assignedTo: true,
        approvedBy: true,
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

  softDelete: async (id: number, userId: number): Promise<Quotation> => {
    return prisma.quotation.update({
      where: { id },
      data: {
        isObsolete: true,
        obsoleteAt: new Date(),
        obsoleteById: userId,
      },
    });
  },

  getNextQuotationNumber: async (financialYear: string): Promise<string> => {
    const counter = await prisma.codeCounter.upsert({
      where: {
        typeCode_financialYear: {
          typeCode: 'QT',
          financialYear,
        },
      },
      update: {
        lastNumber: { increment: 1 },
      },
      create: {
        typeCode: 'QT',
        financialYear,
        lastNumber: 1,
      },
    });

    return `DJ/QT/${financialYear}/${counter.lastNumber.toString().padStart(4, '0')}`;
  },

  getNextRevisionNumber: async (originalQuotationId: number): Promise<string> => {
    const originalQuotation = await prisma.quotation.findUnique({
      where: { id: originalQuotationId },
      select: { quotationNumber: true },
    });

    if (!originalQuotation?.quotationNumber) {
      throw new Error('Original quotation not found');
    }

    const count = await prisma.quotation.count({
      where: { originalQuotationId },
    });

    return `${originalQuotation.quotationNumber}/R${count + 1}`;
  },

  deleteLineItems: async (ids: number[]): Promise<void> => {
    await prisma.lineItem.deleteMany({
      where: { id: { in: ids } },
    });
  },

  updateLineItem: async (
    id: number,
    data: Prisma.LineItemUncheckedUpdateInput,
  ): Promise<LineItem> => {
    return prisma.lineItem.update({
      where: { id },
      data: {
        ...data,
        remarks: data.remarks || null,
        calculation: data.calculation || null,
      },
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

  createLineItem: async (data: Prisma.LineItemUncheckedCreateInput): Promise<LineItem> => {
    return prisma.lineItem.create({
      data: {
        ...data,
        remarks: data.remarks || null,
        calculation: data.calculation || null,
      },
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

  getQuotationHistory: async (productId: number, customerId: number) => {
    return prisma.quotation.findMany({
      where: {
        customerId,
        lineItems: {
          some: {
            productId,
          },
        },
      },
      include: {
        customer: true,
        assignedTo: true,
        approvedBy: true,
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
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
  },
};
