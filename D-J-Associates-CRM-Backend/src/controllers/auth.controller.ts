import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';
import { loginSchema } from '../types';

export const authController = {
  login: async (req: Request, res: Response) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      const result = await authService.login(username, password);
      res.json(result);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Invalid request' });
    }
  },
  me: async (req: Request, res: Response) => {
    try {
      if (!req?.user?.id) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const user = await userService.getUser(req?.user?.id);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : 'Invalid request' });
    }
  },
};
