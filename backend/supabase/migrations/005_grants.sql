-- =============================================================================
-- Agentathon Full-Stack Implementation — Explicit Role Grants (005)
-- =============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Backend privileged role (bypasses RLS, needs explicit table & sequence grants)
GRANT ALL PRIVILEGES ON TABLE
  public.events,
  public.problem_statements,
  public.admin_profiles,
  public.teams,
  public.team_members,
  public.project_submissions,
  public.email_logs,
  public.audit_logs
TO service_role;

GRANT USAGE, SELECT ON SEQUENCE public.agentathon_team_id_seq TO service_role;

-- Public read-only access for event config & active problem statements (gated by RLS)
GRANT SELECT ON TABLE public.events, public.problem_statements TO anon, authenticated;

-- Ensure anonymous role has zero privileges on participant, admin, email, or audit tables
REVOKE ALL ON TABLE
  public.admin_profiles,
  public.teams,
  public.team_members,
  public.project_submissions,
  public.email_logs,
  public.audit_logs
FROM anon;

-- Authenticated active admins can read operational tables (strictly gated by RLS is_active_admin())
GRANT SELECT ON TABLE
  public.admin_profiles,
  public.teams,
  public.team_members,
  public.project_submissions,
  public.email_logs,
  public.audit_logs
TO authenticated;
