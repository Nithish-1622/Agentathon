-- =============================================================================
-- Agentathon Full-Stack Implementation — Transactional Functions & RPCs (003)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Atomic Team + Members + Project + Email Queue Registration
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_team_submission(
  p_internal_team_uuid UUID,
  p_event_id UUID,
  p_team_name TEXT,
  p_team_lead_name TEXT,
  p_team_lead_email TEXT,
  p_team_lead_phone TEXT,
  p_alternate_mobile_number TEXT,
  p_college_name TEXT,
  p_team_head_department TEXT,
  p_member_names TEXT[],
  p_problem_statement_id UUID,
  p_project_name TEXT,
  p_project_summary TEXT,
  p_github_repo_url TEXT,
  p_demo_video_url TEXT,
  p_live_demo_url TEXT,
  p_payment_screenshot_path TEXT,
  p_payment_screenshot_size INTEGER,
  p_payment_screenshots JSONB,
  p_ppt_pdf_path TEXT,
  p_ppt_pdf_size INTEGER,
  p_idempotency_key TEXT
)
RETURNS TABLE (
  id UUID,
  team_id TEXT,
  status TEXT,
  payment_status TEXT,
  team_name TEXT,
  project_name TEXT,
  team_lead_email TEXT,
  is_idempotent_replay BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event public.events%ROWTYPE;
  v_ps_active BOOLEAN;
  v_normalized_email TEXT;
  v_normalized_team_name TEXT;
  v_team_size INTEGER;
  v_existing_team RECORD;
  v_generated_team_id TEXT;
  v_member TEXT;
  v_idx INTEGER := 1;
BEGIN
  -- 1. Idempotency replay check first
  IF p_idempotency_key IS NOT NULL AND CHAR_LENGTH(TRIM(p_idempotency_key)) > 0 THEN
    SELECT
      t.id,
      t.team_id,
      t.status,
      t.payment_status,
      t.team_name,
      ps.project_name,
      t.team_lead_email
    INTO v_existing_team
    FROM public.teams t
    JOIN public.project_submissions ps ON ps.team_id = t.id
    WHERE t.idempotency_key = TRIM(p_idempotency_key)
    LIMIT 1;

    IF FOUND THEN
      RETURN QUERY SELECT
        v_existing_team.id,
        v_existing_team.team_id,
        v_existing_team.status,
        v_existing_team.payment_status,
        v_existing_team.team_name,
        v_existing_team.project_name,
        v_existing_team.team_lead_email,
        TRUE;
      RETURN;
    END IF;
  END IF;

  -- 2. Verify event exists, is open, and is before deadline
  SELECT * INTO v_event
  FROM public.events e
  WHERE e.id = p_event_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'EVENT_NOT_FOUND: Configured event does not exist' USING ERRCODE = 'P0002';
  END IF;

  IF NOT v_event.is_registration_open THEN
    RAISE EXCEPTION 'EVENT_CLOSED: Registrations are currently closed' USING ERRCODE = 'P0001';
  END IF;

  IF NOW() > v_event.registration_deadline THEN
    RAISE EXCEPTION 'DEADLINE_PASSED: Registration deadline has passed' USING ERRCODE = 'P0001';
  END IF;

  -- 3. Validate team size (1 team lead + additional members)
  v_team_size := 1 + COALESCE(array_length(p_member_names, 1), 0);
  IF v_team_size < v_event.min_team_size OR v_team_size > v_event.max_team_size THEN
    RAISE EXCEPTION 'INVALID_TEAM_SIZE: Team size must be between % and % members (including team lead)',
      v_event.min_team_size, v_event.max_team_size USING ERRCODE = 'P0001';
  END IF;

  -- 4. Validate active problem statement for this event
  SELECT ps.is_active INTO v_ps_active
  FROM public.problem_statements ps
  WHERE ps.id = p_problem_statement_id
    AND ps.event_id = p_event_id;

  IF NOT FOUND OR v_ps_active IS DISTINCT FROM TRUE THEN
    RAISE EXCEPTION 'INVALID_PROBLEM_STATEMENT: Selected problem statement is inactive or invalid' USING ERRCODE = 'P0001';
  END IF;

  -- 5. Check duplicate normalized team name for this event
  v_normalized_team_name := LOWER(REGEXP_REPLACE(TRIM(p_team_name), '\s+', ' ', 'g'));
  IF EXISTS (
    SELECT 1 FROM public.teams t
    WHERE t.event_id = p_event_id
      AND LOWER(REGEXP_REPLACE(TRIM(t.team_name), '\s+', ' ', 'g')) = v_normalized_team_name
  ) THEN
    RAISE EXCEPTION 'DUPLICATE_TEAM_NAME: A team with this name is already registered' USING ERRCODE = '23505';
  END IF;

  -- 6. Normalize email and check duplicate registration for this event
  v_normalized_email := LOWER(TRIM(p_team_lead_email));
  IF EXISTS (
    SELECT 1 FROM public.teams t
    WHERE t.event_id = p_event_id
      AND t.team_lead_email = v_normalized_email
  ) THEN
    RAISE EXCEPTION 'DUPLICATE_EMAIL: A team is already registered with this team leader email' USING ERRCODE = '23505';
  END IF;

  -- 6. Generate concurrency-safe sequential public Team ID (AG101, AG102, ...)
  v_generated_team_id := 'AG' || nextval('public.agentathon_team_id_seq')::TEXT;

  -- 7. Insert team
  INSERT INTO public.teams (
    id,
    team_id,
    event_id,
    team_name,
    team_lead_name,
    team_lead_email,
    team_lead_phone,
    alternate_mobile_number,
    college_name,
    team_head_department,
    team_size,
    status,
    payment_status,
    idempotency_key
  ) VALUES (
    p_internal_team_uuid,
    v_generated_team_id,
    p_event_id,
    TRIM(p_team_name),
    TRIM(p_team_lead_name),
    v_normalized_email,
    TRIM(p_team_lead_phone),
    TRIM(p_alternate_mobile_number),
    TRIM(p_college_name),
    COALESCE(TRIM(p_team_head_department), ''),
    v_team_size,
    'PENDING',
    'PENDING_VERIFICATION',
    NULLIF(TRIM(p_idempotency_key), '')
  );

  -- 8. Insert additional team members
  IF p_member_names IS NOT NULL THEN
    FOREACH v_member IN ARRAY p_member_names LOOP
      IF CHAR_LENGTH(TRIM(v_member)) > 0 THEN
        INSERT INTO public.team_members (team_id, member_name, member_order)
        VALUES (p_internal_team_uuid, TRIM(v_member), v_idx);
        v_idx := v_idx + 1;
      END IF;
    END LOOP;
  END IF;

  -- 9. Insert project submission
  INSERT INTO public.project_submissions (
    team_id,
    problem_statement_id,
    project_name,
    project_summary,
    github_repo_url,
    demo_video_url,
    live_demo_url,
    payment_screenshot_path,
    payment_screenshot_size,
    payment_screenshots,
    ppt_pdf_path,
    ppt_pdf_size
  ) VALUES (
    p_internal_team_uuid,
    p_problem_statement_id,
    TRIM(p_project_name),
    TRIM(p_project_summary),
    COALESCE(TRIM(p_github_repo_url), ''),
    COALESCE(TRIM(p_demo_video_url), ''),
    COALESCE(TRIM(p_live_demo_url), ''),
    p_payment_screenshot_path,
    p_payment_screenshot_size,
    COALESCE(p_payment_screenshots, '[]'::jsonb),
    p_ppt_pdf_path,
    p_ppt_pdf_size
  );

  -- 10. Queue submission confirmation email atomically
  INSERT INTO public.email_logs (
    team_id,
    recipient_email,
    email_type,
    subject,
    payload,
    status,
    idempotency_key
  ) VALUES (
    p_internal_team_uuid,
    v_normalized_email,
    'SUBMISSION_CONFIRMATION',
    'Agentathon – Submission Received | ' || v_generated_team_id,
    jsonb_build_object(
      'teamId', v_generated_team_id,
      'teamName', TRIM(p_team_name),
      'teamLeadName', TRIM(p_team_lead_name),
      'projectName', TRIM(p_project_name),
      'submissionStatus', 'PENDING',
      'paymentStatus', 'PENDING_VERIFICATION'
    ),
    'QUEUED',
    'submission:' || p_internal_team_uuid::TEXT
  );

  RETURN QUERY SELECT
    p_internal_team_uuid,
    v_generated_team_id,
    'PENDING'::TEXT,
    'PENDING_VERIFICATION'::TEXT,
    TRIM(p_team_name),
    TRIM(p_project_name),
    v_normalized_email,
    FALSE;
END;
$$;

-- -----------------------------------------------------------------------------
-- 2. Atomic Admin Payment Status Update + Audit Log
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_update_payment_status(
  p_team_uuid UUID,
  p_admin_id UUID,
  p_new_payment_status TEXT,
  p_notes TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS public.teams
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team public.teams%ROWTYPE;
  v_prev_payment TEXT;
BEGIN
  IF p_new_payment_status NOT IN ('VERIFIED', 'INVALID') THEN
    RAISE EXCEPTION 'INVALID_PAYMENT_STATUS: Must be VERIFIED or INVALID' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_team
  FROM public.teams
  WHERE id = p_team_uuid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'TEAM_NOT_FOUND: Team does not exist' USING ERRCODE = 'P0002';
  END IF;

  IF v_team.status <> 'PENDING' THEN
    RAISE EXCEPTION 'TERMINAL_STATUS_CONFLICT: Cannot modify payment after team is %', v_team.status USING ERRCODE = 'P0001';
  END IF;

  IF v_team.payment_status = p_new_payment_status THEN
    RAISE EXCEPTION 'DUPLICATE_PAYMENT_DECISION: Payment is already %', p_new_payment_status USING ERRCODE = 'P0001';
  END IF;

  v_prev_payment := v_team.payment_status;

  UPDATE public.teams
  SET
    payment_status = p_new_payment_status,
    admin_notes = COALESCE(NULLIF(TRIM(p_notes), ''), admin_notes),
    reviewed_by = p_admin_id,
    reviewed_at = NOW()
  WHERE id = p_team_uuid
  RETURNING * INTO v_team;

  INSERT INTO public.audit_logs (
    admin_id,
    team_id,
    action,
    previous_value,
    new_value,
    metadata
  ) VALUES (
    p_admin_id,
    p_team_uuid,
    CASE WHEN p_new_payment_status = 'VERIFIED' THEN 'PAYMENT_VERIFIED' ELSE 'PAYMENT_INVALIDATED' END,
    jsonb_build_object('payment_status', v_prev_payment),
    jsonb_build_object('payment_status', p_new_payment_status),
    COALESCE(p_metadata, '{}'::jsonb)
  );

  RETURN v_team;
END;
$$;

-- -----------------------------------------------------------------------------
-- 3. Atomic Admin Team Approval + Audit Log + Email Queue
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_approve_team(
  p_team_uuid UUID,
  p_admin_id UUID,
  p_notes TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS public.teams
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team public.teams%ROWTYPE;
  v_project_name TEXT;
BEGIN
  SELECT * INTO v_team
  FROM public.teams
  WHERE id = p_team_uuid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'TEAM_NOT_FOUND: Team does not exist' USING ERRCODE = 'P0002';
  END IF;

  IF v_team.status <> 'PENDING' THEN
    RAISE EXCEPTION 'TERMINAL_STATUS_CONFLICT: Team has already been %', v_team.status USING ERRCODE = 'P0001';
  END IF;

  IF v_team.payment_status <> 'VERIFIED' THEN
    RAISE EXCEPTION 'PAYMENT_NOT_VERIFIED: Team cannot be approved until payment is verified' USING ERRCODE = 'P0001';
  END IF;

  SELECT ps.project_name INTO v_project_name
  FROM public.project_submissions ps
  WHERE ps.team_id = p_team_uuid;

  UPDATE public.teams
  SET
    status = 'APPROVED',
    reviewed_by = p_admin_id,
    reviewed_at = NOW(),
    admin_notes = COALESCE(NULLIF(TRIM(p_notes), ''), admin_notes)
  WHERE id = p_team_uuid
  RETURNING * INTO v_team;

  INSERT INTO public.audit_logs (
    admin_id,
    team_id,
    action,
    previous_value,
    new_value,
    metadata
  ) VALUES (
    p_admin_id,
    p_team_uuid,
    'TEAM_APPROVED',
    jsonb_build_object('status', 'PENDING'),
    jsonb_build_object('status', 'APPROVED'),
    COALESCE(p_metadata, '{}'::jsonb)
  );

  -- Internal admin_notes are strictly excluded from participant email payload
  INSERT INTO public.email_logs (
    team_id,
    recipient_email,
    email_type,
    subject,
    payload,
    status,
    idempotency_key
  ) VALUES (
    p_team_uuid,
    v_team.team_lead_email,
    'TEAM_APPROVED',
    'Congratulations! Your Team Has Been Selected for Agentathon | ' || v_team.team_id,
    jsonb_build_object(
      'teamId', v_team.team_id,
      'teamName', v_team.team_name,
      'teamLeadName', v_team.team_lead_name,
      'projectName', COALESCE(v_project_name, '')
    ),
    'QUEUED',
    'decision:' || p_team_uuid::TEXT || ':APPROVED'
  );

  RETURN v_team;
END;
$$;

-- -----------------------------------------------------------------------------
-- 4. Atomic Admin Team Rejection + Audit Log + Email Queue
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_reject_team(
  p_team_uuid UUID,
  p_admin_id UUID,
  p_rejection_reason TEXT,
  p_notes TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS public.teams
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team public.teams%ROWTYPE;
  v_project_name TEXT;
  v_clean_reason TEXT;
BEGIN
  v_clean_reason := TRIM(COALESCE(p_rejection_reason, ''));
  IF CHAR_LENGTH(v_clean_reason) < 5 THEN
    RAISE EXCEPTION 'REJECTION_REASON_REQUIRED: A valid rejection reason (at least 5 characters) is required' USING ERRCODE = 'P0001';
  END IF;

  SELECT * INTO v_team
  FROM public.teams
  WHERE id = p_team_uuid
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'TEAM_NOT_FOUND: Team does not exist' USING ERRCODE = 'P0002';
  END IF;

  IF v_team.status <> 'PENDING' THEN
    RAISE EXCEPTION 'TERMINAL_STATUS_CONFLICT: Team has already been %', v_team.status USING ERRCODE = 'P0001';
  END IF;

  SELECT ps.project_name INTO v_project_name
  FROM public.project_submissions ps
  WHERE ps.team_id = p_team_uuid;

  UPDATE public.teams
  SET
    status = 'REJECTED',
    rejection_reason = v_clean_reason,
    reviewed_by = p_admin_id,
    reviewed_at = NOW(),
    admin_notes = COALESCE(NULLIF(TRIM(p_notes), ''), admin_notes)
  WHERE id = p_team_uuid
  RETURNING * INTO v_team;

  INSERT INTO public.audit_logs (
    admin_id,
    team_id,
    action,
    previous_value,
    new_value,
    metadata
  ) VALUES (
    p_admin_id,
    p_team_uuid,
    'TEAM_REJECTED',
    jsonb_build_object('status', 'PENDING'),
    jsonb_build_object('status', 'REJECTED', 'rejection_reason', v_clean_reason),
    COALESCE(p_metadata, '{}'::jsonb)
  );

  -- Internal admin_notes are strictly excluded from participant email payload
  INSERT INTO public.email_logs (
    team_id,
    recipient_email,
    email_type,
    subject,
    payload,
    status,
    idempotency_key
  ) VALUES (
    p_team_uuid,
    v_team.team_lead_email,
    'TEAM_REJECTED',
    'Agentathon – Submission Status Update | ' || v_team.team_id,
    jsonb_build_object(
      'teamId', v_team.team_id,
      'teamName', v_team.team_name,
      'teamLeadName', v_team.team_lead_name,
      'projectName', COALESCE(v_project_name, ''),
      'rejectionReason', v_clean_reason
    ),
    'QUEUED',
    'decision:' || p_team_uuid::TEXT || ':REJECTED'
  );

  RETURN v_team;
END;
$$;

-- -----------------------------------------------------------------------------
-- 5. Safe Multi-Worker Email Job Claiming (FOR UPDATE SKIP LOCKED)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.claim_pending_emails(
  p_batch_size INTEGER DEFAULT 10,
  p_max_retries INTEGER DEFAULT 3
)
RETURNS SETOF public.email_logs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Recover stale PROCESSING jobs older than 5 minutes back to QUEUED
  UPDATE public.email_logs
  SET status = 'QUEUED'
  WHERE status = 'PROCESSING'
    AND updated_at < NOW() - INTERVAL '5 minutes';

  RETURN QUERY
  WITH claimed AS (
    SELECT e.id
    FROM public.email_logs e
    WHERE e.status = 'QUEUED'
      AND e.attempt_count < p_max_retries
      AND e.next_retry_at <= NOW()
    ORDER BY e.created_at ASC
    LIMIT GREATEST(1, LEAST(p_batch_size, 50))
    FOR UPDATE SKIP LOCKED
  )
  UPDATE public.email_logs e
  SET
    status = 'PROCESSING',
    attempt_count = e.attempt_count + 1,
    updated_at = NOW()
  FROM claimed
  WHERE e.id = claimed.id
  RETURNING e.*;
END;
$$;

-- -----------------------------------------------------------------------------
-- 6. Real-Time Admin Dashboard Statistics
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats(
  p_event_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'totalRegisteredTeams', COALESCE((SELECT COUNT(*) FROM public.teams WHERE p_event_id IS NULL OR event_id = p_event_id), 0),
    'totalParticipants', COALESCE((SELECT SUM(team_size) FROM public.teams WHERE p_event_id IS NULL OR event_id = p_event_id), 0),
    'pendingReview', COALESCE((SELECT COUNT(*) FROM public.teams WHERE status = 'PENDING' AND (p_event_id IS NULL OR event_id = p_event_id)), 0),
    'approvedTeams', COALESCE((SELECT COUNT(*) FROM public.teams WHERE status = 'APPROVED' AND (p_event_id IS NULL OR event_id = p_event_id)), 0),
    'rejectedTeams', COALESCE((SELECT COUNT(*) FROM public.teams WHERE status = 'REJECTED' AND (p_event_id IS NULL OR event_id = p_event_id)), 0),
    'paymentsPendingVerification', COALESCE((SELECT COUNT(*) FROM public.teams WHERE payment_status = 'PENDING_VERIFICATION' AND (p_event_id IS NULL OR event_id = p_event_id)), 0),
    'verifiedPayments', COALESCE((SELECT COUNT(*) FROM public.teams WHERE payment_status = 'VERIFIED' AND (p_event_id IS NULL OR event_id = p_event_id)), 0),
    'invalidPayments', COALESCE((SELECT COUNT(*) FROM public.teams WHERE payment_status = 'INVALID' AND (p_event_id IS NULL OR event_id = p_event_id)), 0),
    'failedEmailNotifications', COALESCE((
      SELECT COUNT(*)
      FROM public.email_logs el
      JOIN public.teams t ON t.id = el.team_id
      WHERE el.status = 'FAILED'
        AND (p_event_id IS NULL OR t.event_id = p_event_id)
    ), 0)
  );
$$;

-- Restrict privileged RPC execution to service_role only
REVOKE ALL ON FUNCTION public.register_team_submission(UUID, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT[], UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, JSONB, TEXT, INTEGER, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_update_payment_status(UUID, UUID, TEXT, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_approve_team(UUID, UUID, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_reject_team(UUID, UUID, TEXT, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.claim_pending_emails(INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.get_admin_dashboard_stats(UUID) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.register_team_submission(UUID, UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT[], UUID, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, INTEGER, JSONB, TEXT, INTEGER, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_update_payment_status(UUID, UUID, TEXT, TEXT, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_approve_team(UUID, UUID, TEXT, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_reject_team(UUID, UUID, TEXT, TEXT, JSONB) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_pending_emails(INTEGER, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_admin_dashboard_stats(UUID) TO service_role;
