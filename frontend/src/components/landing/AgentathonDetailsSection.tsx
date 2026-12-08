import React, { useState } from 'react';
import { Check } from 'lucide-react';
import ReadingMorphCard from '../ui/reading-morph-card';
// Uncomment when releasing Problem Statements:
import BlinkingAgentathonBanner from '../BlinkingAgentathonBanner';
import HowItWorks02 from '../ui/how-it-works-02';
// import { TravelCard } from '../ui/card-7';
import { ParticleTextEffect, TEAM_PARTICLE_ITEMS } from '../ui/particle-text-effect';
import { PrizePodiumCards } from '../ui/prize-podium-cards';
import '../ui/prize-podium-cards.css';
import { TiltedGridHero, type TiltedGridImage } from '../ui/tilted-grid-hero';
import { TimelineCastle } from './TimelineCastle';
// import { AGENTATHON_PROBLEMS, type AgentathonProblem } from '../../data/problems';

const sponsorPlaceholderImages: TiltedGridImage[] = Array.from({ length: 8 }, (_, index) => ({
  src: '/images/sponsor-placeholder.svg',
  alt: `Sponsor placeholder ${index + 1}`,
}));

const teamFormationRules: React.ReactNode[] = [
  <>
    Every team must have <span className="font-semibold text-gold-300">3 or 4 members</span>. Solo entries and
    teams of more than four are not accepted.
  </>,
  <>
    Teams may include students from{' '}
    <span className="font-semibold text-gold-300">different departments and academic years</span>. Each
    participant may join <span className="font-semibold text-gold-300">one team only</span>.
  </>,
  <>
    Nominate <span className="font-semibold text-gold-300">one team lead</span> as the organisers’ point of
    contact for all official communication.
  </>,
];

const hackathonWorkingRules = [
  'Six problem statements will be declared (spanning software and hardware AI-agent tracks). Each team selects one statement.',
  'A problem statement closes once 15 teams have locked it on a first-come, first-served basis.',
  'Locking a problem statement does not replace the Round 1 submission — teams must submit before the deadline.',
  'Open-source libraries, public APIs, pre-trained models, and AI coding assistants are permitted with proper attribution.',
];

const hackathonEthicsRules = [
  'At least two team members must have genuine, verifiable commits in the team’s GitHub repository.',
  'All work must be original. Plagiarism, copied projects, falsified contributions, or misrepresentation result in immediate disqualification.',
  'Round 1 is FREE for all teams. Shortlisted Round 2 finalists complete a ₹400 registration fee.',
];

export const AgentathonDetailsSection: React.FC = () => {
  const [psTrackFilter, setPsTrackFilter] = useState<'All' | 'Software' | 'Hardware'>('All');

  const LOCKED_PLACEHOLDER_PROBLEMS = [
    { id: 'PS-01', domain_bucket: 'Software' as const },
    { id: 'PS-02', domain_bucket: 'Software' as const },
    { id: 'PS-03', domain_bucket: 'Software' as const },
    { id: 'PS-04', domain_bucket: 'Software' as const },
    { id: 'PS-05', domain_bucket: 'Hardware' as const },
    { id: 'PS-06', domain_bucket: 'Hardware' as const },
  ];

  const filteredPlaceholderProblems =
    psTrackFilter === 'All'
      ? LOCKED_PLACEHOLDER_PROBLEMS
      : LOCKED_PLACEHOLDER_PROBLEMS.filter((p) => p.domain_bucket === psTrackFilter);

  /* Uncomment when releasing Problem Statements:
  const [selectedProblem, setSelectedProblem] = useState<AgentathonProblem | null>(null);
  const [lockedPsId, setLockedPsId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem('vyugam_selected_ps');
      return saved ? JSON.parse(saved)?.id || null : null;
    } catch {
      return null;
    }
  });

  const filteredProblems =
    psTrackFilter === 'All'
      ? AGENTATHON_PROBLEMS
      : AGENTATHON_PROBLEMS.filter((p) => p.domain_bucket === psTrackFilter);

  const handleLockProblem = (ps: AgentathonProblem) => {
    setLockedPsId(ps.id);
    localStorage.setItem(
      'vyugam_selected_ps',
      JSON.stringify({
        id: ps.id,
        title: ps.title,
        category: ps.domain_bucket,
      }),
    );
  };
  */

  return (
  <div className="bg-[#060a0e] text-white">
    <BlinkingAgentathonBanner />

    {/* 1. About Agentathon (Thiran 2027) */}
    <section id="event-details" className="scroll-mt-24 border-t border-white/10 bg-[#060a0e] px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <p
          className="max-w-4xl text-lg leading-8 text-neutral-200 sm:text-xl sm:leading-9"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Built for <span className="font-bold text-white">Thiran 2027</span> at{' '}
          <span className="font-bold text-white">Sri Eshwar College of Engineering</span>, AI Agentathon
          challenges student builders to engineer autonomous, tool-using AI agents — systems that reason
          across multi-step workflows, coordinate memory and APIs, and ship verifiable software or hardware
          prototypes for real-world impact.
        </p>

        {/* Fluid 2x2 Hover-Expanding Stat Widgets */}
        <div
          className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {[
            {
              eyebrow: 'ROUND 1 ENTRY',
              value: 'FREE',
              badge: 'ALL TEAMS',
              sub: 'OPEN SUBMISSION PORTAL',
              detailTitle: 'ROUND 1 SCOPE',
              details: [
                ['Cost', '₹0 for all teams'],
                ['Format', 'PPT + GitHub + Demo'],
                ['Advancement', 'Top 5 per PS'],
              ],
            },
            {
              eyebrow: 'ROUND 2 FEE',
              value: '₹400',
              badge: 'FINALISTS',
              sub: 'VIA TICKET9 PORTAL',
              detailTitle: 'FINALIST FLOW',
              details: [
                ['Shortlist', 'Round 2 qualifiers only'],
                ['Checkout', 'Redirect to Ticket9'],
                ['Confirmation', 'Proof + WhatsApp group'],
              ],
            },
            {
              eyebrow: 'FINALE VENUE',
              value: 'COLLAB SPACE',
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
              value: '3–4',
              badge: 'MEMBERS',
              sub: 'INTERDISCIPLINARY OK',
              detailTitle: 'TEAM RULES',
              details: [
                ['Composition', 'Cross-dept & cross-year'],
                ['GitHub', '2+ active contributors'],
                ['PS Cap', 'Max 15 teams / PS'],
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

    {/* Student Flow */}
    <HowItWorks02 />

    {/* 2. Problem Statements — Golden glossy cards until release (uncomment original section below when releasing) */}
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

      {/* Track Filter Pills */}
      <div className="problem-track-filters mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-center gap-2 px-5 sm:px-8">
        {(['All', 'Software', 'Hardware'] as const).map((track) => {
          const active = psTrackFilter === track;
          const count =
            track === 'All'
              ? LOCKED_PLACEHOLDER_PROBLEMS.length
              : LOCKED_PLACEHOLDER_PROBLEMS.filter((p) => p.domain_bucket === track).length;
          return (
            <button
              key={track}
              type="button"
              onClick={() => setPsTrackFilter(track)}
              className={`problem-track-filter border px-4 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                active
                  ? 'border-gold-400 bg-gold-400 text-[#060a0e]'
                  : 'border-white/15 bg-white/5 text-neutral-300 hover:border-gold-500/60 hover:text-white'
              }`}
            >
              {track} ({count})
            </button>
          );
        })}
      </div>

      {/* Golden Glossy Mystery Cards Grid (No Lock Option) */}
      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-7 px-5 md:grid-cols-2 xl:grid-cols-3 sm:px-8">
        {filteredPlaceholderProblems.map((ps) => (
          <ReadingMorphCard
            key={ps.id}
            width="100%"
            height="490px"
            title="Yet to be revealed"
            author="AI Agentathon 2027"
            synopsis="Yet to be revealed — Problem statements will be unveiled on release day."
            hideActionButton
            minimalScrim
            scenes={[{ src: '/images/locked-ps-gold.svg', alt: 'Yet to be revealed' }]}
            stats={[
              { value: ps.id, label: 'PS Code' },
              { value: ps.domain_bucket, label: 'Track' },
              { value: '0 / 15', label: 'Teams' },
              { value: 'Locked', label: 'Status', restOnly: true },
            ]}
          />
        ))}
      </div>
    </section>

    {/* COMMENTED OUT UNTIL RELEASE — Original Problem Statements Division:
    {-- 2. Problem Statements (4 Software, 2 Hardware) --}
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

      {-- Track Filter Pills --}
      <div className="problem-track-filters mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-center gap-2 px-5 sm:px-8">
        {(['All', 'Software', 'Hardware'] as const).map((track) => {
          const active = psTrackFilter === track;
          const count =
            track === 'All'
              ? AGENTATHON_PROBLEMS.length
              : AGENTATHON_PROBLEMS.filter((p) => p.domain_bucket === track).length;
          return (
            <button
              key={track}
              type="button"
              onClick={() => setPsTrackFilter(track)}
              className={`problem-track-filter border px-4 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors ${
                active
                  ? 'border-gold-400 bg-gold-400 text-[#060a0e]'
                  : 'border-white/15 bg-white/5 text-neutral-300 hover:border-gold-500/60 hover:text-white'
              }`}
            >
              {track} ({count})
            </button>
          );
        })}
      </div>

      {-- Problem Statements Morph Cards Grid --}
      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-7 px-5 md:grid-cols-2 xl:grid-cols-3 sm:px-8">
        {filteredProblems.map((ps) => {
          const isLocked = lockedPsId === ps.id;
          return (
            <ReadingMorphCard
              key={ps.id}
              width="100%"
              height="490px"
              title={ps.title}
              author={ps.organization}
              synopsis={ps.description}
              resumeLabel={isLocked ? 'Locked ✓' : 'Lock PS'}
              onResume={() => setSelectedProblem(ps)}
              scenes={[{ src: ps.image, alt: ps.title }]}
              stats={[
                { value: ps.id, label: 'PS Code' },
                { value: ps.domain_bucket, label: 'Track' },
                { value: `${ps.submissions_count} / 15`, label: 'Teams' },
                { value: ps.complexity, label: 'Level', restOnly: true },
              ]}
            />
          );
        })}
      </div>

      {-- Blurred Card-7 Modal View on Click --}
      {selectedProblem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060a0e]/75 p-4 backdrop-blur-md"
          onClick={() => setSelectedProblem(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg">
            <TravelCard
              imageUrl={selectedProblem.image}
              imageAlt={selectedProblem.title}
              problemId={selectedProblem.id}
              category={selectedProblem.domain_bucket}
              title={selectedProblem.title}
              subtitle={selectedProblem.organization}
              overview={selectedProblem.description}
              outcome={selectedProblem.desired_outcome}
              complexity={selectedProblem.complexity}
              isLocked={lockedPsId === selectedProblem.id}
              onLockProblem={() => handleLockProblem(selectedProblem)}
              onClose={() => setSelectedProblem(null)}
            />
          </div>
        </div>
      )}
    </section>
    */}

    {/* 3A. Division 1: Team Formation Rules */}
    <section id="rules" className="relative scroll-mt-24 overflow-hidden border-t border-white/10 bg-[#060a0e] px-5 py-20 text-white sm:px-8">
      {/* Full-section particle dispersion & incursion canvas */}
      <ParticleTextEffect items={TEAM_PARTICLE_ITEMS} />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="text-left">
          <h2
            className="text-3xl uppercase tracking-wide text-white sm:text-5xl"
            style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
          >
            FORGE YOUR TEAM
          </h2>
          <p
            className="mt-3 text-base font-medium text-neutral-300 sm:text-lg"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            By following the rules
          </p>
        </div>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-2">
          {/* Left: Team Formation Rules in Outfit (no box) */}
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

          {/* Right: Spacer for particle text & center-bottom caption */}
          <div className="min-h-[220px] lg:min-h-[260px]" />
        </div>
      </div>
    </section>

    {/* 3B. Division 2: Hackathon Rules & Eligibility (Two-Phase Bento Layout) */}
    <section id="hackathon-rules" className="scroll-mt-24 border-t border-white/10 bg-[#060a0e] px-5 py-24 text-white sm:px-8">
      <div className="mx-auto max-w-6xl" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {/* Top eyebrow + right-aligned note */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-neutral-400">
            03 — HACKATHON RULES &amp; ELIGIBILITY
          </p>
          <p className="max-w-xs text-xs leading-relaxed text-neutral-400 sm:text-right">
            Round 1 is FREE for all teams. Shortlisted Round 2 finalists complete a ₹400 registration fee.
          </p>
        </div>

        {/* Stacked 2-line Display Headline */}
        <h2
          className="mt-6 text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-6xl"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          <span className="block text-white">ONE REGISTRATION.</span>
          <span className="block text-gold-400">TWO PHASES.</span>
        </h2>

        {/* 3-Column Numbered Step Strip */}
        <div className="mt-12 grid grid-cols-1 border-t border-white/15 md:grid-cols-3">
          {[
            {
              num: '1',
              title: 'Lock Problem Statement',
              desc: 'Six problem statements across software and hardware AI-agent tracks. Closes at 15 teams.',
            },
            {
              num: '2',
              title: 'Build & Commit Code',
              desc: 'All work must be original. At least two members must have genuine GitHub commits.',
            },
            {
              num: '3',
              title: 'Submit Before Deadline',
              desc: 'Locking a PS does not replace Round 1 submission. Open-source & AI tools allowed with attribution.',
            },
          ].map((step, i) => (
            <div
              key={step.num}
              className={`py-8 ${
                i < 2 ? 'border-b border-white/15 md:border-b-0 md:border-r md:pr-8' : ''
              } ${i > 0 ? 'md:pl-8' : ''}`}
            >
              <p
                className="text-4xl font-black text-gold-400"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {step.num}
              </p>
              <h3
                className="mt-4 text-lg font-bold text-white"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Bottom 2-Column Comparison Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Left Card: Working & PS Allocation */}
          <div className="border border-white/10 bg-[#141418] p-7 sm:p-9">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">
              <span className="inline-block h-2 w-2 bg-white" />
              PHASE 01 · FREE
            </p>
            <h3
              className="mt-3 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              WORKING &amp; PS ALLOCATION
            </h3>
            <ul className="mt-6 space-y-4">
              {hackathonWorkingRules.map((rule) => (
                <li key={rule} className="flex items-start gap-3 text-sm leading-6 text-neutral-300">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-gold-400" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Card: Conduct, Commits & Round 2 */}
          <div className="border border-gold-500/25 bg-[#0d1520] p-7 sm:p-9">
            <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300">
              <span className="inline-block h-2 w-2 bg-gold-400" />
              PHASE 02 · ₹400 FINALISTS
            </p>
            <h3
              className="mt-3 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              CONDUCT, COMMITS &amp; ELIGIBILITY
            </h3>
            <ul className="mt-6 space-y-4">
              {hackathonEthicsRules.map((rule) => (
                <li key={rule} className="flex items-start gap-3 text-sm leading-6 text-neutral-200">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-gold-400" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            <p className="mt-7 border-t border-white/15 pt-5 text-xs leading-relaxed text-neutral-300">
              Follow the college code of conduct. Late or incomplete submissions are not considered.
              Judges’ and organisers’ decisions are final.
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* 4. Hackathon Timeline (3D Corridor Flythrough) */}
    <TimelineCastle />

    {/* 5. Prize Pool */}
    <section
      id="prizes"
      className="relative isolate scroll-mt-24 overflow-hidden border-t border-white/10 bg-[#060a0e] px-5 py-20 sm:px-8"
    >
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
          className="text-center text-3xl uppercase tracking-wide text-white sm:text-5xl"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          PRIZE POOL
        </h2>

        <div className="mt-14">
          <PrizePodiumCards />
        </div>

        <p
          className="mt-12 text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          35,000 RS PRIZE POOL
        </p>

        <p
          className="mt-4 text-sm leading-6 text-neutral-300 sm:text-base"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <strong className="text-gold-300">Round 1 is FREE for all.</strong> Selected Round 2 finalist teams
          pay a <strong className="bg-gold-400 px-2 py-0.5 text-[#060a0e]">₹400</strong> registration fee.
        </p>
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
