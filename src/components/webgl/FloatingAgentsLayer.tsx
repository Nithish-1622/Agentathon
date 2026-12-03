"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { AccentMood } from "@/components/webgl/AgentCoreCanvas";
import { soundEngine } from "@/components/webgl/SoundEngine";

interface FloatingAgentDef {
  id: string;
  label: string;
  role: string;
  mood: AccentMood;
  color: string;
  positionClass: string;
  floatDelay: number;
  floatDuration: number;
}

const FLOATING_AGENTS: FloatingAgentDef[] = [
  {
    id: "planner",
    label: "PLANNER AI",
    role: "GOAL GRAPH",
    mood: "ice",
    color: "#66e6ff",
    positionClass: "top-[16%] left-[3%] xl:left-[6%]",
    floatDelay: 0,
    floatDuration: 5.5,
  },
  {
    id: "executor",
    label: "EXECUTOR AI",
    role: "TOOL RUNNER",
    mood: "volt",
    color: "#d4ff00",
    positionClass: "top-[18%] right-[3%] xl:right-[6%]",
    floatDelay: 0.9,
    floatDuration: 6.1,
  },
  {
    id: "memory",
    label: "COMPANION AI",
    role: "SWARM MEMORY",
    mood: "ice",
    color: "#a5b4fc",
    positionClass: "bottom-[14%] left-[4%] xl:left-[7%]",
    floatDelay: 1.4,
    floatDuration: 5.8,
  },
  {
    id: "verifier",
    label: "SENTINEL AI",
    role: "GUARDRAIL",
    mood: "coral",
    color: "#ff4f5e",
    positionClass: "bottom-[15%] right-[4%] xl:right-[7%]",
    floatDelay: 0.4,
    floatDuration: 6.4,
  },
];

function AgentIllustration({ id, color }: { id: string; color: string }) {
  if (id === "planner") {
    // Orbital Neural Cyclops Drone SVG
    return (
      <svg viewBox="0 0 120 120" className="h-24 w-24 overflow-visible drop-shadow-[0_0_16px_rgba(102,230,255,0.45)]">
        <defs>
          <radialGradient id="plannerCore" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor={color} />
            <stop offset="100%" stopColor="#0a192f" />
          </radialGradient>
        </defs>
        {/* Outer rotating gyro ring */}
        <g className="origin-center animate-spin" style={{ animationDuration: "12s" }}>
          <circle cx="60" cy="60" r="46" fill="none" stroke={color} strokeWidth="1.4" strokeDasharray="8 6" opacity="0.65" />
          <circle cx="60" cy="14" r="3.5" fill="#fff" />
          <circle cx="106" cy="60" r="3" fill={color} />
        </g>
        {/* Twin aerodynamic wings */}
        <path d="M 28 54 L 8 44 L 18 68 L 32 66 Z" fill="#0d1b2a" stroke={color} strokeWidth="1.6" />
        <path d="M 92 54 L 112 44 L 102 68 L 88 66 Z" fill="#0d1b2a" stroke={color} strokeWidth="1.6" />
        {/* Chassis sphere */}
        <circle cx="60" cy="60" r="26" fill="#070d16" stroke={color} strokeWidth="2.2" />
        <circle cx="60" cy="60" r="18" fill="none" stroke="white" strokeOpacity="0.25" strokeWidth="1" />
        {/* Glowing AI Optic Eye */}
        <circle cx="60" cy="60" r="10" fill="url(#plannerCore)" />
        <circle cx="63" cy="57" r="2.5" fill="#ffffff" />
        {/* Top antenna */}
        <line x1="60" y1="34" x2="60" y2="20" stroke={color} strokeWidth="2" />
        <circle cx="60" cy="19" r="3" fill="#d4ff00" />
      </svg>
    );
  }

  if (id === "executor") {
    // Stealth Triangle AI Probe Drone SVG
    return (
      <svg viewBox="0 0 120 120" className="h-24 w-24 overflow-visible drop-shadow-[0_0_18px_rgba(212,255,0,0.4)]">
        {/* Sonar signal arcs */}
        <path d="M 38 92 Q 60 104 82 92" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        <path d="M 30 100 Q 60 116 90 100" fill="none" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.4" />
        {/* Floating side pods */}
        <polygon points="18,62 28,48 30,72" fill="#0d1608" stroke={color} strokeWidth="1.6" />
        <polygon points="102,62 92,48 90,72" fill="#0d1608" stroke={color} strokeWidth="1.6" />
        {/* Main Stealth Delta Frame */}
        <polygon points="60,16 94,76 60,64 26,76" fill="#090e06" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="60,28 79,64 60,57 41,64" fill={color} fillOpacity="0.16" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1" />
        {/* Visor & Core */}
        <path d="M 48 50 L 60 44 L 72 50 L 60 56 Z" fill={color} />
        <circle cx="60" cy="50" r="3" fill="#040507" />
      </svg>
    );
  }

  if (id === "memory") {
    // Levitating Companion AI Bot SVG
    return (
      <svg viewBox="0 0 120 120" className="h-24 w-24 overflow-visible drop-shadow-[0_0_16px_rgba(165,180,252,0.45)]">
        {/* Twin antennae */}
        <line x1="46" y1="30" x2="40" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <circle cx="40" cy="15" r="3" fill="#66e6ff" />
        <line x1="74" y1="30" x2="80" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round" />
        <circle cx="80" cy="15" r="3" fill="#d4ff00" />
        {/* Rounded cyber head */}
        <rect x="33" y="28" width="54" height="36" rx="18" fill="#0b1020" stroke={color} strokeWidth="2.2" />
        {/* Visor screen */}
        <rect x="41" y="37" width="38" height="18" rx="9" fill="#04060c" stroke="#66e6ff" strokeWidth="1" />
        {/* Expressive holographic AI eyes */}
        <circle cx="52" cy="46" r="4" fill="#66e6ff" />
        <circle cx="68" cy="46" r="4" fill="#66e6ff" />
        {/* Floating torso & manipulator orbs */}
        <path d="M 42 69 L 78 69 L 71 92 L 49 92 Z" fill="#0b1020" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="60" cy="80" r="4.5" fill={color} />
        <circle cx="23" cy="78" r="6" fill="#0b1020" stroke="#66e6ff" strokeWidth="1.8" />
        <circle cx="97" cy="78" r="6" fill="#0b1020" stroke="#66e6ff" strokeWidth="1.8" />
        {/* Levitation thruster */}
        <ellipse cx="60" cy="102" rx="14" ry="3.5" fill={color} opacity="0.55" />
      </svg>
    );
  }

  // Crystalline Verifier Sentinel SVG
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24 overflow-visible drop-shadow-[0_0_18px_rgba(255,79,94,0.45)]">
      {/* Rotating crystalline shield petals */}
      <g className="origin-center animate-spin" style={{ animationDuration: "16s", animationDirection: "reverse" }}>
        <polygon points="60,10 68,24 52,24" fill="none" stroke={color} strokeWidth="1.6" />
        <polygon points="60,110 68,96 52,96" fill="none" stroke={color} strokeWidth="1.6" />
        <polygon points="10,60 24,52 24,68" fill="none" stroke={color} strokeWidth="1.6" />
        <polygon points="110,60 96,52 96,68" fill="none" stroke={color} strokeWidth="1.6" />
      </g>
      {/* Hexagonal Guardian Construct */}
      <polygon points="60,26 89,43 89,77 60,94 31,77 31,43" fill="#13080d" stroke={color} strokeWidth="2.2" />
      <polygon points="60,36 80,48 80,72 60,84 40,72 40,48" fill={color} fillOpacity="0.12" stroke="white" strokeOpacity="0.35" strokeWidth="1" />
      {/* Diamond Prism Optic */}
      <polygon points="60,44 72,60 60,76 48,60" fill={color} />
      <circle cx="60" cy="60" r="4" fill="#ffffff" />
    </svg>
  );
}

interface FloatingAgentsLayerProps {
  onAgentPing: (mood: AccentMood) => void;
}

export default function FloatingAgentsLayer({ onAgentPing }: FloatingAgentsLayerProps) {
  const [pingedId, setPingedId] = useState<string | null>(null);

  const handlePing = (agent: FloatingAgentDef, idx: number) => {
    setPingedId(agent.id);
    onAgentPing(agent.mood);
    soundEngine.playClick(580 + idx * 95);
    setTimeout(() => {
      setPingedId((prev) => (prev === agent.id ? null : prev));
    }, 1100);
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-[15] hidden xl:block">
      {FLOATING_AGENTS.map((agent, idx) => {
        const isPinged = pingedId === agent.id;
        return (
          <motion.button
            key={agent.id}
            type="button"
            aria-label={`${agent.label} - ${agent.role}`}
            onClick={() => handlePing(agent, idx)}
            onMouseEnter={() => soundEngine.playHover(480 + idx * 70)}
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, -16, 0, 12, 0],
              x: [0, idx % 2 === 0 ? 10 : -10, 0],
              rotate: [0, idx % 2 === 0 ? 3 : -3, 0],
            }}
            transition={{
              opacity: { duration: 0.7, delay: 0.3 + idx * 0.12 },
              scale: { duration: 0.7, delay: 0.3 + idx * 0.12 },
              y: {
                duration: agent.floatDuration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: agent.floatDelay,
              },
              x: {
                duration: agent.floatDuration * 1.25,
                repeat: Infinity,
                ease: "easeInOut",
                delay: agent.floatDelay,
              },
              rotate: {
                duration: agent.floatDuration * 1.4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: agent.floatDelay,
              },
            }}
            className={`pointer-events-auto group absolute ${agent.positionClass} flex flex-col items-center focus:outline-none`}
          >
            <div className="relative transition-transform duration-300 group-hover:scale-110">
              {isPinged && (
                <span
                  className="pointer-events-none absolute inset-0 rounded-full animate-ping"
                  style={{ backgroundColor: `${agent.color}33` }}
                />
              )}
              <AgentIllustration id={agent.id} color={agent.color} />
            </div>

            <div className="mt-1 flex items-center gap-1.5 rounded-full bg-[#040507]/70 px-2.5 py-0.5 font-[family-name:var(--font-mono-tech)] text-[9px] uppercase tracking-[0.16em] backdrop-blur-sm opacity-75 group-hover:opacity-100 transition-opacity">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: agent.color }} />
              <span className="text-white">{agent.label}</span>
              <span className="text-slate-400">· {isPinged ? "SYNCED" : agent.role}</span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
