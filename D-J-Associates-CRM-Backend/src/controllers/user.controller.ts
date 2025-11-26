import { Request, Response } from 'express';
import { userService } from '../services/user.service';
import { userSchema } from '../types';

export const userController = {
  createUser: async (req: Request, res: Response) => {
    const data = userSchema.parse(req.body);
    const userInput = {
      username: data.username,
      password: data.password,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      whatsappNumber: data.whatsappNumber,
      role: { connect: { id: Number(data.roleId) } },
    };
    const user = await userService.createUser(userInput);
    res.status(201).json(user);
  },

  getUsers: async (req: Request, res: Response) => {
    const users = await userService.getUsers(
      req.query.page ? Number(req.query.page) : undefined,
      req.query.pageSize ? Number(req.query.pageSize) : undefined,
      req.query.search ? String(req.query.search) : undefined,
    );
    res.json(users);
  },

  getUser: async (req: Request, res: Response) => {
    const user = await userService.getUser(Number(req.params.id));
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  },

  updateUser: async (req: Request, res: Response) => {
    const data = userSchema.partial().parse(req.body);
    const user = await userService.updateUser(Number(req.params.id), data);
    res.json(user);
  },

  deleteUser: async (req: Request, res: Response) => {
    await userService.deleteUser(Number(req.params.id));
    res.status(204).send();
  },
};
