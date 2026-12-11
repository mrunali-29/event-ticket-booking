import { Router } from 'express';
import { createEvent, deleteEvent, listEvents, searchEvents, updateEvent } from '../controllers/event.controller';
import { authenticate } from '../middleware/authenticate';
import { requireRole } from '../middleware/requireRole';

export const eventRouter = Router();

// Every event route needs a logged-in user.
eventRouter.use(authenticate);

const adminOnly = requireRole('ADMIN');

eventRouter.get('/', listEvents);
eventRouter.get('/search', searchEvents);
eventRouter.post('/', adminOnly, createEvent);
eventRouter.put('/:id', adminOnly, updateEvent);
eventRouter.delete('/:id', adminOnly, deleteEvent);
