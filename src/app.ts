import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { apiRouter } from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN ?? true }));
app.use(express.json());
app.get('/', (_req, res) => { res.json({ service: 'Glow with Ritanshi API', health: '/api/health' }); });
app.use('/api', apiRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
