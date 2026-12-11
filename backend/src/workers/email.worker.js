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
      const batchSize = 25;
      let totalProcessed = 0;
      const allResults = [];
      for (let i = 0; i < 5; i += 1) {
        const res = await service.processPendingBatch(batchSize);
        totalProcessed += res.processed || 0;
        if (Array.isArray(res.results)) {
          allResults.push(...res.results);
        }
        if ((res.processed || 0) < batchSize) break;
      }
      return { processed: totalProcessed, results: allResults };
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
