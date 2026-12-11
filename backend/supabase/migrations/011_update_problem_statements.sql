-- =============================================================================
-- Agentathon Full-Stack Implementation — Update Problem Statements PS-01..PS-06 (011)
-- =============================================================================

INSERT INTO public.problem_statements (id, event_id, title, description, is_active, display_order)
VALUES
  (
    '21111111-1111-4111-8111-111111111101',
    '11111111-1111-4111-8111-111111111111',
    'PS-01: ClaimX – The Autonomous Healthcare Claims Intelligence Network',
    'Check hospital claims against policy terms, flag missing evidence and draft appeals for rejected claims.',
    TRUE,
    1
  ),
  (
    '21111111-1111-4111-8111-111111111102',
    '11111111-1111-4111-8111-111111111111',
    'PS-02: FinShield – The AI-Powered Financial Crime Investigation Network',
    'Trace suspicious transfers across linked accounts and prepare a case file for a compliance officer.',
    TRUE,
    2
  ),
  (
    '21111111-1111-4111-8111-111111111103',
    '11111111-1111-4111-8111-111111111111',
    'PS-03: SupplyStorm – The Intelligent Supply Chain Command Centre',
    'Predict which products a disruption will affect and compare backup suppliers and shipping routes.',
    TRUE,
    3
  ),
  (
    '21111111-1111-4111-8111-111111111104',
    '11111111-1111-4111-8111-111111111111',
    'PS-04: ReguLens – The Autonomous Regulatory Intelligence Network',
    'Turn regulatory changes into a list of policy gaps, assigned tasks and deadlines.',
    TRUE,
    4
  ),
  (
    '21111111-1111-4111-8111-111111111105',
    '11111111-1111-4111-8111-111111111111',
    'PS-05: AgriVoice – The Multilingual Autonomous Farming Ecosystem',
    'Help farmers get crop advice, apply for benefits and file insurance claims by voice in Indian languages.',
    TRUE,
    5
  ),
  (
    '21111111-1111-4111-8111-111111111106',
    '11111111-1111-4111-8111-111111111111',
    'PS-06: GreenLedger – The Autonomous ESG and Carbon Intelligence Network',
    'Calculate emissions from bills and invoices and trace each reported figure to its source.',
    TRUE,
    6
  )
ON CONFLICT (id) DO UPDATE
SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  is_active = TRUE,
  display_order = EXCLUDED.display_order;
