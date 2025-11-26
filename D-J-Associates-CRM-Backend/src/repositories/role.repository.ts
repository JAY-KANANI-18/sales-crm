import { prisma } from '../db';
import { Prisma } from '@prisma/client';

export const roleRepository = {
  create: (data: Prisma.RoleCreateInput) => prisma.role.create({ data }),
  findById: (id: number) => prisma.role.findUnique({ where: { id } }),
  findAll: (page?: number, pageSize?: number, search?: string) => {
    if (page && pageSize) {
      const skip = (page - 1) * pageSize;
      return prisma.role.findMany({
        where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
        include: { users: true },
        skip,
        take: pageSize,
        orderBy: { id: 'asc' },
      });
    }
    return prisma.role.findMany({
      where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
      include: { users: true },
      orderBy: { id: 'asc' },
    });
  },
  update: (id: number, data: Prisma.RoleUpdateInput) => prisma.role.update({ where: { id }, data }),
  delete: (id: number) => prisma.role.delete({ where: { id } }),
};
