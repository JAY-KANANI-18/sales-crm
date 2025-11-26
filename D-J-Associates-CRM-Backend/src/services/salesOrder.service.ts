import { Prisma, SalesOrderStatus } from '@prisma/client';
import { salesOrderRepository } from '../repositories/salesOrder.repository';
import { logsService } from './logs.service';

const STATUS_ONLY_UPDATE: SalesOrderStatus[] = [SalesOrderStatus.DISPATCH, SalesOrderStatus.REJECT];

export const salesOrderService = {
  createSalesOrder: async (
    data: Partial<Prisma.SalesOrderUncheckedCreateInput>,
    userId: number,
  ) => {
    // Get current financial year
    const currentDate = new Date();
    const financialYear =
      currentDate.getMonth() >= 3
        ? `${currentDate.getFullYear()}-${(currentDate.getFullYear() + 1).toString().slice(2)}`
        : `${currentDate.getFullYear() - 1}-${currentDate.getFullYear().toString().slice(2)}`;

    // Generate sales order number
    const soNumber = await salesOrderRepository.getNextSalesOrderNumber(financialYear);

    const salesOrder = await salesOrderRepository.create({
      ...data,
      soNumber,
      status: SalesOrderStatus.PENDING,
      createdById: userId,
      updatedById: userId,
      customerId: data.customerId as number,
      soDate: new Date(),
      referenceDate: data.referenceDate as Date,
      assignedToId: data.assignedToId as number,
      userId: data.userId as number,
    });

    // Create log entry
    await logsService.createLog({
      action: 'CREATE',
      salesOrderId: salesOrder.id,
      newValues: salesOrder,
      updatedById: userId,
    });

    return salesOrder;
  },

  getSalesOrders: (
    page?: number,
    pageSize?: number,
    search?: string,
    status?: SalesOrderStatus,
    customerId?: number,
    assignedToId?: number,
  ) => salesOrderRepository.findAll(page, pageSize, search, status, customerId, assignedToId),

  getSalesOrder: (id: number) => salesOrderRepository.findById(id),

  updateSalesOrder: async (
    id: number,
    data: Prisma.SalesOrderUncheckedUpdateInput,
    userId: number,
  ) => {
    const existingSalesOrder = await salesOrderRepository.findById(id);
    if (!existingSalesOrder) {
      throw new Error('Sales Order not found');
    }

    if (
      !STATUS_ONLY_UPDATE.includes(existingSalesOrder.status) &&
      existingSalesOrder.status !== data.status
    ) {
      // Validate status transition
      const validTransitions: Record<SalesOrderStatus, SalesOrderStatus[]> = {
        [SalesOrderStatus.PENDING]: [SalesOrderStatus.DISPATCH, SalesOrderStatus.REJECT],
        [SalesOrderStatus.DISPATCH]: [],
        [SalesOrderStatus.REJECT]: [],
      };

      if (!validTransitions[existingSalesOrder.status].includes(data.status as SalesOrderStatus)) {
        throw new Error(
          `Invalid status transition from ${existingSalesOrder.status} to ${data.status}`,
        );
      }
    }

    const updatedSalesOrder = await salesOrderRepository.update(id, {
      ...data,
      updatedById: userId,
      updatedAt: new Date(),
    });

    // Create log entry
    await logsService.createLog({
      action: 'UPDATE',
      salesOrderId: id,
      previousValues: existingSalesOrder,
      newValues: updatedSalesOrder,
      updatedById: userId,
    });

    return updatedSalesOrder;
  },

  deleteSalesOrder: async (id: number, userId: number) => {
    const existingSalesOrder = await salesOrderRepository.findById(id);
    if (!existingSalesOrder) {
      throw new Error('Sales Order not found');
    }

    // Check if sales order can be deleted
    if (existingSalesOrder.status === SalesOrderStatus.DISPATCH) {
      throw new Error('Cannot delete a dispatched sales order');
    }

    const deletedSalesOrder = await salesOrderRepository.softDelete(id, userId);

    // Create log entry
    await logsService.createLog({
      action: 'DELETE',
      salesOrderId: id,
      previousValues: existingSalesOrder,
      updatedById: userId,
    });

    return deletedSalesOrder;
  },

  updateSalesOrderStatus: async (id: number, status: SalesOrderStatus, userId: number) => {
    const existingSalesOrder = await salesOrderRepository.findById(id);
    if (!existingSalesOrder) {
      throw new Error('Sales Order not found');
    }

    // Validate status transition
    const validTransitions: Record<SalesOrderStatus, SalesOrderStatus[]> = {
      [SalesOrderStatus.PENDING]: [SalesOrderStatus.DISPATCH, SalesOrderStatus.REJECT],
      [SalesOrderStatus.DISPATCH]: [],
      [SalesOrderStatus.REJECT]: [],
    };

    if (!validTransitions[existingSalesOrder.status].includes(status)) {
      throw new Error(`Invalid status transition from ${existingSalesOrder.status} to ${status}`);
    }

    const updatedSalesOrder = await salesOrderRepository.update(id, {
      status,
      updatedById: userId,
      updatedAt: new Date(),
      ...(status === SalesOrderStatus.DISPATCH && { dispatchedAt: new Date() }),
    });

    // Create log entry
    await logsService.createLog({
      action: 'UPDATE',
      salesOrderId: id,
      previousValues: existingSalesOrder,
      newValues: updatedSalesOrder,
      updatedById: userId,
    });

    return updatedSalesOrder;
  },

  deleteLineItems: async (id: number[]) => {
    const deletedLineItems = await salesOrderRepository.deleteLineItems(id);
    return deletedLineItems;
  },

  updateLineItem: async (id: number, data: Prisma.SalesOrderLineItemUncheckedUpdateInput) => {
    const updatedLineItem = await salesOrderRepository.updateLineItem(id, data);
    return updatedLineItem;
  },

  createLineItem: async (data: Prisma.SalesOrderLineItemUncheckedCreateInput) => {
    const createdLineItem = await salesOrderRepository.createLineItem(data);
    return createdLineItem;
  },
};
