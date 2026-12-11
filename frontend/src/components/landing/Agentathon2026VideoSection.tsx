import React from 'react';

const REPEATED_2026 = Array.from({ length: 18 }, () => '2026').join('   ');
const BG_ROWS = [0, 1, 2, 3, 4, 5, 6] as const;

const AIA_2026_PHOTOS = Array.from({ length: 11 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  return {
    src: `/images/aia-2026/aia-2026-${num}.jpg`,
    alt: `AI Agentathon 2026 moment ${num}`,
  };
});

// Distribute the 11 photos across 4 rows (3 per row so each track is balanced)
const PHOTO_ROWS = [
  [AIA_2026_PHOTOS[0], AIA_2026_PHOTOS[1], AIA_2026_PHOTOS[2]],
  [AIA_2026_PHOTOS[3], AIA_2026_PHOTOS[4], AIA_2026_PHOTOS[5]],
  [AIA_2026_PHOTOS[6], AIA_2026_PHOTOS[7], AIA_2026_PHOTOS[8]],
  [AIA_2026_PHOTOS[9], AIA_2026_PHOTOS[10], AIA_2026_PHOTOS[0]],
] as const;

export const Agentathon2026VideoSection: React.FC = () => {
  return (
    <section
      id="agentathon-2026"
      className="relative isolate scroll-mt-20 overflow-hidden border-t border-white/10 bg-[#060a0e] py-16 text-white sm:py-20"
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

      <div className="relative z-10 mx-auto w-full px-5 sm:px-8">
        <h2
          className="text-center text-[clamp(24px,4.2vw,56px)] uppercase leading-[0.98] tracking-tight text-white"
          style={{ fontFamily: "'Milker', sans-serif", fontWeight: 400 }}
        >
          GLIMPSE OF AI AGENTATHON{' '}
          <span
            className="text-[#dcae26]"
            style={{ fontFamily: "'Milker', sans-serif", fontWeight: 400 }}
          >
            2026
          </span>
        </h2>
      </div>

      {/* 4-Row Alternating Photo Marquee (Row 1: L->R, Row 2: R->L, Row 3: L->R, Row 4: R->L) */}
      <div className="relative z-10 mt-10 space-y-4 overflow-hidden select-none">
        {/* Soft left/right edge fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#060a0e] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#060a0e] to-transparent sm:w-20"
        />

        {PHOTO_ROWS.map((rowPhotos, rowIdx) => {
          const leftToRight = rowIdx % 2 === 0;
          // Repeat twice per half-track so the strip easily spans ultra-wide viewports seamlessly
          const halfTrack = [...rowPhotos, ...rowPhotos];
          return (
            <div key={rowIdx} className="group flex w-full overflow-hidden">
              <div
                className={`flex w-max shrink-0 items-center will-change-transform ${
                  leftToRight ? 'glimpse-row-ltr' : 'glimpse-row-rtl'
                } group-hover:[animation-play-state:paused]`}
              >
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    aria-hidden={copy === 1}
                    className="flex shrink-0 items-center gap-4 pr-4"
                  >
                    {halfTrack.map((photo, photoIdx) => (
                      <div
                        key={`${rowIdx}-${copy}-${photoIdx}`}
                        className="w-[240px] shrink-0 overflow-hidden rounded-xl border border-gold-500/25 bg-[#0b1118] shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition-transform duration-300 hover:scale-[1.03] hover:border-gold-400/60 sm:w-[320px] lg:w-[380px]"
                      >
                        <img
                          src={photo.src}
                          alt={copy === 0 ? photo.alt : ''}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className="aspect-video w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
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
        .glimpse-row-ltr {
          animation: scroll-2026-right 34s linear infinite;
        }
        .glimpse-row-rtl {
          animation: scroll-2026-left 34s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .marquee-2026-left,
          .marquee-2026-right,
          .glimpse-row-ltr,
          .glimpse-row-rtl {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
};

export default Agentathon2026VideoSection;
