import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export const errorHandler = (fn: any) => (req: Request, res: Response, next: NextFunction) => {
  Promise.resolve(fn(req, res, next)).catch((error) => {
    console.error('Error stack:', error.stack);

    if (error instanceof ZodError) {
      return res.status(400).json({ errors: error.errors });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code) {
        switch (error.code) {
          case 'P2003':
            return res.status(400).json({
              message: 'Invalid input ' + error.meta?.modelName,
              meta: error.meta,
            });
          case 'P2002':
            return res.status(409).json({
              message: `Unique constraint failed (${(error as unknown as { meta: { target: string[] } }).meta.target.join(', ')})`,
              meta: error.meta,
            });
          case 'P2025':
            return res.status(404).json({
              message: 'Record Not Found',
              meta: error.meta,
            });
          case 'P2027':
            return res.status(400).json({
              message: 'Invalid input',
              meta: error.meta,
            });
          default:
            return res.status(400).json({
              message: 'Prisma error',
              code: error.code,
              meta: error.meta,
            });
        }
      }
      return res.status(400).json({
        message: 'Prisma error',
        code: error.code,
        meta: error.meta,
      });
    }

    res.status(500).json({ message: 'Internal server error' });
  });
};
