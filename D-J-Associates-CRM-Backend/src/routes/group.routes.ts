import { Router } from 'express';
import { groupController } from '../controllers/group.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.post('/', authorize('group', 'create'), errorHandler(groupController.createGroup));
router.get('/', authorize('group', 'read'), errorHandler(groupController.getGroups));
router.get('/:id', authorize('group', 'read'), errorHandler(groupController.getGroup));
router.put('/:id', authorize('group', 'update'), errorHandler(groupController.updateGroup));
router.delete('/:id', authorize('group', 'delete'), errorHandler(groupController.deleteGroup));

export default router;
