import { Request, Response } from 'express';
import { stockGroupService } from '../services/stockGroup.service';
import { stockGroupSchema } from '../types';
import { Prisma } from '@prisma/client';

export const stockGroupController = {
  createStockGroup: async (req: Request, res: Response) => {
    const data = stockGroupSchema.parse(req.body);

    const stockGroup = await stockGroupService.createStockGroup({
      ...data,
      updatedById: req?.user?.id,
    });
    res.status(201).json(stockGroup);
  },

  getStockGroups: async (req: Request, res: Response) => {
    const { page, pageSize, search, parentGroupId, all } = req.query;

    const stockGroups = await stockGroupService.getStockGroups(
      page ? parseInt(page as string, 10) : undefined,
      pageSize ? parseInt(pageSize as string, 10) : undefined,
      search as string,
      parentGroupId ? parseInt(parentGroupId as string, 10) : undefined,
      all ? (all as string) === 'true' : undefined,
    );
    res.json(stockGroups);
  },

  getStockGroup: async (req: Request, res: Response) => {
    const stockGroup = await stockGroupService.getStockGroup(parseInt(req.params.id, 10));
    if (!stockGroup) {
      return res.status(404).json({ message: 'Stock Group not found' });
    }
    res.json(stockGroup);
  },

  updateStockGroup: async (req: Request, res: Response) => {
    const data = stockGroupSchema.partial().parse(req.body);

    try {
      const stockGroup = await stockGroupService.updateStockGroup(parseInt(req.params.id, 10), {
        ...data,
        updatedById: req?.user?.id,
        updatedAt: new Date(),
      });
      res.json(stockGroup);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return res.status(404).json({ message: 'Stock Group not found' });
      }
      throw error;
    }
  },

  deleteStockGroup: async (req: Request, res: Response) => {
    try {
      await stockGroupService.deleteStockGroup(parseInt(req.params.id, 10));
      res.status(204).send();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return res.status(404).json({ message: 'Stock Group not found' });
      }
      throw error;
    }
  },
};
