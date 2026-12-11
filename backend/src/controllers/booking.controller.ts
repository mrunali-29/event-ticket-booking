import { Request, Response } from 'express';
import { currentAuth } from '../middleware/authenticate';
import { bookingService } from '../services/booking.service';
import { parseTickets } from '../validation/booking.validation';

export async function bookEvent(req: Request<{ id: string }>, res: Response): Promise<void> {
  const booking = await bookingService.book(currentAuth(res).userId, req.params.id, parseTickets(req.body));
  res.status(201).json(booking);
}

export async function myBookings(_req: Request, res: Response): Promise<void> {
  res.status(200).json(await bookingService.listForUser(currentAuth(res).userId));
}

export async function cancelBooking(req: Request<{ id: string }>, res: Response): Promise<void> {
  res.status(200).json(await bookingService.cancel(currentAuth(res).userId, req.params.id));
}
