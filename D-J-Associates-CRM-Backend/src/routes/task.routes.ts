import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate, authorize } from '../middleware/auth';
import { errorHandler } from '../middleware/errorHandler';

const router = Router();

router.use(authenticate);

router.post('/', authorize('task', 'create'), errorHandler(taskController.createTask));
router.get('/', authorize('task', 'read'), errorHandler(taskController.getTasks));
router.get('/:id', authorize('task', 'read'), errorHandler(taskController.getTask));
router.put('/:id', authorize('task', 'update'), errorHandler(taskController.updateTask));
router.delete('/:id', authorize('task', 'delete'), errorHandler(taskController.deleteTask));

export default router;
