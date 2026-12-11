import { eventRepository } from '../repositories/event.repository.js';
import { problemStatementRepository } from '../repositories/problemStatement.repository.js';

export function createConfigService({
  eventRepo = eventRepository,
  problemRepo = problemStatementRepository,
} = {}) {
  return {
    async getPublicConfig() {
      const event = await eventRepo.getActiveEvent();
      const now = Date.now();
      const deadlineMs = new Date(event.registration_deadline).getTime();
      const isDeadlinePassed = Number.isFinite(deadlineMs) ? now > deadlineMs : false;

      return {
        eventId: event.id,
        eventName: event.name,
        description: event.description,
        registrationFee: Number(event.registration_fee),
        currency: event.currency,
        paymentGatewayUrl: event.payment_gateway_url,
        minTeamSize: event.min_team_size,
        maxTeamSize: event.max_team_size,
        registrationDeadline: event.registration_deadline,
        isRegistrationOpen: Boolean(event.is_registration_open) && !isDeadlinePassed,
        isDeadlinePassed,
        optionalFields: {
          ...(event.optional_fields || {}),
          demoVideoUrl: true,
        },
      };
    },

    async listActiveProblemStatements() {
      const event = await eventRepo.getActiveEvent();
      return problemRepo.listActive(event.id);
    },
  };
}

export const configService = createConfigService();
