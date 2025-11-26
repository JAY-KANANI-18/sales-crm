import { prisma } from '../db';
import { Prisma } from '@prisma/client';

export const productRepository = {
  create: (data: Prisma.ProductUncheckedCreateInput) => prisma.product.create({ data }),

  findById: (id: number) =>
    prisma.product.findUnique({
      where: { id },
      include: {
        updatedBy: true,
        stockGroup: true,
        stockCategory: true,
        unit: true,
        alternateUnit: true,
      },
    }),

  findAll: async (
    page?: number,
    pageSize?: number,
    search?: string,
    stockGroupId?: number,
    stockCategoryId?: number,
  ) => {
    const where: Prisma.ProductWhereInput = {
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { alias: { contains: search, mode: 'insensitive' } },
                { partNo: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
        stockGroupId ? { stockGroupId } : {},
        stockCategoryId ? { stockCategoryId } : {},
      ],
    };

    const include = {
      updatedBy: true,
      stockGroup: true,
      stockCategory: true,
      unit: true,
      alternateUnit: true,
    };

    // If both page and pageSize are provided, return paginated results
    if (page !== undefined && pageSize !== undefined) {
      const [total, items] = await Promise.all([
        prisma.product.count({ where }),
        prisma.product.findMany({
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

    // If pagination is not requested, return all products
    const items = await prisma.product.findMany({
      where,
      include,
      orderBy: { id: 'desc' },
    });

    return items;
  },

  update: (id: number, data: Prisma.ProductUncheckedUpdateInput) =>
    prisma.product.update({ where: { id }, data }),

  delete: (id: number) => prisma.product.delete({ where: { id } }),
};
