import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const REPEATED_2026 = Array.from({ length: 18 }, () => '2026').join('   ');
const BG_ROWS = [0, 1, 2, 3, 4, 5, 6] as const;

const AIA_2026_PHOTOS = Array.from({ length: 11 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return {
    src: `/images/aia-2026/aia-2026-${num}.jpg`,
    alt: `AI Agentathon 2026 moment ${num}`,
  };
});

export const Agentathon2026VideoSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const pointerStartX = useRef<number | null>(null);
  const total = AIA_2026_PHOTOS.length;

  useEffect(() => {
    if (isPaused) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 2100);
    return () => window.clearInterval(timer);
  }, [isPaused, total]);

  const prevSlide = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const nextSlide = () => setActiveIndex((prev) => (prev + 1) % total);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const delta = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(delta) > 40) {
      if (delta < 0) nextSlide();
      else prevSlide();
    }
  };

  return (
    <section
      id="agentathon-2026"
      className="relative isolate scroll-mt-20 overflow-hidden border-t border-white/10 bg-[#060a0e] px-5 py-16 text-white sm:px-8 sm:py-20"
    >
      {/* Animated alternating 2026 background lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 flex flex-col justify-between overflow-hidden py-2 select-none"
      >
        {BG_ROWS.map((row) => {
          const reverse = row % 2 === 1;
          return (
            <div key={row} className="flex w-max whitespace-nowrap">
              <div
                className={`flex shrink-0 items-center gap-10 pr-10 text-5xl font-black tracking-[0.18em] sm:text-7xl lg:text-8xl ${
                  reverse ? 'marquee-2026-right text-gold-400/12' : 'marquee-2026-left text-white/10'
                }`}
                style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900 }}
              >
                <span>{REPEATED_2026}</span>
                <span>{REPEATED_2026}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Subtle radial vignette for foreground clarity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_50%,transparent_25%,rgba(6,10,14,0.85)_90%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[92rem]">
        <h2
          className="text-center text-[clamp(28px,5vw,64px)] uppercase leading-[0.95] tracking-tight text-white"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          AI AGENTATHON{' '}
          <span
            className="text-[#dcae26]"
            style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
          >
            2026
          </span>
        </h2>

        {/* Smooth Auto-Playing Image Carousel */}
        <div
          className="relative mx-auto mt-10 w-full overflow-hidden rounded-2xl border border-gold-500/35 bg-black shadow-[0_28px_80px_rgba(0,0,0,0.75)] select-none"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          <div
            className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
            style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
          >
            {AIA_2026_PHOTOS.map((photo, idx) => (
              <div key={photo.src} className="w-full shrink-0">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                  className="aspect-video max-h-[78svh] w-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Left / Right Navigation Arrows */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold-400/50 bg-[#060a0e]/75 text-gold-300 shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-gold-300 hover:bg-gold-400 hover:text-[#060a0e] sm:left-4 sm:h-11 sm:w-11"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next photo"
            className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-gold-400/50 bg-[#060a0e]/75 text-gold-300 shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-gold-300 hover:bg-gold-400 hover:text-[#060a0e] sm:right-4 sm:h-11 sm:w-11"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Bottom Indicator Pills */}
          <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#060a0e]/70 px-3 py-1.5 backdrop-blur-md">
            {AIA_2026_PHOTOS.map((photo, idx) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex ? 'w-6 bg-gold-400' : 'w-1.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scroll-2026-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes scroll-2026-right {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        .marquee-2026-left {
          animation: scroll-2026-left 72s linear infinite;
        }
        .marquee-2026-right {
          animation: scroll-2026-right 72s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-2026-left,
          .marquee-2026-right {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
};

export default Agentathon2026VideoSection;
