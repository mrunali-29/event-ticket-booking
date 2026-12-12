import { Request, Response } from 'express';
import { currentAuth } from '../middleware/authenticate';
import { authService } from '../services/auth.service';
import { parseRegisterInput } from '../validation/auth.validation';

export async function register(req: Request, res: Response): Promise<void> {
  const input = parseRegisterInput(req.body);
  const user = await authService.register(input);
  res.status(201).json(user);
}

export async function login(req: Request, res: Response): Promise<void> {
  // No body at all leaves req.body undefined; the service then answers 401.
  const { email, password } = req.body ?? {};
  const result = await authService.login({ email, password });
  res.status(200).json(result);
}

export async function me(_req: Request, res: Response): Promise<void> {
  const user = await authService.getCurrentUser(currentAuth(res).userId);
  res.status(200).json(user);
}
