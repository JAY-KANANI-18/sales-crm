import { Prisma } from '@prisma/client';
import { groupRepository } from '../repositories/group.repository';

export const groupService = {
  createGroup: (data: Prisma.GroupUncheckedCreateInput) => groupRepository.create(data),

  getGroups: (page?: number, pageSize?: number, search?: string, type?: string) =>
    groupRepository.findAll(page, pageSize, search, type),

  getGroup: (id: number) => groupRepository.findById(id),

  updateGroup: (id: number, data: Prisma.GroupUncheckedUpdateInput) =>
    groupRepository.update(id, data),

  deleteGroup: (id: number) => groupRepository.delete(id),
};
