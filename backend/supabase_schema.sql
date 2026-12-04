-- ==============================================================================
-- VYUGAM AI HACKATHON 2026: COMPLETE POSTGRESQL SUPABASE SCHEMA (11 TABLES)
-- Run this script in the Supabase SQL Editor:
-- https://supabase.com/dashboard/project/hkdbxkoydrclzzhjmumc/sql/new
-- ==============================================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'evaluator', 'admin')),
  college TEXT DEFAULT 'Sri Eshwar College of Engineering',
  department TEXT DEFAULT 'Computer Science & Engineering',
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email_lower ON public.users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users (role);

-- 2. INNOVATION SECTORS TABLE (9 Official Sectors)
CREATE TABLE IF NOT EXISTS public.innovation_sectors (
  id TEXT PRIMARY KEY,
  track_num TEXT NOT NULL,
  name TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  focus TEXT NOT NULL,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PROBLEM STATEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.problem_statements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  domain_bucket TEXT NOT NULL,
  organization TEXT NOT NULL,
  description TEXT NOT NULL,
  desired_outcome TEXT NOT NULL,
  complexity TEXT NOT NULL,
  dataset_url TEXT,
  submissions_count INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ps_cat ON public.problem_statements (category);
CREATE INDEX IF NOT EXISTS idx_ps_dom ON public.problem_statements (domain_bucket);
CREATE INDEX IF NOT EXISTS idx_ps_active ON public.problem_statements (is_active);

-- 4. TEAMS TABLE
CREATE TABLE IF NOT EXISTS public.teams (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  leader_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  college TEXT NOT NULL,
  track TEXT NOT NULL,
  problem_statement_id TEXT REFERENCES public.problem_statements(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'forming' CHECK (status IN ('forming', 'submitted', 'shortlisted', 'finalist', 'winner')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_teams_ps ON public.teams (problem_statement_id);
CREATE INDEX IF NOT EXISTS idx_teams_leader ON public.teams (leader_id);

-- 5. TEAM MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.team_members (
  id TEXT PRIMARY KEY,
  team_id TEXT REFERENCES public.teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role_in_team TEXT NOT NULL,
  gender TEXT NOT NULL,
  college_id_no TEXT,
  year_of_study TEXT,
  avatar_id TEXT NOT NULL DEFAULT 'initial'
);

ALTER TABLE public.team_members
  ADD COLUMN IF NOT EXISTS avatar_id TEXT NOT NULL DEFAULT 'initial';

CREATE INDEX IF NOT EXISTS idx_members_team ON public.team_members (team_id);
CREATE INDEX IF NOT EXISTS idx_members_email_lower ON public.team_members (LOWER(email));

-- 6. SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.submissions (
  id TEXT PRIMARY KEY,
  team_id TEXT UNIQUE REFERENCES public.teams(id) ON DELETE CASCADE,
  problem_statement_id TEXT REFERENCES public.problem_statements(id) ON DELETE SET NULL,
  idea_title TEXT NOT NULL,
  executive_summary TEXT NOT NULL,
  proposed_solution TEXT NOT NULL,
  tech_stack TEXT NOT NULL,
  ppt_url TEXT,
  github_url TEXT,
  demo_video_url TEXT,
  status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_review', 'shortlisted', 'rejected', 'winner')),
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sub_ps ON public.submissions (problem_statement_id);
CREATE INDEX IF NOT EXISTS idx_sub_team ON public.submissions (team_id);

-- 7. EVALUATIONS TABLE
CREATE TABLE IF NOT EXISTS public.evaluations (
  id TEXT PRIMARY KEY,
  submission_id TEXT REFERENCES public.submissions(id) ON DELETE CASCADE,
  evaluator_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
  innovation_score INTEGER NOT NULL CHECK (innovation_score >= 0 AND innovation_score <= 20),
  technical_score INTEGER NOT NULL CHECK (technical_score >= 0 AND technical_score <= 20),
  feasibility_score INTEGER NOT NULL CHECK (feasibility_score >= 0 AND feasibility_score <= 20),
  ui_ux_score INTEGER NOT NULL CHECK (ui_ux_score >= 0 AND ui_ux_score <= 20),
  presentation_score INTEGER NOT NULL CHECK (presentation_score >= 0 AND presentation_score <= 20),
  total_score INTEGER NOT NULL CHECK (total_score >= 0 AND total_score <= 100),
  comments TEXT,
  decision TEXT NOT NULL CHECK (decision IN ('Shortlist', 'Reject', 'Under Review')),
  evaluated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_eval_sub ON public.evaluations (submission_id);
CREATE INDEX IF NOT EXISTS idx_eval_evaluator ON public.evaluations (evaluator_id);

-- 8. ANNOUNCEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  is_banner INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. CONTACT MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. PASSWORD RESETS TABLE
CREATE TABLE IF NOT EXISTS public.password_resets (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  otp TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pw_reset_email ON public.password_resets (email);

-- 11. HACKATHON SETTINGS TABLE (Live Stats & Phase Controls)
CREATE TABLE IF NOT EXISTS public.hackathon_settings (
  id TEXT PRIMARY KEY,
  prize_pool TEXT NOT NULL DEFAULT '0',
  problems_released BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- DATA API GRANTS & ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon, authenticated;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.innovation_sectors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problem_statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_resets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hackathon_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow all users" ON public.users;
DROP POLICY IF EXISTS "Allow all innovation_sectors" ON public.innovation_sectors;
DROP POLICY IF EXISTS "Allow all problem_statements" ON public.problem_statements;
DROP POLICY IF EXISTS "Allow all teams" ON public.teams;
DROP POLICY IF EXISTS "Allow all team_members" ON public.team_members;
DROP POLICY IF EXISTS "Allow all submissions" ON public.submissions;
DROP POLICY IF EXISTS "Allow all evaluations" ON public.evaluations;
DROP POLICY IF EXISTS "Allow all announcements" ON public.announcements;
DROP POLICY IF EXISTS "Allow all contact_messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Allow all password_resets" ON public.password_resets;
DROP POLICY IF EXISTS "Allow all hackathon_settings" ON public.hackathon_settings;

CREATE POLICY "Allow all users" ON public.users FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all innovation_sectors" ON public.innovation_sectors FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all problem_statements" ON public.problem_statements FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all teams" ON public.teams FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all team_members" ON public.team_members FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all submissions" ON public.submissions FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all evaluations" ON public.evaluations FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all announcements" ON public.announcements FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all contact_messages" ON public.contact_messages FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all password_resets" ON public.password_resets FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Allow all hackathon_settings" ON public.hackathon_settings FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- ==============================================================================
-- INITIAL BASELINE DATA (Live counters start at 0 until updated in DB)
-- ==============================================================================

-- 1. HACKATHON SETTINGS (Update prize_pool / problems_released directly in DB)
INSERT INTO public.hackathon_settings (id, prize_pool, problems_released) VALUES
('default', '0', FALSE)
ON CONFLICT (id) DO NOTHING;

-- 2. INNOVATION SECTORS (9 Official Sectors)
INSERT INTO public.innovation_sectors (id, track_num, name, category, focus, image_url, is_active, sort_order) VALUES
('industry', 'TRACK 01', 'Industry', 'INDUSTRY 4.0', 'Smart factories, AI predictive maintenance, digital twins & industrial process automation.', '/sectors/sector01_industry.jpg', TRUE, 1),
('healthcare', 'TRACK 02', 'Healthcare', 'HEALTHCARE & MEDTECH', 'AI clinical diagnostics, medical imaging, precision health monitoring & patient care systems.', '/sectors/sector02_healthcare.jpg', TRUE, 2),
('agriculture', 'TRACK 03', 'Agriculture', 'AGRITECH', 'Precision crop analytics, smart irrigation, yield forecasting & automated farm intelligence.', '/sectors/sector03_agriculture.jpg', TRUE, 3),
('automobile', 'TRACK 04', 'Automobile', 'AUTOMOTIVE & EV', 'Autonomous mobility, EV battery intelligence, ADAS safety & connected vehicle telemetry.', '/sectors/sector04_automobile.jpg', TRUE, 4),
('robotics-drones', 'TRACK 05', 'Robotics and Drones', 'AUTONOMOUS SYSTEMS', 'Autonomous UAV navigation, drone swarms, intelligent manipulators & field robotics.', '/sectors/sector05_robotics_drones.jpg', TRUE, 5),
('fintech', 'TRACK 06', 'FinTech', 'FINANCIAL TECHNOLOGY', 'AI fraud detection, algorithmic risk modeling, smart digital payments & financial inclusion.', '/sectors/sector06_fintech.jpg', TRUE, 6),
('edtech', 'TRACK 07', 'EdTech', 'EDUCATION TECHNOLOGY', 'Adaptive AI tutoring, personalized learning analytics, skill assessment & interactive labs.', '/sectors/sector07_edtech.jpg', TRUE, 7),
('smart-city', 'TRACK 08', 'Smart City', 'URBAN INTELLIGENCE', 'Intelligent traffic optimization, smart energy grids, waste management & civic safety.', '/sectors/sector08_smart_city.jpg', TRUE, 8),
('iot', 'TRACK 09', 'IoT', 'EDGE & SENSORS', 'Connected edge sensor meshes, TinyML embedded hardware, low-power telemetry & automation.', '/sectors/sector09_iot.jpg', TRUE, 9)
ON CONFLICT (id) DO UPDATE SET
  track_num = EXCLUDED.track_num,
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  focus = EXCLUDED.focus,
  image_url = EXCLUDED.image_url,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;

-- 3. ADMIN & EVALUATOR ACCOUNTS (0 student users so Student Innovators starts at 0)
INSERT INTO public.users (id, name, email, password, role, college, department, phone) VALUES
('user-admin-01', 'Dr. A. R. Sharma (Hackathon Chair)', 'admin@sece.ac.in', '$2b$10$mRa4eiza0MS9S3Yv96WxY.eLjsSLr2h6FR3yxRnmi6OZDfT0JQBBy', 'admin', 'Sri Eshwar College of Engineering', 'AI & Data Science Department', '+91 98765 43210'),
('user-eval-01', 'Prof. Meera Nair (AI Expert)', 'meera.evaluator@sece.ac.in', '$2b$10$YcrnySQPvvkk.DT92wpAa.gXt4OAl2vPC2ocpJAdI2LbNd.AqPX.y', 'evaluator', 'Sri Eshwar College of Engineering', 'Department of Computer Science', '+91 98765 11223'),
('user-eval-02', 'Dr. Rajesh Kumar (Cybersecurity Lead)', 'rajesh.evaluator@sece.ac.in', '$2b$10$kl8eGd7iIoLrUz0otc/eJ.duy5DJSpmMt76NTIX1ROguZnw29i/jC', 'evaluator', 'Sri Eshwar College of Engineering', 'Cybersecurity Wing', '+91 98765 44332')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  password = EXCLUDED.password,
  role = EXCLUDED.role,
  college = EXCLUDED.college,
  department = EXCLUDED.department,
  phone = EXCLUDED.phone;

-- 4. REGISTRATION BANNER ANNOUNCEMENT
INSERT INTO public.announcements (id, title, message, category, is_banner) VALUES
('ann-1', 'Vyugam AI Hackathon 2026 Registration Now Live', 'Register your teams of 4 members by October 25, 2026.', 'Urgent', 1)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  message = EXCLUDED.message,
  category = EXCLUDED.category,
  is_banner = EXCLUDED.is_banner;

-- ==============================================================================
-- REFRESH POSTGRESQL ROW ESTIMATES
-- ==============================================================================
ANALYZE public.users;
ANALYZE public.innovation_sectors;
ANALYZE public.problem_statements;
ANALYZE public.teams;
ANALYZE public.team_members;
ANALYZE public.submissions;
ANALYZE public.evaluations;
ANALYZE public.announcements;
ANALYZE public.contact_messages;
ANALYZE public.password_resets;
ANALYZE public.hackathon_settings;
