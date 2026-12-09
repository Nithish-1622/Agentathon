import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NIGHT_GATES, type TimelineGate } from '../../data/timelineCastle';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    CASTLE?: {
      progress: number;
      visible?: boolean;
      info?: unknown;
    };
  }
}

export const TimelineCastle: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nightRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const [staticTimeline, setStaticTimeline] = useState(false);
  const [night, setNight] = useState<TimelineGate | null>(null);
  const [gates, setGates] = useState<TimelineGate[]>([]);
  const [passedGateIndex, setPassedGateIndex] = useState(-1);
  const gatesRef = useRef<TimelineGate[]>([]);

  // Castle HUD listeners
  useEffect(() => {
    const updatePassedGateIndex = () => {
      const progress = window.CASTLE?.progress ?? 0;
      let passedIndex = -1;
      gatesRef.current.forEach((gate, index) => {
        if (progress >= gate.p + 0.006) passedIndex = index;
      });
      setPassedGateIndex(passedIndex);
    };
    const onNight = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      setNight(i < 0 ? null : gatesRef.current[i] ?? null);
      updatePassedGateIndex();
    };
    const onGates = (e: Event) => {
      const list = (e as CustomEvent<TimelineGate[]>).detail;
      gatesRef.current = list;
      setNight(null);
      setGates(list);
      updatePassedGateIndex();
    };
    window.addEventListener('castle-night', onNight);
    window.addEventListener('castle-gates', onGates);
    return () => {
      window.removeEventListener('castle-night', onNight);
      window.removeEventListener('castle-gates', onGates);
    };
  }, []);

  // Milestone card rise/settle
  useEffect(() => {
    const el = nightRef.current;
    if (!el) return;
    if (!night) {
      gsap.to(el, { opacity: 0, y: 14, duration: 0.35, overwrite: true });
    } else {
      gsap.fromTo(
        el,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', overwrite: true },
      );
    }
  }, [night]);

  // 3D flythrough initialization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stopCastle: (() => void) | undefined;
    let generation = 0;

    const stop = () => {
      generation++;
      stopCastle?.();
      stopCastle = undefined;
    };

    const sync = async () => {
      stop();
      const attempt = generation;
      if (motion.matches) {
        setStaticTimeline(true);
        return;
      }
      try {
        const { startCastle } = await import('../../lib/castle');
        if (attempt !== generation) return;
        stopCastle = startCastle(canvas);
        setStaticTimeline(!stopCastle);
      } catch (error) {
        if (attempt !== generation) return;
        console.warn('3D timeline renderer unavailable, displaying static timeline.', error);
        setStaticTimeline(true);
      }
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      stop();
      setStaticTimeline(true);
    };

    void sync();
    motion.addEventListener('change', sync);
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', sync);

    return () => {
      motion.removeEventListener('change', sync);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', sync);
      stop();
    };
  }, []);

  // GSAP ScrollTrigger pin & progress driver
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || staticTimeline) return;

    const CASTLE = (window.CASTLE = window.CASTLE || { progress: 0 });
    ScrollTrigger.config({ ignoreMobileResize: true });

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top top',
          end: '+=320%',
          pin: true,
          scrub: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            CASTLE.progress = self.progress;
            if (barRef.current) {
              barRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      tl.to('.castle__copy', { opacity: 0, y: -40, duration: 0.06 }, 0.08)
        .to('.castle__end', { opacity: 1, duration: 0.06 }, 0.88)
        .to({}, { duration: 0.04 }, 0.96);
    }, sectionEl);

    let lastViewportWidth = window.innerWidth;
    let refreshFrame = 0;
    const refreshOnWidthChange = () => {
      if (window.innerWidth === lastViewportWidth) return;
      lastViewportWidth = window.innerWidth;
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    window.addEventListener('resize', refreshOnWidthChange, { passive: true });

    return () => {
      window.removeEventListener('resize', refreshOnWidthChange);
      cancelAnimationFrame(refreshFrame);
      ctx.revert();
    };
  }, [staticTimeline]);

  return (
    <section
      ref={sectionRef}
      id="timeline"
      data-tone="dark"
      data-static={staticTimeline}
      className="relative z-[5] scroll-mt-24 overflow-hidden border-t border-white/10 bg-[#060a0e] text-white"
    >
      {staticTimeline && (
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-500">AI Agentathon 2027</p>
          <h2
            className="mt-3 text-6xl uppercase leading-none text-white sm:text-8xl"
            style={{ fontFamily: "'Anton', sans-serif", fontWeight: 400 }}
          >
            TIMELINE
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-300">
            Six autonomous agent challenges. Five key milestones from release to final submission.
          </p>
          <ol className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {NIGHT_GATES.map((gate) => (
              <li key={gate.n} className="grid gap-2 py-5 sm:grid-cols-[12rem_1fr]">
                <span className="font-mono text-sm font-bold text-gold-500">
                  {gate.day} · {gate.yr}
                </span>
                <div>
                  <p className="text-lg font-bold text-white">{gate.what}</p>
                  {gate.at && <p className="mt-1 text-sm text-neutral-400">{gate.at}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div hidden={staticTimeline} className="relative h-[100svh] w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          id="castleGL"
          aria-label="A 3D corridor flythrough of the AI Agentathon timeline"
          className="absolute inset-0 block h-full w-full"
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_80%_at_50%_50%,transparent_38%,rgba(5,5,7,0.88))]" />

        {/* Intro title */}
        <div className="castle__copy pointer-events-none absolute bottom-[14vh] left-6 z-[2] max-w-[680px] sm:left-12">
          <h2
            className="w-max origin-left scale-x-[0.84] text-[clamp(64px,11vw,160px)] uppercase leading-[0.84] tracking-[-0.01em] text-white [text-shadow:0_10px_50px_rgba(0,0,0,0.6)] max-[430px]:text-[clamp(48px,15vw,80px)]"
            style={{ fontFamily: "'Anton', sans-serif", fontWeight: 400 }}
          >
            TIMELINE
          </h2>
          <p className="mt-[18px] max-w-[44ch] text-neutral-200/85 max-[430px]:max-w-[90%] max-[430px]:text-sm">
            Six autonomous agent challenges. Five key milestones from release to final submission.
          </p>
        </div>

        {/* Active milestone HUD */}
        <div
          ref={nightRef}
          id="castleNight"
          aria-live="polite"
          className="pointer-events-none absolute bottom-[14vh] left-1/2 z-[2] w-[min(560px,86vw)] -translate-x-1/2 text-center opacity-0 [text-shadow:0_4px_30px_rgba(0,0,0,0.8)] max-[640px]:bottom-[22vh]"
        >
          {night ? (
            <>
              <span className="mb-2 block font-mono text-[clamp(14px,1.6vw,20px)] tracking-[0.2em] text-amber-300">
                Night {night.n}
              </span>
              <b className="block font-['Outfit'] text-[clamp(44px,7vw,108px)] font-black uppercase leading-[0.9] text-white">
                {night.day}{' '}
                <em className="ml-2 text-[0.42em] not-italic text-gold-500">{night.yr}</em>
              </b>
              <span className="mt-2.5 block font-['Outfit'] text-[clamp(20px,2.4vw,34px)] font-bold uppercase tracking-tight text-gold-500">
                {night.what}
              </span>
              {night.at && (
                <span className="mt-1.5 block text-xs font-semibold uppercase tracking-[0.24em] text-neutral-200">
                  {night.at}
                </span>
              )}
            </>
          ) : null}
        </div>

        {/* Final doors reveal */}
        <div className="castle__end pointer-events-none absolute inset-0 z-[3] flex flex-col items-center justify-center px-6 text-center opacity-0">
          <div className="mb-3 inline-flex max-w-full items-center justify-center rounded-full border border-gold-300/50 bg-[#060a0e]/85 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-gold-300 shadow-[0_4px_18px_rgba(6,10,14,0.45)] sm:text-sm sm:tracking-[0.2em]">
            The doors are open for
          </div>
          <div className="font-['Outfit'] text-[clamp(2rem,11vw,3.5rem)] font-extrabold italic uppercase leading-[0.86] text-white [text-shadow:0_2px_10px_rgba(6,10,14,0.9),0_0_30px_rgba(6,10,14,0.5),0_0_70px_rgba(220,174,38,0.65)] sm:text-[clamp(56px,11vw,160px)]">
            Grand Finale
          </div>
          <div className="mt-4 inline-flex items-center justify-center rounded-full border border-gold-300/50 bg-[#060a0e]/85 px-4 py-1.5 font-mono text-xs font-bold tracking-[0.22em] text-gold-300 shadow-[0_4px_18px_rgba(6,10,14,0.45)] sm:text-base">
            28/01/2027
          </div>
        </div>

        {/* Timeline progress and alternating date markers sit below the navigation. */}
        <div className="absolute left-6 right-6 top-[112px] z-[2] h-0.5 bg-white/15 sm:left-12 sm:right-12">
          <i
            ref={barRef}
            id="castleBar"
            className="absolute inset-0 block origin-left scale-x-0 bg-gradient-to-r from-[#dcae26] via-gold-400 to-white"
          />
          <div className="pointer-events-none absolute inset-0">
            {gates.map((g, gateIndex) => {
              const isActive = night?.n === g.n;
              const isDateRevealed = gateIndex === 0 || gateIndex <= passedGateIndex;
              return (
                <div
                  key={g.n}
                  style={{ left: `${(g.p * 100).toFixed(2)}%` }}
                  className="absolute top-0 -translate-x-1/2"
                >
                  <i
                    className={`absolute left-1/2 top-[-5px] block h-3 w-0.5 -translate-x-1/2 transition-colors duration-300 ${
                      isActive ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]' : 'bg-gold-500'
                    }`}
                  />
                  {isDateRevealed && (
                    <span
                      className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] font-bold uppercase tracking-wider transition-colors duration-300 sm:text-[11px] ${
                        isActive ? 'text-white' : 'text-gold-400/90'
                      } ${gateIndex % 2 ? 'bottom-[14px]' : 'top-[14px]'}`}
                    >
                      {g.day}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TimelineCastle;
