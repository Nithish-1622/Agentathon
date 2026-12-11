-- =============================================================================
-- Agentathon Full-Stack Implementation — Update Team Size Limits (3 to 5) (009)
-- =============================================================================

UPDATE public.events
SET
  min_team_size = 3,
  max_team_size = 5
WHERE id = '11111111-1111-4111-8111-111111111111';
