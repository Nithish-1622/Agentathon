import React from 'react';
import Timeline from '../ui/timeline';
import { ScrollReveal } from '../common/ScrollReveal';

export const ProcessFlowSection: React.FC = () => {
  return (
    <section id="timeline" className="bg-gradient-to-b from-white/55 via-red-50/50 to-red-100/45 backdrop-blur-[2px] border-t border-red-300/70 relative scroll-mt-20">
      <span id="process" className="absolute -top-20" />

      {/* Lead-in Header */}
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-0 text-center sm:px-6 lg:px-8">
        <ScrollReveal direction="up" distance={20} duration={650}>
          <h2 className="flex flex-wrap justify-center gap-x-2 text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-5xl">
            <span>PROJECT</span>
            <span>TIMELINE</span>
            <span className="text-[#b91c1c]">2027</span>
          </h2>
        </ScrollReveal>
      </div>

      {/* Interactive GSAP Pinned Horizontal Timeline */}
      <Timeline
        textColor="#2a0f11"
        mutedTextColor="#8b6466"
        activeColor="#ce222c"
        backgroundColor="rgba(250,245,255,0.56)"
        imageUrl="/sece_logo/vyugam-logo.png"
        imageAlt="Vyugam AI Official Logo"
        duration={1.2}
      />
    </section>
  );
};

export default ProcessFlowSection;
