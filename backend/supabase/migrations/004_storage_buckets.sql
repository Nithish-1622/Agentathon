-- =============================================================================
-- Agentathon Full-Stack Implementation — Private Storage Buckets (004)
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'payment-screenshots',
    'payment-screenshots',
    FALSE,
    1048576,
    ARRAY['image/jpeg', 'image/png']
  ),
  (
    'project-presentations',
    'project-presentations',
    FALSE,
    2097152,
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Ensure no public read policies exist on either private bucket
DROP POLICY IF EXISTS "Public read payment-screenshots" ON storage.objects;
DROP POLICY IF EXISTS "Public read project-presentations" ON storage.objects;

-- Only authenticated active admins (or service_role) can read objects directly via storage policies;
-- Primary access is via backend-generated short-lived signed URLs after JWT + admin profile check.
DROP POLICY IF EXISTS "Active admins can read payment-screenshots" ON storage.objects;
CREATE POLICY "Active admins can read payment-screenshots"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'payment-screenshots' AND public.is_active_admin());

DROP POLICY IF EXISTS "Active admins can read project-presentations" ON storage.objects;
CREATE POLICY "Active admins can read project-presentations"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'project-presentations' AND public.is_active_admin());
