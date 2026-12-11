import express from 'express';
import { authRouter } from './routes/auth.routes';
import { healthRouter } from './routes/health.routes';

export const app = express();

app.use(express.json());

app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
