import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const booleanFromEnv = z
  .union([z.boolean(), z.string()])
  .transform((val) => {
    if (typeof val === 'boolean') return val;
    return val.trim().toLowerCase() === 'true';
  });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),

  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  BACKEND_URL: z.string().url().default('http://localhost:5000'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://127.0.0.1:3000'),

  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(10),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10),

  GMAIL_CLIENT_ID: z.string().default(''),
  GMAIL_CLIENT_SECRET: z.string().default(''),
  GMAIL_REFRESH_TOKEN: z.string().default(''),
  GMAIL_SENDER_NAME: z.string().default('Agentathon'),
  GMAIL_SENDER_EMAIL: z.string().email().default('ai.agentathon@gmail.com'),

  PAYMENT_GATEWAY_URL: z.string().url().default('https://www.theticket9.com/event/thiran-2027'),
  REGISTRATION_FEE: z.coerce.number().nonnegative().default(400),
  REGISTRATION_CURRENCY: z.string().min(3).max(10).default('INR'),

  MIN_TEAM_SIZE: z.coerce.number().int().min(1).default(3),
  MAX_TEAM_SIZE: z.coerce.number().int().min(1).default(5),
  REGISTRATION_DEADLINE: z.string().default('2027-01-11T23:59:59+05:30'),

  EMAIL_MAX_RETRIES: z.coerce.number().int().min(1).max(10).default(3),
  EMAIL_WORKER_POLL_INTERVAL_MS: z.coerce.number().int().min(500).default(5000),

  ORGANIZER_EMAIL: z.string().email().default('agentathon@sece.ac.in'),
  ORGANIZER_PHONE: z.string().default('+91 90804 63640'),

  ENABLE_SWAGGER: booleanFromEnv.default(true),
  SIGNED_URL_EXPIRY_SECONDS: z.coerce.number().int().min(30).max(3600).default(300),
  CORS_CREDENTIALS: booleanFromEnv.default(true),
});

export function normalizeSupabaseUrl(url) {
  if (typeof url !== 'string') return url;
  return url.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
}

export function normalizeOrigin(origin) {
  if (typeof origin !== 'string') return '';
  return origin.trim().replace(/\/+$/, '');
}

export function isOriginAllowed(origin, allowedOrigins = []) {
  const normalizedOrigin = normalizeOrigin(origin);
  if (!normalizedOrigin) return false;

  for (const entry of allowedOrigins) {
    const pattern = normalizeOrigin(entry);
    if (!pattern) continue;

    if (pattern === normalizedOrigin) {
      return true;
    }

    if (pattern.includes('*')) {
      const escaped = pattern
        .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '[^/]+');
      if (new RegExp(`^${escaped}$`, 'i').test(normalizedOrigin)) {
        return true;
      }
    }
  }

  return false;
}

const DEFAULT_PRODUCTION_ORIGINS = ['https://agentathon-27.vercel.app'];

export function loadEnv(rawEnv = process.env) {
  const isTest = (rawEnv.NODE_ENV || process.env.NODE_ENV) === 'test';
  const rawSupabaseUrl = rawEnv.SUPABASE_URL
    ? normalizeSupabaseUrl(rawEnv.SUPABASE_URL)
    : undefined;
  const input = {
    ...rawEnv,
    SUPABASE_URL: rawSupabaseUrl || (isTest ? 'https://test-project.supabase.co' : undefined),
    SUPABASE_ANON_KEY: rawEnv.SUPABASE_ANON_KEY || (isTest ? 'test-anon-key-placeholder' : undefined),
    SUPABASE_SERVICE_ROLE_KEY:
      rawEnv.SUPABASE_SERVICE_ROLE_KEY || (isTest ? 'test-service-role-key-placeholder' : undefined),
  };

  const parsed = envSchema.safeParse(input);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data = parsed.data;
  if (data.MAX_TEAM_SIZE < data.MIN_TEAM_SIZE) {
    throw new Error('Invalid environment configuration: MAX_TEAM_SIZE must be >= MIN_TEAM_SIZE');
  }

  const frontendUrl = normalizeOrigin(data.FRONTEND_URL);
  const backendUrl = normalizeOrigin(data.BACKEND_URL);

  const allowedOrigins = Array.from(
    new Set(
      [
        ...data.ALLOWED_ORIGINS.split(',').map((origin) => normalizeOrigin(origin)),
        frontendUrl,
        ...DEFAULT_PRODUCTION_ORIGINS,
      ].filter(Boolean)
    )
  );

  return {
    ...data,
    FRONTEND_URL: frontendUrl,
    BACKEND_URL: backendUrl,
    allowedOrigins,
    isProduction: data.NODE_ENV === 'production',
    isTest: data.NODE_ENV === 'test',
  };
}

export const env = loadEnv();
export default env;
