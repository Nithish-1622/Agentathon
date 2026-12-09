-- =============================================================================
-- Agentathon Full-Stack Implementation — Initial Schema Migration (001)
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Concurrency-safe public Team ID sequence starting from 101 (AG101, AG102, ...)
CREATE SEQUENCE IF NOT EXISTS agentathon_team_id_seq
  START WITH 101
  INCREMENT BY 1
  CACHE 1;

-- Trigger function to automatically keep updated_at current
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. events
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  registration_fee NUMERIC(10, 2) NOT NULL CHECK (registration_fee >= 0),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (CHAR_LENGTH(TRIM(currency)) BETWEEN 3 AND 10),
  payment_gateway_url TEXT NOT NULL,
  min_team_size INTEGER NOT NULL DEFAULT 3 CHECK (min_team_size >= 1),
  max_team_size INTEGER NOT NULL DEFAULT 5 CHECK (max_team_size >= min_team_size),
  registration_deadline TIMESTAMPTZ NOT NULL,
  is_registration_open BOOLEAN NOT NULL DEFAULT TRUE,
  optional_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. problem_statements
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.problem_statements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_problem_statements_event_active_order
  ON public.problem_statements (event_id, is_active, display_order);

CREATE TRIGGER trg_problem_statements_updated_at
  BEFORE UPDATE ON public.problem_statements
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. admin_profiles (references Supabase auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'ADMIN' CHECK (role IN ('ADMIN', 'SUPER_ADMIN')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. teams
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id TEXT NOT NULL UNIQUE CHECK (team_id ~ '^AG[0-9]+$'),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
  team_name TEXT NOT NULL CHECK (CHAR_LENGTH(TRIM(team_name)) >= 2),
  team_lead_name TEXT NOT NULL CHECK (CHAR_LENGTH(TRIM(team_lead_name)) >= 2),
  team_lead_email TEXT NOT NULL CHECK (team_lead_email = LOWER(TRIM(team_lead_email))),
  team_lead_phone TEXT NOT NULL,
  alternate_mobile_number TEXT NOT NULL,
  college_name TEXT NOT NULL CHECK (CHAR_LENGTH(TRIM(college_name)) >= 2),
  team_head_department TEXT NOT NULL DEFAULT '',
  team_size INTEGER NOT NULL CHECK (team_size >= 1),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  payment_status TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION' CHECK (payment_status IN ('PENDING_VERIFICATION', 'VERIFIED', 'INVALID')),
  reviewed_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  admin_notes TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_teams_event_lead_email UNIQUE (event_id, team_lead_email)
);

CREATE INDEX IF NOT EXISTS idx_teams_event_created_at
  ON public.teams (event_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_teams_status_payment
  ON public.teams (status, payment_status);

CREATE INDEX IF NOT EXISTS idx_teams_team_name_lower
  ON public.teams (LOWER(team_name));

CREATE UNIQUE INDEX IF NOT EXISTS uq_teams_event_team_name_norm
  ON public.teams (event_id, LOWER(REGEXP_REPLACE(TRIM(team_name), '\s+', ' ', 'g')));

CREATE INDEX IF NOT EXISTS idx_teams_college_name_lower
  ON public.teams (LOWER(college_name));

CREATE TRIGGER trg_teams_updated_at
  BEFORE UPDATE ON public.teams
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. team_members
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  member_name TEXT NOT NULL CHECK (CHAR_LENGTH(TRIM(member_name)) >= 1),
  member_order INTEGER NOT NULL CHECK (member_order >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_team_members_order UNIQUE (team_id, member_order)
);

CREATE INDEX IF NOT EXISTS idx_team_members_team_id
  ON public.team_members (team_id);

-- -----------------------------------------------------------------------------
-- 6. project_submissions
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.project_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL UNIQUE REFERENCES public.teams(id) ON DELETE CASCADE,
  problem_statement_id UUID NOT NULL REFERENCES public.problem_statements(id) ON DELETE RESTRICT,
  project_name TEXT NOT NULL CHECK (CHAR_LENGTH(TRIM(project_name)) >= 2),
  project_summary TEXT NOT NULL CHECK (CHAR_LENGTH(TRIM(project_summary)) >= 1),
  github_repo_url TEXT NOT NULL DEFAULT '',
  demo_video_url TEXT NOT NULL DEFAULT '',
  live_demo_url TEXT NOT NULL DEFAULT '',
  payment_screenshot_path TEXT NOT NULL,
  payment_screenshot_size INTEGER NOT NULL CHECK (payment_screenshot_size > 0 AND payment_screenshot_size <= 1048576),
  payment_screenshots JSONB NOT NULL DEFAULT '[]'::jsonb,
  ppt_pdf_path TEXT NOT NULL,
  ppt_pdf_size INTEGER NOT NULL CHECK (ppt_pdf_size > 0 AND ppt_pdf_size < 2097152),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_submissions_ps_id
  ON public.project_submissions (problem_statement_id);

CREATE TRIGGER trg_project_submissions_updated_at
  BEFORE UPDATE ON public.project_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. email_logs
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  recipient_email TEXT NOT NULL,
  email_type TEXT NOT NULL CHECK (email_type IN ('SUBMISSION_CONFIRMATION', 'TEAM_APPROVED', 'TEAM_REJECTED', 'EVALUATION_FEEDBACK', 'PUBLIC_ANNOUNCEMENT')),
  subject TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'QUEUED' CHECK (status IN ('QUEUED', 'PROCESSING', 'SENT', 'FAILED')),
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  next_retry_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_error TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_logs_queue
  ON public.email_logs (status, next_retry_at)
  WHERE status IN ('QUEUED', 'PROCESSING');

CREATE INDEX IF NOT EXISTS idx_email_logs_team_id
  ON public.email_logs (team_id, created_at DESC);

CREATE TRIGGER trg_email_logs_updated_at
  BEFORE UPDATE ON public.email_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. audit_logs
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  previous_value JSONB,
  new_value JSONB,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_team_created
  ON public.audit_logs (team_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_created
  ON public.audit_logs (admin_id, created_at DESC);
