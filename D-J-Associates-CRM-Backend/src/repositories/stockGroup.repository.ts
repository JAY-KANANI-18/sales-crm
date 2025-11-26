import { prisma } from '../db';
import { Prisma } from '@prisma/client';

export const stockGroupRepository = {
  create: (data: Prisma.StockGroupUncheckedCreateInput) => prisma.stockGroup.create({ data }),

  findById: (id: number) =>
    prisma.stockGroup.findUnique({
      where: { id },
      include: {
        updatedBy: true,
        parentGroup: true,
      },
    }),

  findAll: (
    page?: number,
    pageSize?: number,
    search?: string,
    parentGroupId?: number,
    all?: boolean,
  ) => {
    const where: Prisma.StockGroupWhereInput = {
      AND: [
        search
          ? { name: { contains: search, mode: 'insensitive' } } : {},
        parentGroupId ? { parentGroupId } : {},
      ],
    };

    const include = {
      updatedBy: true,
      parentGroup: {
        include: {
          parentGroup: {
            include: {
              updatedBy: true,
            },
          },
          updatedBy: true,
        },
      },
      childGroups: true,
    };

    if (page && pageSize) {
      const skip = (page - 1) * pageSize;
      return prisma.stockGroup.findMany({
        where,
        include,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      });
    }

    return prisma.stockGroup.findMany({
      where,
      include,
      orderBy: { createdAt: 'desc' },
    });
  },

  update: (id: number, data: Prisma.StockGroupUncheckedUpdateInput) =>
    prisma.stockGroup.update({ where: { id }, data }),

  delete: (id: number) => prisma.stockGroup.delete({ where: { id } }),
};
