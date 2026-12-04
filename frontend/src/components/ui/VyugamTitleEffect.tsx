import React from 'react';
import { motion } from 'motion/react';
import { TextRoll } from './text-roll';

interface VyugamTitleEffectProps {
  className?: string;
  launchReady?: boolean;
}

export const VyugamTitleEffect: React.FC<VyugamTitleEffectProps> = ({
  className = '',
  launchReady = true,
}) => {
  return (
    <span
      className={`relative inline-flex flex-col items-center select-none whitespace-nowrap text-[#b91c1c] ${className}`}
    >
      <span className="inline-flex items-baseline justify-center gap-[0.24em]">
        <motion.span
          className="inline-block will-change-transform"
          initial={{ opacity: 0, x: -72, y: 12, scale: 0.9 }}
          animate={
            launchReady
              ? { opacity: 1, x: 0, y: 0, scale: 1 }
              : { opacity: 0, x: -72, y: 12, scale: 0.9 }
          }
          transition={{ duration: 0.85, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        >
          <TextRoll
            key={`vyugam-${launchReady ? 'go' : 'wait'}`}
            duration={0.5}
            getEnterDelay={(i) => i * 0.04 + 0.1}
            getExitDelay={(i) => i * 0.04 + 0.22}
            className="relative z-10 text-[#b91c1c] hover:text-red-700 transition-colors tracking-tight font-black"
          >
            VYUGAM
          </TextRoll>
        </motion.span>

        <motion.span
          className="inline-block will-change-transform"
          initial={{ opacity: 0, x: 72, y: -12, scale: 0.9 }}
          animate={
            launchReady
              ? { opacity: 1, x: 0, y: 0, scale: 1 }
              : { opacity: 0, x: 72, y: -12, scale: 0.9 }
          }
          transition={{ duration: 0.85, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        >
          <TextRoll
            key={`ai-${launchReady ? 'go' : 'wait'}`}
            duration={0.5}
            getEnterDelay={(i) => i * 0.04 + 0.28}
            getExitDelay={(i) => i * 0.04 + 0.4}
            className="relative z-10 text-[#b91c1c] hover:text-red-700 transition-colors tracking-tight font-black"
          >
            AI
          </TextRoll>
        </motion.span>
      </span>

      {/* Subtle red launch beam */}
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={
          launchReady
            ? { scaleX: 1, opacity: 0.85 }
            : { scaleX: 0, opacity: 0 }
        }
        transition={{ duration: 0.75, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mt-2 h-1 w-32 sm:w-48 origin-center bg-gradient-to-r from-transparent via-[#c2151f] to-transparent rounded-full"
      />
    </span>
  );
};

export default VyugamTitleEffect;
