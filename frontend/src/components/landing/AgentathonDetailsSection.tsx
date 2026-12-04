import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Endless from '../ui/endless';
import IrisScroll from '../ui/iris-scroll';
import AgentathonTunnel from '../AgentathonTunnel';
import HowItWorks02 from '../ui/how-it-works-02';
import { WarpCarousel, type WarpCard } from '../ui/warp-carousel';
import { TravelCard } from '../ui/card-7';
import { ParticleTextEffect, TEAM_PARTICLE_ITEMS, type ParticleStateItem } from '../ui/particle-text-effect';
import { LeaderboardPodium } from '../ui/leaderboard-podium';
import { TimelineCastle } from './TimelineCastle';
import { AGENTATHON_PROBLEMS, type AgentathonProblem } from '../../data/problems';

const teamFormationRules: React.ReactNode[] = [
  <>
    Every team must have <span className="font-semibold text-red-400">3 or 4 members</span>. Solo entries and
    teams of more than four are not accepted.
  </>,
  <>
    Teams may include students from{' '}
    <span className="font-semibold text-red-400">different departments and academic years</span>. Each
    participant may join <span className="font-semibold text-red-400">one team only</span>.
  </>,
  <>
    Nominate <span className="font-semibold text-red-400">one team lead</span> as the organisers’ point of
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
  const [selectedProblem, setSelectedProblem] = useState<AgentathonProblem | null>(null);
  const [psIndex, setPsIndex] = useState(0);
  const [particleState, setParticleState] = useState<ParticleStateItem>(TEAM_PARTICLE_ITEMS[0]);
  const [lockedPsId, setLockedPsId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem('vyugam_selected_ps');
      return saved ? JSON.parse(saved)?.id || null : null;
    } catch {
      return null;
    }
  });

  const warpCards = useMemo<WarpCard[]>(
    () =>
      AGENTATHON_PROBLEMS.map((ps) => ({
        title: ps.title,
        value: ps.id,
        category: ps.domain_bucket,
        image: ps.image,
        glow: '#dc2626',
      })),
    [],
  );

  const activeProblem = AGENTATHON_PROBLEMS[psIndex] || AGENTATHON_PROBLEMS[0];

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

  return (
  <div className="bg-black text-white">
    <Endless />

    <IrisScroll
      text="Welcome to Sri Eshwar's AI Agentathon"
      at={5}
      visual={<AgentathonTunnel />}
      ground="#000000"
      ink="#ffffff"
    />

    {/* 1. About Agentathon (Thiran 2027) */}
    <section id="event-details" className="scroll-mt-24 border-t border-white/10 bg-black px-5 py-20 sm:px-8">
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
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-[#0a0a0b] p-6 transition-all duration-300 ease-out hover:border-red-600/70 hover:bg-[#101014] sm:flex-row sm:items-center"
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
                  <span className="rounded bg-[#dc2626]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-400">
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
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-red-400">
                    {item.detailTitle}
                  </p>
                  <div className="mt-2 space-y-1">
                    {item.details.map(([k, v]) => (
                      <p key={k} className="whitespace-nowrap text-xs text-neutral-300">
                        <span className="font-semibold text-white">{k}</span> —{' '}
                        <span className="text-red-400">{v}</span>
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

    {/* 2. Problem Statements (4 Software, 2 Hardware) */}
    <section id="problems-section" className="scroll-mt-24 border-t border-white/10 bg-black py-20">
      <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
        <h2
          className="text-center text-3xl uppercase tracking-wide text-white sm:text-5xl"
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

      {/* Unboxed Warp Carousel with Left / Right arrow buttons */}
      <div className="relative mt-14 w-full">
        <div className="h-[440px] w-full sm:h-[520px]">
          <WarpCarousel
            cards={warpCards}
            index={psIndex}
            onIndexChange={setPsIndex}
            onCardClick={(idx) => setSelectedProblem(AGENTATHON_PROBLEMS[idx] || activeProblem)}
            autoplay={false}
            background="#000000"
            glow="#dc2626"
            warp={0.9}
            ariaLabel="AI Agentathon Problem Statements"
          />
        </div>

        <button
          type="button"
          aria-label="Previous problem statement"
          onClick={() => setPsIndex((i) => (i - 1 + AGENTATHON_PROBLEMS.length) % AGENTATHON_PROBLEMS.length)}
          className="absolute left-4 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/75 text-white backdrop-blur-md transition-colors hover:border-red-500 hover:bg-[#dc2626] sm:left-10"
        >
          <ChevronLeft className="size-5" />
        </button>

        <button
          type="button"
          aria-label="Next problem statement"
          onClick={() => setPsIndex((i) => (i + 1) % AGENTATHON_PROBLEMS.length)}
          className="absolute right-4 top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/75 text-white backdrop-blur-md transition-colors hover:border-red-500 hover:bg-[#dc2626] sm:right-10"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>

      {/* Title, Category & ID below the image with synchronous fade-in */}
      <div className="mx-auto mt-6 max-w-2xl px-5 text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeProblem.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <h3
              className="text-xl font-bold tracking-tight text-white sm:text-2xl"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {activeProblem.title}
            </h3>
            <div
              className="mt-3 flex flex-col items-center justify-center gap-1 text-sm"
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              <p className="font-medium text-neutral-300">
                Category:{' '}
                <span className="font-bold text-white">{activeProblem.domain_bucket}</span>
              </p>
              <p className="font-medium text-neutral-400">
                ID:{' '}
                <span className="font-bold text-red-400">{activeProblem.id}</span>
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Minimal indicator dots */}
        <div className="mt-5 flex items-center justify-center gap-2">
          {AGENTATHON_PROBLEMS.map((ps, idx) => (
            <button
              key={ps.id}
              type="button"
              aria-label={`Select ${ps.id}`}
              onClick={() => setPsIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === psIndex ? 'w-6 bg-[#dc2626]' : 'w-2 bg-white/25 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Blurred Card-7 Modal View on Click */}
      {selectedProblem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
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

    {/* 3A. Division 1: Team Formation Rules */}
    <section id="rules" className="relative scroll-mt-24 overflow-hidden border-t border-white/10 bg-black px-5 py-20 text-white sm:px-8">
      {/* Full-section particle dispersion & incursion canvas */}
      <ParticleTextEffect items={TEAM_PARTICLE_ITEMS} onStateChange={setParticleState} />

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
                <span className="mt-1 font-mono text-sm font-bold text-red-500">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>

          {/* Right: Spacer for particle text + synced light DM Sans caption directly below */}
          <div className="relative flex min-h-[220px] flex-col items-center justify-center pt-28 text-center lg:min-h-[260px] lg:pt-24">
            <AnimatePresence mode="wait">
              <motion.p
                key={particleState.word}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="text-sm font-light tracking-wide text-neutral-300"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                {particleState.caption}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>

    {/* 3B. Division 2: Hackathon Rules & Eligibility (no boxes) */}
    <section id="hackathon-rules" className="scroll-mt-24 border-t border-white/10 bg-black px-5 py-20 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h2
          className="text-center text-2xl uppercase tracking-wide text-white sm:text-4xl"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          HACKATHON RULES &amp; ELIGIBILITY
        </h2>

        <div
          className="mt-12 grid gap-12 md:grid-cols-2"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {/* Left: Working of the Hackathon */}
          <ul className="space-y-5">
            {hackathonWorkingRules.map((rule) => (
              <li key={rule} className="flex items-start gap-3 text-base leading-7 text-neutral-200">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-white" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>

          {/* Right: Ethics & Competition */}
          <ul className="space-y-5">
            {hackathonEthicsRules.map((rule) => (
              <li key={rule} className="flex items-start gap-3 text-base leading-7 text-neutral-200">
                <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-red-500" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <p
          className="mt-10 border-t border-white/10 pt-5 text-center text-sm leading-6 text-neutral-400"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          Follow the college code of conduct. Late or incomplete submissions are not considered. Judges’ and
          organisers’ decisions are final.
        </p>
      </div>
    </section>

    {/* 4. Hackathon Timeline (3D Corridor Flythrough) */}
    <TimelineCastle />

    {/* 5. Prize Pool */}
    <section id="prizes" className="scroll-mt-24 border-t border-white/10 bg-black px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-4xl text-center">
        <h2
          className="text-center text-3xl uppercase tracking-wide text-white sm:text-5xl"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          PRIZE POOL
        </h2>

        <div className="mt-14 flex justify-center">
          <LeaderboardPodium
            size="lg"
            showAvatar={false}
            rankings={[
              { userId: 'first', userName: '1st Place', rank: 1, value: 30000 },
              { userId: 'second', userName: '2nd Place', rank: 2, value: 20000 },
              { userId: 'third', userName: '3rd Place', rank: 3, value: 10000 },
            ]}
          />
        </div>

        <p
          className="mt-10 text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          60,000 RS PRIZE POOL
        </p>

        <p
          className="mt-4 text-sm leading-6 text-neutral-300 sm:text-base"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          <strong className="text-red-400">Round 1 is FREE for all.</strong> Selected Round 2 finalist teams
          pay a <strong className="bg-[#dc2626] px-2 py-0.5 text-white">₹400</strong> registration fee.
        </p>
      </div>
    </section>

    {/* 6. Our Sponsors (Yet to be revealed) */}
    <section id="sponsors" className="scroll-mt-24 border-t border-white/10 bg-black px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-6xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-red-500">Our Sponsors</p>
        <h2 className="mt-3 text-3xl font-bold text-white sm:text-5xl">Yet To Be Revealed</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-neutral-400">
          Our industry partners and sponsors supporting AI Agentathon 2027 will be announced soon.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {['Title Sponsor', 'Co-Sponsor', 'Community Partner'].map((tier) => (
            <div
              key={tier}
              className="flex min-h-[120px] flex-col items-center justify-center border border-dashed border-white/20 bg-[#121215] p-6"
            >
              <span className="text-xs font-bold uppercase tracking-widest text-red-400">{tier}</span>
              <span className="mt-2 text-sm font-medium text-neutral-400">Yet to be revealed</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>
  );
};

export default AgentathonDetailsSection;
