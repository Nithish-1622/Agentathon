import React, { useEffect, useState } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import ReadingMorphCard from '../ui/reading-morph-card';
import { submissionService } from '../../services/submissionService';
import { TiltCard } from '../ui/be-ui-tilt-card';
import { GlowDialog } from '../ui/glow-dialog';
import briefs from '../../data/problem-briefs.json';
import BlinkingAgentathonBanner from '../BlinkingAgentathonBanner';
import { HackathonStepsCarousel } from './HackathonStepsCarousel';
import { ParticleTextEffect, TEAM_PARTICLE_ITEMS } from '../ui/particle-text-effect';
import { PrizePodiumCards } from '../ui/prize-podium-cards';
import '../ui/prize-podium-cards.css';
import { TiltedGridHero, type TiltedGridImage } from '../ui/tilted-grid-hero';
import { TimelineCastle } from './TimelineCastle';

const specialAwards = [
  {
    title: 'Agentic Frontier',
    category: 'Best Innovation',
    description: 'Recognises the team presenting the most creative, original, and impactful solution through innovative thinking, technical excellence, intelligent agent capabilities, and practical real-world applications.',
  },
  {
    title: 'Synergy Supreme',
    category: 'Best Teamwork',
    description: 'Recognises the team demonstrating exceptional collaboration, coordination, effective role distribution, and seamless integration of multiple agents to achieve a common objective.',
  },
  {
    title: 'Venture Catalyst',
    category: 'Best Startup Pitch',
    description: 'Recognises the team presenting the strongest entrepreneurial vision through business model viability, market potential, scalability, customer value, and startup readiness.',
  },
] as const;

const sponsorPlaceholderImages: TiltedGridImage[] = Array.from({ length: 8 }, (_, index) => ({
  src: '/images/sponsor-placeholder.svg',
  alt: `Sponsor placeholder ${index + 1}`,
}));

const teamFormationRules: React.ReactNode[] = [
  <>
    Every team must have <span className="font-semibold text-gold-300">3 to 5 members</span>. Solo entries and
    teams of more than five are not encouraged.
  </>,
  <>
    Teams may include students from{' '}
    <span className="font-semibold text-gold-300">different departments and academic years</span>. Each
    participant must join <span className="font-semibold text-gold-300">one team only</span>.
  </>,
  <>
    Nominate <span className="font-semibold text-gold-300">one team lead</span> as the Single Point Of Contact (SPOC) for all official communication.

  </>,
];

const agenticGuidelines: React.ReactNode[] = [
  <>
    <span className="font-semibold text-gold-300">Atleast 10 Agents:</span> Architectures must
    orchestrate at least 10 distinct, autonomous agents collaborating with clear roles and handoffs.
  </>,
  <>
    <span className="font-semibold text-gold-300">External APIs &amp; Open Tools:</span> All API keys,

    LLM providers, open-source agent frameworks, MCP servers, and vector stores may be used with proper attribution. However, if any problem statement specifies required API keys, those must be used.
  </>,
  <>
    <span className="font-semibold text-gold-300">Verifiable Tool Execution:</span> Agents must
    perform real reasoning, memory coordination, and live tool calls, with no hardcoded or mocked
    outputs.
  </>,
  <>
    <span className="font-semibold text-gold-300">Original Code &amp; GitHub Commits:</span> All
    work must be original, with genuine, verifiable commits from at least two team members.
  </>,
  <>
    <span className="font-semibold text-gold-300">Feedback Phase (11 Jan – 23 Jan 2027):</span> A
    guided mentor feedback window runs from 11th January 2027 to 23rd January 2027 to refine your
    multi-agent system before the finale.
  </>,
];

export const AgentathonDetailsSection: React.FC = () => {
  const PRIZE_DIFFUSION: Record<
    1 | 2 | 3,
    {
      label: string;
      states: readonly { bg: string; fg: string }[];
    }
  > = {
    1: {
      label: 'FIRST PRIZE',
      states: [
        { bg: '#dcae26', fg: '#060a0e' },
        { bg: '#060a0e', fg: '#ffffff' },
        { bg: '#ffffff', fg: '#dcae26' },
      ],
    },
    2: {
      label: 'SECOND PRIZE',
      states: [
        { bg: '#c4c9d4', fg: '#060a0e' },
        { bg: '#060a0e', fg: '#ffffff' },
        { bg: '#ffffff', fg: '#8e96a6' },
      ],
    },
    3: {
      label: 'THIRD PRIZE',
      states: [
        { bg: '#c9854c', fg: '#060a0e' },
        { bg: '#060a0e', fg: '#ffffff' },
        { bg: '#ffffff', fg: '#b56e35' },
      ],
    },
  };

  const [hoveredPrizeRank, setHoveredPrizeRank] = useState<1 | 2 | 3 | null>(null);
  const [prizeDiffusionStep, setPrizeDiffusionStep] = useState(0);

  useEffect(() => {
    if (!hoveredPrizeRank) {
      setPrizeDiffusionStep(0);
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;
    const id = window.setInterval(() => {
      setPrizeDiffusionStep((step) => (step + 1) % 3);
    }, 1600);
    return () => window.clearInterval(id);
  }, [hoveredPrizeRank]);

  const activePrizeDiffusion = hoveredPrizeRank
    ? PRIZE_DIFFUSION[hoveredPrizeRank].states[prizeDiffusionStep]
    : null;

  const [brief, setBrief] = useState<(typeof briefs)[number] | null>(null);
  const [registeredCounts, setRegisteredCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let active = true;
    submissionService
      .getProblemStatements()
      .then((items) => {
        if (!active) return;
        const counts: Record<string, number> = {};
        items.forEach((ps) => {
          const matchedBrief =
            briefs.find((b) => ps.title.toUpperCase().startsWith(b.id.toUpperCase())) ||
            briefs[ps.display_order - 1];
          if (matchedBrief) {
            counts[matchedBrief.id] = Number(ps.registeredCount || 0);
          }
        });
        setRegisteredCounts(counts);
      })
      .catch(() => {
        // Keep default 0 counts if API is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
  <div className="bg-[#060a0e] text-white">
    <BlinkingAgentathonBanner />

    {/* 1. About Agentathon (Thiran 2027) */}
    <section id="event-details" className="scroll-mt-24 border-t border-white/10 bg-[#060a0e] px-5 py-16 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Fluid 2x2 Hover-Expanding Stat Widgets */}
        <div
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {[
            {
              eyebrow: 'FORMAT',
              value: '1 ROUND',
              badge: 'SINGLE PHASE',
              sub: 'ON-CAMPUS HACKATHON',
              detailTitle: 'SUBMISSION SCOPE',
              details: [
                ['Structure', 'Single on-campus round'],
                ['Format', 'PPT + GitHub + Demo'],
                ['Evaluation', 'Live jury judging'],
              ],
            },
            {
              eyebrow: 'ENTRY FEE',
              value: '₹400',
              badge: 'PER PERSON',
              sub: 'VIA TICKET9 PORTAL',
              detailTitle: 'REGISTRATION FLOW',
              details: [
                ['Eligibility', 'Open to all 3–5 member teams'],
                ['Checkout', 'Redirect to Ticket9'],
                ['Confirmation', 'Proof + WhatsApp group'],
              ],
            },
            {
              eyebrow: 'FINALE VENUE',
              value: 'COLLAB SPACE, AI BLOCK',
              badge: 'THIRAN 2027',
              sub: 'SRI ESHWAR CAMPUS',
              detailTitle: 'ON-CAMPUS FINALE',
              details: [
                ['Institution', 'Sri Eshwar (SECE)'],
                ['Event', 'Thiran 2027'],
                ['Demos', 'Live Jury Testing'],
              ],
            },
            {
              eyebrow: 'TEAM SIZE',
              value: '3–5',
              badge: 'MEMBERS',
              sub: 'INTERDISCIPLINARY ENCOURAGED',
              detailTitle: 'TEAM RULES',
              details: [
                ['Composition', 'Cross-dept & cross-year'],
                ['GitHub', '2+ active contributors'],
                ['Challenges', '6 software statements'],
              ],
            },
          ].map((item) => (
            <div
              key={item.eyebrow}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#0b1118] p-6 transition-all duration-300 ease-out hover:border-gold-500/70 hover:bg-[#101a25] sm:flex-row sm:items-center"
            >
              {/* Bare Glance View */}
              <div className="min-w-0 shrink-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-400">
                  {item.eyebrow}
                </p>
                <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-['Outfit'] text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    {item.value}
                  </span>
                  <span className="rounded bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-300">
                    {item.badge}
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                  {item.sub}
                </p>
              </div>

              {/* Hover-Expanded Detail Breakdown */}
              <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-300 ease-out group-hover:mt-4 group-hover:grid-rows-[1fr] group-hover:opacity-100 sm:group-hover:mt-0 sm:group-hover:ml-6 sm:group-hover:border-l sm:group-hover:border-white/15 sm:group-hover:pl-6">
                <div className="overflow-hidden">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-300">
                    {item.detailTitle}
                  </p>
                  <div className="mt-2 space-y-1">
                    {item.details.map(([k, v]) => (
                      <p key={k} className="whitespace-nowrap text-xs text-neutral-300">
                        <span className="font-semibold text-white">{k}</span> —{' '}
                        <span className="text-gold-300">{v}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section id="problems-section" className="scroll-mt-24 border-t border-white/10 bg-[#060a0e] py-20">
      <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
        <h2
          className="text-center text-[clamp(1.25rem,6.5vw,3rem)] uppercase tracking-wide text-white sm:text-5xl"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          PROBLEM STATEMENTS
        </h2>
        <p
          className="mt-5 text-sm leading-relaxed text-neutral-300 sm:text-base"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Every challenge must be solved using autonomous, tool-using AI agents that can reason,
          collaborate, and execute real-world workflows with measurable impact.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-7 px-5 sm:px-8 md:grid-cols-2 xl:grid-cols-3">
        {briefs.map(problem => (
          <ReadingMorphCard
            key={problem.id}
            width="100%"
            height="490px"
            className="rmc-card--gold"
            title={problem.name}
            author={problem.domain}
            synopsis={problem.summary}
            scenes={[{ src: problem.image, alt: '' }]}
            stats={[
              { value: problem.id, label: 'PS Code' },
              { value: problem.domain, label: 'Domain' },
              { value: String(registeredCounts[problem.id] ?? 0), label: 'Registered' },
              { value: 'LIVE', label: 'Status' },
            ]}
            hideActionButton
            onResume={() => setBrief(problem)}
          />
        ))}
      </div>
      <div
        className="mx-auto mt-10 max-w-6xl px-5 sm:px-8"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-gold-500/45 bg-[#0b1118] px-6 py-5 shadow-[0_14px_40px_rgba(0,0,0,0.45)] sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-500/40 bg-gold-500/15 text-gold-400">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-400">
                Submission Resource &bull; Official Format
              </p>
              <h3 className="mt-0.5 text-base font-bold text-white sm:text-lg">
                PPT TEMPLATE
              </h3>
              <p className="mt-0.5 text-xs text-neutral-300 sm:text-sm">
                Use the official Agentathon presentation template before converting to PDF for your
                registration submission.
              </p>
            </div>
          </div>

          <a
            href="https://docs.google.com/presentation/d/1PQWwG0YWz7xlqOrB6XQBSxAHmReMqGy6fi1ufbFRnmw/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-gold-500 to-gold-400 px-5 py-3 text-xs font-black uppercase tracking-wider text-[#060a0e] shadow-[0_10px_28px_rgba(220,174,38,0.22)] transition hover:from-gold-400 hover:to-gold-300"
          >
            <span>Open PPT Template</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
      {brief && (
        <GlowDialog title={brief.title} onClose={() => setBrief(null)}>
          <p className="font-semibold text-[#ffcf67]">{brief.id} · {brief.domain}</p>
          <p>{brief.industry}</p>
          <h3>Problem</h3>
          <p>{brief.problem}</p>
          <h3>What to build</h3>
          <p>{brief.build}</p>
          <ul>{brief.tasks.map(task => <li key={task}>{task}</li>)}</ul>
          <h3>Data and tools</h3>
          <p>{brief.data}</p>
        </GlowDialog>
      )}
    </section>

    {/* 3. Rules & Guidelines + 5-Step Carousel */}
    <section id="rules" className="relative scroll-mt-24 overflow-hidden border-t border-white/10 bg-[#060a0e] px-5 py-20 text-white sm:px-8">
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="text-left">
          <h2
            className="text-3xl uppercase tracking-wide text-white sm:text-5xl"
            style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
          >
            RULES &amp; GUIDELINES
          </h2>
        </div>

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-2 lg:gap-14">
          {/* Left: Team Formation Rules */}
          <div>
            <h3
              className="mb-6 text-xl font-extrabold uppercase tracking-wide text-gold-300 sm:text-2xl"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              TEAM FORMATION RULES
            </h3>
            <ul
              className="space-y-6"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {teamFormationRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-4 text-lg leading-relaxed text-neutral-100 sm:text-xl">
                  <span className="mt-1 font-mono text-sm font-bold text-gold-400">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            <div className="relative mt-6 h-[220px] w-full overflow-hidden sm:h-[250px]">
              <ParticleTextEffect items={TEAM_PARTICLE_ITEMS} contained />
            </div>
          </div>

          {/* Right: Guidelines (out in the open, same font size as Team Formation Rules) */}
          <div>
            <h3
              className="mb-6 text-xl font-extrabold uppercase tracking-wide text-gold-300 sm:text-2xl"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Guidelines
            </h3>
            <ul
              className="space-y-6"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {agenticGuidelines.map((guideline, idx) => (
                <li key={idx} className="flex items-start gap-4 text-lg leading-relaxed text-neutral-100 sm:text-xl">
                  <span className="mt-1 font-mono text-sm font-bold text-gold-400">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{guideline}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom: 5-Step Hackathon Carousel */}
        <HackathonStepsCarousel />
      </div>
    </section>
    {/* 4. Hackathon Timeline (3D Corridor Flythrough) */}
    <TimelineCastle />

    {/* 5. Prize Pool */}
    <section
      id="prizes"
      className="relative isolate scroll-mt-24 overflow-hidden border-t border-white/10 bg-[#060a0e] px-5 py-20 text-white sm:px-8"
      style={{
        backgroundColor: activePrizeDiffusion?.bg,
        color: activePrizeDiffusion?.fg,
        transition: 'background-color 1400ms ease-in-out, color 1400ms ease-in-out',
      }}
    >
      {/* Giant BBH Bartle Background Text on Prize Card Hover */}
      {hoveredPrizeRank && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex w-full select-none items-center justify-center overflow-hidden text-center uppercase leading-none opacity-[0.18]"
          style={{
            fontFamily: "'BBH Bartle', sans-serif",
            fontWeight: 400,
            fontSize: 'clamp(2.5rem, 10.2vw, 12.5rem)',
            letterSpacing: '0.06em',
            width: '100%',
            color: activePrizeDiffusion?.fg ?? '#ffffff',
            transition: 'color 1400ms ease-in-out',
          }}
        >
          {PRIZE_DIFFUSION[hoveredPrizeRank].label}
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
        {Array.from({ length: 64 }, (_, index) => (
          <span
            key={index}
            className={`prize-confetti ${index % 2 === 0 ? 'prize-confetti--white' : ''} ${
              index % 4 === 0 ? 'prize-confetti--wide' : ''
            }`}
            style={
              {
                left: `${(index * 47 + 7) % 100}%`,
                animationDelay: `${-((index * 13) % 90) / 10}s`,
                animationDuration: `${5 + (index % 7) * 0.75}s`,
                '--confetti-drift': `${((index % 5) - 2) * 24}px`,
                '--confetti-rotation': `${(index % 2 ? 1 : -1) * (360 + index * 23)}deg`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <h2
          className="text-center text-3xl uppercase tracking-wide sm:text-5xl"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          PRIZE POOL
        </h2>

        <div className="mt-14">
          <PrizePodiumCards onHoverRank={setHoveredPrizeRank} />
        </div>

        <p
          className="mt-12 text-2xl font-extrabold uppercase tracking-wide sm:text-3xl"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          ₹35,000 PRIZE POOL
        </p>

        <p
          className="mt-4 text-sm leading-6 opacity-85 sm:text-base"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Single-round on-campus hackathon where participants complete a <strong className="bg-gold-400 px-2 py-0.5 text-[#060a0e]">₹400 per person</strong> registration fee via Ticket9.
        </p>

        <h3 id="special-awards-title" className="mt-12 font-['Outfit'] text-2xl font-extrabold tracking-wide sm:text-3xl">SPECIAL AWARDS</h3>
        <div role="group" aria-labelledby="special-awards-title" className="mx-auto mt-6 grid w-full max-w-5xl grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {specialAwards.map(award => (
            <TiltCard
              key={award.title}
              className="group isolate flex flex-col items-center rounded-[1.5rem] border border-[#fff5c4]/85 bg-gradient-to-br from-[#fff5c8] via-[#e4c364] to-[#ba9134] px-6 py-8 text-center text-[#211605] shadow-[0_18px_40px_rgba(220,174,38,0.28),0_6px_0_#7d5908,inset_0_2px_0_rgba(255,255,255,0.8)] [--tilt-glare-color:#fff]"
            >
              <h4 className="font-['Outfit'] text-xl leading-tight font-black uppercase">
                {award.title} <span className="block">Award</span>
              </h4>
              <img src="/images/special-award-trophy.png" alt="" width={980} height={980}
                className="my-5 w-48 max-w-full mix-blend-multiply" loading="lazy" />
              <p className="text-base font-bold">{award.category}</p>
              <p className="mt-4 text-sm leading-relaxed">{award.description}</p>
            </TiltCard>
          ))}
        </div>
      </div>
    </section>

    {/* 6. Our Sponsors */}
    <section id="sponsors" className="scroll-mt-24 border-t border-white/10 bg-[#060a0e] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-6xl text-center">
        <h2
          className="text-[clamp(1.25rem,8vw,3.75rem)] uppercase leading-none tracking-wide text-white sm:text-6xl"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          Our Sponsors
        </h2>
        <TiltedGridHero
          images={sponsorPlaceholderImages}
          className="mt-8 h-[300px] w-full sm:h-[360px]"
          speed={3.5}
          tileHeight={40}
          aspectRatio={1}
          gap={12}
          axis={50}
          curve={65}
          fade={8}
        />
        <p
          className="mt-5 text-2xl font-semibold uppercase tracking-[0.18em] text-white sm:text-4xl"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Yet To Be Revealed
        </p>
      </div>
    </section>
  </div>
  );
};

export default AgentathonDetailsSection;
