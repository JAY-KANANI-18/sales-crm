import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';
import { logsController } from '../controllers/logs.controller';

const router = Router();

router.use(authenticate);

router.get('/user/:id', errorHandler(logsController.getUserLogs));
router.get('/company/:id', errorHandler(logsController.getCompanyLogs));
router.get('/customer/:id', errorHandler(logsController.getCustomerLogs));
router.get('/role/:id', errorHandler(logsController.getRoleLogs));
router.get('/product/:id', errorHandler(logsController.getProductLogs));
router.get('/stockGroup/:id', errorHandler(logsController.getStockGroupLogs));
router.get('/stockCategory/:id', errorHandler(logsController.getStockCategoryLogs));
router.get('/group/:id', errorHandler(logsController.getGroupLogs));

export default router;
