import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const REPEATED_2026 = Array.from({ length: 18 }, () => '2026').join('   ');
const BG_ROWS = [0, 1, 2, 3, 4, 5, 6] as const;

export const Agentathon2026VideoSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [shouldLoad, setShouldLoad] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );

  // Defer video network download until user approaches the section
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || shouldLoad || typeof IntersectionObserver === 'undefined') return;

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );

    loadObserver.observe(section);
    return () => loadObserver.disconnect();
  }, [shouldLoad]);

  // Play when visible in viewport and pause when scrolled away
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof IntersectionObserver === 'undefined') {
      if (!motion.matches) {
        void video.play().catch(() => {});
      }
      return;
    }

    const playObserver = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible && !motion.matches) {
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.15 },
    );

    playObserver.observe(video);
    return () => playObserver.disconnect();
  }, [shouldLoad]);

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
  };

  return (
    <section
      ref={sectionRef}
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

      <div className="relative z-10 mx-auto max-w-6xl">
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

        {/* Centered Video Container — sized to fit cleanly in one glance */}
        <div className="relative mx-auto mt-10 min-h-[260px] w-full max-w-5xl overflow-hidden rounded-2xl border border-gold-500/35 bg-black shadow-[0_28px_80px_rgba(0,0,0,0.75)] sm:min-h-[420px]">
          <video
            ref={videoRef}
            src={shouldLoad ? '/videos/agentathon-2026.mp4' : undefined}
            loop
            muted={isMuted}
            playsInline
            preload={shouldLoad ? 'metadata' : 'none'}
            className="mx-auto block max-h-[72svh] min-h-[260px] w-full object-contain sm:min-h-[420px]"
          />

          {/* Bottom-right Mute / Unmute Button */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            title={isMuted ? 'Unmute' : 'Mute'}
            className="absolute bottom-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-gold-400/60 bg-[#060a0e]/85 text-gold-300 shadow-lg backdrop-blur-md transition hover:scale-105 hover:border-gold-300 hover:bg-gold-400 hover:text-[#060a0e]"
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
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
