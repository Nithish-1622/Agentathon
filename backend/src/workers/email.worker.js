import { env } from '../config/env.js';
import { emailService } from '../services/email.service.js';
import { logger } from '../utils/logger.js';

export function createEmailWorker({
  service = emailService,
  pollIntervalMs = env.EMAIL_WORKER_POLL_INTERVAL_MS,
} = {}) {
  let timer = null;
  let isProcessing = false;

  async function processBatch() {
    if (isProcessing) return { skipped: true };
    isProcessing = true;
    try {
      return await service.processPendingBatch(10);
    } catch (err) {
      logger.error('Email worker batch error', { error: err });
      return { processed: 0, error: err?.message };
    } finally {
      isProcessing = false;
    }
  }

  function start() {
    if (timer) return;
    timer = setInterval(() => {
      void processBatch();
    }, pollIntervalMs);
    timer.unref?.();
    logger.info('Email background worker started', { pollIntervalMs });
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
      logger.info('Email background worker stopped');
    }
  }

  function triggerImmediatePoll() {
    if (process.env.NODE_ENV === 'test') return;
    queueMicrotask(() => {
      void processBatch();
    });
  }

  return {
    start,
    stop,
    processBatch,
    triggerImmediatePoll,
  };
}

export const emailWorker = createEmailWorker();
