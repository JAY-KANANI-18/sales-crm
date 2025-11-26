import { Request, Response } from 'express';
import { groupService } from '../services/group.service';
import { groupSchema } from '../types';
import { Prisma } from '@prisma/client';

export const groupController = {
  createGroup: async (req: Request, res: Response) => {
    const data = groupSchema.parse(req.body);

    const group = await groupService.createGroup({
      ...data,
      updatedById: req?.user?.id,
    });
    res.status(201).json(group);
  },

  getGroups: async (req: Request, res: Response) => {
    const { page, pageSize, search, type } = req.query;

    const groups = await groupService.getGroups(
      page ? parseInt(page as string, 10) : undefined,
      pageSize ? parseInt(pageSize as string, 10) : undefined,
      search as string,
      type as string,
    );
    res.json(groups);
  },

  getGroup: async (req: Request, res: Response) => {
    const group = await groupService.getGroup(parseInt(req.params.id, 10));
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }
    res.json(group);
  },

  updateGroup: async (req: Request, res: Response) => {
    const data = groupSchema.partial().parse(req.body);

    try {
      const group = await groupService.updateGroup(parseInt(req.params.id, 10), {
        ...data,
        updatedById: req?.user?.id,
        updatedAt: new Date(),
      });
      res.json(group);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return res.status(404).json({ message: 'Group not found' });
      }
      throw error;
    }
  },

  deleteGroup: async (req: Request, res: Response) => {
    try {
      await groupService.deleteGroup(parseInt(req.params.id, 10));
      res.status(204).send();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return res.status(404).json({ message: 'Group not found' });
      }
      throw error;
    }
  },
};
