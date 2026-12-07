import { Router } from 'express';
import { adminController } from '../controllers/admin.controller.js';
import { adminApiLimiter } from '../middleware/rateLimit.middleware.js';
import { requireAuth } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { csrfProtection } from '../middleware/csrf.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import {
  emailIdParamSchema,
  listAuditLogsQuerySchema,
  listEmailsQuerySchema,
  listTeamsQuerySchema,
  optionalNotesBodySchema,
  rejectTeamSchema,
  sendEvaluationEmailSchema,
  sendPublicAnnouncementSchema,
  teamIdParamSchema,
  updateNotesSchema,
} from '../validators/admin.validator.js';

export function createAdminRoutes({
  controller = adminController,
  authMiddleware = requireAuth,
  adminMiddleware = requireAdmin,
  csrfMiddleware = csrfProtection,
} = {}) {
  const router = Router();

  router.use('/admin', adminApiLimiter, authMiddleware, adminMiddleware, csrfMiddleware);

  router.get('/admin/dashboard', controller.getDashboard);
  router.get('/admin/teams', validate(listTeamsQuerySchema, 'query'), controller.listTeams);
  // Static export route MUST be registered before /admin/teams/:id
  router.get('/admin/teams/export', validate(listTeamsQuerySchema, 'query'), controller.exportTeamsCsv);
  router.get('/admin/teams/:id', validate(teamIdParamSchema, 'params'), controller.getTeamDetails);
  router.get('/admin/teams/:id/files', validate(teamIdParamSchema, 'params'), controller.getTeamFiles);

  router.patch(
    '/admin/teams/:id/payment/verify',
    validate(teamIdParamSchema, 'params'),
    validate(optionalNotesBodySchema),
    controller.verifyPayment
  );
  router.patch(
    '/admin/teams/:id/payment/invalidate',
    validate(teamIdParamSchema, 'params'),
    validate(optionalNotesBodySchema),
    controller.invalidatePayment
  );
  router.patch(
    '/admin/teams/:id/approve',
    validate(teamIdParamSchema, 'params'),
    validate(optionalNotesBodySchema),
    controller.approveTeam
  );
  router.patch(
    '/admin/teams/:id/reject',
    validate(teamIdParamSchema, 'params'),
    validate(rejectTeamSchema),
    controller.rejectTeam
  );
  router.patch(
    '/admin/teams/:id/notes',
    validate(teamIdParamSchema, 'params'),
    validate(updateNotesSchema),
    controller.updateNotes
  );
  router.post(
    '/admin/teams/:id/evaluation-email',
    validate(teamIdParamSchema, 'params'),
    validate(sendEvaluationEmailSchema),
    controller.sendEvaluationEmail
  );

  router.post(
    '/admin/announcements/send',
    validate(sendPublicAnnouncementSchema),
    controller.sendPublicAnnouncement
  );

  router.get('/admin/emails', validate(listEmailsQuerySchema, 'query'), controller.listEmails);
  router.post('/admin/emails/:id/retry', validate(emailIdParamSchema, 'params'), controller.retryEmail);
  router.get('/admin/audit-logs', validate(listAuditLogsQuerySchema, 'query'), controller.listAuditLogs);

  return router;
}

export default createAdminRoutes();
