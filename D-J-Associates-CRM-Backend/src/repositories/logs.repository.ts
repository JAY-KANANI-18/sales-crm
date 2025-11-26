import { Prisma } from '@prisma/client';
import { prisma } from '../db';

export const logsRepository = {
  create: (data: Prisma.LogsUncheckedCreateInput) => prisma.logs.create({ data }),
  find: (data: Prisma.LogsFindManyArgs) =>
    prisma.logs.findMany({
      ...data,
      include: {
        updatedBy: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
};
