import crypto from 'crypto';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GMAIL_SEND_URL = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';

export function isGmailConfigured(config = env) {
  return Boolean(
    config.GMAIL_CLIENT_ID &&
      config.GMAIL_CLIENT_SECRET &&
      config.GMAIL_REFRESH_TOKEN &&
      config.GMAIL_SENDER_EMAIL
  );
}

function encodeHeaderUtf8(value) {
  const str = String(value || '').replace(/[\r\n]+/g, ' ').trim();
  if (/^[\x20-\x7E]*$/.test(str)) {
    return str;
  }
  return `=?UTF-8?B?${Buffer.from(str, 'utf8').toString('base64')}?=`;
}

function sanitizeAddress(email) {
  return String(email || '').replace(/[\r\n<>]+/g, '').trim();
}

function toBase64Url(input) {
  return Buffer.from(input, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function wrapBase64Lines(text) {
  const b64 = Buffer.from(String(text || ''), 'utf8').toString('base64');
  return b64.match(/.{1,76}/g)?.join('\r\n') || '';
}

export function buildRawMimeMessage({ fromName, fromEmail, to, subject, text, html }) {
  const boundary = `agentathon_${crypto.randomBytes(12).toString('hex')}`;
  const safeFromName = encodeHeaderUtf8(fromName || 'Agentathon');
  const safeFromEmail = sanitizeAddress(fromEmail);
  const safeTo = sanitizeAddress(to);
  const safeSubject = encodeHeaderUtf8(subject);

  const lines = [
    `From: ${safeFromName} <${safeFromEmail}>`,
    `To: <${safeTo}>`,
    `Subject: ${safeSubject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64Lines(text || ''),
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64Lines(html || ''),
    '',
    `--${boundary}--`,
  ];

  return toBase64Url(lines.join('\r\n'));
}

export function createGmailClient(config = env, { fetchImpl = globalThis.fetch } = {}) {
  if (!isGmailConfigured(config)) {
    logger.warn(
      'Gmail API OAuth credentials (GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_SENDER_EMAIL) are not configured; email delivery will fail until configured.'
    );
    return null;
  }

  let cachedToken = null;
  let expiresAtMs = 0;

  async function fetchAccessToken(forceRefresh = false) {
    if (!forceRefresh && cachedToken && Date.now() < expiresAtMs - 60_000) {
      return cachedToken;
    }

    const body = new URLSearchParams({
      client_id: config.GMAIL_CLIENT_ID,
      client_secret: config.GMAIL_CLIENT_SECRET,
      refresh_token: config.GMAIL_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    });

    const res = await fetchImpl(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.access_token) {
      const detail = data?.error_description || data?.error || `HTTP ${res.status}`;
      throw new Error(`Gmail OAuth token error: ${detail}`);
    }

    cachedToken = data.access_token;
    const ttlSeconds = Number(data.expires_in) || 3500;
    expiresAtMs = Date.now() + ttlSeconds * 1000;
    return cachedToken;
  }

  async function postGmailSend(accessToken, raw) {
    return fetchImpl(GMAIL_SEND_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ raw }),
    });
  }

  return {
    async sendMail({ fromName, fromEmail, to, subject, text, html }) {
      const raw = buildRawMimeMessage({
        fromName: fromName || config.GMAIL_SENDER_NAME,
        fromEmail: fromEmail || config.GMAIL_SENDER_EMAIL,
        to,
        subject,
        text,
        html,
      });

      let token = await fetchAccessToken(false);
      let res = await postGmailSend(token, raw);

      if (res.status === 401) {
        token = await fetchAccessToken(true);
        res = await postGmailSend(token, raw);
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detail = data?.error?.message || `HTTP ${res.status}`;
        throw new Error(`Gmail API send failed: ${detail}`);
      }

      return {
        id: data.id || null,
        threadId: data.threadId || null,
      };
    },
  };
}

let defaultGmailClient = null;

export function getGmailClient() {
  if (!defaultGmailClient) {
    defaultGmailClient = createGmailClient(env);
  }
  return defaultGmailClient;
}

export function setGmailClientForTesting(client) {
  defaultGmailClient = client;
}
