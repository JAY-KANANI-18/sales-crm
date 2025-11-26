import { prisma } from '../db';
import { GroupType, Prisma } from '@prisma/client';

export const groupRepository = {
  create: (data: Prisma.GroupUncheckedCreateInput) => prisma.group.create({ data }),

  findById: (id: number) =>
    prisma.group.findUnique({
      where: { id },
      include: { updatedBy: true },
    }),

  findAll: (page?: number, pageSize?: number, search?: string, type?: string) => {
    const typeValue = type ? (type as GroupType) : undefined;

    if (page && pageSize) {
      const skip = (page - 1) * pageSize;
      return prisma.group.findMany({
        where: {
          AND: [
            search ? { name: { contains: search, mode: 'insensitive' } } : {},
            typeValue ? { type: typeValue } : {},
          ],
        },
        include: { updatedBy: true },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      });
    }
    return prisma.group.findMany({
      where: {
        AND: [
          search ? { name: { contains: search, mode: 'insensitive' } } : {},
          typeValue ? { type: typeValue } : {},
        ],
      },
      include: { updatedBy: true },
      orderBy: { createdAt: 'desc' },
    });
  },

  update: (id: number, data: Prisma.GroupUncheckedUpdateInput) =>
    prisma.group.update({ where: { id }, data }),

  delete: (id: number) => prisma.group.delete({ where: { id } }),
};
