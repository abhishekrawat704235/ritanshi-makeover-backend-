import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { chatRouter } from './chat.routes.js';

export const apiRouter = Router();
apiRouter.use('/health', healthRouter);
apiRouter.use('/chat', chatRouter);