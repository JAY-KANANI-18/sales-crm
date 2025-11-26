import { Request, Response } from 'express';
import { ledgerService } from '../services/ledger.service';
import { ledgerSchema } from '../types';
import { Prisma } from '@prisma/client';

export const ledgerController = {
  createLedger: async (req: Request, res: Response) => {
    const data = ledgerSchema.parse(req.body);
    const { stateId, countryId, ledgerTypeId, ...restData } = data;

    const customerData: Prisma.CustomerUncheckedCreateInput = {
      ...restData,
      updatedById: req?.user?.id,
      alterAddresses: restData.alterAddresses ? JSON.stringify(restData.alterAddresses) : undefined,
      contactDetails: restData.contactDetails ? JSON.stringify(restData.contactDetails) : '[]',
      otherBankDetails: restData.otherBankDetails ? JSON.stringify(restData.otherBankDetails) : undefined,
    };

    if (stateId) {
      customerData.stateId = stateId;
    }

    if (countryId) {
      customerData.countryId = countryId;
    }

    if (ledgerTypeId) {
      customerData.ledgerTypeId = ledgerTypeId;
    }

    const customer = await ledgerService.createLedger(customerData);
    res.status(201).json(customer);
  },

  getLedgers: async (req: Request, res: Response) => {
    const { page, pageSize, search } = req.query;

    const customers = await ledgerService.getLedgers(
      page ? parseInt(page as string, 10) : undefined,
      pageSize ? parseInt(pageSize as string, 10) : undefined,
      search as string,
    );
    res.json(customers);
  },

  getLedger: async (req: Request, res: Response) => {
    const customer = await ledgerService.getLedger(parseInt(req.params.id, 10));
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json(customer);
  },

  updateLedger: async (req: Request, res: Response) => {
    const data = ledgerSchema.partial().parse(req.body);
    const { stateId, countryId, ledgerTypeId, ...restData } = data;

    try {
      const updateData: Prisma.CustomerUncheckedUpdateInput = {
        ...restData,
        alterAddresses: restData.alterAddresses
          ? JSON.stringify(restData.alterAddresses)
          : undefined,
        contactDetails: restData.contactDetails
          ? JSON.stringify(restData.contactDetails)
          : '[]',
        otherBankDetails: restData.otherBankDetails
          ? JSON.stringify(restData.otherBankDetails)
          : undefined,
        updatedById: req?.user?.id,
        updatedAt: new Date(),
      };

      // Remove faxNo if it exists in the update data
      if ('faxNo' in updateData) {
        delete (updateData as any).faxNo;
      }

      if (stateId === null) {
        updateData.stateId = undefined;
      } else if (stateId !== undefined) {
        updateData.stateId = stateId;
      }

      if (countryId === null) {
        updateData.countryId = undefined;
      } else if (countryId !== undefined) {
        updateData.countryId = countryId;
      }

      if (ledgerTypeId === null) {
        updateData.ledgerTypeId = undefined;
      } else if (ledgerTypeId !== undefined) {
        updateData.ledgerTypeId = ledgerTypeId;
      }

      const customer = await ledgerService.updateLedger(parseInt(req.params.id, 10), updateData);
      res.json(customer);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return res.status(404).json({ message: 'Customer not found' });
      }
      throw error;
    }
  },

  deleteLedger: async (req: Request, res: Response) => {
    try {
      await ledgerService.deleteLedger(parseInt(req.params.id, 10));
      res.status(204).send();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        return res.status(404).json({ message: 'Customer not found' });
      }
      throw error;
    }
  },
};
