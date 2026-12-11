import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { adminApiLimiter, adminLoginLimiter } from '../middleware/rateLimit.middleware.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { csrfProtection } from '../middleware/csrf.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import { adminLoginSchema } from '../validators/admin.validator.js';

export function createAuthRoutes({
  controller = authController,
  authMiddleware = requireAuth,
  adminMiddleware = requireAdmin,
  csrfMiddleware = csrfProtection,
} = {}) {
  const router = Router();

  router.get('/admin', adminApiLimiter, controller.adminEntry);
  router.post('/admin/login', adminLoginLimiter, validate(adminLoginSchema), controller.login);
  router.post('/admin/refresh', adminLoginLimiter, controller.refresh);
  router.post('/admin/logout', adminApiLimiter, authMiddleware, csrfMiddleware, controller.logout);
  router.get('/admin/me', adminApiLimiter, authMiddleware, adminMiddleware, controller.me);

  return router;
}

export default createAuthRoutes();
