import nodemailer from 'nodemailer';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export function isSmtpConfigured(config = env) {
  return Boolean(config.SMTP_HOST && config.SMTP_FROM_EMAIL);
}

export function createSmtpTransporter(config = env) {
  if (!isSmtpConfigured(config)) {
    logger.warn('SMTP_HOST or SMTP_FROM_EMAIL is not configured; email delivery will fail until configured.');
    return null;
  }

  const transportOptions = {
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_SECURE,
  };

  if (config.SMTP_USER && config.SMTP_PASS) {
    transportOptions.auth = {
      user: config.SMTP_USER,
      pass: config.SMTP_PASS,
    };
  }

  return nodemailer.createTransport(transportOptions);
}

let defaultTransporter = null;

export function getSmtpTransporter() {
  if (!defaultTransporter) {
    defaultTransporter = createSmtpTransporter(env);
  }
  return defaultTransporter;
}

export function setSmtpTransporterForTesting(transporter) {
  defaultTransporter = transporter;
}
