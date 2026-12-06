-- =============================================================================
-- Agentathon Full-Stack Implementation — Row Level Security Policies (002)
-- =============================================================================

-- Enable RLS on every table
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problem_statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper to verify an authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE id = auth.uid()
      AND is_active = TRUE
  );
$$;

-- Public read-only access for open event configuration
DROP POLICY IF EXISTS "Public can read events" ON public.events;
CREATE POLICY "Public can read events"
  ON public.events
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

-- Public read-only access for active problem statements
DROP POLICY IF EXISTS "Public can read active problem statements" ON public.problem_statements;
CREATE POLICY "Public can read active problem statements"
  ON public.problem_statements
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

-- Authenticated admins can read their own profile
DROP POLICY IF EXISTS "Admins can read own profile" ON public.admin_profiles;
CREATE POLICY "Admins can read own profile"
  ON public.admin_profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND is_active = TRUE);

-- Authenticated active admins can read operational tables via RLS if queried with user JWT;
-- Anonymous (anon) role has ZERO access to participant data, email logs, audit logs, or admin profiles.
DROP POLICY IF EXISTS "Active admins can read teams" ON public.teams;
CREATE POLICY "Active admins can read teams"
  ON public.teams
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Active admins can read team members" ON public.team_members;
CREATE POLICY "Active admins can read team members"
  ON public.team_members
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Active admins can read project submissions" ON public.project_submissions;
CREATE POLICY "Active admins can read project submissions"
  ON public.project_submissions
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Active admins can read email logs" ON public.email_logs;
CREATE POLICY "Active admins can read email logs"
  ON public.email_logs
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

DROP POLICY IF EXISTS "Active admins can read audit logs" ON public.audit_logs;
CREATE POLICY "Active admins can read audit logs"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (public.is_active_admin());

-- Restrict RPC execution from anonymous/public roles where privileged
REVOKE ALL ON FUNCTION public.is_active_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_admin() TO authenticated;
