import { configService } from '../services/config.service.js';
import { teamNameBloomService } from '../services/teamNameBloom.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export function createPublicController({
  service = configService,
  teamNameBloom = teamNameBloomService,
} = {}) {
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

    async getTeamNameBloom(_req, res, next) {
      try {
        const snapshot = await teamNameBloom.getFilterSnapshot();
        return sendSuccess(res, 200, 'Team name Bloom filter loaded successfully', snapshot);
      } catch (err) {
        return next(err);
      }
    },

    async checkTeamName(req, res, next) {
      try {
        const name = String(req.query.name || '').trim();
        const result = await teamNameBloom.checkAvailability(name);
        return sendSuccess(res, 200, 'Team name availability checked successfully', result);
      } catch (err) {
        return next(err);
      }
    },
  };
}

export const publicController = createPublicController();
