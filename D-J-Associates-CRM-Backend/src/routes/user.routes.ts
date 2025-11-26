import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.post('/', authorize('user', 'create'), errorHandler(userController.createUser));
router.get('/', authorize('user', 'read'), errorHandler(userController.getUsers));
router.get('/:id', authorize('user', 'read'), errorHandler(userController.getUser));
router.put('/:id', authorize('user', 'update'), errorHandler(userController.updateUser));
router.delete('/:id', authorize('user', 'delete'), errorHandler(userController.deleteUser));

export default router;
