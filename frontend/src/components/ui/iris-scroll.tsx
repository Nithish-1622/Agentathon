"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type IrisPhoto = { src: string; alt: string };

type Props = {
  text: string;
  at?: number;
  image?: IrisPhoto;
  visual?: ReactNode;
  children?: ReactNode;
  length?: number;
  ground?: string;
  ink?: string;
  weight?: number;
  className?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

export function IrisScroll({
  text,
  at,
  image,
  visual,
  children,
  length = 2,
  ground = "#f1efe9",
  ink = "#151515",
  weight = 600,
  className = "",
}: Props) {
  const host = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const lines = useRef<(HTMLParagraphElement | null)[]>([]);
  const hint = useRef<HTMLParagraphElement>(null);
  const [arrived, setArrived] = useState(false);
  const words = text.split(" ");
  const slot = clamp(at ?? words.length - 1, 0, words.length);

  useEffect(() => {
    const element = host.current;
    const frame = frameRef.current;
    const marker = dot.current;
    const imageLayer = layer.current;
    const imageElement = photo.current;
    const darkLine = lines.current[0];
    const lightLine = lines.current[1];
    const scrollHint = hint.current;
    if (!element || !frame || !marker || !imageLayer || !imageElement || !darkLine || !lightLine || !scrollHint) {
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let progress = 0;
    let animationFrame = 0;
    let landed = false;
    let previousTime = performance.now();
    let onScreen = false;
    let running = false;

    const tick = () => {
      if (!onScreen) {
        running = false;
        return;
      }

      const now = performance.now();
      const delta = Math.min(0.05, (now - previousTime) / 1000);
      previousTime = now;
      const bounds = element.getBoundingClientRect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const target = clamp(-bounds.top / Math.max(1, bounds.height - height), 0, 1);
      progress =
        reduceMotion || Math.abs(target - progress) > 0.5 || Math.abs(target - progress) < 0.0001
          ? target
          : progress + (target - progress) * (1 - Math.exp(-delta * 7));
      const opening = clamp(progress / 0.88, 0, 1);

      const frameBounds = frame.getBoundingClientRect();
      const markerBounds = marker.getBoundingClientRect();
      const startRadius = markerBounds.width / 2;
      const startX = markerBounds.left - frameBounds.left + startRadius;
      const startY = markerBounds.top - frameBounds.top + markerBounds.height / 2;
      const eased = smooth(opening);
      const x = startX + (width / 2 - startX) * eased;
      const y = startY + (height / 2 - startY) * eased;
      const endRadius = Math.hypot(width / 2, height / 2) + 2;
      const radius = startRadius * (endRadius / startRadius) ** (opening * 0.75 + opening * opening * 0.25);

      imageLayer.style.clipPath = `circle(${radius.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`;
      imageElement.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      imageElement.style.transform = `scale(${(1.28 - 0.28 * (opening * 0.6 + eased * 0.4)).toFixed(4)})`;
      darkLine.style.opacity = (1 - clamp((opening - 0.3) / 0.4, 0, 1)).toFixed(3);
      lightLine.style.opacity = (1 - clamp((opening - 0.2) / 0.35, 0, 1)).toFixed(3);
      scrollHint.style.opacity = (0.75 * (1 - clamp(progress / 0.05, 0, 1))).toFixed(3);

      if (!landed && progress > 0.93) {
        landed = true;
        setArrived(true);
      } else if (landed && progress < 0.88) {
        landed = false;
        setArrived(false);
      }

      if (progress === target) {
        running = false;
        return;
      }
      animationFrame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      previousTime = performance.now();
      animationFrame = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      wake();
    });

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    observer.observe(element);

    return () => {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [text, slot]);

  const line = (copy: number) => (
    <p
      ref={(element) => {
        lines.current[copy] = element;
      }}
      aria-hidden={copy === 1}
      className="absolute inset-0 flex items-center justify-center px-[6vw] text-center"
      style={{ color: copy === 0 ? ink : "#ffffff" }}
    >
      <span className="max-w-[15ch] text-[clamp(2.6rem,7vw,7rem)] leading-[0.98] tracking-[-0.05em] text-balance" style={{ fontWeight: weight }}>
        {words.map((word, index) => (
          <span key={`${word}-${index}`}>
            {index === slot && (
              <>
                <span
                  ref={copy === 0 ? dot : undefined}
                  aria-hidden="true"
                  className="inline-block size-[0.68em] rounded-full align-[-0.02em]"
                  style={{
                    background: "radial-gradient(circle at 30% 30%, #ffffff 0%, #efc444 34%, #dcae26 66%, #050507 100%)",
                    boxShadow: "0 0 32px rgba(220, 174, 38, 0.55)",
                  }}
                />{" "}
              </>
            )}
            <span className="inline-block py-[0.08em] [clip-path:inset(0_-0.5em)]">
              <span className="iris-rise inline-block" style={{ animationDelay: `${0.15 + index * 0.06}s` }}>
                {word}
              </span>
            </span>
            {index < words.length - 1 ? " " : null}
          </span>
        ))}
        {slot >= words.length && (
          <>
            {" "}
            <span
              ref={copy === 0 ? dot : undefined}
              aria-hidden="true"
              className="inline-block size-[0.68em] rounded-full align-[-0.02em]"
              style={{
                background: "radial-gradient(circle at 30% 30%, #ffffff 0%, #efc444 34%, #dcae26 66%, #050507 100%)",
                boxShadow: "0 0 32px rgba(220, 174, 38, 0.55)",
              }}
            />
          </>
        )}
      </span>
    </p>
  );

  return (
    <section
      ref={host}
      aria-label={text}
      className={`relative ${className}`}
      style={{ height: `${(length + 1) * 100}svh`, background: ground }}
    >
      <div ref={frameRef} className="sticky top-0 h-svh overflow-hidden">
        {line(0)}
        <div ref={layer} className="iris-open absolute inset-0" style={{ clipPath: "circle(0px at 50% 50%)" }}>
          {visual ? (
            <div ref={photo as unknown as React.RefObject<HTMLDivElement>} className="absolute inset-0 size-full will-change-transform">
              {visual}
            </div>
          ) : image ? (
            <img
              ref={photo}
              src={image.src}
              alt={image.alt}
              className="absolute inset-0 size-full object-cover will-change-transform"
            />
          ) : null}
          {line(1)}
        </div>
        <p
          ref={hint}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[5vh] left-1/2 -translate-x-1/2 text-sm font-medium"
          style={{ color: ink }}
        >
          Scroll
        </p>
        <div data-arrived={arrived} className="iris-outro pointer-events-none absolute inset-0 z-10 [&_a,&_button]:pointer-events-auto">
          {children}
        </div>
        <style>{`
          .iris-rise { animation: iris-up 1.1s cubic-bezier(0.22, 1, 0.36, 1) backwards; }
          .iris-open { animation: iris-pop 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.55s backwards; }
          @keyframes iris-up { from { transform: translateY(110%); } }
          @keyframes iris-pop { from { opacity: 0; } }
          .iris-outro { opacity: 0; transition: opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1); }
          .iris-outro[data-arrived="true"] { opacity: 1; }
          .iris-outro :is(h1, h2, h3, p, a, button) { transform: translateY(32px); opacity: 0; transition: transform 1.1s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1); }
          .iris-outro[data-arrived="true"] :is(h1, h2, h3, p, a, button) { transform: none; opacity: 1; }
          .iris-outro[data-arrived="true"] :is(p) { transition-delay: 0.2s; }
          .iris-outro[data-arrived="true"] :is(a, button) { transition-delay: 0.32s; }
          @media (prefers-reduced-motion: reduce) { .iris-rise, .iris-open { animation: none; } .iris-outro, .iris-outro * { transition: none !important; } }
        `}</style>
      </div>
    </section>
  );
}

export default IrisScroll;
