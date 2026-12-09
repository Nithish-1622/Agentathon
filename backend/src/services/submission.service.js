import crypto from 'crypto';
import { eventRepository } from '../repositories/event.repository.js';
import { problemStatementRepository } from '../repositories/problemStatement.repository.js';
import { teamRepository } from '../repositories/team.repository.js';
import { storageService, BUCKET_SCREENSHOTS, BUCKET_PRESENTATIONS } from './storage.service.js';
import { emailWorker } from '../workers/email.worker.js';
import { teamNameBloomService } from '../services/teamNameBloom.service.js';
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
  teamNameBloom = teamNameBloomService,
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

      // 4. Check registration open & deadline
      if (!event.is_registration_open) {
        throw new ApiError(422, 'Registrations are currently closed for this event');
      }
      if (Date.now() > new Date(event.registration_deadline).getTime()) {
        throw new ApiError(422, 'The registration deadline has passed');
      }

      // 5. Validate configurable team size (1 team lead + additional team members)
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

      // 6. Validate uploaded files (one payment screenshot per member + project PPT PDF)
      const rawScreenshotFiles =
        files?.paymentScreenshots?.length > 0
          ? files.paymentScreenshots
          : files?.paymentScreenshot?.length > 0
            ? files.paymentScreenshot
            : [];

      if (rawScreenshotFiles.length !== totalTeamSize) {
        throw new ApiError(422, 'Validation failed', [
          {
            field: 'paymentScreenshots',
            message: `Please upload a payment screenshot for every team member (${totalTeamSize} required, ${rawScreenshotFiles.length} provided)`,
          },
        ]);
      }

      const memberMetadata = [
        { memberName: data.teamLeadName, isLead: true, memberOrder: 0 },
        ...data.teamMembers.map((name, idx) => ({
          memberName: name,
          isLead: false,
          memberOrder: idx + 1,
        })),
      ];

      const validatedScreenshots = rawScreenshotFiles.map((file, idx) => ({
        file,
        ...validatePaymentScreenshotFile(file, `paymentScreenshots.${idx}`),
        ...memberMetadata[idx],
      }));

      const pptFile = files?.projectPpt?.[0];
      const validatedPpt = validateProjectPptFile(pptFile);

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

      // 7b. Bloom-filter-accelerated duplicate team name check (zero DB hit on guaranteed miss)
      const nameCheck = await teamNameBloom.checkAvailability(data.teamName, event.id);
      if (!nameCheck.available) {
        throw new ApiError(409, 'A team with this name is already registered. Please choose another name.', [
          {
            field: 'teamName',
            message: 'This team name is already taken. Please choose a different name.',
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
        screenshots: validatedScreenshots.map((item) => ({
          originalname: item.file.originalname,
          buffer: item.file.buffer,
          contentType: item.contentType,
          extension: item.extension,
          size: item.size,
          memberName: item.memberName,
          isLead: item.isLead,
          memberOrder: item.memberOrder,
        })),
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
          teamHeadDepartment: data.teamHeadDepartment,
          memberNames: data.teamMembers,
          problemStatementId: data.problemStatementId,
          projectName: data.projectName,
          projectSummary: data.projectSummary,
          githubRepoUrl: data.githubRepoUrl,
          demoVideoUrl: data.demoVideoUrl,
          liveDemoUrl: data.liveDemoUrl,
          paymentScreenshotPath: uploadedPaths.paymentScreenshotPath,
          paymentScreenshotSize: validatedScreenshots[0].size,
          paymentScreenshots: uploadedPaths.paymentScreenshots,
          pptPdfPath: uploadedPaths.pptPdfPath,
          pptPdfSize: validatedPpt.size,
          idempotencyKey: data.idempotencyKey,
        });

        // 11. Record team name in Bloom filter & trigger email worker
        if (!result.isIdempotentReplay) {
          teamNameBloom.recordTeamName(event.id, data.teamName);
        }
        worker.triggerImmediatePoll();

        return result;
      } catch (dbErr) {
        // Roll back uploaded storage objects if the DB transaction fails
        const uploadedShotCleanups = (
          Array.isArray(uploadedPaths.paymentScreenshots) && uploadedPaths.paymentScreenshots.length > 0
            ? uploadedPaths.paymentScreenshots.map((s) => ({ bucket: BUCKET_SCREENSHOTS, path: s.path }))
            : uploadedPaths.paymentScreenshotPath
              ? [{ bucket: BUCKET_SCREENSHOTS, path: uploadedPaths.paymentScreenshotPath }]
              : []
        );
        await storage.cleanupUploadedObjects([
          ...uploadedShotCleanups,
          { bucket: BUCKET_PRESENTATIONS, path: uploadedPaths.pptPdfPath },
        ]);
        throw dbErr;
      }
    },
  };
}

export const submissionService = createSubmissionService();
