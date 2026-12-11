import React, { useEffect, useRef, useState } from 'react';

export interface CrewCarouselItem {
  src: string;
  alt: string;
  title: string;
  role?: string;
}

interface CrewCarouselProps {
  items: CrewCarouselItem[];
  speed?: number; // px per second
}

export const CrewCarousel: React.FC<CrewCarouselProps> = ({ items, speed = 48 }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const pausedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);

  const loopedItems = [...items, ...items];

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    let lastTime = 0;

    const tick = (now: number) => {
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const track = trackRef.current;
      if (track && !pausedRef.current) {
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0) {
          offsetRef.current += speed * dt;
          if (offsetRef.current >= halfWidth) {
            offsetRef.current -= halfWidth;
          }
          track.style.transform = `translate3d(-${offsetRef.current.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speed, items.length]);

  const setPaused = (paused: boolean) => {
    pausedRef.current = paused;
    setIsPaused(paused);
  };

  return (
    <div
      className="relative w-full select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Crew Hall of Fame"
    >
      {/* Smooth Scrolling Track */}
      <div className="overflow-hidden py-3">
        <div
          ref={trackRef}
          className="flex w-max gap-5 px-4 will-change-transform sm:gap-6"
          data-paused={isPaused}
        >
          {loopedItems.map((item, idx) => (
            <article
              key={`${item.title}-${idx}`}
              className="group relative h-[300px] w-[220px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#0b0e14] shadow-[0_16px_40px_rgba(0,0,0,0.35)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-gold-400/70 hover:shadow-[0_24px_55px_rgba(0,0,0,0.5)] sm:h-[330px] sm:w-[244px]"
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                draggable={false}
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
              />

              {/* Minimal bottom gradient behind nameplate only (no dark dim over portrait) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 to-transparent"
              />

              {/* Nameplate */}
              <div className="absolute inset-x-0 bottom-0 p-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
                <h3
                  className="crew-carousel-name text-lg font-extrabold tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-xl"
                  style={{ fontFamily: "'Outfit', sans-serif", color: '#ffffff' }}
                >
                  {item.title}
                </h3>
                {item.role && (
                  <p
                    className="mt-0.5 text-xs font-medium uppercase tracking-[0.14em] text-gold-300"
                    style={{ fontFamily: "'DM Sans', sans-serif" }}
                  >
                    {item.role}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CrewCarousel;
