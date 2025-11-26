import { prisma } from '../db';
import { Prisma, Status } from '@prisma/client';

export const taskRepository = {
  create: (data: Prisma.TaskUncheckedCreateInput) =>
    prisma.task.create({
      data,
      include: {
        assignedTo: true,
        createdBy: true,
        updatedBy: true,
      },
    }),
  findById: (id: number) =>
    prisma.task.findUnique({
      where: { id },
      include: {
        assignedTo: true,
        createdBy: true,
        updatedBy: true,
      },
    }),
  findAll: (page?: number, pageSize?: number, search?: string) => {
    if (page && pageSize) {
      const skip = (page - 1) * pageSize;
      return prisma.task.findMany({
        where: search ? { title: { contains: search, mode: 'insensitive' } } : undefined,
        include: {
          assignedTo: true,
          createdBy: true,
          updatedBy: true,
        },
        skip,
        take: pageSize,
        orderBy: { id: 'asc' },
      });
    }
    return prisma.task.findMany({
      where: search ? { title: { contains: search, mode: 'insensitive' } } : undefined,
      include: {
        assignedTo: true,
        createdBy: true,
        updatedBy: true,
      },
      orderBy: { id: 'asc' },
    });
  },
  maxOrder: (lane: Status) =>
    prisma.task.aggregate({ _max: { order: true }, where: { status: lane } }),
  update: (id: number, data: Prisma.TaskUncheckedUpdateInput) =>
    prisma.task.update({
      where: { id },
      data,
      include: {
        assignedTo: true,
        createdBy: true,
        updatedBy: true,
      },
    }),
  delete: (id: number) => prisma.task.delete({ where: { id } }),
};
