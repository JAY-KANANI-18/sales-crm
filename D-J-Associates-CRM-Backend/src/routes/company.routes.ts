import { Router } from 'express';
import { companyController } from '../controllers/company.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

router.get('/', errorHandler(companyController.getCompanies));

router.use(authenticate);

router.post('/', authorize('company', 'create'), errorHandler(companyController.createCompany));
router.get('/:id', errorHandler(companyController.getCompany));
router.put('/:id', authorize('company', 'update'), errorHandler(companyController.updateCompany));
router.delete(
  '/:id',
  authorize('company', 'delete'),
  errorHandler(companyController.deleteCompany),
);

export default router;
