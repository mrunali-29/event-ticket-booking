import { Router } from 'express';
import { createEvent } from '../controllers/event.controller';

export const eventRouter = Router();

eventRouter.post('/', createEvent);
