export interface TrackItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  focusAreas: string[];
  deliverable: string;
  image: string;
  actionWord: string;
}

export interface TimelineItem {
  time: string;
  phase: string;
  title: string;
  description: string;
  icon: string;
}

export interface RuleCategory {
  title: string;
  code: string;
  items: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export const EVENT_INFO = {
  name: "AI AGENTATHON",
  year: "2026",
  fullTitle: "AI AGENTATHON 2026",
  date: "28th January, 2026",
  shortDate: "28 JAN 2026",
  format: "1-Day Intensive Sprint",
  duration: "08:30 AM – 05:30 PM IST",
  college: "Sri Eshwar College of Engineering",
  collegeShort: "SECE",
  campus: "Kinathukadavu, Coimbatore, Tamil Nadu",
  coordinates: "10.8273° N, 77.0604° E",
  teamSize: "2–3 Members",
  tagline: "ARCHITECT. ORCHESTRATE. DEPLOY.",
  heroQuote: "Intelligence is no longer a prompt — it is a system that acts.",
  registerHref: "/register",
  contact: {
    email: "agentathon@sece.ac.in",
    venue: "Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore",
    helpline: "SECE Innovation & AI Hub",
    responseNote: "Campus Desk & Coordinator Support Active",
  },
} as const;

export const TRACKS: TrackItem[] = [
  {
    id: "autonomous-agents",
    code: "TRK-01",
    title: "Autonomous Agents",
    subtitle: "Goal-Driven Reasoning & Tool Execution",
    description:
      "Build self-directed AI agents that plan multi-step trajectories, invoke external tools or APIs, maintain memory, and recover from failures without manual hand-holding.",
    focusAreas: ["Tool Calling & Sandbox Exec", "Long-Horizon Planning", "Self-Correction Loops"],
    deliverable: "Live agent handling an end-to-end real-world task with observable trace logs.",
    image: "/images/ai-domain.png",
    actionWord: "THINK!",
  },
  {
    id: "multi-agent-workflows",
    code: "TRK-02",
    title: "Multi-Agent Workflows",
    subtitle: "Orchestrated Swarms & Structured Handoffs",
    description:
      "Design collaborative agent teams—planners, researchers, critics, and executors—coordinating across shared state to solve complex campus, enterprise, or civic workflows.",
    focusAreas: ["Supervisor-Worker Topologies", "State & Context Passing", "Verification Guardrails"],
    deliverable: "Multi-role pipeline demonstrating clear delegation, conflict resolution, and reliability.",
    image: "/images/vibeathon.png",
    actionWord: "SYNC!",
  },
  {
    id: "agentic-ux-apps",
    code: "TRK-03",
    title: "Agentic UX & Apps",
    subtitle: "Human-in-the-Loop Interfaces & Copilots",
    description:
      "Craft transparent, responsive interfaces where humans steer autonomous systems—featuring streaming tool steps, approval checkpoints, generative UI, and trust indicators.",
    focusAreas: ["Human-in-the-Loop Controls", "Generative / Streaming UI", "Agent Observability"],
    deliverable: "Polished interactive web or mobile app that makes agent behavior legible and steerable.",
    image: "/images/uiux.png",
    actionWord: "SHIP!",
  },
];

export const TIMELINE: TimelineItem[] = [
  {
    time: "08:30 AM",
    phase: "CHECK-IN",
    title: "Gate Check-In & Squad Verification",
    description:
      "Verify student IDs at the Sri Eshwar College of Engineering registration desk, claim badges, and set up at your assigned bay.",
    icon: "🪪",
  },
  {
    time: "09:30 AM",
    phase: "BRIEFING",
    title: "Inauguration & Problem Statement Drop",
    description:
      "Opening address, track briefing, evaluation rubric walkthrough, and official release of the AI AGENTATHON 2026 challenge prompts.",
    icon: "⚡",
  },
  {
    time: "10:15 AM",
    phase: "SPRINT",
    title: "Build Sprint Begins",
    description:
      "Lock your architecture, spin up repos, wire agent workflows, and start rapid prototyping across all three tracks.",
    icon: "🚀",
  },
  {
    time: "01:00 PM",
    phase: "MENTORSHIP",
    title: "Working Lunch & Mentor Checkpoint",
    description:
      "Refuel while industry engineers and SECE faculty mentors review your agent loops, latency, and demo strategy.",
    icon: "🧭",
  },
  {
    time: "02:30 PM",
    phase: "EVALUATION",
    title: "Mid-Sprint Architecture Audit",
    description:
      "Quick technical sanity check on tool reliability, guardrails, and edge-case resilience before the final polish window.",
    icon: "🔍",
  },
  {
    time: "04:00 PM",
    phase: "FINALE",
    title: "Code Freeze & Live Jury Demos",
    description:
      "Push final commits and deliver live 5-minute agent demonstrations with real execution traces before the judging panel.",
    icon: "🎙️",
  },
  {
    time: "05:30 PM",
    phase: "AWARDS",
    title: "Valedictory & Champions Crowned",
    description:
      "Track spotlights, overall winners announcement, certificates, and closing ceremony at SECE.",
    icon: "🏆",
  },
];

export const JUDGES_AND_MENTORS = [
  {
    role: "Industry AI Architects",
    org: "Production Agent & LLM Builders",
    summary:
      "Practicing ML engineers and systems architects evaluating reasoning depth, tool reliability, and real-world readiness.",
    badge: "01",
    icon: "🧠",
  },
  {
    role: "SECE Faculty Panel",
    org: "Sri Eshwar College of Engineering",
    summary:
      "Department mentors and research leads advising teams on problem framing, evaluation rigor, and system scalability.",
    badge: "02",
    icon: "🎓",
  },
  {
    role: "Alumni & Product Leads",
    org: "Design & Full-Stack Practitioners",
    summary:
      "Experienced builders helping teams sharpen human-in-the-loop UX, failure recovery, and crisp 5-minute live demos.",
    badge: "03",
    icon: "🛠️",
  },
];

export const RULES: RuleCategory[] = [
  {
    code: "01",
    title: "Eligibility",
    items: [
      "Open to college students with valid ID",
      "Cross-department & cross-college squads welcome",
      "Mandatory physical presence on 28th Jan 2026 at SECE",
    ],
  },
  {
    code: "02",
    title: "Squad Protocol",
    items: [
      "2 to 3 builders per team",
      "One designated squad lead at check-in",
      "Register under one primary competition track",
    ],
  },
  {
    code: "03",
    title: "Build & Submission",
    items: [
      "All core code built fresh during the 1-day sprint",
      "Public or jury-accessible GitHub repository required",
      "Live working agent demo + 5-minute jury pitch",
    ],
  },
  {
    code: "04",
    title: "Judging Rubric",
    items: [
      "Autonomy, planning & tool-use depth (30%)",
      "Engineering execution & reliability (30%)",
      "Real-world impact & Agentic UX (20%)",
      "Live demo clarity & Q&A (20%)",
    ],
  },
];

export const FAQS: FaqItem[] = [
  {
    q: "When and where is AI AGENTATHON 2026 taking place?",
    a: "AI AGENTATHON 2026 takes place on 28th January, 2026 as a focused 1-day sprint from 08:30 AM to 05:30 PM at Sri Eshwar College of Engineering, Kinathukadavu, Coimbatore.",
  },
  {
    q: "Who can participate and what is the team size?",
    a: "College students with a valid institution ID can participate in squads of 2 to 3 members. Cross-department and cross-college teams are welcome.",
  },
  {
    q: "What makes AI AGENTATHON different from a regular coding hackathon?",
    a: "Instead of static CRUD apps or single-prompt wrappers, teams must build genuine agentic systems—capable of planning, multi-step tool execution, multi-agent coordination, or steerable human-in-the-loop UX.",
  },
  {
    q: "Which frameworks, LLMs, or tools are allowed?",
    a: "You may use any open-source or commercial models and agent frameworks (LangGraph, CrewAI, AutoGen, Claude/Gemini/OpenAI SDKs, custom TypeScript/Python loops, MCP tools), provided the core workflow is built during the sprint.",
  },
  {
    q: "What should our squad bring on event day?",
    a: "Bring your laptops, chargers, extension cords if needed, and valid college ID cards. High-speed campus Wi-Fi, power outlets, and event refreshments will be arranged at SECE.",
  },
  {
    q: "How will projects be evaluated at the end of the day?",
    a: "Projects are judged through live demonstrations—pre-recorded videos alone are discouraged. Judges inspect actual agent execution, error handling, latency/UX, and your 5-minute pitch.",
  },
];

export const HIGHLIGHTS = [
  { metric: "28 JAN", label: "Event Date (2026)", detail: "Full-day campus sprint at SECE" },
  { metric: "03", label: "Agentic Tracks", detail: "Autonomous, Multi-Agent & UX" },
  { metric: "2–3", label: "Squad Size", detail: "Collaborative builder teams" },
  { metric: "09 HRS", label: "Build Window", detail: "From problem drop to live demo" },
];
