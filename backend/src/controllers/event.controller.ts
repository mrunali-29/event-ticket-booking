import { Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { parseEventInput } from '../validation/event.validation';

export async function createEvent(req: Request, res: Response): Promise<void> {
  const event = await eventService.create(parseEventInput(req.body));
  res.status(201).json(event);
}
