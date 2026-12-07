import { z } from 'zod';
import { countWords, normalizeWhitespace } from '../utils/wordCount.js';
import { normalizeEmail, stripControlChars } from '../utils/sanitize.js';

export function isValidPhoneNumber(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return false;
  if (/^(\d)\1+$/.test(digits)) return false;
  return true;
}

export function isValidGitHubRepoUrl(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') return false;
    const segments = parsed.pathname.split('/').filter(Boolean);
    return segments.length >= 2;
  } catch {
    return false;
  }
}

export function isValidGoogleDriveUrl(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    return host === 'drive.google.com' || host === 'docs.google.com';
  } catch {
    return false;
  }
}

export function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function parseTeamMembersInput(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => stripControlChars(item)).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => stripControlChars(item)).filter(Boolean);
        }
      } catch {
        return [];
      }
    }
    return trimmed
      .split(',')
      .map((item) => stripControlChars(item))
      .filter(Boolean);
  }
  return [];
}

export function createRegistrationSchema(optionalFields = {}) {
  const githubOptional = Boolean(optionalFields.githubRepoUrl);
  const demoVideoOptional = Boolean(optionalFields.demoVideoUrl);
  const liveDemoOptional = Boolean(optionalFields.liveDemoUrl);

  const githubSchema = z
    .string()
    .trim()
    .refine(
      (val) => (githubOptional && val === '') || isValidGitHubRepoUrl(val),
      'Must be a valid GitHub repository URL (e.g. https://github.com/org/repo)'
    );

  const demoVideoSchema = z
    .string()
    .trim()
    .refine(
      (val) => (demoVideoOptional && val === '') || isValidGoogleDriveUrl(val),
      'Must be a valid Google Drive URL (drive.google.com or docs.google.com)'
    );

  const liveDemoSchema = z
    .string()
    .trim()
    .refine(
      (val) => (liveDemoOptional && val === '') || isValidHttpUrl(val),
      'Must be a valid HTTP or HTTPS URL'
    );

  return z.object({
    teamName: z
      .string({ required_error: 'Team name is required' })
      .transform(stripControlChars)
      .pipe(z.string().min(2, 'Team name must be at least 2 characters').max(120, 'Team name is too long')),
    teamLeadName: z
      .string({ required_error: 'Team lead name is required' })
      .transform(stripControlChars)
      .pipe(z.string().min(2, 'Team lead name must be at least 2 characters').max(120, 'Team lead name is too long')),
    teamLeadEmail: z
      .string({ required_error: 'Team lead email is required' })
      .transform(normalizeEmail)
      .pipe(z.string().email('Please provide a valid email address').max(254)),
    teamLeadPhone: z
      .string({ required_error: 'Team lead phone number is required' })
      .transform(stripControlChars)
      .refine(isValidPhoneNumber, 'Please provide a valid primary phone number (10-15 digits)'),
    alternateMobileNumber: z
      .string({ required_error: 'Alternate mobile number is required' })
      .transform(stripControlChars)
      .refine(isValidPhoneNumber, 'Please provide a valid alternate mobile number (10-15 digits)'),
    collegeName: z
      .string({ required_error: 'College name is required' })
      .transform(stripControlChars)
      .pipe(z.string().min(2, 'College name must be at least 2 characters').max(200, 'College name is too long')),
    teamHeadDepartment: z
      .string({ required_error: 'Team head department is required' })
      .transform(stripControlChars)
      .pipe(
        z
          .string()
          .min(2, 'Team head department must be at least 2 characters')
          .max(150, 'Team head department is too long')
      ),
    teamMembers: z
      .any()
      .transform(parseTeamMembersInput)
      .pipe(z.array(z.string().min(1, 'Team member name cannot be empty').max(120))),
    problemStatementId: z
      .string({ required_error: 'Problem statement is required' })
      .trim()
      .uuid('Please select a valid problem statement'),
    projectName: z
      .string({ required_error: 'Project name is required' })
      .transform(stripControlChars)
      .pipe(z.string().min(2, 'Project name must be at least 2 characters').max(150, 'Project name is too long')),
    projectSummary: z
      .string({ required_error: 'Project summary is required' })
      .transform(normalizeWhitespace)
      .refine((val) => val.length > 0, 'Project summary is required')
      .refine((val) => countWords(val) <= 30, 'Project summary must not exceed 30 words'),
    githubRepoUrl: githubOptional ? githubSchema.optional().default('') : githubSchema,
    demoVideoUrl: demoVideoOptional ? demoVideoSchema.optional().default('') : demoVideoSchema,
    liveDemoUrl: liveDemoOptional ? liveDemoSchema.optional().default('') : liveDemoSchema,
    idempotencyKey: z
      .string({ required_error: 'Submission idempotency key is required' })
      .trim()
      .min(8, 'Invalid idempotency key')
      .max(128, 'Idempotency key is too long'),
  });
}
