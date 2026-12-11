import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { parseRegisterInput } from '../validation/auth.validation';

export async function register(req: Request, res: Response): Promise<void> {
  const input = parseRegisterInput(req.body);
  const user = await authService.register(input);
  res.status(201).json(user);
}
