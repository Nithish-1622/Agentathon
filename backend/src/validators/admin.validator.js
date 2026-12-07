import { z } from 'zod';
import { normalizeEmail, stripControlChars } from '../utils/sanitize.js';

export const adminLoginSchema = z.object({
  email: z
    .string({ required_error: 'Admin email is required' })
    .transform(normalizeEmail)
    .pipe(z.string().email('Valid email is required')),
  password: z
    .string({ required_error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters')
    .max(200),
});

function sanitizeMultiline(value) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export const listTeamsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(500).default(15),
  search: z.string().trim().max(120).optional().default(''),
  problemStatementId: z.string().trim().optional().default(''),
  status: z.enum(['', 'PENDING', 'APPROVED', 'REJECTED']).optional().default(''),
  paymentStatus: z
    .enum(['', 'PENDING_VERIFICATION', 'VERIFIED', 'INVALID'])
    .optional()
    .default(''),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const teamIdParamSchema = z.object({
  id: z.string().uuid('Invalid team identifier'),
});

export const emailIdParamSchema = z.object({
  id: z.string().uuid('Invalid email log identifier'),
});

export const optionalNotesBodySchema = z.object({
  notes: z.string().transform(stripControlChars).pipe(z.string().max(2000)).optional(),
});

export const updateNotesSchema = z.object({
  adminNotes: z
    .string({ required_error: 'adminNotes is required' })
    .transform(sanitizeMultiline)
    .pipe(z.string().max(4000, 'Admin notes cannot exceed 4000 characters')),
});

export const sendEvaluationEmailSchema = z.object({
  subject: z
    .string({ required_error: 'Email subject is required' })
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(3, 'Subject must be at least 3 characters')
        .max(200, 'Subject cannot exceed 200 characters')
    ),
  message: z
    .string({ required_error: 'Evaluation message is required' })
    .transform(sanitizeMultiline)
    .pipe(
      z
        .string()
        .min(5, 'Message must be at least 5 characters')
        .max(5000, 'Message cannot exceed 5000 characters')
    ),
});

export const sendPublicAnnouncementSchema = z.object({
  subject: z
    .string({ required_error: 'Announcement subject is required' })
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(3, 'Subject must be at least 3 characters')
        .max(200, 'Subject cannot exceed 200 characters')
    ),
  message: z
    .string({ required_error: 'Announcement content is required' })
    .transform(sanitizeMultiline)
    .pipe(
      z
        .string()
        .min(5, 'Announcement content must be at least 5 characters')
        .max(5000, 'Announcement content cannot exceed 5000 characters')
    ),
  teamIds: z
    .array(z.string().uuid('Invalid team identifier'))
    .min(1, 'Select at least one team to send the announcement')
    .max(500, 'Cannot send to more than 500 teams at once'),
});

export const rejectTeamSchema = z.object({
  rejectionReason: z
    .string({ required_error: 'Rejection reason is required' })
    .transform(stripControlChars)
    .pipe(
      z
        .string()
        .min(5, 'Rejection reason must be at least 5 characters')
        .max(1000, 'Rejection reason cannot exceed 1000 characters')
    ),
  notes: z.string().transform(stripControlChars).pipe(z.string().max(2000)).optional(),
});

export const listEmailsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['', 'QUEUED', 'PROCESSING', 'SENT', 'FAILED']).optional().default(''),
  emailType: z
    .enum([
      '',
      'SUBMISSION_CONFIRMATION',
      'TEAM_APPROVED',
      'TEAM_REJECTED',
      'EVALUATION_FEEDBACK',
      'PUBLIC_ANNOUNCEMENT',
    ])
    .optional()
    .default(''),
});

export const listAuditLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  teamId: z.string().trim().optional().default(''),
});
