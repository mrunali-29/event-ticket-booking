import { Request, Response } from 'express';
import { eventService } from '../services/event.service';
import { parseCount } from '../validation/common';
import { parseEventDetails, parseEventInput, parseEventSearch } from '../validation/event.validation';

export async function listEvents(_req: Request, res: Response): Promise<void> {
  res.status(200).json(await eventService.listUpcoming());
}

export async function searchEvents(req: Request, res: Response): Promise<void> {
  const filters = parseEventSearch(req.query as Record<string, unknown>);
  res.status(200).json(await eventService.search(filters));
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  const event = await eventService.create(parseEventInput(req.body));
  res.status(201).json(event);
}

export async function updateEvent(req: Request<{ id: string }>, res: Response): Promise<void> {
  const event = await eventService.update(req.params.id, parseEventDetails(req.body));
  res.status(200).json(event);
}

export async function deleteEvent(req: Request<{ id: string }>, res: Response): Promise<void> {
  await eventService.delete(req.params.id);
  res.status(204).end();
}

export async function addSeats(req: Request<{ id: string }>, res: Response): Promise<void> {
  res.status(200).json(await eventService.addSeats(req.params.id, parseCount(req.body, 'seats')));
}
