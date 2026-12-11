import { Request, Response } from 'express';
import { currentAuth } from '../middleware/authenticate';
import { bookingService } from '../services/booking.service';

export async function bookEvent(req: Request<{ id: string }>, res: Response): Promise<void> {
  const booking = await bookingService.book(currentAuth(res).userId, req.params.id, req.body.tickets);
  res.status(201).json(booking);
}
