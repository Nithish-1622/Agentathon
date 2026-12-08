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
      className="flex h-[60vh] w-full select-none items-center justify-center overflow-hidden border-t border-white/10 px-2 sm:h-[75vh]"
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
          fontSize: 'min(7.4vw, 13.5rem)',
        }}
      >
        WHAT IS<br />AI AGENTATHON ?
      </h2>
    </section>
  );
};

export default BlinkingAgentathonBanner;
