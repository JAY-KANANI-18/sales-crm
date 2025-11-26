import { Prisma, QuotationStatus } from '@prisma/client';
import { quotationRepository } from '../repositories/quotation.repository';
import { logsService } from './logs.service';
import { prisma } from '../lib/prisma';

const STATUS_ONLY_UPDATE: QuotationStatus[] = [
  QuotationStatus.SENT_TO_CUSTOMER,
  QuotationStatus.WON,
  QuotationStatus.LOST,
  QuotationStatus.REVISED,
  QuotationStatus.APPROVED,
  QuotationStatus.UNDER_REVIEW,
];

export const quotationService = {
  createQuotation: async (data: Partial<Prisma.QuotationUncheckedCreateInput>, userId: number) => {
    // Get current financial year
    const currentDate = new Date();
    const financialYear =
      currentDate.getMonth() >= 3
        ? `${currentDate.getFullYear()}-${(currentDate.getFullYear() + 1).toString().slice(2)}`
        : `${currentDate.getFullYear() - 1}-${currentDate.getFullYear().toString().slice(2)}`;

    // Generate quotation number
    let quotationNumber;
    if (data.originalQuotationId) {
      quotationNumber = await quotationRepository.getNextRevisionNumber(data.originalQuotationId);
    } else {
      quotationNumber = await quotationRepository.getNextQuotationNumber(financialYear);
    }

    const quotation = await quotationRepository.create({
      ...data,
      quotationNumber: quotationNumber,
      status: QuotationStatus.DRAFT,
      createdById: userId,
      updatedById: userId,
      customerId: data.customerId as number,
      date: data.date as Date,
      referenceDate: data.referenceDate as Date,
      assignedToId: data.assignedToId as number,
      approvedById: data.approvedById as number,
      userId: data.userId as number,
    });

    if (data.originalQuotationId) {
      await quotationRepository.update(data.originalQuotationId, {
        status: QuotationStatus.REVISED,
      });
    }

    // Create log entry
    await logsService.createLog({
      action: 'CREATE',
      quotationId: quotation.id,
      newValues: quotation,
      updatedById: userId,
    });

    return quotation;
  },

  getQuotations: (
    page?: number,
    pageSize?: number,
    search?: string,
    status?: QuotationStatus,
    customerId?: number,
    assignedToId?: number,
  ) => quotationRepository.findAll(page, pageSize, search, status, customerId, assignedToId),

  getQuotation: (id: number) => quotationRepository.findById(id),

  updateQuotation: async (
    id: number,
    data: Prisma.QuotationUncheckedUpdateInput,
    userId: number,
  ) => {
    const existingQuotation = await quotationRepository.findById(id);
    if (!existingQuotation) {
      throw new Error('Quotation not found');
    }
    if (
      !STATUS_ONLY_UPDATE.includes(existingQuotation.status) &&
      existingQuotation.status !== data.status
    ) {
      // Validate status transition
      const validTransitions: Record<QuotationStatus, QuotationStatus[]> = {
        [QuotationStatus.DRAFT]: [QuotationStatus.UNDER_REVIEW],
        [QuotationStatus.UNDER_REVIEW]: [
          QuotationStatus.APPROVED,
          QuotationStatus.CORRECTION_REQUIRED,
        ],
        [QuotationStatus.APPROVED]: [
          QuotationStatus.SENT_TO_CUSTOMER,
          QuotationStatus.WON,
          QuotationStatus.LOST,
          QuotationStatus.REVISED,
        ],
        [QuotationStatus.CORRECTION_REQUIRED]: [
          QuotationStatus.DRAFT,
          QuotationStatus.UNDER_REVIEW,
        ],
        [QuotationStatus.SENT_TO_CUSTOMER]: [QuotationStatus.WON, QuotationStatus.LOST],
        [QuotationStatus.WON]: [],
        [QuotationStatus.LOST]: [],
        [QuotationStatus.REVISED]: [QuotationStatus.UNDER_REVIEW],
      };

      if (!validTransitions[existingQuotation.status].includes(data.status as QuotationStatus)) {
        throw new Error(
          `Invalid status transition from ${existingQuotation.status} to ${data.status}`,
        );
      }
    }

    const updatedQuotation = await quotationRepository.update(id, {
      ...data,
      updatedById: userId,
      updatedAt: new Date(),
    });

    // Create log entry
    await logsService.createLog({
      action: 'UPDATE',
      quotationId: id,
      previousValues: existingQuotation,
      newValues: updatedQuotation,
      updatedById: userId,
    });

    return updatedQuotation;
  },

  deleteQuotation: async (id: number, userId: number) => {
    const existingQuotation = await quotationRepository.findById(id);
    if (!existingQuotation) {
      throw new Error('Quotation not found');
    }

    // Check if quotation can be deleted
    if (existingQuotation.status === QuotationStatus.APPROVED) {
      throw new Error('Cannot delete an approved quotation');
    }

    const deletedQuotation = await quotationRepository.softDelete(id, userId);

    // Create log entry
    await logsService.createLog({
      action: 'DELETE',
      quotationId: id,
      previousValues: existingQuotation,
      updatedById: userId,
    });

    return deletedQuotation;
  },

  updateQuotationStatus: async (id: number, status: QuotationStatus, userId: number) => {
    const existingQuotation = await quotationRepository.findById(id);
    if (!existingQuotation) {
      throw new Error('Quotation not found');
    }

    // Validate status transition
    const validTransitions: Record<QuotationStatus, QuotationStatus[]> = {
      [QuotationStatus.DRAFT]: [QuotationStatus.UNDER_REVIEW],
      [QuotationStatus.UNDER_REVIEW]: [
        QuotationStatus.APPROVED,
        QuotationStatus.CORRECTION_REQUIRED,
      ],
      [QuotationStatus.APPROVED]: [
        QuotationStatus.SENT_TO_CUSTOMER,
        QuotationStatus.WON,
        QuotationStatus.LOST,
        QuotationStatus.REVISED,
      ],
      [QuotationStatus.CORRECTION_REQUIRED]: [QuotationStatus.DRAFT],
      [QuotationStatus.SENT_TO_CUSTOMER]: [QuotationStatus.WON, QuotationStatus.LOST],
      [QuotationStatus.WON]: [],
      [QuotationStatus.LOST]: [],
      [QuotationStatus.REVISED]: [QuotationStatus.UNDER_REVIEW],
    };

    if (!validTransitions[existingQuotation.status].includes(status)) {
      throw new Error(`Invalid status transition from ${existingQuotation.status} to ${status}`);
    }

    const updatedQuotation = await quotationRepository.update(id, {
      status,
      updatedById: userId,
      updatedAt: new Date(),
    });

    // Create log entry
    await logsService.createLog({
      action: 'UPDATE',
      quotationId: id,
      previousValues: existingQuotation,
      newValues: updatedQuotation,
      updatedById: userId,
    });

    return updatedQuotation;
  },

  reviseQuotation: async (
    id: number,
    data: Prisma.QuotationUncheckedCreateInput,
    userId: number,
  ) => {
    const originalQuotation = await quotationRepository.findById(id);
    if (!originalQuotation) {
      throw new Error('Original quotation not found');
    }

    if (originalQuotation.status !== QuotationStatus.APPROVED) {
      throw new Error('Only approved quotations can be revised');
    }

    // Generate revision number
    const revisionNumber = await quotationRepository.getNextRevisionNumber(id);

    const revisedQuotation = await quotationRepository.create({
      ...data,
      quotationNumber: revisionNumber,
      originalQuotationId: id,
      status: QuotationStatus.DRAFT,
      createdById: userId,
      updatedById: userId,
      countOfRevisedQuote: originalQuotation.countOfRevisedQuote + 1,
    });

    // Create log entry
    await logsService.createLog({
      action: 'CREATE',
      quotationId: revisedQuotation.id,
      newValues: revisedQuotation,
      updatedById: userId,
    });

    return revisedQuotation;
  },

  deleteLineItems: async (id: number[]) => {
    const deletedLineItems = await quotationRepository.deleteLineItems(id);

    return deletedLineItems;
  },

  updateLineItem: async (id: number, data: Prisma.LineItemUncheckedUpdateInput) => {
    console.log('Updating Line Item:', { id, data });
    const updatedLineItem = await quotationRepository.updateLineItem(id, data);
    console.log('Updated Line Item Result:', updatedLineItem);
    return updatedLineItem;
  },

  createLineItem: async (data: Prisma.LineItemUncheckedCreateInput) => {
    console.log('Creating Line Item:', data);
    const createdLineItem = await quotationRepository.createLineItem(data);
    console.log('Created Line Item Result:', createdLineItem);
    return createdLineItem;
  },

  getQuotationHistory: async (productId: number, customerId: number) => {
    const quotations = await prisma.quotation.findMany({
      where: {
        customerId,
        lineItems: {
          some: {
            productId,
          },
        },
        isObsolete: false,
      },
      include: {
        lineItems: {
          where: {
            productId,
          },
        },
      },
      orderBy: {
        date: 'desc',
      },
      take: 10, // Limit to last 10 quotations
    });

    return quotations.map((quotation) => ({
      date: quotation.date,
      quotationNumber: quotation.quotationNumber,
      rate: quotation.lineItems[0]?.rate || 0,
      quantity: quotation.lineItems[0]?.quantity || 0,
      status: quotation.status,
    }));
  },

  getProductTotalQuantity: async (productId: number, status?: string) => {
    const result = await prisma.lineItem.aggregate({
      where: {
        productId,
        quotation: {
          status: status as QuotationStatus,
          isObsolete: false,
        },
      },
      _sum: {
        quantity: true,
      },
    });

    return result._sum.quantity || 0;
  },
};
