import { describe, expect, it } from 'vitest';
import { createEmailService, renderEmailTemplate } from '../src/services/email.service.js';

describe('SMTP Email templates, escaping, failure backoff, and retry', () => {
  const sampleConfig = {
    SMTP_HOST: 'smtp.example.com',
    SMTP_FROM_NAME: 'Agentathon',
    SMTP_FROM_EMAIL: 'noreply@example.com',
    ORGANIZER_EMAIL: 'agentathon@sece.ac.in',
    ORGANIZER_PHONE: '+91 90804 63640',
    EMAIL_MAX_RETRIES: 3,
  };

  it('escapes participant-provided content in HTML templates and preserves plain text', () => {
    const rendered = renderEmailTemplate(
      {
        email_type: 'TEAM_REJECTED',
        payload: {
          teamId: 'AG101',
          teamName: '<img src=x onerror=alert(1)>',
          teamLeadName: 'Alice & Bob',
          projectName: 'Project <X>',
          rejectionReason: 'Invalid proof <script>bad()</script>',
        },
      },
      sampleConfig
    );

    expect(rendered.subject).toBe('Agentathon – Submission Status Update | AG101');
    expect(rendered.html).not.toContain('<script>');
    expect(rendered.html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(rendered.text).toContain('Invalid proof <script>bad()</script>');
  });

  it('marks transient SMTP failure as QUEUED with backoff, then FAILED at max retries', async () => {
    const updates = [];
    const emailRepo = {
      async markSent() {},
      async markRetryOrFailed(id, update) {
        updates.push({ id, ...update });
        return update;
      },
    };

    const failingTransporter = {
      async sendMail() {
        throw new Error('ECONNREFUSED');
      },
    };

    const service = createEmailService({
      emailRepo,
      getTransporter: () => failingTransporter,
      config: sampleConfig,
    });

    await service.deliverClaimedJob({
      id: 'email-1',
      team_id: 'team-1',
      recipient_email: 'lead@example.com',
      email_type: 'SUBMISSION_CONFIRMATION',
      attempt_count: 1,
      payload: { teamId: 'AG101', teamName: 'T', teamLeadName: 'L', projectName: 'P' },
    });

    expect(updates[0].shouldFailPermanently).toBe(false);
    expect(updates[0].lastError).toBe('ECONNREFUSED');

    await service.deliverClaimedJob({
      id: 'email-1',
      team_id: 'team-1',
      recipient_email: 'lead@example.com',
      email_type: 'SUBMISSION_CONFIRMATION',
      attempt_count: 3,
      payload: { teamId: 'AG101', teamName: 'T', teamLeadName: 'L', projectName: 'P' },
    });

    expect(updates[1].shouldFailPermanently).toBe(true);
  });
});
