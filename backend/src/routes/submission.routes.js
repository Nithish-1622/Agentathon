import { Router } from 'express';
import { submissionController } from '../controllers/submission.controller.js';
import { submissionLimiter } from '../middleware/rateLimit.middleware.js';
import { uploadSubmissionFiles } from '../middleware/upload.middleware.js';

export function createSubmissionRoutes({ controller = submissionController } = {}) {
  const router = Router();
  router.post('/register', submissionLimiter, uploadSubmissionFiles, controller.register);
  return router;
}

export default createSubmissionRoutes();
