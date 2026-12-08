import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

const HACKATHON_STEPS = [
  'Forge a team',
  'Choose a challenge',
  'Register',
  'Build and Commit Code',
  'Submit before deadline',
] as const;

export const HackathonStepsCarousel: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stepStride, setStepStride] = useState(306);
  const firstCardRef = useRef<HTMLButtonElement>(null);
  const pointerStartX = useRef<number | null>(null);

  useEffect(() => {
    const measure = () => {
      const card = firstCardRef.current;
      if (!card) return;
      // Card width + 16px (gap-4)
      setStepStride(card.offsetWidth + 16);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (firstCardRef.current) ro.observe(firstCardRef.current);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const clampIndex = (idx: number) =>
    Math.max(0, Math.min(HACKATHON_STEPS.length - 1, idx));

  const goTo = (idx: number) => {
    setActiveIndex(clampIndex(idx));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(delta) > 36) {
      goTo(delta < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > 24) {
      goTo(e.deltaX > 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  return (
    <div className="mt-14 pt-4">
      <h3
        className="mb-7 text-2xl uppercase tracking-wide text-white sm:text-3xl"
        style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
      >
        HACKATHON STEPS
      </h3>

      <div className="relative flex items-center gap-3 sm:gap-4">
        {/* Left Circular Arrow */}
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous step"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#0b1118] text-white shadow-lg transition hover:border-gold-400 hover:bg-gold-400/15 hover:text-gold-300 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Draggable / Swipeable / Pinch-Pull Track */}
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onWheel={handleWheel}
          className="min-w-0 flex-1 overflow-hidden px-1 py-2 touch-pan-y select-none cursor-grab active:cursor-grabbing"
        >
          <motion.div
            className="flex gap-4 will-change-transform"
            drag="x"
            dragConstraints={{ left: -((HACKATHON_STEPS.length - 1) * stepStride), right: 0 }}
            dragElastic={0.16}
            animate={{ x: -activeIndex * stepStride }}
            transition={{ type: 'spring', stiffness: 220, damping: 28, mass: 0.9 }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -45 || info.velocity.x < -300) {
                goTo(activeIndex + 1);
              } else if (info.offset.x > 45 || info.velocity.x > 300) {
                goTo(activeIndex - 1);
              }
            }}
          >
            {HACKATHON_STEPS.map((title, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={title}
                  ref={idx === 0 ? firstCardRef : undefined}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`flex min-h-[156px] w-[clamp(220px,64vw,290px)] shrink-0 flex-col justify-between border p-6 text-left transition-colors duration-300 ${
                    isActive
                      ? 'border-gold-400/80 bg-[#101a25]'
                      : 'border-white/15 bg-[#0b1118] hover:border-gold-500/45'
                  }`}
                >
                  <span
                    className="text-3xl font-black text-gold-400"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className="mt-4 block text-lg font-bold text-white sm:text-xl"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    {title}
                  </span>
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Right Circular Arrow */}
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex === HACKATHON_STEPS.length - 1}
          aria-label="Next step"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#0b1118] text-white shadow-lg transition hover:border-gold-400 hover:bg-gold-400/15 hover:text-gold-300 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Step Dots */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {HACKATHON_STEPS.map((title, idx) => (
          <button
            key={title}
            type="button"
            onClick={() => goTo(idx)}
            aria-label={`Go to step ${idx + 1}: ${title}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === activeIndex ? 'w-7 bg-gold-400' : 'w-2 bg-white/25 hover:bg-white/45'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HackathonStepsCarousel;
