"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Play, Sparkles, X } from "lucide-react";
import { soundEngine } from "@/components/webgl/SoundEngine";
import { EVENT_INFO, TRACKS } from "@/lib/agentathonData";

const REEL_SLIDES = [
  {
    code: "SCENE 01 / ARENA",
    title: "Sri Eshwar College of Engineering",
    subtitle: "28th January, 2026 · Coimbatore",
    detail:
      "Nine uninterrupted hours on campus where 2–3 member squads build live autonomous agents from scratch.",
    accent: "#66e6ff",
  },
  {
    code: "SCENE 02 / ARCHITECTURE",
    title: "Reasoning Loops & Multi-Agent Swarms",
    subtitle: "Tool Execution · Memory · Handoffs",
    detail:
      "Go beyond prompt wrappers—build planners, sandboxed tool executors, supervisor graphs, and self-correcting critics.",
    accent: "#d4ff00",
  },
  {
    code: "SCENE 03 / VERDICT",
    title: "Live Demos Before Production Engineers",
    subtitle: "04:00 PM IST Jury Showcase",
    detail:
      "Every squad presents real execution traces and steerable human-in-the-loop UIs directly to the judging panel.",
    accent: "#ff4f5e",
  },
];

export default function LusionShowcase() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [reelOpen, setReelOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  // 3-Stage Lusion Scroll Choreography (Card -> Warped Prism -> Full Framed Cinema Reel)
  const copyOpacity = useTransform(scrollYProgress, [0, 0.28], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.28], [0, -40]);

  const cardY = useTransform(scrollYProgress, [0, 0.36, 0.72], [72, 18, 0]);
  const cardWidth = useTransform(scrollYProgress, [0, 0.42, 0.78], ["48%", "78%", "100%"]);
  const cardScale = useTransform(scrollYProgress, [0, 0.42, 0.78], [1, 1.03, 1]);
  const cardRotateY = useTransform(scrollYProgress, [0, 0.42, 0.78], [0, -11, 0]);
  const cardRotateX = useTransform(scrollYProgress, [0, 0.42, 0.78], [0, 7, 0]);
  const cardSkewY = useTransform(scrollYProgress, [0, 0.42, 0.78], [0, -3.5, 0]);
  const cardRadius = useTransform(scrollYProgress, [0, 0.42, 0.78], [24, 28, 22]);

  const prismOverlayOpacity = useTransform(scrollYProgress, [0, 0.35, 0.65, 0.85], [0.9, 1, 0.9, 0.18]);
  const reelUiOpacity = useTransform(scrollYProgress, [0.58, 0.78], [0, 1]);
  const reelUiScale = useTransform(scrollYProgress, [0.58, 0.8], [0.9, 1]);
  const crosshairOpacity = useTransform(scrollYProgress, [0.62, 0.82], [0, 1]);

  return (
    <>
      <section
        ref={stageRef}
        id="showcase"
        className="relative h-[230vh] w-full"
      >
        <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden px-4 sm:px-8 pt-14">
          <div className="relative mx-auto flex h-[82vh] w-full max-w-6xl flex-col justify-center">
            {/* Top Editorial Row (Fades out as card expands into cinema stage) */}
            <motion.div
              style={{ opacity: copyOpacity, y: copyY }}
              className="pointer-events-none absolute top-4 left-0 right-0 z-20 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-6">
                <div className="font-[family-name:var(--font-mono-tech)] text-[11px] uppercase tracking-[0.2em] text-[#66e6ff]">
                  SHOWCASE // {EVENT_INFO.fullTitle}
                </div>
                <h2 className="mt-2 font-[family-name:var(--font-cyber-display)] text-4xl sm:text-6xl font-bold uppercase tracking-tight text-white leading-[0.95]">
                  Agents Brought <span className="text-[#d4ff00]">To Life</span>
                </h2>
              </div>

              <div className="lg:col-span-6 lg:pl-10 space-y-4">
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
                  We combine reasoning loops, multi-agent orchestration, and real-time interfaces so your squad ships working intelligence in 9 hours at{" "}
                  <span className="text-white font-semibold">{EVENT_INFO.college}</span>.
                </p>
                <div className="pointer-events-auto inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#06090f]/80 px-5 py-2.5 backdrop-blur-xl">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d4ff00]" />
                  <span className="font-[family-name:var(--font-mono-tech)] text-[11px] uppercase tracking-[0.16em] text-white">
                    SCROLL TO EXPAND ARENA REEL
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Top Crosshair Row (+) — appears in Stage 3 */}
            <motion.div
              style={{ opacity: crosshairOpacity }}
              className="mb-4 flex w-full items-center justify-between px-1 font-[family-name:var(--font-mono-tech)] text-lg text-white/75 select-none"
            >
              <span>+</span>
              <span>+</span>
              <span>+</span>
              <span>+</span>
              <span>+</span>
            </motion.div>

            {/* Morphing 3D Card -> Warped Prism -> Full-Width Cinema Frame */}
            <div className="relative flex w-full items-center justify-start [perspective:1400px]">
              <motion.div
                style={{
                  y: cardY,
                  width: cardWidth,
                  scale: cardScale,
                  rotateY: cardRotateY,
                  rotateX: cardRotateX,
                  skewY: cardSkewY,
                  borderRadius: cardRadius,
                }}
                className="relative min-w-[min(100%,300px)] sm:min-w-[440px] h-[280px] sm:h-[380px] lg:h-[440px] overflow-hidden border border-white/20 bg-[#0b1022] shadow-[0_30px_110px_rgba(59,91,255,0.28)]"
              >
                {/* Optimized WebP Cinematic Backdrop for Stage 3 */}
                <Image
                  src="/images/hero.webp"
                  alt="AI AGENTATHON 2026 Arena"
                  fill
                  sizes="(max-width: 768px) 100vw, 1152px"
                  loading="lazy"
                  className="object-cover grayscale contrast-125 brightness-75 transition-transform duration-700"
                />

                {/* Lusion Blue -> Violet -> Magenta Iridescent Prism Layer (Stages 1 & 2) */}
                <motion.div
                  style={{ opacity: prismOverlayOpacity }}
                  className="absolute inset-0 bg-gradient-to-br from-[#3b5bff] via-[#6d38e8] to-[#e11d74]"
                />

                {/* Three Floating Track Preview Screens (Visible in Stages 1 & 2) */}
                <motion.div
                  style={{ opacity: prismOverlayOpacity }}
                  className="relative z-10 grid h-full grid-cols-3 gap-3 sm:gap-5 p-5 sm:p-10 items-center"
                >
                  {TRACKS.map((track, idx) => (
                    <div
                      key={track.id}
                      className="flex h-[78%] flex-col justify-between rounded-xl border border-white/25 bg-[#0a0f24]/55 p-3 sm:p-4 backdrop-blur-md shadow-xl"
                    >
                      <div className="flex items-center justify-between font-[family-name:var(--font-mono-tech)] text-[9px] sm:text-[10px] text-white/80">
                        <span>{track.code}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-[#d4ff00]" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="font-[family-name:var(--font-cyber-display)] text-xs sm:text-base font-bold uppercase text-white leading-tight">
                          {track.title}
                        </div>
                        <div className="hidden sm:block text-[10px] text-white/75 line-clamp-3">
                          {track.subtitle}
                        </div>
                      </div>
                      <div className="rounded bg-white/10 px-2 py-1 font-[family-name:var(--font-mono-tech)] text-[9px] uppercase text-[#d4ff00] truncate">
                        0{idx + 1} · {track.actionWord}
                      </div>
                    </div>
                  ))}
                </motion.div>

                {/* Stage 3: Iconic "PLAY [▶] REEL" Interactive Overlay */}
                <motion.div
                  style={{ opacity: reelUiOpacity, scale: reelUiScale }}
                  className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/55 backdrop-blur-[2px]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick(760);
                      setReelOpen(true);
                    }}
                    onMouseEnter={() => soundEngine.playHover(640)}
                    className="group flex items-center gap-4 sm:gap-8 px-4 py-3 text-white focus:outline-none"
                  >
                    <span className="font-[family-name:var(--font-cyber-display)] text-3xl sm:text-6xl font-medium tracking-[0.14em] uppercase transition-transform group-hover:-translate-x-2">
                      PLAY
                    </span>
                    <span className="flex h-14 w-20 sm:h-20 sm:w-28 items-center justify-center rounded-full bg-white text-[#040507] shadow-[0_0_40px_rgba(255,255,255,0.45)] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#d4ff00]">
                      <Play className="h-6 w-6 sm:h-8 sm:w-8 fill-current translate-x-0.5" />
                    </span>
                    <span className="font-[family-name:var(--font-cyber-display)] text-3xl sm:text-6xl font-medium tracking-[0.14em] uppercase transition-transform group-hover:translate-x-2">
                      REEL
                    </span>
                  </button>
                  <p className="mt-3 font-[family-name:var(--font-mono-tech)] text-[10px] sm:text-xs uppercase tracking-[0.22em] text-white/90">
                    AI AGENTATHON 2026 · {EVENT_INFO.shortDate} · {EVENT_INFO.collegeShort}
                  </p>
                </motion.div>
              </motion.div>
            </div>

            {/* Bottom Crosshair Row (+) — appears in Stage 3 */}
            <motion.div
              style={{ opacity: crosshairOpacity }}
              className="mt-4 flex w-full items-center justify-between px-1 font-[family-name:var(--font-mono-tech)] text-lg text-white/75 select-none"
            >
              <span>+</span>
              <span>+</span>
              <span>+</span>
              <span>+</span>
              <span>+</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Reel Briefing Modal */}
      <AnimatePresence>
        {reelOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 px-4 backdrop-blur-xl"
            onClick={() => setReelOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/20 bg-[#080c14] p-6 sm:p-10 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.18em] text-[#d4ff00]">
                  <Sparkles className="h-4 w-4" />
                  <span>AI AGENTATHON 2026 // BRIEFING REEL</span>
                </div>
                <button
                  type="button"
                  onClick={() => setReelOpen(false)}
                  aria-label="Close briefing reel"
                  className="rounded-full border border-white/15 p-2 text-slate-300 hover:border-white hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="py-8 space-y-5">
                <div
                  className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.2em]"
                  style={{ color: REEL_SLIDES[activeSlide].accent }}
                >
                  {REEL_SLIDES[activeSlide].code}
                </div>
                <h3 className="font-[family-name:var(--font-cyber-display)] text-3xl sm:text-5xl font-bold uppercase tracking-tight">
                  {REEL_SLIDES[activeSlide].title}
                </h3>
                <p className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-wider text-slate-400">
                  {REEL_SLIDES[activeSlide].subtitle}
                </p>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  {REEL_SLIDES[activeSlide].detail}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex items-center gap-2">
                  {REEL_SLIDES.map((s, idx) => (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick(560 + idx * 80);
                        setActiveSlide(idx);
                      }}
                      className={`rounded-full px-3.5 py-1.5 font-[family-name:var(--font-mono-tech)] text-[11px] uppercase transition-colors ${
                        activeSlide === idx
                          ? "bg-white text-[#040507] font-bold"
                          : "border border-white/15 text-slate-300 hover:border-white/40"
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>

                <Link
                  href={EVENT_INFO.registerHref}
                  onClick={() => setReelOpen(false)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#d4ff00] px-6 py-2.5 font-[family-name:var(--font-mono-tech)] text-xs font-bold uppercase tracking-[0.14em] text-[#040507] hover:bg-white"
                >
                  <span>Register Squad</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
