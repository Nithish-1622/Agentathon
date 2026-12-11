-- =============================================================================
-- Agentathon 2027 — Idempotent Event & Problem Statements Seed
-- =============================================================================

DO $$
DECLARE
  v_event_id UUID := '11111111-1111-4111-8111-111111111111';
BEGIN
  INSERT INTO public.events (
    id,
    name,
    description,
    registration_fee,
    currency,
    payment_gateway_url,
    min_team_size,
    max_team_size,
    registration_deadline,
    is_registration_open,
    optional_fields
  ) VALUES (
    v_event_id,
    'AI Agentathon 2027',
    'Build autonomous, tool-using AI agents for real-world software and hardware challenges at Sri Eshwar College of Engineering.',
    400,
    'INR',
    'https://www.theticket9.com/event/thiran-2027',
    3,
    5,
    '2027-01-11T23:59:59+05:30',
    TRUE,
    '{
      "githubRepoUrl": false,
      "demoVideoUrl": true,
      "liveDemoUrl": false,
      "paymentScreenshot": false,
      "projectPpt": false
    }'::jsonb
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.problem_statements (id, event_id, title, description, is_active, display_order)
  VALUES
    (
      '21111111-1111-4111-8111-111111111101',
      v_event_id,
      'PS-01: ClaimX – The Autonomous Healthcare Claims Intelligence Network',
      'Check hospital claims against policy terms, flag missing evidence and draft appeals for rejected claims.',
      TRUE,
      1
    ),
    (
      '21111111-1111-4111-8111-111111111102',
      v_event_id,
      'PS-02: FinShield – The AI-Powered Financial Crime Investigation Network',
      'Trace suspicious transfers across linked accounts and prepare a case file for a compliance officer.',
      TRUE,
      2
    ),
    (
      '21111111-1111-4111-8111-111111111103',
      v_event_id,
      'PS-03: SupplyStorm – The Intelligent Supply Chain Command Centre',
      'Predict which products a disruption will affect and compare backup suppliers and shipping routes.',
      TRUE,
      3
    ),
    (
      '21111111-1111-4111-8111-111111111104',
      v_event_id,
      'PS-04: ReguLens – The Autonomous Regulatory Intelligence Network',
      'Turn regulatory changes into a list of policy gaps, assigned tasks and deadlines.',
      TRUE,
      4
    ),
    (
      '21111111-1111-4111-8111-111111111105',
      v_event_id,
      'PS-05: AgriVoice – The Multilingual Autonomous Farming Ecosystem',
      'Help farmers get crop advice, apply for benefits and file insurance claims by voice in Indian languages.',
      TRUE,
      5
    ),
    (
      '21111111-1111-4111-8111-111111111106',
      v_event_id,
      'PS-06: GreenLedger – The Autonomous ESG and Carbon Intelligence Network',
      'Calculate emissions from bills and invoices and trace each reported figure to its source.',
      TRUE,
      6
    )
  ON CONFLICT (id) DO NOTHING;
END $$;
