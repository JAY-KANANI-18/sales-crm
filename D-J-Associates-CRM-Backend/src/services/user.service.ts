import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories';
import { Prisma } from '@prisma/client';

export const userService = {
  createUser: async (data: Prisma.UserCreateInput) => {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    return userRepository.create({
      ...data,
      password: hashedPassword,
    });
  },

  getUsers: (page?: number, pageSize?: number, search?: string) =>
    userRepository.findAll(page, pageSize, search),

  getUser: (id: number) => userRepository.findById(id),

  updateUser: async (id: number, data: Prisma.UserUpdateInput) => {
    if (data.password) {
      data.password = await bcrypt.hash(data.password as string, 10);
    }
    return userRepository.update(id, data);
  },

  deleteUser: (id: number) => userRepository.delete(id),
};
