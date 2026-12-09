import { Router } from 'express';
import { publicController } from '../controllers/public.controller.js';
import { publicLimiter } from '../middleware/rateLimit.middleware.js';

export function createPublicRoutes({ controller = publicController } = {}) {
  const router = Router();
  router.get('/config', publicLimiter, controller.getConfig);
  router.get('/problem-statements', publicLimiter, controller.getProblemStatements);
  router.get('/team-name/bloom', publicLimiter, controller.getTeamNameBloom);
  router.get('/team-name/check', publicLimiter, controller.checkTeamName);
  return router;
}

export default createPublicRoutes();
