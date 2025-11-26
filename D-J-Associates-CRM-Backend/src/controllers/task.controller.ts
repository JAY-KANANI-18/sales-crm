import { Request, Response } from 'express';
import { taskService } from '../services/task.service';
import { taskSchema } from '../types';

export const taskController = {
  createTask: async (req: Request, res: Response) => {
    const data = taskSchema.parse(req.body);

    const maxOrder = await taskService.maxOrder(data.status);

    const task = await taskService.createTask({
      ...data,
      createdById: req.user?.id,
      updatedById: req.user?.id,
      order: (maxOrder._max.order || 0) + 65536,
    });
    res.status(201).json(task);
  },
  getTasks: async (req: Request, res: Response) => {
    const tasks = await taskService.getTasks();
    res.json(tasks);
  },
  getTask: async (req: Request, res: Response) => {
    const task = await taskService.getTask(parseInt(req.params.id, 10));
    res.json(task);
  },
  updateTask: async (req: Request, res: Response) => {
    const data = taskSchema.partial().parse(req.body);
    const task = await taskService.updateTask(parseInt(req.params.id, 10), {
      ...data,
      updatedById: req.user?.id,
    });
    res.json(task);
  },
  deleteTask: async (req: Request, res: Response) => {
    await taskService.deleteTask(parseInt(req.params.id, 10));
    res.status(204).send();
  },
};
