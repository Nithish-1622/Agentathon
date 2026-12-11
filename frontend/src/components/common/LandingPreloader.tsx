import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import briefs from '../../data/problem-briefs.json';

export interface LandingPreloaderProps {
  heroVideoProgress: number;
  heroVideoReady: boolean;
  onComplete?: () => void;
}

const SESSION_STORAGE_KEY = 'agentathon_preloader_seen';
const SKIP_REVEAL_MS = 4000;
const SAFETY_TIMEOUT_MS = 9000;
const HOLD_AT_100_MS = 250;
const EXIT_DURATION_MS = 600;

const CRITICAL_IMAGES = [
  '/hero/agentathon-background.jpg',
  '/images/thiran-2027-logo.webp',
  '/images/agentathon-white-logo.jpeg',
  '/images/agentathon-gold-logo.png',
  '/images/agentathon-mark.svg',
] as const;

function hasSeenPreloader(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function markPreloaderSeen(): void {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, '1');
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
    img.src = src;

    if (img.complete) {
      finish();
    }
  });
}

export const LandingPreloader: React.FC<LandingPreloaderProps> = ({
  heroVideoProgress,
  heroVideoReady,
  onComplete,
}) => {
  const alreadySeen = useMemo(() => hasSeenPreloader(), []);
  const [visible, setVisible] = useState(!alreadySeen);
  const [isExiting, setIsExiting] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [displayPercent, setDisplayPercent] = useState(alreadySeen ? 100 : 0);

  const [fontsProgress, setFontsProgress] = useState(alreadySeen ? 1 : 0);
  const [criticalProgress, setCriticalProgress] = useState(alreadySeen ? 1 : 0);
  const [problemsProgress, setProblemsProgress] = useState(alreadySeen ? 1 : 0);
  const [forcedComplete, setForcedComplete] = useState(false);

  const onCompleteRef = useRef(onComplete);
  const exitStartedRef = useRef(false);
  const progressRef = useRef(0);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Immediately notify parent if preloader was already seen in this session
  useEffect(() => {
    if (alreadySeen) {
      onCompleteRef.current?.();
    }
  }, [alreadySeen]);

  // Lock page scrolling while preloader is visible and not exiting
  useEffect(() => {
    if (!visible || isExiting) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [visible, isExiting]);

  // Real weighted preloading: fonts (10%), critical images (25%), problem WebPs (25%)
  useEffect(() => {
    if (alreadySeen) return;
    let active = true;

    // 1. Fonts with 2.5s cap
    const fontTimeout = window.setTimeout(() => {
      if (active) setFontsProgress(1);
    }, 2500);

    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (active) setFontsProgress(1);
        })
        .catch(() => {
          if (active) setFontsProgress(1);
        })
        .finally(() => {
          window.clearTimeout(fontTimeout);
        });
    } else {
      window.clearTimeout(fontTimeout);
      window.setTimeout(() => {
        if (active) setFontsProgress(1);
      }, 0);
    }

    // 2. Critical hero + brand images
    let criticalDone = 0;
    CRITICAL_IMAGES.forEach((src) => {
      void preloadImage(src).then(() => {
        if (!active) return;
        criticalDone += 1;
        setCriticalProgress(criticalDone / CRITICAL_IMAGES.length);
      });
    });

    // 3. Optimized problem card WebPs
    const problemImages = briefs.map((b) => b.image).filter(Boolean);
    if (problemImages.length === 0) {
      window.setTimeout(() => {
        if (active) setProblemsProgress(1);
      }, 0);
    } else {
      let problemsDone = 0;
      problemImages.forEach((src) => {
        void preloadImage(src).then(() => {
          if (!active) return;
          problemsDone += 1;
          setProblemsProgress(problemsDone / problemImages.length);
        });
      });
    }

    // 4. Reveal Skip at 4s and auto-complete at 9s
    const skipTimer = window.setTimeout(() => {
      if (active) setShowSkip(true);
    }, SKIP_REVEAL_MS);

    const safetyTimer = window.setTimeout(() => {
      if (active) setForcedComplete(true);
    }, SAFETY_TIMEOUT_MS);

    return () => {
      active = false;
      window.clearTimeout(fontTimeout);
      window.clearTimeout(skipTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [alreadySeen]);

  const effectiveVideoProgress = heroVideoReady ? 1 : Math.max(0, Math.min(1, heroVideoProgress));
  const rawProgress = forcedComplete
    ? 100
    : Math.round(
        (fontsProgress * 0.1 +
          criticalProgress * 0.25 +
          problemsProgress * 0.25 +
          effectiveVideoProgress * 0.4) *
          100,
      );

  const isFullyLoaded =
    forcedComplete ||
    (fontsProgress >= 1 && criticalProgress >= 1 && problemsProgress >= 1 && heroVideoReady);

  const triggerExit = useCallback(() => {
    if (exitStartedRef.current) return;
    exitStartedRef.current = true;
    markPreloaderSeen();

    window.setTimeout(() => {
      setIsExiting(true);
      window.setTimeout(() => {
        setVisible(false);
        onCompleteRef.current?.();
      }, EXIT_DURATION_MS);
    }, HOLD_AT_100_MS);
  }, []);

  // Monotonic rAF interpolation toward real target progress
  useEffect(() => {
    if (!visible) return;
    const target = isFullyLoaded ? 100 : Math.min(99, rawProgress);
    let rafId = 0;

    const tick = () => {
      const current = progressRef.current;
      const nextGoal = Math.max(current, target);

      if (current < nextGoal) {
        const step = Math.max(0.6, (nextGoal - current) * 0.18);
        const updated = Math.min(nextGoal, current + step);
        progressRef.current = updated;
        setDisplayPercent(Math.round(updated));
      }

      if (progressRef.current >= 99.6 && isFullyLoaded) {
        progressRef.current = 100;
        setDisplayPercent(100);
        triggerExit();
        return;
      }

      if (!exitStartedRef.current) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, rawProgress, isFullyLoaded, triggerExit]);

  if (!visible) return null;

  let statusText = 'Initializing fonts…';
  if (displayPercent >= 100 || isFullyLoaded) {
    statusText = 'Launching experience…';
  } else if (criticalProgress >= 1 && problemsProgress >= 1) {
    statusText = 'Buffering hero showcase…';
  } else if (fontsProgress >= 1) {
    statusText = 'Loading visual assets…';
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading AI Agentathon 2027"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#060a0e] px-6 text-white select-none transition-all duration-[600ms] ease-out ${
        isExiting ? 'pointer-events-none scale-[1.02] opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(220,174,38,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(220,174,38,0.16) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Ambient Gold Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(220,174,38,0.18),transparent_58%)]"
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        {/* Dual-ring Orbital Mark */}
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-gold-500/35 border-t-gold-400 motion-safe:animate-[spin_5s_linear_infinite]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-2.5 rounded-full border border-white/10 border-b-gold-300/80 motion-safe:animate-[spin_3.2s_linear_infinite_reverse]"
          />
          <img
            src="/images/agentathon-mark.svg"
            alt=""
            className="h-9 w-9 object-contain drop-shadow-[0_0_16px_rgba(220,174,38,0.55)]"
          />
        </div>

        <p
          className="text-[11px] font-semibold uppercase tracking-[0.28em] text-neutral-400 sm:text-xs"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          Sri Eshwar College of Engineering
        </p>

        <div
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-500/45 bg-gold-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.26em] text-gold-300"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Thiran 2027
        </div>

        <h1
          className="mt-4 text-3xl uppercase leading-none tracking-[0.06em] text-white sm:text-5xl"
          style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
        >
          AI{' '}
          <span
            className="text-[#dcae26]"
            style={{ fontFamily: "'BBH Bartle', sans-serif", fontWeight: 400 }}
          >
            Agentathon
          </span>
        </h1>

        {/* Progress Bar + Live Percentage */}
        <div className="mt-10 w-full max-w-md">
          <div className="mb-2.5 flex items-center justify-between text-xs font-medium tracking-wide text-neutral-400">
            <span style={{ fontFamily: "'DM Sans', sans-serif" }}>{statusText}</span>
            <span
              className="font-bold tabular-nums text-gold-300"
              style={{ fontFamily: 'ui-monospace, monospace' }}
            >
              {String(displayPercent).padStart(2, '0')}%
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full border border-white/10 bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#b8860b] via-[#dcae26] to-[#ffe082] shadow-[0_0_16px_rgba(220,174,38,0.65)] transition-[width] duration-150 ease-out"
              style={{ width: `${displayPercent}%` }}
            />
          </div>
        </div>

        {/* Escape Hatch after 4s */}
        <div className="mt-8 h-8">
          {showSkip && !isExiting && (
            <button
              type="button"
              onClick={() => setForcedComplete(true)}
              style={{ fontFamily: "'Outfit', sans-serif" }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-300 transition hover:border-gold-400/60 hover:bg-gold-500/15 hover:text-gold-300"
            >
              Skip →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LandingPreloader;
