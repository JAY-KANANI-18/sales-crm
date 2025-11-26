import { Prisma } from '@prisma/client';
import { stockGroupRepository } from '../repositories/stockGroup.repository';

export const stockGroupService = {
  createStockGroup: (data: Prisma.StockGroupUncheckedCreateInput) =>
    stockGroupRepository.create(data),

  getStockGroups: (
    page?: number,
    pageSize?: number,
    search?: string,
    parentGroupId?: number,
    all?: boolean,
  ) => stockGroupRepository.findAll(page, pageSize, search, parentGroupId, all),

  getStockGroup: (id: number) => stockGroupRepository.findById(id),

  updateStockGroup: (id: number, data: Prisma.StockGroupUncheckedUpdateInput) =>
    stockGroupRepository.update(id, data),

  deleteStockGroup: (id: number) => stockGroupRepository.delete(id),
};
