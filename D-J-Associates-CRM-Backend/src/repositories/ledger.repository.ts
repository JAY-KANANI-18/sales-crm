import { prisma } from '../db';
import { Prisma } from '@prisma/client';

export const ledgerRepository = {
  create: (data: Prisma.CustomerUncheckedCreateInput) => prisma.customer.create({ data }),

  findById: (id: number) =>
    prisma.customer.findUnique({
      where: { id },
      include: {
        updatedBy: true,
        state: true,
        country: true,
        ledgerType: true,
      },
    }),

  findAll: async (page?: number, pageSize?: number, search?: string) => {
    const where: Prisma.CustomerWhereInput = {
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { alias: { contains: search, mode: 'insensitive' } },
                { gstin: { contains: search, mode: 'insensitive' } },
                { panNo: { contains: search, mode: 'insensitive' } },
                { primaryMobile: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {},
      ],
    };

    const include = {
      updatedBy: true,
      state: true,
      country: true,
      ledgerType: true,
    };

    // If both page and pageSize are provided, return paginated results
    if (page !== undefined && pageSize !== undefined) {
      const [total, items] = await Promise.all([
        prisma.customer.count({ where }),
        prisma.customer.findMany({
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

    // If pagination is not requested, return all customers
    const items = await prisma.customer.findMany({
      where,
      include,
      orderBy: { id: 'desc' },
    });

    return items;
  },

  update: (id: number, data: Prisma.CustomerUncheckedUpdateInput) =>
    prisma.customer.update({ where: { id }, data }),

  delete: (id: number) => prisma.customer.delete({ where: { id } }),
};
