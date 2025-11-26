import { Prisma } from '@prisma/client';
import { stockCategoryRepository } from '../repositories/stockCategory.repository';

export const stockCategoryService = {
  createStockCategory: (data: Prisma.StockCategoryUncheckedCreateInput) =>
    stockCategoryRepository.create(data),

  getStockCategories: (
    page?: number,
    pageSize?: number,
    search?: string,
    parentCategoryId?: number,
  ) => stockCategoryRepository.findAll(page, pageSize, search, parentCategoryId),

  getStockCategory: (id: number) => stockCategoryRepository.findById(id),

  updateStockCategory: (id: number, data: Prisma.StockCategoryUncheckedUpdateInput) =>
    stockCategoryRepository.update(id, data),

  deleteStockCategory: (id: number) => stockCategoryRepository.delete(id),
};
