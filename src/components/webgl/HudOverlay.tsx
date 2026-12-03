"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Volume2, VolumeX, X } from "lucide-react";
import { EVENT_INFO } from "@/lib/agentathonData";
import { soundEngine } from "@/components/webgl/SoundEngine";

interface HudOverlayProps {
  scrollPercent: number;
  activeChapter: number;
}

const CHAPTERS = [
  { id: "hero", num: "01", label: "Arena" },
  { id: "thesis", num: "02", label: "Brief" },
  { id: "tracks", num: "03", label: "Tracks" },
  { id: "schedule", num: "04", label: "28 Jan" },
  { id: "rubric", num: "05", label: "Protocol" },
  { id: "faq", num: "06", label: "Venue" },
];

export default function HudOverlay({ scrollPercent, activeChapter }: HudOverlayProps) {
  const [audioOn, setAudioOn] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);

  const handleToggleAudio = () => {
    const next = soundEngine.toggle();
    setAudioOn(next);
  };

  const jumpTo = (id: string) => {
    soundEngine.playClick(720);
    setIndexOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "m") {
        setIndexOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIndexOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const currentChapter = CHAPTERS[activeChapter] ?? CHAPTERS[0];

  return (
    <>
      {/* Top HUD Bar */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 pt-4 sm:pt-6">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
          {/* Top-Left Brand Telemetry */}
          <Link
            href="/"
            onMouseEnter={() => soundEngine.playHover(540)}
            className="pointer-events-auto group flex items-center gap-3 rounded-full border border-white/15 bg-[#06090f]/70 px-4 py-2 backdrop-blur-xl transition-colors hover:border-[#d4ff00]/60"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d4ff00] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#d4ff00]" />
            </span>
            <span className="font-[family-name:var(--font-cyber-display)] text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-white">
              AI AGENTATHON <span className="text-[#d4ff00]">26</span>
            </span>
            <span className="hidden md:inline-block border-l border-white/15 pl-3 font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-[#66e6ff]">
              28 JAN · SECE
            </span>
          </Link>

          {/* Top-Right Controls */}
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handleToggleAudio}
              onMouseEnter={() => soundEngine.playHover(480)}
              aria-label={audioOn ? "Mute spatial audio" : "Enable spatial audio"}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.16em] backdrop-blur-xl transition-all ${
                audioOn
                  ? "border-[#d4ff00]/60 bg-[#d4ff00]/15 text-[#d4ff00]"
                  : "border-white/15 bg-[#06090f]/70 text-slate-300 hover:border-white/35 hover:text-white"
              }`}
            >
              {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{audioOn ? "SFX ON" : "SFX OFF"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(620);
                setIndexOpen(true);
              }}
              onMouseEnter={() => soundEngine.playHover(560)}
              className="rounded-full border border-white/15 bg-[#06090f]/70 px-3.5 py-2 font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-slate-200 backdrop-blur-xl transition-colors hover:border-[#66e6ff]/60 hover:text-[#66e6ff]"
            >
              INDEX <span className="hidden sm:inline text-slate-500">[M]</span>
            </button>

            <Link
              href={EVENT_INFO.registerHref}
              onClick={() => soundEngine.playClick(840)}
              onMouseEnter={() => soundEngine.playHover(640)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#d4ff00] px-4 py-2 font-[family-name:var(--font-mono-tech)] text-[11px] font-bold uppercase tracking-[0.14em] text-[#040507] transition-transform hover:scale-105 hover:bg-white"
            >
              <span>Register</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Bottom Corner Spatial Telemetry HUD */}
      <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 hidden sm:flex items-end justify-between pl-16 pr-6 sm:pl-20 sm:pr-8 pb-5">
        <div className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-slate-400/90 space-y-1">
          <div className="text-slate-300">{EVENT_INFO.college}</div>
          <div>
            {EVENT_INFO.coordinates} · DEPTH{" "}
            <span className="text-[#d4ff00]">{String(scrollPercent).padStart(3, "0")}%</span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/10 bg-[#06090f]/70 px-3.5 py-1.5 backdrop-blur-xl">
          <span className="font-[family-name:var(--font-mono-tech)] text-[10px] uppercase tracking-[0.18em] text-[#66e6ff]">
            CH.{currentChapter.num} / {currentChapter.label}
          </span>
          <div className="flex items-center gap-1.5">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                aria-label={`Jump to ${ch.label}`}
                onClick={() => jumpTo(ch.id)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeChapter
                    ? "w-5 bg-[#d4ff00]"
                    : "w-1.5 bg-white/25 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Fullscreen Spatial Navigation Index (Lando + Igloo style) */}
      <AnimatePresence>
        {indexOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#040507]/95 p-6 sm:p-12 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-[0.2em] text-[#66e6ff]">
                SPATIAL INDEX // AI AGENTATHON 2026
              </span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick(500);
                  setIndexOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-[family-name:var(--font-mono-tech)] text-xs uppercase tracking-widest text-white hover:border-[#d4ff00] hover:text-[#d4ff00]"
              >
                <span>Close</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="my-auto grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 max-w-5xl">
              {CHAPTERS.map((ch, idx) => (
                <motion.button
                  key={ch.id}
                  type="button"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onMouseEnter={() => soundEngine.playHover(420 + idx * 45)}
                  onClick={() => jumpTo(ch.id)}
                  className="group flex items-baseline gap-5 border-b border-white/10 py-3 text-left transition-colors hover:border-[#d4ff00]"
                >
                  <span className="font-[family-name:var(--font-mono-tech)] text-xs text-slate-500 group-hover:text-[#d4ff00]">
                    {ch.num}
                  </span>
                  <span className="font-[family-name:var(--font-cyber-display)] text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white transition-transform group-hover:translate-x-2 group-hover:text-[#d4ff00]">
                    {ch.label}
                  </span>
                </motion.button>
              ))}
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-[family-name:var(--font-mono-tech)] text-xs text-slate-400">
              <span>{EVENT_INFO.college} · {EVENT_INFO.date}</span>
              <Link
                href={EVENT_INFO.registerHref}
                onClick={() => setIndexOpen(false)}
                className="inline-flex items-center gap-2 text-[#d4ff00] hover:underline"
              >
                PROCEED TO REGISTRATION -&gt;
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
