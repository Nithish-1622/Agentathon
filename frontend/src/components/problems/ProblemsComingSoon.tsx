import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Lock } from '@/components/ui/google-material-icons';

interface ProblemsComingSoonProps {
  onNavigate?: (tab: string) => void;
}

export const ProblemsComingSoon: React.FC<ProblemsComingSoonProps> = () => {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const decorLeftY = useTransform(scrollYProgress, [0, 1], [-24, 36]);
  const decorRightY = useTransform(scrollYProgress, [0, 1], [32, -40]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[65vh] flex items-center justify-center py-20 overflow-hidden bg-transparent"
    >
      {/* Subtle gold and white geometric accents */}
      <motion.div
        style={{ y: decorLeftY }}
        className="hidden lg:block absolute top-20 left-10 w-24 h-24 border-2 border-gold-400/60 bg-gold-200/40 backdrop-blur-xs pointer-events-none rotate-12 shadow-lg shadow-gold-500/10"
        aria-hidden="true"
      />
      <motion.div
        style={{ y: decorRightY }}
        className="hidden lg:block absolute bottom-20 right-10 w-32 h-32 border-2 border-gold-300/75 bg-gold-500/15 backdrop-blur-xs pointer-events-none -rotate-6 shadow-lg shadow-gold-500/10"
        aria-hidden="true"
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="bg-gradient-to-b from-white/95 via-white/90 to-gold-50/85 backdrop-blur-md border border-gold-300 shadow-[0_24px_70px_-15px_rgba(194, 151, 21, 0.25)] px-6 py-14 sm:px-12 sm:py-16 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#b9921c] via-[#c29715] to-gold-500" />

          <div className="mx-auto mb-6 w-14 h-14 bg-gradient-to-br from-gold-100 to-white border border-gold-300 text-[#b9921c] flex items-center justify-center shadow-sm">
            <Lock className="w-6 h-6 stroke-[2.2]" />
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight font-serif leading-tight">
            Problem Statements{' '}
            <span className="block sm:inline vyugam-shimmer-text">
              Open 18 December 2026
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Six AI Agentathon challenges are planned: four software and two hardware. Teams can choose one
            statement when they are released.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ProblemsComingSoon;
