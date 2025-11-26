import { Router } from 'express';
import { productController } from '../controllers/product.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

// Standard CRUD routes
router.post('/', authorize('product', 'create'), errorHandler(productController.createProduct));
router.get('/', authorize('product', 'read'), errorHandler(productController.getProducts));
router.get('/:id', authorize('product', 'read'), errorHandler(productController.getProduct));
router.put('/:id', authorize('product', 'update'), errorHandler(productController.updateProduct));
router.delete(
  '/:id',
  authorize('product', 'delete'),
  errorHandler(productController.deleteProduct),
);

// Attachment routes
router.post(
  '/:id/attachments',
  authorize('product', 'update'),
  errorHandler(productController.addAttachment),
);
router.delete(
  '/:id/attachments/:fileId',
  authorize('product', 'update'),
  errorHandler(productController.removeAttachment),
);

export default router;
