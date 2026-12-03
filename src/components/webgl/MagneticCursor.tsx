"use client";

import { useEffect, useRef, useState } from "react";

export default function MagneticCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    if (!finePointer.matches) return;

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: target.x, y: target.y };
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.opacity = "1";
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = "1";
      }

      const el = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        el?.closest("a, button, [data-cursor='hover']")
      );
      setHovering(isInteractive);
    };

    const tick = () => {
      ring.x += (target.x - ring.x) * 0.14;
      ring.y += (target.y - ring.y) * 0.14;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] hidden [@media(pointer:fine)]:block">
      <div
        ref={dotRef}
        style={{ opacity: 0 }}
        className="fixed top-0 left-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-[#d4ff00] mix-blend-difference transition-opacity duration-200"
      />
      <div
        ref={ringRef}
        style={{ opacity: 0 }}
        className={`fixed top-0 left-0 rounded-full border transition-[width,height,margin,border-color,background-color,opacity] duration-200 ease-out ${
          hovering
            ? "-ml-6 -mt-6 h-12 w-12 border-[#d4ff00]/80 bg-[#d4ff00]/10"
            : "-ml-4 -mt-4 h-8 w-8 border-white/35 bg-transparent"
        }`}
      />
    </div>
  );
}
