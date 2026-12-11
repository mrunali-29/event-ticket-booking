import { Router } from 'express';
import { cancelBooking, myBookings } from '../controllers/booking.controller';
import { authenticate } from '../middleware/authenticate';

export const bookingRouter = Router();

// Every booking route needs a logged-in user.
bookingRouter.use(authenticate);

bookingRouter.get('/me', myBookings);
bookingRouter.post('/:id/cancel', cancelBooking);
