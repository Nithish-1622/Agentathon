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
    4,
    '2027-01-11T23:59:59+05:30',
    TRUE,
    '{
      "githubRepoUrl": false,
      "demoVideoUrl": false,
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
      'AIASW1: AI-Based Smart Allocation Engine for Internship & Skill Schemes',
      'Build an autonomous multi-agent matching engine that evaluates student skill graphs, academic transcripts, regional preferences, and role requirements to recommend optimal internship placements at scale while preventing bias and capacity bottlenecks.',
      TRUE,
      1
    ),
    (
      '21111111-1111-4111-8111-111111111102',
      v_event_id,
      'AIASW2: Dual-Coding Clinical Interoperability API for EHR Systems',
      'Develop FHIR-compliant microservices and an AI semantic mapping agent that bridges standardized traditional morbidity terminologies with ICD-11 clinical codes inside Electronic Health Record workflows.',
      TRUE,
      2
    ),
    (
      '21111111-1111-4111-8111-111111111103',
      v_event_id,
      'AIASW3: Automated Attribution & Risk Intelligence for Crypto Wallets',
      'Design an agentic blockchain forensics pipeline that clusters pseudonymous addresses, traces cross-chain bridge hops, correlates threat feeds, and generates court-ready attribution graphs for cybercrime investigators.',
      TRUE,
      3
    ),
    (
      '21111111-1111-4111-8111-111111111104',
      v_event_id,
      'AIASW4: Edge-Ready Vision & Agentic Breed Classification for Livestock',
      'Create a lightweight computer-vision and advisory agent capable of identifying indigenous cattle and buffalo breeds from field photos in low-connectivity rural areas, providing instant lineage, nutrition, and vaccination guidance.',
      TRUE,
      4
    ),
    (
      '21111111-1111-4111-8111-111111111105',
      v_event_id,
      'AIAHW1: Edge-AI Smart Farming Assistant for Pest & Micro-Irrigation',
      'Engineer a solar-assisted, ruggedized embedded node with multispectral/RGB camera, soil-moisture sensors, and an on-device tinyML + agent controller that detects early-stage crop pests and autonomously actuates drip-irrigation valves.',
      TRUE,
      5
    ),
    (
      '21111111-1111-4111-8111-111111111106',
      v_event_id,
      'AIAHW2: Privacy-Preserving Wearable Health Companion for Heatwaves',
      'Build a low-power wearable sensor band (skin temperature, HRV, SpO2, ambient heat-index) paired with an on-device anomaly-detection agent that warns outdoor workers and vulnerable citizens of impending heatstroke without streaming raw biometrics to the cloud.',
      TRUE,
      6
    )
  ON CONFLICT (id) DO NOTHING;
END $$;
