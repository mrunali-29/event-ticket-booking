import { Request, Response } from 'express';
import { eventService } from '../services/event.service';

export async function createEvent(req: Request, res: Response): Promise<void> {
  const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = req.body;
  const event = await eventService.create({
    eventCode,
    name,
    venue,
    category,
    dateTime: new Date(dateTime),
    ticketPrice,
    seatsAvailable,
  });
  res.status(201).json(event);
}
