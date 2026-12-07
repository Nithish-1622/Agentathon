import type { ProblemStatement } from '../types';

export interface AgentathonProblem extends ProblemStatement {
  image: string;
}

export const AGENTATHON_PROBLEMS: AgentathonProblem[] = [
  {
    id: 'AIASW1',
    title: 'AI-Based Smart Allocation Engine for Internship & Skill Schemes',
    category: 'Software',
    domain_bucket: 'Software',
    organization: 'Sri Eshwar College of Engineering · Track SW-01',
    description:
      'Build an autonomous multi-agent matching engine that evaluates student skill graphs, academic transcripts, regional preferences, and role requirements to recommend optimal internship placements at scale while preventing bias and capacity bottlenecks.',
    desired_outcome:
      'A transparent, explainable AI allocation platform with automated skill-gap analysis, preference ranking, and real-time capacity balancing.',
    complexity: 'Hard',
    submissions_count: 0,
    is_active: 1,
    image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'AIASW2',
    title: 'Dual-Coding Clinical Interoperability API for EHR Systems',
    category: 'Software',
    domain_bucket: 'Software',
    organization: 'Sri Eshwar College of Engineering · Track SW-02',
    description:
      'Develop FHIR-compliant microservices and an AI semantic mapping agent that bridges standardized traditional morbidity terminologies with ICD-11 clinical codes inside Electronic Health Record workflows.',
    desired_outcome:
      'Production-ready REST/FHIR APIs, terminology validation UI, and automated dual-coding translation with audit logs.',
    complexity: 'Hard',
    submissions_count: 0,
    is_active: 1,
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'AIASW3',
    title: 'Automated Attribution & Risk Intelligence for Crypto Wallets',
    category: 'Software',
    domain_bucket: 'Software',
    organization: 'Sri Eshwar College of Engineering · Track SW-03',
    description:
      'Design an agentic blockchain forensics pipeline that clusters pseudonymous addresses, traces cross-chain bridge hops, correlates threat feeds, and generates court-ready attribution graphs for cybercrime investigators.',
    desired_outcome:
      'Interactive transaction graph explorer, automated entity risk scoring, and exportable forensic investigation reports.',
    complexity: 'Hard',
    submissions_count: 0,
    is_active: 1,
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'AIASW4',
    title: 'Edge-Ready Vision & Agentic Breed Classification for Livestock',
    category: 'Software',
    domain_bucket: 'Software',
    organization: 'Sri Eshwar College of Engineering · Track SW-04',
    description:
      'Create a lightweight computer-vision and advisory agent capable of identifying indigenous cattle and buffalo breeds from field photos in low-connectivity rural areas, providing instant lineage, nutrition, and vaccination guidance.',
    desired_outcome:
      'High-accuracy multi-breed classifier with offline-first mobile/web inference and vernacular voice/text advisory.',
    complexity: 'Medium',
    submissions_count: 0,
    is_active: 1,
    image: 'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'AIAHW1',
    title: 'Edge-AI Smart Farming Assistant for Pest & Micro-Irrigation',
    category: 'Hardware',
    domain_bucket: 'Hardware',
    organization: 'Sri Eshwar College of Engineering · Track HW-01',
    description:
      'Engineer a solar-assisted, ruggedized embedded node with multispectral/RGB camera, soil-moisture sensors, and an on-device tinyML + agent controller that detects early-stage crop pests and autonomously actuates drip-irrigation valves.',
    desired_outcome:
      'Working hardware prototype with on-device inference, LoRa/Wi-Fi telemetry dashboard, and automated solenoid valve actuation.',
    complexity: 'Hard',
    submissions_count: 0,
    is_active: 1,
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'AIAHW2',
    title: 'Privacy-Preserving Wearable Health Companion for Heatwaves',
    category: 'Hardware',
    domain_bucket: 'Hardware',
    organization: 'Sri Eshwar College of Engineering · Track HW-02',
    description:
      'Build a low-power wearable sensor band (skin temperature, HRV, SpO2, ambient heat-index) paired with an on-device anomaly-detection agent that warns outdoor workers and vulnerable citizens of impending heatstroke without streaming raw biometrics to the cloud.',
    desired_outcome:
      'Functional wearable prototype with haptic/buzzer heatstroke alerts, local edge inference, and SOS beacon capability.',
    complexity: 'Medium',
    submissions_count: 0,
    is_active: 1,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
  },
];
