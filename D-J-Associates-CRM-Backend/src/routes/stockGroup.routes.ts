import { Router } from 'express';
import { stockGroupController } from '../controllers/stockGroup.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('stockGroup', 'create'),
  errorHandler(stockGroupController.createStockGroup),
);
router.get('/', authorize('stockGroup', 'read'), errorHandler(stockGroupController.getStockGroups));
router.get(
  '/:id',
  authorize('stockGroup', 'read'),
  errorHandler(stockGroupController.getStockGroup),
);
router.put(
  '/:id',
  authorize('stockGroup', 'update'),
  errorHandler(stockGroupController.updateStockGroup),
);
router.delete(
  '/:id',
  authorize('stockGroup', 'delete'),
  errorHandler(stockGroupController.deleteStockGroup),
);

export default router;
