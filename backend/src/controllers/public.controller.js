import { configService } from '../services/config.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createPublicController({ service = configService } = {}) {
  return {
    async getConfig(_req, res, next) {
      try {
        const config = await service.getPublicConfig();
        return sendSuccess(res, 200, 'Event configuration fetched successfully', config);
      } catch (err) {
        return next(err);
      }
    },

    async getProblemStatements(_req, res, next) {
      try {
        const problemStatements = await service.listActiveProblemStatements();
        return sendSuccess(res, 200, 'Problem statements fetched successfully', {
          problemStatements,
        });
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const publicController = createPublicController();
