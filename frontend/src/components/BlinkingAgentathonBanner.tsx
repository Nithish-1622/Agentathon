import React, { useEffect, useState } from 'react';

const DIFFUSION_STATES = [
  { bg: '#dcae26', fg: '#060a0e' }, // gold bg, Black text
  { bg: '#060a0e', fg: '#ffffff' }, // Black bg, White text
  { bg: '#ffffff', fg: '#dcae26' }, // White bg, gold text
] as const;

export const BlinkingAgentathonBanner: React.FC = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % DIFFUSION_STATES.length);
    }, 1600);

    return () => window.clearInterval(id);
  }, []);

  const current = DIFFUSION_STATES[step];

  return (
    <section
      aria-label="WHAT IS AI AGENTATHON ?"
      className="flex min-h-[58vh] w-full select-none flex-col items-center justify-center overflow-hidden border-t border-white/10 px-5 py-16 text-center sm:min-h-[68vh] sm:px-8 sm:py-20"
      style={{
        backgroundColor: current.bg,
        color: current.fg,
        transition: 'background-color 1400ms ease-in-out, color 1400ms ease-in-out',
      }}
    >
      <h2
        className="w-full whitespace-nowrap text-center font-black uppercase leading-none tracking-[-0.03em]"
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: 'clamp(1.35rem, 5.3vw, 5.8rem)',
        }}
      >
        WHAT IS AI AGENTATHON ?
      </h2>

      <p
        className="mt-6 max-w-4xl text-sm font-bold leading-relaxed sm:mt-8 sm:text-lg md:text-xl md:leading-8"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        Built for Thiran 2027 at Sri Eshwar College of Engineering, AI Agentathon challenges student
        builders to engineer autonomous, tool-using AI agents — systems that reason across
        multi-step workflows, coordinate memory and APIs, and ship verifiable software
        prototypes for real-world impact.
      </p>
    </section>
  );
};

export default BlinkingAgentathonBanner;
