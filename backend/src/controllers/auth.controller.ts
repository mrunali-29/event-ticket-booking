import { Request, Response } from 'express';
import { authService } from '../services/auth.service';

export async function register(req: Request, res: Response): Promise<void> {
  const { name, email, password } = req.body;
  const user = await authService.register({ name, email, password });
  res.status(201).json(user);
}
