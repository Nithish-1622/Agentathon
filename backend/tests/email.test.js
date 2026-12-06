import { describe, expect, it } from 'vitest';
import { buildRawMimeMessage, createGmailClient } from '../src/config/gmail.js';
import { createEmailService, renderEmailTemplate } from '../src/services/email.service.js';

describe('Gmail API email templates, MIME encoding, OAuth2 send, and retry', () => {
  const sampleConfig = {
    GMAIL_CLIENT_ID: 'test-client-id',
    GMAIL_CLIENT_SECRET: 'test-client-secret',
    GMAIL_REFRESH_TOKEN: 'test-refresh-token',
    GMAIL_SENDER_NAME: 'Agentathon',
    GMAIL_SENDER_EMAIL: 'ai.agentathon@gmail.com',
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

  it('builds valid base64url RFC 2822 MIME payload and sends via Gmail REST API', async () => {
    const raw = buildRawMimeMessage({
      fromName: 'Agentathon',
      fromEmail: 'ai.agentathon@gmail.com',
      to: 'lead@example.com',
      subject: 'Agentathon – Submission Received | AG101',
      text: 'Plain text body',
      html: '<p>HTML body</p>',
    });

    expect(raw).not.toMatch(/[+/=]/);
    const decoded = Buffer.from(raw.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
    expect(decoded).toContain('From: Agentathon <ai.agentathon@gmail.com>');
    expect(decoded).toContain('To: <lead@example.com>');
    expect(decoded).toContain('Subject: =?UTF-8?B?');
    expect(decoded).toContain('Content-Type: multipart/alternative');

    const calls = [];
    const mockFetch = async (url, opts) => {
      calls.push({ url, opts });
      if (url.includes('oauth2.googleapis.com/token')) {
        return {
          ok: true,
          status: 200,
          async json() {
            return { access_token: 'mock-access-token', expires_in: 3600 };
          },
        };
      }
      return {
        ok: true,
        status: 200,
        async json() {
          return { id: 'gmail-msg-123', threadId: 'gmail-thread-456' };
        },
      };
    };

    const client = createGmailClient(sampleConfig, { fetchImpl: mockFetch });
    const result = await client.sendMail({
      to: 'lead@example.com',
      subject: 'Hello',
      text: 'Text',
      html: '<p>Html</p>',
    });

    expect(result).toEqual({ id: 'gmail-msg-123', threadId: 'gmail-thread-456' });
    expect(calls).toHaveLength(2);
    expect(calls[1].opts.headers.Authorization).toBe('Bearer mock-access-token');
  });

  it('marks transient Gmail API failure as QUEUED with backoff, then FAILED at max retries', async () => {
    const updates = [];
    const emailRepo = {
      async markSent() {},
      async markRetryOrFailed(id, update) {
        updates.push({ id, ...update });
        return update;
      },
    };

    const failingClient = {
      async sendMail() {
        throw new Error('Gmail API send failed: HTTP 503');
      },
    };

    const service = createEmailService({
      emailRepo,
      getClient: () => failingClient,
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
    expect(updates[0].lastError).toBe('Gmail API send failed: HTTP 503');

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
