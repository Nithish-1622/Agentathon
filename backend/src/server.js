import { env } from './config/env.js';
import { createApp } from './app.js';
import { emailWorker } from './workers/email.worker.js';
import { logger } from './utils/logger.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`Agentathon backend listening on port ${env.PORT}`, {
    env: env.NODE_ENV,
    frontendUrl: env.FRONTEND_URL,
  });
  emailWorker.start();
});

function shutdown(signal) {
  logger.info(`Received ${signal}; shutting down gracefully`);
  emailWorker.stop();
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
