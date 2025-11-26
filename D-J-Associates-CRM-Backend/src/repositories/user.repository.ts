import { prisma } from '../db';
import { Prisma } from '@prisma/client';
export const userRepository = {
  create: (data: Prisma.UserCreateInput) => prisma.user.create({ data }),
  findByUsername: (username: string) =>
    prisma.user.findUnique({
      where: { username },
      include: { role: true },
    }),
  findById: (id: number) =>
    prisma.user.findUnique({
      where: { id },
      include: { role: true },
    }),
  findAll: (page?: number, pageSize?: number, search?: string) => {
    if (page && pageSize) {
      const skip = (page - 1) * pageSize;
      return prisma.user.findMany({
        where: search
          ? {
              OR: [
                { username: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            }
          : undefined,
        include: { role: true },
        skip,
        take: pageSize,
        orderBy: { id: 'asc' },
      });
    }
    return prisma.user.findMany({
      where: search
        ? {
            OR: [
              { username: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: { role: true },
      orderBy: { id: 'asc' },
    });
  },
  update: (id: number, data: Prisma.UserUpdateInput) => prisma.user.update({ where: { id }, data }),
  delete: (id: number) => prisma.user.delete({ where: { id } }),
};
