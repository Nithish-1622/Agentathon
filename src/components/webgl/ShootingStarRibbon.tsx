"use client";

import { useEffect, useRef, useState } from "react";

// Strictly monotonic Y so precomputed LUT maps viewport center Y -> path length in O(1)
const SPLINE_PATH =
  "M 720 180 C 1180 420, 1180 680, 720 920 C 260 1160, 260 1420, 720 1660 C 1180 1900, 1180 2180, 720 2450 C 260 2720, 260 3000, 720 3280 C 1180 3560, 1180 3840, 720 4120 C 300 4380, 320 4640, 720 4860";

const VIEWBOX_HEIGHT = 4900;
const LUT_STEPS = 120;

interface LutEntry {
  len: number;
  x: number;
  y: number;
  angle: number;
}

export default function ShootingStarRibbon() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const auraPathRef = useRef<SVGPathElement | null>(null);
  const tailPathRef = useRef<SVGPathElement | null>(null);
  const coreTailRef = useRef<SVGPathElement | null>(null);
  const headGroupRef = useRef<SVGGElement | null>(null);
  const [totalLength, setTotalLength] = useState(0);

  useEffect(() => {
    const svgPath = pathRef.current;
    if (!svgPath) return;

    const lenTotal = svgPath.getTotalLength();
    setTotalLength(lenTotal);

    // Precompute O(1) LUT once on mount (eliminates per-frame DOM getPointAtLength binary search)
    const lut: LutEntry[] = [];
    for (let i = 0; i <= LUT_STEPS; i++) {
      const len = (i / LUT_STEPS) * lenTotal;
      const pt = svgPath.getPointAtLength(len);
      const prev = svgPath.getPointAtLength(Math.max(0, len - 6));
      const angle = (Math.atan2(pt.y - prev.y, pt.x - prev.x) * 180) / Math.PI;
      lut.push({ len, x: pt.x, y: pt.y, angle });
    }

    const lookupByY = (yTarget: number): LutEntry => {
      if (yTarget <= lut[0].y) return lut[0];
      if (yTarget >= lut[lut.length - 1].y) return lut[lut.length - 1];

      let lo = 0;
      let hi = lut.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (lut[mid].y < yTarget) lo = mid;
        else hi = mid;
      }

      const a = lut[lo];
      const b = lut[hi];
      const span = b.y - a.y || 1;
      const t = (yTarget - a.y) / span;
      return {
        len: a.len + (b.len - a.len) * t,
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        angle: a.angle + (b.angle - a.angle) * t,
      };
    };

    let currentSvgY = 380;
    let targetSvgY = 380;
    let rafId = 0;
    let isRunning = false;

    const computeTargetY = () => {
      const docHeight = containerRef.current?.offsetHeight || document.documentElement.scrollHeight;
      const viewportCenter = window.scrollY + window.innerHeight * 0.52;
      const ratio = Math.min(0.99, Math.max(0.04, viewportCenter / Math.max(docHeight, 1)));
      targetSvgY = ratio * VIEWBOX_HEIGHT;
    };

    const paintStar = (entry: LutEntry) => {
      const headLen = Math.max(120, Math.min(lenTotal, entry.len));
      const tailSpan = Math.min(headLen, 760);
      const innerSpan = Math.min(headLen, 240);

      if (auraPathRef.current) {
        auraPathRef.current.style.strokeDasharray = `${tailSpan} ${lenTotal}`;
        auraPathRef.current.style.strokeDashoffset = `${-(headLen - tailSpan)}`;
      }
      if (tailPathRef.current) {
        tailPathRef.current.style.strokeDasharray = `${tailSpan} ${lenTotal}`;
        tailPathRef.current.style.strokeDashoffset = `${-(headLen - tailSpan)}`;
      }
      if (coreTailRef.current) {
        coreTailRef.current.style.strokeDasharray = `${innerSpan} ${lenTotal}`;
        coreTailRef.current.style.strokeDashoffset = `${-(headLen - innerSpan)}`;
      }
      if (headGroupRef.current) {
        headGroupRef.current.setAttribute(
          "transform",
          `translate(${entry.x.toFixed(1)}, ${entry.y.toFixed(1)}) rotate(${entry.angle.toFixed(1)})`
        );
      }
    };

    const tick = () => {
      const diff = targetSvgY - currentSvgY;
      currentSvgY += diff * 0.14;
      paintStar(lookupByY(currentSvgY));

      if (Math.abs(diff) > 0.6) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentSvgY = targetSvgY;
        paintStar(lookupByY(currentSvgY));
        isRunning = false;
      }
    };

    const wake = () => {
      computeTargetY();
      if (!isRunning) {
        isRunning = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    computeTargetY();
    currentSvgY = targetSvgY;
    paintStar(lookupByY(currentSvgY));

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      <svg
        viewBox={`0 0 1440 ${VIEWBOX_HEIGHT}`}
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          <linearGradient id="solarCometGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff3b00" stopOpacity="0.05" />
            <stop offset="40%" stopColor="#ff7b00" stopOpacity="0.68" />
            <stop offset="78%" stopColor="#ffb703" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#fff3b0" stopOpacity="1" />
          </linearGradient>

          <radialGradient id="solarHeadAura">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="28%" stopColor="#ffe066" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#ff8800" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#ff3b00" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Faint warm trajectory guide track */}
        <path
          ref={pathRef}
          d={SPLINE_PATH}
          fill="none"
          stroke="rgba(255, 168, 56, 0.08)"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Fast layered outer glow stroke (zero SVG blur filter overhead on mobile) */}
        <path
          ref={auraPathRef}
          d={SPLINE_PATH}
          fill="none"
          stroke="#ff7b00"
          strokeWidth="26"
          strokeLinecap="round"
          opacity="0.18"
          style={{
            strokeDasharray: totalLength ? `0 ${totalLength}` : "0 5000",
          }}
        />

        {/* Main burning amber shooting star tail */}
        <path
          ref={tailPathRef}
          d={SPLINE_PATH}
          fill="none"
          stroke="url(#solarCometGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          style={{
            strokeDasharray: totalLength ? `0 ${totalLength}` : "0 5000",
          }}
        />

        {/* Incandescent white-gold core */}
        <path
          ref={coreTailRef}
          d={SPLINE_PATH}
          fill="none"
          stroke="#fff6cc"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.95"
          style={{
            strokeDasharray: totalLength ? `0 ${totalLength}` : "0 5000",
          }}
        />

        {/* Star Head + Ember Sparks */}
        {totalLength > 0 && (
          <g ref={headGroupRef}>
            <ellipse cx="-38" cy="0" rx="54" ry="9" fill="url(#solarHeadAura)" opacity="0.9" />
            <circle cx="-55" cy="-12" r="2.8" fill="#ffbe0b" opacity="0.88" />
            <circle cx="-82" cy="11" r="2.2" fill="#ff7b00" opacity="0.72" />
            <circle cx="-112" cy="-6" r="1.9" fill="#ffe066" opacity="0.62" />
            <circle cx="0" cy="0" r="44" fill="url(#solarHeadAura)" />
            <path
              d="M 0 -26 L 5 -5 L 26 0 L 5 5 L 0 26 L -5 5 L -26 0 L -5 -5 Z"
              fill="#fffdf0"
            />
            <circle cx="0" cy="0" r="7" fill="#ffb703" />
          </g>
        )}
      </svg>
    </div>
  );
}
