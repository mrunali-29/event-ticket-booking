import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth.routes';
import { bookingRouter } from './routes/booking.routes';
import { eventRouter } from './routes/event.routes';
import { healthRouter } from './routes/health.routes';

export const app = express();

// Only the frontend may call the API from a browser. Runs before the routers so
// preflight requests (which carry no token) are answered.
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5180';
app.use(cors({ origin: [FRONTEND_ORIGIN] }));
app.use(express.json());

app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/events', eventRouter);
app.use('/api/bookings', bookingRouter);

app.use(errorHandler);
