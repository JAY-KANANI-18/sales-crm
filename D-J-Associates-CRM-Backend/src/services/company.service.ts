import { companyRepository } from '../repositories';
import { Prisma } from '@prisma/client';

export const companyService = {
  createCompany: (data: Prisma.CompanyUncheckedCreateInput) => companyRepository.create(data),

  getCompanies: (page?: number, pageSize?: number, search?: string) =>
    companyRepository.findAll(page, pageSize, search),

  getCompany: (id: number) => companyRepository.findById(id),

  updateCompany: (id: number, data: Prisma.CompanyUncheckedUpdateInput) =>
    companyRepository.update(id, data),

  deleteCompany: (id: number) => companyRepository.delete(id),
};
