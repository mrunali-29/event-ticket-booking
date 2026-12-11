import { Router } from 'express';
import { createEvent, deleteEvent, updateEvent } from '../controllers/event.controller';

export const eventRouter = Router();

eventRouter.post('/', createEvent);
eventRouter.put('/:id', updateEvent);
eventRouter.delete('/:id', deleteEvent);
