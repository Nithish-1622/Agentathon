import { submissionService } from '../services/submission.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createSubmissionController({ service = submissionService } = {}) {
  return {
    async register(req, res, next) {
      try {
        const result = await service.registerTeam({
          body: req.body,
          files: req.files || {},
        });

        const statusCode = result.isIdempotentReplay ? 200 : 201;
        const message = result.isIdempotentReplay
          ? 'Submission already recorded'
          : 'Team submitted successfully';

        return sendSuccess(res, statusCode, message, {
          teamId: result.teamId,
          teamName: result.teamName,
          projectName: result.projectName,
          teamLeadEmail: result.teamLeadEmail,
          status: result.status,
          paymentStatus: result.paymentStatus,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const submissionController = createSubmissionController();
