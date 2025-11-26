import { roleRepository } from '../repositories';
import { Prisma } from '@prisma/client';

export const roleService = {
  createRole: (data: Prisma.RoleCreateInput) => roleRepository.create(data),

  getRoles: (page?: number, pageSize?: number, search?: string) =>
    roleRepository.findAll(page, pageSize, search),

  getRole: (id: number) => roleRepository.findById(id),

  updateRole: (id: number, data: Prisma.RoleUpdateInput) => roleRepository.update(id, data),

  deleteRole: (id: number) => roleRepository.delete(id),
};
