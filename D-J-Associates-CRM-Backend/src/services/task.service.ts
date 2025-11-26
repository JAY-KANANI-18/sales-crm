import { Prisma, Status } from '@prisma/client';
import { taskRepository } from '../repositories/task.repository';

export const taskService = {
  createTask: (data: Prisma.TaskUncheckedCreateInput) => taskRepository.create(data),

  getTasks: (page?: number, pageSize?: number, search?: string) =>
    taskRepository.findAll(page, pageSize, search),

  getTask: (id: number) => taskRepository.findById(id),

  updateTask: (id: number, data: Prisma.TaskUncheckedUpdateInput) =>
    taskRepository.update(id, data),

  deleteTask: (id: number) => taskRepository.delete(id),

  maxOrder: (lane: Status) => taskRepository.maxOrder(lane),
};
