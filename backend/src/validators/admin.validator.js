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

export const listTeamsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(15),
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
    .transform((v) => String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim())
    .pipe(z.string().max(4000, 'Admin notes cannot exceed 4000 characters')),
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
    .enum(['', 'SUBMISSION_CONFIRMATION', 'TEAM_APPROVED', 'TEAM_REJECTED'])
    .optional()
    .default(''),
});

export const listAuditLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  teamId: z.string().trim().optional().default(''),
});
