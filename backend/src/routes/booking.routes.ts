import { Router } from 'express';
import { myBookings } from '../controllers/booking.controller';
import { authenticate } from '../middleware/authenticate';

export const bookingRouter = Router();

// Every booking route needs a logged-in user.
bookingRouter.use(authenticate);

bookingRouter.get('/me', myBookings);
