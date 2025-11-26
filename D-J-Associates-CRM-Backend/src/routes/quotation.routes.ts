import { Router } from 'express';
import { quotationController } from '../controllers/quotation.controller';
import { errorHandler } from '../middleware/errorHandler';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('quotation', 'create'),
  errorHandler(quotationController.createQuotation),
);
router.get('/', authorize('quotation', 'read'), errorHandler(quotationController.getQuotations));
router.get('/:id', authorize('quotation', 'read'), errorHandler(quotationController.getQuotation));
router.put(
  '/:id',
  authorize('quotation', 'update'),
  errorHandler(quotationController.updateQuotation),
);
router.delete(
  '/:id',
  authorize('quotation', 'delete'),
  errorHandler(quotationController.deleteQuotation),
);
router.patch(
  '/:id/status',
  authorize('quotation', 'update'),
  errorHandler(quotationController.updateQuotationStatus),
);
router.post(
  '/:id/revise',
  authorize('quotation', 'create'),
  errorHandler(quotationController.reviseQuotation),
);

// Add route for duplicating a quotation by ID
router.patch(
  '/:id/duplicate',
  authorize('quotation', 'create'),
  errorHandler(quotationController.duplicateQuotation),
);

// Add quotation history endpoint
router.get(
  '/products/:productId/customer/:customerId/quotation-history',
  authorize('quotation', 'read'),
  errorHandler(quotationController.getQuotationHistory),
);

// Add product total quantity endpoint
router.get(
  '/products/:productId/total-quantity',
  authorize('quotation', 'read'),
  errorHandler(quotationController.getProductTotalQuantity),
);

export const quotationRoutes = router;
