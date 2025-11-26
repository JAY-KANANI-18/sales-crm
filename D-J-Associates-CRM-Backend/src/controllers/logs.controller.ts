import { logsService } from '../services/logs.service';
import { Request, Response } from 'express';
// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

export const logsController = {
  // createLog: async (req: Request, res: Response) => {
  //   try {
  //     const data = req.body;
  //     const { action, entityType, entityId, newValues, updatedById } = data;

  //     // For CREATE operations, the entityId might be present in newValues after creation
  //     // but is not passed directly as entityId
  //     if (action === 'CREATE') {
  //       // For CREATE action, store all newValues and no previousValues
  //       data.previousValues = null;

  //       // If entityId is not provided, we assume it's in newValues.id (from the newly created entity)
  //       const logData = {
  //         ...data,
  //         updatedById,
  //       };

  //       // Use entityId if provided, otherwise check if it's in newValues
  //       if (entityId) {
  //         logData[`${entityType}Id`] = entityId;
  //       } else if (newValues && newValues.id) {
  //         logData[`${entityType}Id`] = newValues.id;
  //       }

  //       const log = await logsService.createLog(logData);
  //       res.status(201).json(log);
  //       return;
  //     }

  //     // Only fetch old record if it's an UPDATE or DELETE action
  //     if (action === 'UPDATE' || action === 'DELETE') {
  //       // Find the old record based on entity type
  //       let oldRecord = null;

  //       // Find the old record based on entity type
  //       if (entityType === 'user') {
  //         oldRecord = await prisma.user.findUnique({ where: { id: entityId } });
  //       } else if (entityType === 'company') {
  //         oldRecord = await prisma.company.findUnique({ where: { id: entityId } });
  //       } else if (entityType === 'role') {
  //         oldRecord = await prisma.role.findUnique({ where: { id: entityId } });
  //       } else if (entityType === 'product') {
  //         oldRecord = await prisma.product.findUnique({ where: { id: entityId } });
  //       } else if (entityType === 'customer') {
  //         oldRecord = await prisma.customer.findUnique({ where: { id: entityId } });
  //       } else if (entityType === 'stockGroup') {
  //         oldRecord = await prisma.stockGroup.findUnique({ where: { id: entityId } });
  //       } else if (entityType === 'stockCategory') {
  //         oldRecord = await prisma.stockCategory.findUnique({ where: { id: entityId } });
  //       } else if (entityType === 'group') {
  //         oldRecord = await prisma.group.findUnique({ where: { id: entityId } });
  //       }

  //       // If we found an old record
  //       if (oldRecord) {
  //         // For UPDATE action, compare and only store changes
  //         if (action === 'UPDATE' && newValues) {
  //           const changedValues: Record<string, unknown> = {};

  //           // Compare each field in newValues with oldRecord
  //           for (const key in newValues) {
  //             if (
  //               oldRecord &&
  //               key in oldRecord &&
  //               JSON.stringify(oldRecord[key as keyof typeof oldRecord]) !==
  //                 JSON.stringify(newValues[key])
  //             ) {
  //               changedValues[key] = newValues[key];
  //             }
  //           }

  //           // Update the log data with previous values and only changed fields
  //           data.previousValues = oldRecord;
  //           data.newValues = Object.keys(changedValues).length > 0 ? changedValues : null;
  //         } else if (action === 'DELETE') {
  //           // For DELETE action, store the entire record as previousValues
  //           data.previousValues = oldRecord;
  //           data.newValues = null;
  //         }
  //       }

  //       // Create the log entry
  //       const log = await logsService.createLog({
  //         ...data,
  //         [`${entityType}Id`]: entityId,
  //         updatedById,
  //       });

  //       res.status(201).json(log);
  //     }
  //   } catch (error) {
  //     console.error('Error creating log:', error);
  //     res.status(500).json({ error: 'Failed to create log entry' });
  //   }
  // },

  getLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs(req.query);
    res.json(logs);
  },

  getUserLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs({
      where: {
        userId: Number(req.params.id),
      },
    });
    res.json(logs);
  },

  getCompanyLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs({
      where: {
        companyId: Number(req.params.id),
      },
    });
    res.json(logs);
  },

  getRoleLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs({
      where: {
        roleId: Number(req.params.id),
      },
    });
    res.json(logs);
  },

  getProductLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs({
      where: {
        productId: Number(req.params.id),
      },
    });
    res.json(logs);
  },

  getCustomerLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs({
      where: {
        customerId: Number(req.params.id),
      },
    });
    res.json(logs);
  },

  getStockGroupLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs({
      where: {
        stockGroupId: Number(req.params.id),
      },
    });
    res.json(logs);
  },

  getStockCategoryLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs({
      where: {
        stockCategoryId: Number(req.params.id),
      },
    });
    res.json(logs);
  },

  getGroupLogs: async (req: Request, res: Response) => {
    const logs = await logsService.getLogs({
      where: {
        groupId: Number(req.params.id),
      },
    });
    res.json(logs);
  },
};
