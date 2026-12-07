-- =============================================================================
-- Agentathon Full-Stack Implementation — Per-Member Payment Screenshots (007)
-- =============================================================================

ALTER TABLE public.project_submissions
  ADD COLUMN IF NOT EXISTS payment_screenshots JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Backfill existing submissions that only have the legacy single screenshot column
UPDATE public.project_submissions ps
SET payment_screenshots = jsonb_build_array(
  jsonb_build_object(
    'memberName', t.team_lead_name,
    'isLead', true,
    'memberOrder', 0,
    'path', ps.payment_screenshot_path,
    'size', ps.payment_screenshot_size
  )
)
FROM public.teams t
WHERE ps.team_id = t.id
  AND jsonb_array_length(ps.payment_screenshots) = 0;

-- Drop old 21-argument signature from 006_add_team_head_department.sql
DROP FUNCTION IF EXISTS public.register_team_submission(
  UUID,
  UUID,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT[],
  UUID,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  INTEGER,
  TEXT,
  INTEGER,
  TEXT
);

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

  -- 5. Normalize email and check duplicate registration for this event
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

REVOKE ALL ON FUNCTION public.register_team_submission(
  UUID,
  UUID,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT[],
  UUID,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  INTEGER,
  JSONB,
  TEXT,
  INTEGER,
  TEXT
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.register_team_submission(
  UUID,
  UUID,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT[],
  UUID,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  TEXT,
  INTEGER,
  JSONB,
  TEXT,
  INTEGER,
  TEXT
) TO service_role;
