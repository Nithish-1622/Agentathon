"use client";

import { useEffect, useRef, useState } from "react";

const CHARS = "!@#$%^&*()_+-=[]{}|;:,.<>?/░▒▓█▀▄■□▪▫●○◆◇◈◊※†‡";

export function ScrambleText({ text }: { text: string }) {
  const element = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!element.current) return;
    let frame = 0;
    let interval = 0;
    let visible = false;
    const animate = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      const tick = (now: number) => {
        const revealed = Math.floor(Math.max(0, now - start) / 600 * text.length);
        setDisplay(Array.from(text, (char, i) =>
          i < revealed || char === " " ? char : CHARS[Math.floor(Math.random() * CHARS.length)]
        ).join(""));
        if (revealed < text.length) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      window.clearInterval(interval);
      cancelAnimationFrame(frame);
      if (visible && !preference.matches) {
        animate();
        interval = window.setInterval(animate, 2000);
      } else {
        setDisplay(text);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element.current);
    preference.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      window.clearInterval(interval);
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", sync);
    };
  }, [text]);

  return (
    <span ref={element} className="relative inline-block">
      <span className="opacity-0">{text}</span>
      <span aria-hidden="true" className="absolute inset-0 overflow-hidden whitespace-nowrap">{display}</span>
    </span>
  );
}
