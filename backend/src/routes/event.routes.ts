import { Router } from 'express';
import { createEvent, updateEvent } from '../controllers/event.controller';

export const eventRouter = Router();

eventRouter.post('/', createEvent);
eventRouter.put('/:id', updateEvent);
