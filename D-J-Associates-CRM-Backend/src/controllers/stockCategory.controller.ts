import { Request, Response } from 'express';
import { stockCategoryService } from '../services/stockCategory.service';
import { stockCategorySchema } from '../types';
import { Prisma } from '@prisma/client';

export const stockCategoryController = {
  createStockCategory: async (req: Request, res: Response) => {
    const data = stockCategorySchema.parse(req.body);

    const stockCategory = await stockCategoryService.createStockCategory({
      ...data,
      updatedById: req?.user?.id,
    });
    res.status(201).json(stockCategory);
  },

  getStockCategories: async (req: Request, res: Response) => {
    const { page, pageSize, search, parentCategoryId } = req.query;

    const stockCategories = await stockCategoryService.getStockCategories(
      page ? parseInt(page as string, 10) : undefined,
      pageSize ? parseInt(pageSize as string, 10) : undefined,
      search as string,
      parentCategoryId ? parseInt(parentCategoryId as string, 10) : undefined,
    );
    res.json(stockCategories);
  },

  getStockCategory: async (req: Request, res: Response) => {
    const stockCategory = await stockCategoryService.getStockCategory(parseInt(req.params.id, 10));
    if (!stockCategory) {
      return res.status(404).json({ message: 'Stock Category not found' });
    }
    res.json(stockCategory);
  },

  updateStockCategory: async (req: Request, res: Response) => {
    const data = stockCategorySchema.partial().parse(req.body);

    try {
      const stockCategory = await stockCategoryService.updateStockCategory(
        parseInt(req.params.id, 10),
        {
          ...data,
          updatedById: req?.user?.id,
          updatedAt: new Date(),
        },
      );
      res.json(stockCategory);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return res.status(404).json({ message: 'Stock Category not found' });
      }
      throw error;
    }
  },

  deleteStockCategory: async (req: Request, res: Response) => {
    try {
      await stockCategoryService.deleteStockCategory(parseInt(req.params.id, 10));
      res.status(204).send();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return res.status(404).json({ message: 'Stock Category not found' });
      }
      throw error;
    }
  },
};
