"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Compass,
  MapPin,
  Sparkles,
} from "lucide-react";
import type { AccentMood } from "@/components/webgl/AgentCoreCanvas";
import FloatingAgentsLayer from "@/components/webgl/FloatingAgentsLayer";
import HudOverlay from "@/components/webgl/HudOverlay";
import LusionShowcase from "@/components/webgl/LusionShowcase";
import ShootingStarRibbon from "@/components/webgl/ShootingStarRibbon";
import { soundEngine } from "@/components/webgl/SoundEngine";

// Defer Three.js WebGL & desktop cursor chunks so hero typography paints first on mobile
const AgentCoreCanvas = dynamic(() => import("@/components/webgl/AgentCoreCanvas"), {
  ssr: false,
});
const MagneticCursor = dynamic(() => import("@/components/webgl/MagneticCursor"), {
  ssr: false,
});
import {
  EVENT_INFO,
  FAQS,
  HIGHLIGHTS,
  JUDGES_AND_MENTORS,
  RULES,
  TIMELINE,
  TRACKS,
} from "@/lib/agentathonData";

const TRACK_MOODS: AccentMood[] = ["ice", "volt", "coral"];
const TRACK_ACCENT_HEX = ["#66e6ff", "#d4ff00", "#ff4f5e"];

const RUBRIC = [
  { label: "Autonomy, Planning & Tool Depth", pct: 30, color: "#66e6ff" },
  { label: "Engineering Execution & Reliability", pct: 30, color: "#d4ff00" },
  { label: "Real-World Impact & Agentic UX", pct: 20, color: "#ff4f5e" },
  { label: "Live Demo Clarity & Q&A", pct: 20, color: "#a5b4fc" },
];

const SCHEDULE_FILTERS = [
  { id: "all", label: "All" },
  { id: "morning", label: "Morning" },
  { id: "sprint", label: "Sprint" },
  { id: "finals", label: "Finale" },
] as const;

type ScheduleFilter = (typeof SCHEDULE_FILTERS)[number]["id"];

export default function SpatialExperience() {
  const scrollProgressRef = useRef(0);
  const [scrollPercent, setScrollPercent] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [selectedTrack, setSelectedTrack] = useState(0);
  const [mood, setMood] = useState<AccentMood>("ice");
  const [scheduleFilter, setScheduleFilter] = useState<ScheduleFilter>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const chapterIds = ["hero", "thesis", "tracks", "schedule", "rubric", "faq"];
    let scrollRaf = 0;

    const measure = () => {
      scrollRaf = 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      scrollProgressRef.current = progress;

      // Corner HUD is hidden below 640px, so skip state updates while scrolling on mobile
      if (window.innerWidth < 640) return;

      const nextPercent = Math.round(progress * 100);
      setScrollPercent((prev) => (prev === nextPercent ? prev : nextPercent));

      const mid = window.innerHeight * 0.42;
      let current = 0;
      chapterIds.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= mid) {
          current = idx;
        }
      });
      setActiveChapter((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      soundEngine.dispose();
    };
  }, []);

  const handleTrackSelect = (idx: number) => {
    setSelectedTrack(idx);
    setMood(TRACK_MOODS[idx]);
    soundEngine.playClick(500 + idx * 120);
  };

  const filteredTimeline = TIMELINE.filter((slot) => {
    if (scheduleFilter === "all") return true;
    if (scheduleFilter === "morning") return ["CHECK-IN", "BRIEFING"].includes(slot.phase);
    if (scheduleFilter === "sprint") return ["SPRINT", "MENTORSHIP", "EVALUATION"].includes(slot.phase);
    return ["FINALE", "AWARDS"].includes(slot.phase);
  });

  const activeTrack = TRACKS[selectedTrack];
  const activeHex = TRACK_ACCENT_HEX[selectedTrack];

  return (
    <div className="relative min-h-screen w-full text-[#f3f6fc] font-[family-name:var(--font-editorial-body)] selection:bg-[#d4ff00] selection:text-[#040507] overflow-x-clip">
      {/* Persistent WebGL 3D Core + Shaders + Post-Processing */}
      <AgentCoreCanvas scrollProgressRef={scrollProgressRef} mood={mood} />

      {/* Scroll-Driven Shooting Star Comet Spline Ribbon */}
      <ShootingStarRibbon />

      {/* Desktop Custom Dual-Ring Magnetic Cursor */}
      <MagneticCursor />

      {/* Floating Corner Igloo-Style HUD + Index */}
      <HudOverlay scrollPercent={scrollPercent} activeChapter={activeChapter} />

      {/* Scrollable Spatial Storytelling Layer */}
      <div className="relative z-20">
        {/* CH.01 — HERO */}
        <section
          id="hero"
          className="relative flex min-h-screen flex-col items-center justify-center px-4 pt-24 pb-20 text-center"
        >
          <FloatingAgentsLayer onAgentPing={(nextMood) => setMood(nextMood)} />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-6xl space-y-6"
          >
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/15 bg-[#06090f]/60 px-4 py-1.5 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#d4ff00]" />
              <span className="font-[family-name:var(--font-mono-tech)] text-[11px] uppercase tracking-[0.2em] text-slate-200">
                {EVENT_INFO.college}
              </span>
              <span className="text-slate-600">/</span>
              <span className="font-[family-name:var(--font-mono-tech)] text-[11px] uppercase tracking-[0.2em] text-[#66e6ff]">
                {EVENT_INFO.date}
              </span>
            </div>

            <h1 className="font-[family-name:var(--font-cyber-display)] text-[clamp(3rem,10vw,9rem)] font-bold uppercase leading-[0.86] tracking-[-0.045em] text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.6)]">
              <span className="block text-[clamp(1.6rem,3.6vw,3rem)] tracking-[0.22em] text-[#66e6ff] mb-2">
                AI
              </span>
              AGENTATHON
              <span className="mt-2 flex items-center justify-center gap-4 text-[clamp(2.2rem,6vw,5.2rem)]">
                <span
                  className="text-transparent"
                  style={{ WebkitTextStroke: "1.5px rgba(255,255,255,0.75)" }}
                >
                  EDITION
                </span>
                <span className="text-[#d4ff00]">2026</span>
              </span>
            </h1>

            <p className="mx-auto max-w-xl text-sm sm:text-base text-slate-200/90 leading-relaxed backdrop-blur-[2px]">
              {EVENT_INFO.heroQuote} A one-day autonomous AI sprint on{" "}
              <span className="font-semibold text-white">{EVENT_INFO.date}</span> in Coimbatore.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href={EVENT_INFO.registerHref}
                onMouseEnter={() => soundEngine.playHover(680)}
                onClick={() => soundEngine.playClick(860)}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#d4ff00] px-8 py-4 font-[family-name:var(--font-mono-tech)] text-xs font-bold uppercase tracking-[0.16em] text-[#040507] shadow-[0_0_40px_rgba(212,255,0,0.3)] transition-all hover:scale-105 hover:bg-white"
              >
                <span>Enter The Arena</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <a
                href="#tracks"
                onMouseEnter={() => soundEngine.playHover(540)}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#06090f]/55 px-7 py-4 font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.16em] text-white backdrop-blur-md transition-colors hover:border-[#66e6ff] hover:text-[#66e6ff]"
              >
                <span>Explore Tracks</span>
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.7 }}
            className="mt-14 flex flex-col items-center gap-2 font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.22em] text-slate-400"
          >
            <span>MOVE CURSOR TO WARP CORE · SCROLL TO TRAVERSE</span>
            <ArrowDown className="h-4 w-4 animate-bounce text-[#d4ff00]" />
          </motion.div>
        </section>

        {/* LANDO NORRIS KINETIC TICKER */}
        <div className="border-y border-white/15 bg-[#040507]/75 py-3.5 backdrop-blur-md overflow-hidden">
          <div className="animate-marquee font-[family-name:var(--font-cyber-display)] text-sm sm:text-base font-bold uppercase tracking-[0.22em] text-white">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-10 pr-10">
                <span>AI AGENTATHON 2026</span>
                <span className="text-[#d4ff00]">✦</span>
                <span className="text-[#66e6ff]">28 JANUARY 2026</span>
                <span className="text-[#d4ff00]">✦</span>
                <span>SRI ESHWAR COLLEGE OF ENGINEERING</span>
                <span className="text-[#d4ff00]">✦</span>
                <span>AUTONOMOUS AGENTS</span>
                <span className="text-[#d4ff00]">✦</span>
                <span>MULTI-AGENT WORKFLOWS</span>
                <span className="text-[#d4ff00]">✦</span>
                <span>AGENTIC UX &amp; APPS</span>
                <span className="text-[#d4ff00]">✦</span>
              </div>
            ))}
          </div>
        </div>

        {/* LUSION 3-STAGE WARP SHOWCASE -> PLAY REEL */}
        <LusionShowcase />

        {/* CH.02 — THESIS & TELEMETRY (Asymmetric left column leaves WebGL core visible on right) */}
        <section id="thesis" className="mx-auto max-w-7xl px-4 sm:px-8 py-24 sm:py-32 scroll-mt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-8 rounded-3xl border border-white/15 bg-[#06090f]/60 p-7 sm:p-11 backdrop-blur-xl"
            >
              <div className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.22em] text-[#66e6ff]">
                CH.02 // THE BRIEF — {EVENT_INFO.shortDate}
              </div>

              <h2 className="font-[family-name:var(--font-cyber-display)] text-3xl sm:text-5xl lg:text-6xl font-bold uppercase leading-[0.95] tracking-tight text-white">
                Not Chatbots.
                <span className="block text-[#d4ff00]">Autonomous Systems.</span>
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Hosted at <strong>{EVENT_INFO.college}</strong>, AI AGENTATHON 2026 challenges student
                squads to architect agents that reason, invoke tools, coordinate across specialized roles,
                and expose transparent human controls—all forged in a single 9-hour sprint.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {HIGHLIGHTS.map((item) => (
                  <div
                    key={item.label}
                    onMouseEnter={() => soundEngine.playHover(500)}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-[#d4ff00]/50"
                  >
                    <div className="font-[family-name:var(--font-cyber-display)] text-2xl sm:text-3xl font-bold text-[#d4ff00]">
                      {item.metric}
                    </div>
                    <div className="mt-1 font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-wider text-white">
                      {item.label}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">{item.detail}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Open spatial window letting the 3D shader core shine */}
            <div className="hidden lg:flex lg:col-span-5 flex-col items-end justify-center text-right pointer-events-none">
              <div className="rounded-2xl border border-white/10 bg-[#06090f]/45 px-5 py-4 backdrop-blur-md">
                <div className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.2em] text-[#66e6ff]">
                  SHADER TELEMETRY
                </div>
                <div className="mt-1 font-[family-name:var(--font-cyber-display)] text-lg font-semibold text-white">
                  {EVENT_INFO.duration}
                </div>
                <div className="font-[family-name:var(--font-mono-tech)] text-[11px] text-slate-400">
                  {EVENT_INFO.campus}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CH.03 — INTERACTIVE TRACKS STAGE (Hover/Click warps the 3D WebGL shader mood!) */}
        <section id="tracks" className="mx-auto max-w-7xl px-4 sm:px-8 py-20 sm:py-28 scroll-mt-16">
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.22em] text-[#d4ff00]">
                CH.03 // THREE SPECIALIZATIONS
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-cyber-display)] text-4xl sm:text-6xl font-bold uppercase tracking-tight text-white">
                Select Your Domain
              </h2>
            </div>
            <p className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-wider text-slate-400">
              CLICK A TRACK TO SHIFT CORE SHADER FREQUENCY
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Track Selector Stack */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {TRACKS.map((track, idx) => {
                const isActive = selectedTrack === idx;
                const accent = TRACK_ACCENT_HEX[idx];
                return (
                  <button
                    key={track.id}
                    type="button"
                    onMouseEnter={() => {
                      setMood(TRACK_MOODS[idx]);
                      soundEngine.playHover(460 + idx * 80);
                    }}
                    onClick={() => handleTrackSelect(idx)}
                    className={`group rounded-2xl border p-5 sm:p-6 text-left backdrop-blur-xl transition-all ${
                      isActive
                        ? "bg-[#080c14]/85 shadow-[0_0_40px_rgba(0,0,0,0.45)]"
                        : "border-white/10 bg-[#06090f]/45 hover:border-white/30"
                    }`}
                    style={isActive ? { borderColor: accent } : undefined}
                  >
                    <div className="flex items-center justify-between font-[family-name:var(--font-mono-tech)] text-[11px] uppercase tracking-[0.18em]">
                      <span style={{ color: isActive ? accent : "#94a3b8" }}>{track.code}</span>
                      <span className="text-slate-400">{track.actionWord}</span>
                    </div>
                    <h3 className="mt-2 font-[family-name:var(--font-cyber-display)] text-2xl sm:text-3xl font-bold uppercase text-white">
                      {track.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">{track.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {/* Active Track Glass Readout */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTrack.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-white/15 bg-[#06090f]/65 p-7 sm:p-10 backdrop-blur-xl"
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <span
                        className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.2em]"
                        style={{ color: activeHex }}
                      >
                        SPECIFICATION // {activeTrack.code}
                      </span>
                      <span className="rounded-full border border-white/15 px-3 py-1 font-[family-name:var(--font-mono-tech)] text-[10px] uppercase text-slate-300">
                        ACTIVE SHADER MODE
                      </span>
                    </div>

                    <h3 className="font-[family-name:var(--font-cyber-display)] text-3xl sm:text-5xl font-bold uppercase text-white">
                      {activeTrack.title}
                    </h3>

                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                      {activeTrack.description}
                    </p>

                    <div className="pt-2">
                      <div className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-slate-400 mb-3">
                        Core Focus Areas
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeTrack.focusAreas.map((area) => (
                          <span
                            key={area}
                            className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-[family-name:var(--font-mono-tech)] text-xs text-white"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-black/45 p-5">
                    <div
                      className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em]"
                      style={{ color: activeHex }}
                    >
                      Expected Sprint Deliverable
                    </div>
                    <p className="mt-1.5 text-sm text-slate-200">{activeTrack.deliverable}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* CH.04 — 28TH JANUARY TIMELINE */}
        <section id="schedule" className="mx-auto max-w-7xl px-4 sm:px-8 py-20 sm:py-28 scroll-mt-16">
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.22em] text-[#66e6ff]">
                CH.04 // MISSION RUNBOOK · {EVENT_INFO.date.toUpperCase()}
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-cyber-display)] text-4xl sm:text-6xl font-bold uppercase tracking-tight text-white">
                9-Hour Sprint Flow
              </h2>
            </div>

            <div className="inline-flex flex-wrap gap-1.5 rounded-full border border-white/15 bg-[#06090f]/70 p-1.5 backdrop-blur-xl">
              {SCHEDULE_FILTERS.map((f) => {
                const active = scheduleFilter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick(600);
                      setScheduleFilter(f.id);
                    }}
                    className={`relative rounded-full px-4 py-1.5 font-[family-name:var(--font-mono-tech)] text-[11px] uppercase tracking-wider transition-colors ${
                      active ? "text-[#040507]" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="webgl-schedule-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-full bg-[#d4ff00]"
                      />
                    )}
                    <span className="relative z-10">{f.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            {filteredTimeline.map((slot, idx) => (
              <motion.div
                layout
                key={slot.time}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                onMouseEnter={() => soundEngine.playHover(440 + idx * 35)}
                className="group flex flex-col md:flex-row md:items-center gap-4 md:gap-8 rounded-2xl border border-white/10 bg-[#06090f]/55 p-5 sm:p-6 backdrop-blur-xl transition-all hover:border-[#66e6ff]/50 hover:bg-[#080e18]/80"
              >
                <div className="flex items-center gap-4 md:w-56 shrink-0">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-lg">
                    {slot.icon}
                  </span>
                  <div>
                    <div className="font-[family-name:var(--font-mono-tech)] text-base font-bold text-[#d4ff00]">
                      {slot.time}
                    </div>
                    <div className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-[#66e6ff]">
                      {slot.phase}
                    </div>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-[family-name:var(--font-cyber-display)] text-xl font-bold uppercase text-white group-hover:text-[#66e6ff] transition-colors">
                    {slot.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">{slot.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* CH.05 — RUBRIC, JURY & RULES */}
        <section id="rubric" className="mx-auto max-w-7xl px-4 sm:px-8 py-20 sm:py-28 space-y-10 scroll-mt-16">
          <div>
            <div className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.22em] text-[#d4ff00]">
              CH.05 // EVALUATION &amp; PROTOCOL
            </div>
            <h2 className="mt-2 font-[family-name:var(--font-cyber-display)] text-4xl sm:text-6xl font-bold uppercase tracking-tight text-white">
              Jury &amp; Arena Rules
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Animated Rubric Bars */}
            <div className="lg:col-span-5 rounded-3xl border border-white/15 bg-[#06090f]/60 p-7 backdrop-blur-xl space-y-6">
              <div>
                <div className="font-[family-name:var(--font-mono-tech)] text-[11px] uppercase tracking-[0.18em] text-[#66e6ff]">
                  SCORING WEIGHTS
                </div>
                <h3 className="mt-1 font-[family-name:var(--font-cyber-display)] text-2xl font-bold uppercase text-white">
                  Judging Matrix
                </h3>
              </div>

              <div className="space-y-4">
                {RUBRIC.map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-200 font-medium">{item.label}</span>
                      <span
                        className="font-[family-name:var(--font-mono-tech)] font-bold"
                        style={{ color: item.color }}
                      >
                        {item.pct}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${item.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.75, ease: "easeOut" }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Jury & Mentors Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 gap-4">
              {JUDGES_AND_MENTORS.map((item) => (
                <div
                  key={item.role}
                  onMouseEnter={() => soundEngine.playHover(560)}
                  className="rounded-2xl border border-white/15 bg-[#06090f]/55 p-6 backdrop-blur-xl transition-colors hover:border-[#d4ff00]/45"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-xl">
                        {item.icon}
                      </span>
                      <div>
                        <h3 className="font-[family-name:var(--font-cyber-display)] text-xl font-bold uppercase text-white">
                          {item.role}
                        </h3>
                        <p className="font-[family-name:var(--font-mono-tech)] text-[11px] uppercase tracking-wider text-[#66e6ff] mt-0.5">
                          {item.org}
                        </p>
                        <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.summary}</p>
                      </div>
                    </div>
                    <span className="font-[family-name:var(--font-mono-tech)] text-xs text-slate-500">
                      {item.badge}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Card Arena Rules */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {RULES.map((rule) => (
              <div
                key={rule.title}
                onMouseEnter={() => soundEngine.playHover(490)}
                className="rounded-2xl border border-white/10 bg-[#06090f]/55 p-6 backdrop-blur-xl transition-colors hover:border-white/30"
              >
                <div className="flex items-center justify-between font-[family-name:var(--font-mono-tech)] text-[11px] text-[#d4ff00]">
                  <span>RULEBOOK</span>
                  <span>{rule.code}</span>
                </div>
                <h3 className="mt-2 font-[family-name:var(--font-cyber-display)] text-xl font-bold uppercase text-white">
                  {rule.title}
                </h3>
                <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-300">
                  {rule.items.map((entry) => (
                    <li key={entry} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#66e6ff]" />
                      <span>{entry}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* CH.06 — FAQ, VENUE & CLOSING PORTAL */}
        <section id="faq" className="mx-auto max-w-7xl px-4 sm:px-8 pt-12 pb-28 space-y-16 scroll-mt-16">
          {/* Venue Telemetry Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-3xl border border-white/15 bg-[#06090f]/60 p-6 sm:p-8 backdrop-blur-xl">
            <div className="flex items-start gap-3.5">
              <MapPin className="h-5 w-5 shrink-0 text-[#d4ff00] mt-0.5" />
              <div>
                <div className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-slate-400">
                  Campus Venue
                </div>
                <div className="mt-1 text-sm font-semibold text-white">{EVENT_INFO.college}</div>
                <div className="text-xs text-slate-400">{EVENT_INFO.campus}</div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Calendar className="h-5 w-5 shrink-0 text-[#66e6ff] mt-0.5" />
              <div>
                <div className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-slate-400">
                  Date &amp; Sprint Hours
                </div>
                <div className="mt-1 text-sm font-semibold text-white">{EVENT_INFO.date}</div>
                <div className="text-xs text-slate-400">{EVENT_INFO.duration}</div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Compass className="h-5 w-5 shrink-0 text-[#ff4f5e] mt-0.5" />
              <div>
                <div className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-slate-400">
                  Coordinator Desk
                </div>
                <div className="mt-1 text-sm font-semibold text-white">{EVENT_INFO.contact.email}</div>
                <div className="text-xs text-slate-400">{EVENT_INFO.contact.helpline}</div>
              </div>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-2">
              <div className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.22em] text-[#66e6ff]">
                CH.06 // QUERIES
              </div>
              <h2 className="font-[family-name:var(--font-cyber-display)] text-3xl sm:text-5xl font-bold uppercase text-white">
                Intel &amp; FAQ
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-2.5">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.q}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#06090f]/60 backdrop-blur-xl"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick(isOpen ? 460 : 620);
                        setOpenFaq(isOpen ? null : idx);
                      }}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-white/[0.03] transition-colors"
                    >
                      <span className="text-sm sm:text-base font-medium text-white">{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#d4ff00] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-white/10 px-5 py-4 text-sm text-slate-300 leading-relaxed">
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Closing Kinetic Portal */}
          <div className="rounded-3xl border border-white/20 bg-[#06090f]/60 p-8 sm:p-16 text-center backdrop-blur-xl">
            <div className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.22em] text-[#d4ff00]">
              {EVENT_INFO.date} · {EVENT_INFO.college}
            </div>
            <h2 className="mt-4 font-[family-name:var(--font-cyber-display)] text-4xl sm:text-7xl font-bold uppercase tracking-tight text-white">
              Build. Orchestrate. Ship.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-slate-300">
              Lock in your 2–3 member squad and step into the AI AGENTATHON 2026 arena at SECE Coimbatore.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href={EVENT_INFO.registerHref}
                onMouseEnter={() => soundEngine.playHover(700)}
                onClick={() => soundEngine.playClick(900)}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#d4ff00] px-9 py-4 font-[family-name:var(--font-mono-tech)] text-xs font-bold uppercase tracking-[0.16em] text-[#040507] transition-transform hover:scale-105 hover:bg-white"
              >
                <span>Register Squad Now</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/certificates"
                onMouseEnter={() => soundEngine.playHover(540)}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.16em] text-white hover:border-[#66e6ff] hover:text-[#66e6ff]"
              >
                Certificates
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
