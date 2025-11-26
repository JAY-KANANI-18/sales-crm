import { Router } from 'express';
import { roleController } from '../controllers/role.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.post('/', authorize('role', 'create'), errorHandler(roleController.createRole));
router.get('/', authorize('role', 'read'), errorHandler(roleController.getRoles));
router.get('/:id', authorize('role', 'read'), errorHandler(roleController.getRole));
router.put('/:id', authorize('role', 'update'), errorHandler(roleController.updateRole));
router.delete('/:id', authorize('role', 'delete'), errorHandler(roleController.deleteRole));

export default router;
