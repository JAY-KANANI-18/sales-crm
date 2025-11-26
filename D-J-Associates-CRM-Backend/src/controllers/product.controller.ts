import { Request, Response } from 'express';
import { productService } from '../services/product.service';
import { productSchema } from '../types';
import { Prisma } from '@prisma/client';

export const productController = {
  createProduct: async (req: Request, res: Response) => {
    const data = productSchema.parse(req.body);
    const product = await productService.createProduct({
      ...data,
      updatedById: req?.user?.id as number,
      userId: req?.user?.id as number,
      mrpHistory: data.mrpHistory ? JSON.parse(data.mrpHistory) : null
    });
    return res.status(201).json(product);
  },

  getProducts: async (req: Request, res: Response) => {
    const { page, pageSize, search, stockGroupId, stockCategoryId } = req.query;
    const products = await productService.getProducts(
      page ? parseInt(page as string) : undefined,
      pageSize ? parseInt(pageSize as string) : undefined,
      search as string,
      stockGroupId ? parseInt(stockGroupId as string) : undefined,
      stockCategoryId ? parseInt(stockCategoryId as string) : undefined,
    );
    return res.status(200).json(products);
  },

  getProduct: async (req: Request, res: Response) => {
    const { id } = req.params;
    const product = await productService.getProduct(parseInt(id));
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.status(200).json(product);
  },

  updateProduct: async (req: Request, res: Response) => {
    const { id } = req.params;
    const data = productSchema.partial().parse(req.body);

    const { ...restData } = data;
    const updateData: Prisma.ProductUncheckedUpdateInput = {
      ...restData,
      updatedById: req.user?.id,
      mrpHistory: data.mrpHistory ? JSON.parse(data.mrpHistory) : Prisma.JsonNull
    };

    const product = await productService.updateProduct(parseInt(id), updateData);
    return res.status(200).json(product);
  },

  deleteProduct: async (req: Request, res: Response) => {
    const { id } = req.params;
    await productService.deleteProduct(parseInt(id));
    return res.status(204).end();
  },

  // Attachment methods
  addAttachment: async (req: Request, res: Response) => {
    const { id } = req.params;
    const fileData = req.body;

    // Validate input
    if ((!fileData.base64 && !fileData.url) || !fileData.filename) {
      return res.status(400).json({
        message: 'Invalid request. Provide either base64 or url, and filename.',
      });
    }

    const updatedProduct = await productService.addProductAttachment(
      parseInt(id),
      fileData,
      req?.user?.id as number,
    );

    return res.status(200).json(updatedProduct);
  },

  removeAttachment: async (req: Request, res: Response) => {
    const { id, fileId } = req.params;

    const updatedProduct = await productService.removeProductAttachment(
      parseInt(id),
      fileId,
      req?.user?.id as number,
    );

    return res.status(200).json(updatedProduct);
  },
};
