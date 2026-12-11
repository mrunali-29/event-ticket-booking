import { Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { parseEventInput } from '../validation/event.validation';

export async function createEvent(req: Request, res: Response): Promise<void> {
  const event = await eventService.create(parseEventInput(req.body));
  res.status(201).json(event);
}

export async function updateEvent(req: Request<{ id: string }>, res: Response): Promise<void> {
  const event = await eventService.update(req.params.id, parseEventInput(req.body));
  res.status(200).json(event);
}
