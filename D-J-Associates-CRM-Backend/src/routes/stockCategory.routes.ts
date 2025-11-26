import { Router } from 'express';
import { stockCategoryController } from '../controllers/stockCategory.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('stockCategory', 'create'),
  errorHandler(stockCategoryController.createStockCategory),
);
router.get(
  '/',
  authorize('stockCategory', 'read'),
  errorHandler(stockCategoryController.getStockCategories),
);
router.get(
  '/:id',
  authorize('stockCategory', 'read'),
  errorHandler(stockCategoryController.getStockCategory),
);
router.put(
  '/:id',
  authorize('stockCategory', 'update'),
  errorHandler(stockCategoryController.updateStockCategory),
);
router.delete(
  '/:id',
  authorize('stockCategory', 'delete'),
  errorHandler(stockCategoryController.deleteStockCategory),
);

export default router;
