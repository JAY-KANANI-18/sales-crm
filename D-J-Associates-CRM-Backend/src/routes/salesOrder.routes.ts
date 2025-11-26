import { Router } from 'express';
import { salesOrderController } from '../controllers/salesOrder.controller';
import { errorHandler } from '../middleware/errorHandler';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  // authorize('sales-orders', 'create'),
  errorHandler(salesOrderController.createSalesOrder),
);
router.get(
  '/',
  // authorize('sales-orders', 'read'),
  errorHandler(salesOrderController.getSalesOrders),
);
router.get(
  '/:id',
  // authorize('sales-orders', 'read'),
  errorHandler(salesOrderController.getSalesOrder),
);
router.put(
  '/:id',
  // authorize('sales-orders', 'update'),
  errorHandler(salesOrderController.updateSalesOrder),
);
router.delete(
  '/:id',
  // authorize('sales-orders', 'delete'),
  errorHandler(salesOrderController.deleteSalesOrder),
);
router.patch(
  '/:id/status',
  // authorize('sales-orders', 'update'),
  errorHandler(salesOrderController.updateSalesOrderStatus),
);

export const salesOrderRoutes = router;
