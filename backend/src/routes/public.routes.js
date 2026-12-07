import { Router } from 'express';
import { publicController } from '../controllers/public.controller.js';
import { publicLimiter } from '../middleware/rateLimit.middleware.js';

export function createPublicRoutes({ controller = publicController } = {}) {
  const router = Router();
  router.get('/config', publicLimiter, controller.getConfig);
  router.get('/problem-statements', publicLimiter, controller.getProblemStatements);
  return router;
}

export default createPublicRoutes();
