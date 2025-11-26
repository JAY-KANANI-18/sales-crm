import { prisma } from '../db';
import { Prisma } from '@prisma/client';

export const stockCategoryRepository = {
  create: (data: Prisma.StockCategoryUncheckedCreateInput) => prisma.stockCategory.create({ data }),

  findById: (id: number) =>
    prisma.stockCategory.findUnique({
      where: { id },
      include: {
        updatedBy: true,
        parentCategory: true,
      },
    }),

  findAll: (page?: number, pageSize?: number, search?: string, parentCategoryId?: number) => {
    if (page && pageSize) {
      const skip = (page - 1) * pageSize;
      return prisma.stockCategory.findMany({
        where: {
          AND: [
            search ? { name: { contains: search, mode: 'insensitive' } } : {},
            parentCategoryId ? { parentCategoryId } : {},
          ],
        },
        include: {
          updatedBy: true,
          parentCategory: true,
        },
        skip,
        take: pageSize,
        orderBy: { id: 'asc' },
      });
    }
    return prisma.stockCategory.findMany({
      where: {
        AND: [
          search ? { name: { contains: search, mode: 'insensitive' } } : {},
          parentCategoryId ? { parentCategoryId } : {},
        ],
      },
      include: {
        updatedBy: true,
        parentCategory: true,
      },
      orderBy: { id: 'asc' },
    });
  },

  update: (id: number, data: Prisma.StockCategoryUncheckedUpdateInput) =>
    prisma.stockCategory.update({ where: { id }, data }),

  delete: (id: number) => prisma.stockCategory.delete({ where: { id } }),
};
