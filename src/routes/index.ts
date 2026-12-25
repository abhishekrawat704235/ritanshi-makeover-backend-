import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { assistantRouter } from './assistant.routes.js';
export const apiRouter = Router();
apiRouter.use('/health', healthRouter);

apiRouter.use('/assistant', assistantRouter);
