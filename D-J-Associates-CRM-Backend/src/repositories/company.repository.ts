import { prisma } from '../db';
import { Prisma } from '@prisma/client';

export const companyRepository = {
  create: (data: Prisma.CompanyUncheckedCreateInput) => prisma.company.create({ data }),
  findById: (id: number) => prisma.company.findUnique({ where: { id } }),
  findAll: (page?: number, pageSize?: number, search?: string) => {
    if (page && pageSize) {
      const skip = (page - 1) * pageSize;
      return prisma.company.findMany({
        where: search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { notes: { contains: search, mode: 'insensitive' } },
                { address: { contains: search, mode: 'insensitive' } },
                { website: { contains: search, mode: 'insensitive' } },
                { mobile: { contains: search, mode: 'insensitive' } },
              ],
            }
          : undefined,
        skip,
        take: pageSize,
        orderBy: { id: 'asc' },
      });
    }
    return prisma.company.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { notes: { contains: search, mode: 'insensitive' } },
              { address: { contains: search, mode: 'insensitive' } },
              { website: { contains: search, mode: 'insensitive' } },
              { mobile: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { id: 'asc' },
    });
  },
  update: (id: number, data: Prisma.CompanyUncheckedUpdateInput) =>
    prisma.company.update({ where: { id }, data }),
  delete: (id: number) => prisma.company.delete({ where: { id } }),
};
