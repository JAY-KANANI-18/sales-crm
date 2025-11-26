import { logsRepository } from '../repositories';
import { Prisma } from '@prisma/client';

export const logsService = {
  createLog: (data: Prisma.LogsUncheckedCreateInput) => logsRepository.create(data),

  getLogs: (data: Prisma.LogsFindManyArgs) => logsRepository.find(data),
};
