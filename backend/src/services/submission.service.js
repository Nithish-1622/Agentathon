import crypto from 'crypto';
import { eventRepository } from '../repositories/event.repository.js';
import { problemStatementRepository } from '../repositories/problemStatement.repository.js';
import { teamRepository } from '../repositories/team.repository.js';
import { storageService, BUCKET_SCREENSHOTS, BUCKET_PRESENTATIONS } from './storage.service.js';
import { emailWorker } from '../workers/email.worker.js';
import { createRegistrationSchema } from '../validators/submission.validator.js';
import { formatZodErrors } from '../middleware/validation.middleware.js';
import {
  validatePaymentScreenshotFile,
  validateProjectPptFile,
} from '../utils/fileValidation.js';
import { ApiError } from '../utils/ApiError.js';

export function createSubmissionService({
  eventRepo = eventRepository,
  problemRepo = problemStatementRepository,
  teamRepo = teamRepository,
  storage = storageService,
  worker = emailWorker,
} = {}) {
  return {
    async registerTeam({ body, files }) {
      // 1. Load runtime event configuration from DB
      const event = await eventRepo.getActiveEvent();

      // 2. Validate body fields with Zod using event's optional_fields rules
      const schema = createRegistrationSchema(event.optional_fields || {});
      const parsed = schema.safeParse(body);
      if (!parsed.success) {
        throw new ApiError(422, 'Validation failed', formatZodErrors(parsed.error));
      }
      const data = parsed.data;

      // 3. Check idempotency key early before uploading files
      const existingByIdempotency = await teamRepo.findByIdempotencyKey(data.idempotencyKey);
      if (existingByIdempotency) {
        return {
          ...existingByIdempotency,
          isIdempotentReplay: true,
        };
      }

      // 4. Validate uploaded files (size, extension, MIME, and actual magic bytes)
      const screenshotFile = files?.paymentScreenshot?.[0];
      const pptFile = files?.projectPpt?.[0];
      const validatedScreenshot = validatePaymentScreenshotFile(screenshotFile);
      const validatedPpt = validateProjectPptFile(pptFile);

      // 5. Check registration open & deadline
      if (!event.is_registration_open) {
        throw new ApiError(422, 'Registrations are currently closed for this event');
      }
      if (Date.now() > new Date(event.registration_deadline).getTime()) {
        throw new ApiError(422, 'The registration deadline has passed');
      }

      // 6. Validate configurable team size (1 team lead + additional team members)
      const totalTeamSize = 1 + data.teamMembers.length;
      if (totalTeamSize < event.min_team_size || totalTeamSize > event.max_team_size) {
        throw new ApiError(
          422,
          `Total team size including the team leader must be between ${event.min_team_size} and ${event.max_team_size} members`,
          [
            {
              field: 'teamMembers',
              message: `Team size (${totalTeamSize}) must be between ${event.min_team_size} and ${event.max_team_size}`,
            },
          ]
        );
      }

      // 7. Check duplicate registration by normalized team leader email
      const existingTeam = await teamRepo.findByLeadEmail(event.id, data.teamLeadEmail);
      if (existingTeam) {
        throw new ApiError(409, 'A team is already registered with this team leader email address', [
          {
            field: 'teamLeadEmail',
            message: 'This team leader email has already been registered',
          },
        ]);
      }

      // 8. Validate active problem statement
      const problemStatement = await problemRepo.findActiveById(data.problemStatementId, event.id);
      if (!problemStatement) {
        throw new ApiError(422, 'Selected problem statement is inactive or invalid', [
          {
            field: 'problemStatementId',
            message: 'Please select a valid active problem statement',
          },
        ]);
      }

      // 9. Generate internal UUID & upload files to private Supabase Storage buckets
      const internalTeamUuid = crypto.randomUUID();
      const uploadedPaths = await storage.uploadSubmissionFiles({
        teamUuid: internalTeamUuid,
        screenshot: {
          originalname: screenshotFile.originalname,
          buffer: screenshotFile.buffer,
          ...validatedScreenshot,
        },
        pptPdf: {
          originalname: pptFile.originalname,
          buffer: pptFile.buffer,
          ...validatedPpt,
        },
      });

      // 10. Execute atomic DB transaction (team + members + project + email queue)
      try {
        const result = await teamRepo.registerSubmissionTransactional({
          internalTeamUuid,
          eventId: event.id,
          teamName: data.teamName,
          teamLeadName: data.teamLeadName,
          teamLeadEmail: data.teamLeadEmail,
          teamLeadPhone: data.teamLeadPhone,
          alternateMobileNumber: data.alternateMobileNumber,
          collegeName: data.collegeName,
          memberNames: data.teamMembers,
          problemStatementId: data.problemStatementId,
          projectName: data.projectName,
          projectSummary: data.projectSummary,
          githubRepoUrl: data.githubRepoUrl,
          demoVideoUrl: data.demoVideoUrl,
          liveDemoUrl: data.liveDemoUrl,
          paymentScreenshotPath: uploadedPaths.paymentScreenshotPath,
          paymentScreenshotSize: validatedScreenshot.size,
          pptPdfPath: uploadedPaths.pptPdfPath,
          pptPdfSize: validatedPpt.size,
          idempotencyKey: data.idempotencyKey,
        });

        // 11. Trigger asynchronous email worker without blocking response
        worker.triggerImmediatePoll();

        return result;
      } catch (dbErr) {
        // Roll back uploaded storage objects if the DB transaction fails
        await storage.cleanupUploadedObjects([
          { bucket: BUCKET_SCREENSHOTS, path: uploadedPaths.paymentScreenshotPath },
          { bucket: BUCKET_PRESENTATIONS, path: uploadedPaths.pptPdfPath },
        ]);
        throw dbErr;
      }
    },
  };
}

export const submissionService = createSubmissionService();
