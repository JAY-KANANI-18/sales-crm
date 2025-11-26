import { Prisma } from '@prisma/client';
import { productRepository } from '../repositories/product.repository';
import { driveService } from './drive.service';

export const productService = {
  createProduct: (data: Prisma.ProductUncheckedCreateInput) => productRepository.create(data),

  getProducts: async (
    page?: number,
    pageSize?: number,
    search?: string,
    stockGroupId?: number,
    stockCategoryId?: number,
  ) => {
    return productRepository.findAll(page, pageSize, search, stockGroupId, stockCategoryId);
  },

  getProduct: (id: number) => productRepository.findById(id),

  updateProduct: (id: number, data: Prisma.ProductUncheckedUpdateInput) =>
    productRepository.update(id, data),

  deleteProduct: (id: number) => productRepository.delete(id),

  // New methods for handling attachments
  addProductAttachment: async (
    id: number,
    fileData: { base64: string; url: string; filename: string ,isDataSheet:boolean },
    updatedById: number,
  ) => {
    // Get the existing product
    const product = await productRepository.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    let uploadResult;

    if (fileData.base64) {
      // Upload from base64 string
      uploadResult = await driveService.uploadFile(fileData.base64, fileData.filename);
    } else if (fileData.url) {
      // Upload from URL
      uploadResult = await driveService.uploadFileFromUrl(fileData.url, fileData.filename);
    } else {
      throw new Error('Invalid file data provided');
    }

    // Parse current attachments or initialize empty array
    const currentAttachments =
      typeof product.attachments !== 'object' ? JSON.parse(product.attachments as string) : [];

    // Add new attachment
    const newAttachment = {
      fileId: uploadResult.fileId,
      url: uploadResult.webViewLink,
      filename: uploadResult.filename,
      uploadedAt: new Date().toISOString(),
      isDataSheet: fileData.isDataSheet,
    };

    const updatedAttachments = [...currentAttachments, newAttachment];

    // Update product with new attachments
    return productRepository.update(id, {
      attachments: JSON.stringify(updatedAttachments),
      updatedById,
    });
  },

  removeProductAttachment: async (id: number, fileId: string, updatedById: number) => {
    // Get the existing product
    const product = await productRepository.findById(id);
    if (!product) {
      throw new Error('Product not found');
    }

    // Parse current attachments
    const currentAttachments = product.attachments ? JSON.parse(String(product.attachments)) : [];

    // Filter out the attachment to remove
    const updatedAttachments = currentAttachments.filter(
      (attachment: { fileId: string }) => attachment.fileId !== fileId,
    );

    // Update product with new attachments
    return productRepository.update(id, {
      attachments: JSON.stringify(updatedAttachments),
      updatedById,
    });
  },
};
