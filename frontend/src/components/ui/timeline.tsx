// Built using Hyperiux Vault: https://vault.hyperiux.com
"use client";

import {
  type CSSProperties,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/* Inline stand-in for @gsap/react's useGSAP. Mirrors its default
   `revertOnUpdate: false`: one gsap.context lives for the component's
   lifetime, the callback is re-added when dependencies change, and the
   context is reverted only on unmount. A callback may return its own
   cleanup, which runs before the next re-add and on unmount. */
function useGSAP(
  callback: () => void | (() => void),
  options?: {
    dependencies?: unknown[];
    scope?: { current: Element | null } | Element | null;
  }
) {
  const deps = options?.dependencies ?? [];
  const scope = options?.scope;
  const ctxRef = useRef<gsap.Context | null>(null);
  const cleanupRef = useRef<(() => void) | undefined>(undefined);

  useLayoutEffect(() => {
    const el =
      scope && typeof scope === "object" && "current" in scope
        ? scope.current
        : (scope as Element | null);
    ctxRef.current = gsap.context(() => {}, el ?? undefined);
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = undefined;
      ctxRef.current?.revert();
      ctxRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    if (!ctxRef.current) return;
    cleanupRef.current?.();
    const ret = ctxRef.current.add(callback);
    cleanupRef.current = typeof ret === "function" ? ret : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export type JourneyItem = {
  id: string;
  date: string;
  title: string;
  content: string;
};

export type TimelineProps = {
  textColor?: string;
  mutedTextColor?: string;
  activeColor?: string;
  backgroundColor?: string;
  imageUrl?: string;
  imageAlt?: string;
  duration?: number;
  scrollDuration?: number;
};

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  const mediaQueryList = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQueryList.addEventListener("change", callback);

  return () => mediaQueryList.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;

  return window.matchMedia?.(REDUCED_MOTION_QUERY)?.matches ?? false;
}

function getServerReducedMotionSnapshot() {
  return false;
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot,
  );
}

// Event dates and milestones from the supplied hackathon timeline.
export const allJourneyItems: JourneyItem[] = [
  {
    id: "event-01",
    date: "14 DEC 2026",
    title: "Official Launch",
    content: "Official launch of the Vyugam AI Hackathon.",
  },
  {
    id: "event-02",
    date: "20 DEC 2026",
    title: "Team Formation Deadline",
    content: "Deadline to complete team formation.",
  },
  {
    id: "event-03",
    date: "25 DEC 2026",
    title: "Problem Statement Release",
    content: "Problem statements are released to participating teams.",
  },
  {
    id: "event-04",
    date: "20 JAN 2027",
    title: "Round 1 Submission",
    content: "Submit the idea proposal and presentation for Round 1.",
  },
  {
    id: "event-05",
    date: "05 FEB 2027",
    title: "Result of Round 1",
    content: "Round 1 results are announced.",
  },
  {
    id: "event-06",
    date: "22 FEB 2027",
    title: "Round 2",
    content: "Round 2 takes place for teams advancing from the first round.",
  },
  {
    id: "event-07",
    date: "06 MAR 2027",
    title: "Result of Round 2",
    content: "Round 2 results are announced.",
  },
  {
    id: "event-08",
    date: "15–16 MAR 2027",
    title: "Grand Finale",
    content: "The Vyugam AI Hackathon concludes with the Grand Finale.",
  },
];

export default function Timeline({
  textColor = "var(--color-foreground, #060a0e)",
  mutedTextColor = "var(--color-muted-foreground, #696047)",
  activeColor = "#cea322",
  backgroundColor = "var(--color-background, #ffffff)",
  imageUrl = "/sece_logo/vyugam-logo.png",
  imageAlt = "Vyugam AI Hackathon Official Logo",
  duration,
  scrollDuration = 1.2,
}: TimelineProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const wholeSliderRef = useRef<HTMLDivElement>(null);
  const trackLineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const stepDuration = Math.max(0.08, Math.min((duration ?? scrollDuration) / 10, 0.18));

  const sectionStyle: CSSProperties = {
    color: textColor,
    backgroundColor,
  };
  const activeStyle: CSSProperties = {
    backgroundColor: activeColor,
  };
  const mutedTextStyle: CSSProperties = {
    color: mutedTextColor,
  };

  useGSAP(() => {
    const section = sectionRef.current;
    const slider = wholeSliderRef.current;
    if (!section || !slider) return;

    const items = allJourneyItems;

    if (reducedMotion) {
      gsap.set(slider, { clearProps: "transform" });
      gsap.set(".journey-line", { width: "100%" });
      items.forEach((item) => {
        gsap.set(`.jl-up-${item.id}, .jl-down-${item.id}`, { scaleY: 1 });
        gsap.set(`.jd-${item.id}`, { scale: 1 });
        gsap.set(`.card-title-${item.id}, .card-date-${item.id}`, { opacity: 1, y: 0 });
      });
      return;
    }

    items.forEach((item, index) => {
      const isTop = index % 2 === 0;
      gsap.set(`.jl-up-${item.id}`, {
        scaleY: 0,
        transformOrigin: "bottom bottom",
      });
      gsap.set(`.jl-down-${item.id}`, {
        scaleY: 0,
        transformOrigin: "top top",
      });
      gsap.set(`.jd-${item.id}`, { scale: 0 });
      gsap.set(`.card-title-${item.id}`, {
        opacity: 0,
        y: isTop ? -18 : 18,
      });
      gsap.set(`.card-date-${item.id}`, {
        opacity: 0,
        y: isTop ? 18 : -18,
      });
    });

    gsap.set(".journey-line", { width: "0%" });

    const getMaxScroll = () => {
      return Math.max(0, slider.scrollWidth - window.innerWidth + 60);
    };

    const masterTl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom 112%",
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
      defaults: {
        ease: "none",
      },
    });

    masterTl.to(
      slider,
      {
        x: () => -getMaxScroll(),
        duration: 1,
      },
      0,
    );
    masterTl.to(
      ".journey-line",
      {
        width: "100%",
        duration: 1,
      },
      0,
    );

    const firstMilestone = 0.06;
    const lastMilestone = 0.82;
    const milestoneInterval =
      items.length > 1
        ? (lastMilestone - firstMilestone) / (items.length - 1)
        : 0;

    items.forEach((item, index) => {
      const startT = firstMilestone + milestoneInterval * index;

      masterTl.to(
        `.jl-up-${item.id}, .jl-down-${item.id}`,
        {
          scaleY: 1,
          duration: stepDuration * 0.45,
          ease: "power1.out",
        },
        startT,
      );
      masterTl.to(
        `.jd-${item.id}`,
        {
          scale: 1,
          duration: stepDuration * 0.4,
          ease: "back.out(2)",
        },
        startT + stepDuration * 0.15,
      );
      masterTl.to(
        `.card-title-${item.id}, .card-date-${item.id}`,
        {
          opacity: 1,
          y: 0,
          duration: stepDuration * 0.65,
          ease: "power2.out",
        },
        startT + stepDuration * 0.25,
      );
    });

    const handleResize = () => {
      ScrollTrigger.refresh();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, { dependencies: [reducedMotion, duration, scrollDuration], scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="h-[240vh] max-[600px]:h-[280vh] w-full relative"
      style={sectionStyle}
    >
      {/* Sticky Full-Viewport Stage: pins smoothly while user scrolls down the section */}
      <div className="h-screen w-full sticky top-0 overflow-hidden flex items-center">
        {/* Horizontal Moving Canvas Container */}
        <div
          ref={wholeSliderRef}
          className="flex h-[96vh] items-center gap-6 sm:gap-8 md:gap-12 px-4 sm:px-6 md:px-14 relative w-max"
        >
          {/* Leading logo panel */}
          <div className="relative z-10 flex h-[64vh] w-[78vw] min-w-[260px] max-w-[390px] shrink-0 self-start items-center justify-center border border-slate-200 bg-slate-50 p-6 shadow-sm sm:h-[66vh] sm:w-[28vw] sm:p-8">
            <img
              src={imageUrl}
              alt={imageAlt}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full object-contain"
            />
          </div>

          {/* Milestones Track: contains the center line and alternating event/date headings */}
          <div className="relative flex h-full items-center gap-6 pl-6 sm:gap-8 md:gap-12">
            {/* Continuous Center Track Line (Dot sits exactly on this line) */}
            <div
              ref={trackLineRef}
              className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-[3px] bg-slate-200 pointer-events-none z-0"
            >
              <div
                className="h-full rounded-full journey-line"
                style={activeStyle}
              />
            </div>

            {/* Alternating event and date headings */}
            {allJourneyItems.map((item, index) => {
              const isTop = index % 2 === 0;

              return (
                <div
                  key={item.id}
                  className="relative h-[64vh] sm:h-[66vh] w-[78vw] sm:w-[25vw] min-w-[260px] max-w-[370px] shrink-0 z-10"
                >
                  {isTop ? (
                    /* ================= TOP MILESTONE ================= */
                    <>
                      {/* Event title and description above the track */}
                      <div
                        className={`card-title-${item.id} absolute left-0 right-0 bottom-[calc(50%+36px)] flex flex-col justify-end space-y-2`}
                      >
                        <h4 className={`title-${item.id} text-lg sm:text-xl md:text-2xl font-black leading-tight text-slate-900 tracking-tight`}>
                          {item.title}
                        </h4>
                        <p
                          className={`description-${item.id} text-xs sm:text-sm leading-relaxed text-slate-600 font-medium`}
                          style={mutedTextStyle}
                        >
                          {item.content}
                        </p>
                      </div>

                      {/* Vertical Stem: goes from dot (50%) UP to card bottom (50% - 36px) */}
                      <div
                        className={`absolute left-8 bottom-1/2 w-[2px] h-9 -translate-x-1/2 origin-bottom rounded-full pointer-events-none z-10 jl-up-${item.id}`}
                        style={activeStyle}
                      />
                      <div
                        className={`absolute left-8 top-1/2 w-[2px] h-9 -translate-x-1/2 origin-top rounded-full pointer-events-none z-10 jl-down-${item.id}`}
                        style={activeStyle}
                      />
                      <div
                        className={`card-date-${item.id} absolute left-0 right-0 top-[calc(50%+36px)] flex flex-col justify-start`}
                      >
                        <h3 className={`date-${item.id} text-lg sm:text-xl md:text-2xl font-black leading-tight tracking-tight text-[#b9921c]`}>
                          {item.date}
                        </h3>
                      </div>

                      {/* Node Dot: positioned DEAD-CENTER on the horizontal timeline line */}
                      <div
                        className={`absolute left-8 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full pointer-events-none z-20 shadow-md border-2 border-white jd-${item.id}`}
                        style={activeStyle}
                      />
                    </>
                  ) : (
                    /* ================= BOTTOM MILESTONE ================= */
                    <>
                      <div
                        className={`card-date-${item.id} absolute left-0 right-0 bottom-[calc(50%+36px)] flex flex-col justify-end`}
                      >
                        <h3 className={`date-${item.id} text-lg sm:text-xl md:text-2xl font-black leading-tight tracking-tight text-[#b9921c]`}>
                          {item.date}
                        </h3>
                      </div>
                      <div
                        className={`absolute left-8 bottom-1/2 w-[2px] h-9 -translate-x-1/2 origin-bottom rounded-full pointer-events-none z-10 jl-up-${item.id}`}
                        style={activeStyle}
                      />

                      {/* Node Dot: positioned DEAD-CENTER on the horizontal timeline line */}
                      <div
                        className={`absolute left-8 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full pointer-events-none z-20 shadow-md border-2 border-white jd-${item.id}`}
                        style={activeStyle}
                      />

                      {/* Vertical Stem: goes from dot (50%) DOWN to card top (50% + 36px) */}
                      <div
                        className={`absolute left-8 top-1/2 w-[2px] h-9 -translate-x-1/2 origin-top rounded-full pointer-events-none z-10 jl-down-${item.id}`}
                        style={activeStyle}
                      />

                      {/* Event title and description below the track */}
                      <div
                        className={`card-title-${item.id} absolute left-0 right-0 top-[calc(50%+36px)] flex flex-col justify-start space-y-2`}
                      >
                        <h4 className={`title-${item.id} text-lg sm:text-xl md:text-2xl font-black leading-tight text-slate-900 tracking-tight`}>
                          {item.title}
                        </h4>
                        <p
                          className={`description-${item.id} text-xs sm:text-sm leading-relaxed text-slate-600 font-medium`}
                          style={mutedTextStyle}
                        >
                          {item.content}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Comfortable Right End Buffer so Final Boss is fully inside the screen */}
          <div className="w-[14vw] min-w-[120px] shrink-0 pointer-events-none" />
        </div>
      </div>
    </section>
  );
}
