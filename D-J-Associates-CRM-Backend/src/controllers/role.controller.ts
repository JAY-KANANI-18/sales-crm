import { Request, Response } from 'express';
import { roleService } from '../services/role.service';
import { roleSchema } from '../types';
import { Prisma } from '@prisma/client';
import { InputJsonValue } from '@prisma/client/runtime/library';

export const roleController = {
  createRole: async (req: Request, res: Response) => {
    const data = roleSchema.parse(req.body);
    const role = await roleService.createRole({
      ...data,
      permissions: data.permissions as InputJsonValue,
    });

    res.status(201).json(role);
  },

  getRoles: async (req: Request, res: Response) => {
    const roles = await roleService.getRoles(
      req.query.page ? Number(req.query.page) : undefined,
      req.query.pageSize ? Number(req.query.pageSize) : undefined,
      req.query.search ? String(req.query.search) : undefined,
    );
    res.json(roles);
  },

  getRole: async (req: Request, res: Response) => {
    const roleId = parseInt(req.params.id, 10);
    if (isNaN(roleId)) {
      throw new Error('Invalid role ID');
    }
    const role = await roleService.getRole(roleId);
    res.json(role);
  },

  updateRole: async (req: Request, res: Response) => {
    const data = roleSchema.parse(req.body);
    const roleId = parseInt(req.params.id, 10);
    if (isNaN(roleId)) {
      throw new Error('Invalid role ID');
    }
    const role = await roleService.updateRole(roleId, data);
    res.json(role);
  },

  deleteRole: async (req: Request, res: Response) => {
    const roleId = parseInt(req.params.id, 10);
    if (isNaN(roleId)) {
      throw new Error('Invalid role ID');
    }
    await roleService.deleteRole(roleId);
    res.status(204).send();
  },
};
