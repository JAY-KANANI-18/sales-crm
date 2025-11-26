import { Request, Response } from 'express';
import { companyService } from '../services/company.service';
import { companySchema } from '../types';

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadToCloudinary = async (base64: string) => {
  return cloudinary.uploader.upload(base64, { resource_type: 'auto' });
};

export const companyController = {
  createCompany: async (req: Request, res: Response) => {
    const data = companySchema.parse(req.body);
    if (data.image) {
      const result = await uploadToCloudinary(data.image as string);
      data.image = result.url;
    }
    const company = await companyService.createCompany({
      ...data,
    });
    res.status(201).json(company);
  },

  getCompanies: async (req: Request, res: Response) => {
    const companies = await companyService.getCompanies(
      req.query.page ? Number(req.query.page) : undefined,
      req.query.pageSize ? Number(req.query.pageSize) : undefined,
      req.query.search ? String(req.query.search) : undefined,
    );
    res.json(companies);
  },

  getCompany: async (req: Request, res: Response) => {
    const company = await companyService.getCompany(Number(req.params.id));
    if (!company) return res.status(404).json({ message: 'Company not found' });
    res.json(company);
  },

  updateCompany: async (req: Request, res: Response) => {
    const data = companySchema.partial().parse(req.body);

    if (data.image) {
      const result = await uploadToCloudinary(data.image as string);
      data.image = result.url;
    }
    const company = await companyService.updateCompany(Number(req.params.id), {
      ...data,
      updatedById: req?.user?.id,
    });
    res.json(company);
  },

  deleteCompany: async (req: Request, res: Response) => {
    await companyService.deleteCompany(Number(req.params.id));
    res.status(204).send();
  },
};
