import { env } from '../config/env.js';
import { getSmtpTransporter, isSmtpConfigured } from '../config/smtp.js';
import { emailRepository } from '../repositories/email.repository.js';
import { buildSubmissionConfirmationEmail } from '../templates/emails/submissionConfirmation.js';
import { buildTeamApprovedEmail } from '../templates/emails/teamApproved.js';
import { buildTeamRejectedEmail } from '../templates/emails/teamRejected.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export function renderEmailTemplate(emailRecord, config = env) {
  const payload = emailRecord.payload || {};
  switch (emailRecord.email_type) {
    case 'SUBMISSION_CONFIRMATION':
      return buildSubmissionConfirmationEmail(payload, config);
    case 'TEAM_APPROVED':
      return buildTeamApprovedEmail(payload, config);
    case 'TEAM_REJECTED':
      return buildTeamRejectedEmail(payload, config);
    default:
      throw new ApiError(400, `Unsupported email template type: ${emailRecord.email_type}`);
  }
}

export function computeNextRetryDate(attemptCount) {
  // Exponential backoff: 30s, 60s, 120s, ...
  const delayMs = Math.pow(2, Math.max(0, attemptCount - 1)) * 30 * 1000;
  return new Date(Date.now() + delayMs).toISOString();
}

export function createEmailService({
  emailRepo = emailRepository,
  getTransporter = getSmtpTransporter,
  config = env,
} = {}) {
  return {
    async deliverClaimedJob(emailJob) {
      const transporter = getTransporter();
      if (!transporter || !isSmtpConfigured(config)) {
        const errMsg = 'SMTP is not configured on the backend server';
        const shouldFailPermanently = emailJob.attempt_count >= config.EMAIL_MAX_RETRIES;
        await emailRepo.markRetryOrFailed(emailJob.id, {
          shouldFailPermanently,
          nextRetryAt: computeNextRetryDate(emailJob.attempt_count),
          lastError: errMsg,
        });
        return { delivered: false, error: errMsg };
      }

      try {
        const rendered = renderEmailTemplate(emailJob, config);
        await transporter.sendMail({
          from: `"${config.SMTP_FROM_NAME}" <${config.SMTP_FROM_EMAIL}>`,
          to: emailJob.recipient_email,
          subject: rendered.subject,
          html: rendered.html,
          text: rendered.text,
        });

        await emailRepo.markSent(emailJob.id);
        logger.info('Email sent successfully', {
          emailId: emailJob.id,
          teamId: emailJob.team_id,
          emailType: emailJob.email_type,
        });
        return { delivered: true };
      } catch (err) {
        const errMsg = err?.message || 'SMTP send failed';
        const shouldFailPermanently = emailJob.attempt_count >= config.EMAIL_MAX_RETRIES;
        await emailRepo.markRetryOrFailed(emailJob.id, {
          shouldFailPermanently,
          nextRetryAt: computeNextRetryDate(emailJob.attempt_count),
          lastError: errMsg,
        });
        logger.warn('Email delivery attempt failed', {
          emailId: emailJob.id,
          attemptCount: emailJob.attempt_count,
          shouldFailPermanently,
          error: errMsg,
        });
        return { delivered: false, error: errMsg };
      }
    },

    async processPendingBatch(batchSize = 10) {
      const jobs = await emailRepo.claimPendingEmails(batchSize, config.EMAIL_MAX_RETRIES);
      const results = [];
      for (const job of jobs) {
        results.push(await this.deliverClaimedJob(job));
      }
      return { processed: jobs.length, results };
    },

    async listEmailLogs(query) {
      return emailRepo.listEmailLogs(query);
    },

    async retryEmail(emailId) {
      const record = await emailRepo.findById(emailId);
      if (record.status === 'SENT') {
        throw new ApiError(409, 'This email has already been delivered');
      }
      if (record.status === 'PROCESSING') {
        throw new ApiError(409, 'This email is currently being processed');
      }
      return emailRepo.resetForManualRetry(emailId);
    },
  };
}

export const emailService = createEmailService();
