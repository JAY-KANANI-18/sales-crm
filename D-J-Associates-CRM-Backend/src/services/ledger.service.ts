import { Prisma } from '@prisma/client';
import { ledgerRepository } from '../repositories/ledger.repository';

export const ledgerService = {
  createLedger: (data: Prisma.CustomerUncheckedCreateInput) => ledgerRepository.create(data),

  getLedgers: (page?: number, pageSize?: number, search?: string) =>
    ledgerRepository.findAll(page, pageSize, search),

  getLedger: (id: number) => ledgerRepository.findById(id),

  updateLedger: (id: number, data: Prisma.CustomerUncheckedUpdateInput) =>
    ledgerRepository.update(id, data),

  deleteLedger: (id: number) => ledgerRepository.delete(id),
};
