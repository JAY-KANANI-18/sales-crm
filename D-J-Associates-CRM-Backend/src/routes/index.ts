import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import companyRoutes from './company.routes';
import roleRoutes from './role.routes';
import taskRoutes from './task.routes';
import logsRoutes from './logs.routes';
import groupRoutes from './group.routes';
import stockGroupRoutes from './stockGroup.routes';
import stockCategoryRoutes from './stockCategory.routes';
import ledgerRoutes from './ledger.routes';
import productRoutes from './product.routes';
import { quotationRoutes } from './quotation.routes';
import { salesOrderRoutes } from './salesOrder.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/companies', companyRoutes);
router.use('/roles', roleRoutes);
router.use('/tasks', taskRoutes);
router.use('/logs', logsRoutes);
router.use('/groups', groupRoutes);
router.use('/stock-groups', stockGroupRoutes);
router.use('/stock-categories', stockCategoryRoutes);
router.use('/ledgers', ledgerRoutes);
router.use('/products', productRoutes);
router.use('/quotations', quotationRoutes);
router.use('/sales-orders', salesOrderRoutes);

export default router;
