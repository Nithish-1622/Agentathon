-- =============================================================================
-- Agentathon Full-Stack Implementation — Evaluation & Announcement Emails (008)
-- =============================================================================

ALTER TABLE public.email_logs
  DROP CONSTRAINT IF EXISTS email_logs_email_type_check;

ALTER TABLE public.email_logs
  ADD CONSTRAINT email_logs_email_type_check
  CHECK (
    email_type IN (
      'SUBMISSION_CONFIRMATION',
      'TEAM_APPROVED',
      'TEAM_REJECTED',
      'EVALUATION_FEEDBACK',
      'PUBLIC_ANNOUNCEMENT'
    )
  );
