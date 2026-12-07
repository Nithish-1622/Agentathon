"use client";

// Stroke Draw Type: outline type that draws itself with a pen, then fills from below like
// liquid rising in a glass. A small accent glow rides the leading end of every stroke.
// A supplied progress value lets the hero scrub the same drawing timeline in either direction.

import {
  type ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { cubicBezier } from "framer-motion";

export interface StrokeDrawTypeProps {
  text: string;
  fontFamily: string;
  fontWeight?: number;
  fontSize?: number;
  letterSpacing?: number;
  color?: string;
  accentColor?: string;
  progress?: number;
  preserveAspectRatio?: string;
  duration?: number;
  stagger?: number;
  completedWordFills?: Readonly<Record<string, ReactNode>>;
  className?: string;
}

const FS = 100; // font size in SVG user units; the viewBox scales it to the container
const DASH_MAX = 900;
const TIP = 7;
const DROPS = 3;
const SAMPLES = 9;
const subscribeNoop = () => () => {};
const getTrue = () => true;
const getFalse = () => false;


const drawEase = cubicBezier(0.55, 0.06, 0.35, 1);
const fillEase = cubicBezier(0.3, 0, 0.2, 1);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

interface Letter {
  ch: string;
  x: number;
  left: number;
  right: number;
  /** Estimated length of the glyph's longest contour (text has no getTotalLength). */
  dash: number;
}
interface Layout {
  letters: Letter[];
  vb: [number, number, number, number];
  top: number;
  bottom: number;
}
interface Drop {
  x: number;
  r: number;
  k: number; // spring stiffness; slow drops hang back as beads
  off: number;
}

export function StrokeDrawType({
  text, fontFamily, fontSize = 100, fontWeight = 400,
  letterSpacing = -0.045, color: ink = "#ffffff", accentColor: accent = "#dcae26",
  progress, preserveAspectRatio, duration = 1.1, stagger = 0.075, completedWordFills, className,
}: StrokeDrawTypeProps) {
  const strokeWidth = 1.6;
  const fill = ink;
  // Gate on mount so the server render and hydration agree; the preference applies right after.
  const mounted = useSyncExternalStore(subscribeNoop, getTrue, getFalse);
  const reduced = (useReducedMotion() ?? false) && mounted;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids = {
    mask: `sdt-mask-${uid}`,
    goo: `sdt-goo-${uid}`,
    glow: `sdt-glow-${uid}`,
  };

  const animationStart = useRef<number | null>(null);
  const measureRef = useRef<SVGTextElement>(null);
  const strokeEls = useRef<(SVGTextElement | null)[]>([]);
  const tipEls = useRef<(SVGTextElement | null)[]>([]);
  const surfaceEls = useRef<(SVGPathElement | null)[]>([]);
  const dropEls = useRef<(SVGCircleElement | null)[]>([]);
  const fillGroupRef = useRef<SVGGElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [finished, setFinished] = useState(false);

  const sw = (strokeWidth * FS) / fontSize;

  // Measure per-letter positions (kerning included) and the word's box.
  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      let box: DOMRect;
      try {
        box = el.getBBox();
      } catch {
        return;
      }
      if (!box.width) return;
      const letters: Letter[] = [];
      let idx = 0;
      for (const ch of Array.from(text)) {
        if (ch.trim()) {
          const start = el.getStartPositionOfChar(idx);
          const ext = el.getExtentOfChar(idx);
          const w = ext.width;
          letters.push({
            ch,
            x: start.x,
            left: ext.x,
            right: ext.x + w,
            dash: Math.min(DASH_MAX, 2.4 * w + FS * 1.05),
          });
        }
        idx += ch.length;
      }
      const pad = sw * 2 + FS * 0.05;
      setLayout({
        letters,
        vb: [
          box.x - pad,
          box.y - pad,
          box.width + pad * 2,
          box.height + pad * 2,
        ],
        top: box.y,
        bottom: box.y + box.height,
      });
    };
    measure();
    void document.fonts?.load(`${fontWeight} ${FS}px ${fontFamily}`, text).then(measure).catch(() => {});
    document.fonts?.ready.then(measure);
    return () => {
      alive = false;
    };
  }, [text, fontFamily, fontWeight, letterSpacing, sw]);

  const n = layout?.letters.length ?? 0;
  const drawEnd = duration;
  const fillStart = duration * 0.58;
  const fillDur = duration * 0.85;
  const delay = 0;
  const total = Math.max(0, n - 1) * stagger + fillStart + fillDur;

  const drops = useMemo<Drop[]>(() => {
    if (!layout) return [];
    let state = 7;
    const rand = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const out: Drop[] = [];
    for (const l of layout.letters) {
      const w = l.right - l.left;
      for (let d = 0; d < DROPS; d++) {
        out.push({
          x:
            l.left +
            w * (0.2 + 0.6 * ((d + 0.5) / DROPS)) +
            (rand() - 0.5) * w * 0.15,
          r: FS * (0.035 + rand() * 0.035),
          k: 55 + rand() * 110,
          off: FS * (0.02 + rand() * 0.04),
        });
      }
    }
    return out;
  }, [layout]);

  const sim = useRef({
    surface: new Float64Array(0),
    prevSurface: new Float64Array(0),
    dropY: new Float64Array(0),
    dropV: new Float64Array(0),
  });

  // Reset the per-letter buffers when the layout changes.
  useLayoutEffect(() => {
    const s = sim.current;
    s.surface = new Float64Array(n);
    s.prevSurface = new Float64Array(n);
    s.dropY = new Float64Array(n * DROPS).fill(1e4);
    s.dropV = new Float64Array(n * DROPS);
  }, [n]);

  // Writes one frame. `draw[i]` and `level[i]` are 0..1; `vel[i]` is the surface speed for the wave.
  const paint = useCallback(
    (
      draw: ArrayLike<number>,
      level: ArrayLike<number>,
      t: number,
      dt: number,
      settleDrops: boolean,
    ) => {
      if (!layout) return;
      const { letters, top, bottom } = layout;
      const s = sim.current;
      const lo = top - FS * 0.12;
      const hi = bottom + FS * 0.16;
      let anyPartial = false;
      for (let i = 0; i < letters.length; i++) {
        const p = draw[i];
        const stroke = strokeEls.current[i];
        const tip = tipEls.current[i];
        if (stroke) {
          if (p >= 1) {
            stroke.style.strokeDasharray = "none";
            stroke.style.strokeDashoffset = "0";
          } else {
            const L = letters[i].dash;
            stroke.style.strokeDasharray = `${L} ${L}`;
            stroke.style.strokeDashoffset = (L * (1 - p)).toFixed(2);
          }
          stroke.style.opacity = p <= 0 ? "0" : "1";
        }
        if (tip) {
          const along = p * letters[i].dash;
          tip.style.strokeDasharray = `${TIP} ${DASH_MAX * 2}`;
          tip.style.strokeDashoffset = (-(along - TIP)).toFixed(2);
          const vis = p > 0 && p < 1 ? Math.min(1, p * 12, (1 - p) * 6) : 0;
          tip.style.opacity = vis.toFixed(3);
        }

        const lv = clamp01(level[i]);
        if (lv > 0 && lv < 1) anyPartial = true;
        const y = hi + (lo - hi) * lv;
        s.prevSurface[i] = s.surface[i] || y;
        s.surface[i] = y;
        const vel = dt > 0 ? (y - s.prevSurface[i]) / dt : 0;
        const amp =
          Math.min(FS * 0.035, Math.abs(vel) * 0.012) +
          (lv > 0 && lv < 1 ? FS * 0.008 : 0);
        const l = letters[i];
        const x0 = l.left - FS * 0.08;
        const x1 = l.right + FS * 0.08;
        let d = `M${x0.toFixed(1)} ${(hi + FS).toFixed(1)}`;
        for (let k = 0; k <= SAMPLES; k++) {
          const x = x0 + ((x1 - x0) * k) / SAMPLES;
          const wy =
            y +
            amp * Math.sin(x * 0.11 + t * 7 + i * 1.7) +
            amp * 0.5 * Math.sin(x * 0.27 - t * 4.3);
          d += `L${x.toFixed(1)} ${wy.toFixed(1)}`;
        }
        d += `L${x1.toFixed(1)} ${(hi + FS).toFixed(1)}Z`;
        surfaceEls.current[i]?.setAttribute("d", d);

        for (let k = 0; k < DROPS; k++) {
          const di = i * DROPS + k;
          const drop = drops[di];
          const el = dropEls.current[di];
          if (!drop || !el) continue;
          const target = y + drop.off + drop.r;
          if (settleDrops || dt <= 0 || s.dropY[di] > 9e3) {
            s.dropY[di] = target;
            s.dropV[di] = 0;
          } else {
            // Damped spring, sub-stepped. Slow drops hang above a falling surface.
            const steps = 3;
            const h = dt / steps;
            for (let q = 0; q < steps; q++) {
              const a = -drop.k * (s.dropY[di] - target) - 11 * s.dropV[di];
              s.dropV[di] += a * h;
              s.dropY[di] += s.dropV[di] * h;
            }
          }
          el.setAttribute("cy", s.dropY[di].toFixed(2));
        }
      }
      // A full or empty mask is a plain fill; skip the goo pass then.
      const g = fillGroupRef.current;
      if (g) {
        const allFull =
          !anyPartial &&
          Array.from({ length: letters.length }, (_, i) => level[i] >= 1).every(
            Boolean,
          );
        const dropsSettled = s.dropV.every((v) => Math.abs(v) < 0.5);
        g.setAttribute(
          "mask",
          allFull && dropsSettled ? "none" : `url(#${ids.mask})`,
        );
      }
    },
    [layout, drops, ids.mask],
  );

  // Timeline: per-letter draw and fill amounts at time `t` (seconds since start).
  const timeline = useCallback(
    (t: number, draw: Float64Array, level: Float64Array) => {
      for (let i = 0; i < n; i++) {
        const s0 = delay + i * stagger;
        draw[i] = drawEase(clamp01((t - s0) / drawEnd));
        level[i] = fillEase(clamp01((t - s0 - fillStart) / fillDur));
      }
    },
    [n, delay, stagger, drawEnd, fillStart, fillDur],
  );

  useLayoutEffect(() => {
    if (!layout) return;
    const draw = new Float64Array(n);
    const level = new Float64Array(n);
    const render = (t: number, dt: number, settle: boolean) => {
      timeline(t, draw, level);
      paint(draw, level, t, dt, settle);
    };
    if (reduced || progress !== undefined) {
      const fraction = reduced ? 1 : clamp01(progress ?? 0);
      render(total * fraction, 0, true);
      setFinished(fraction === 1);
      return;
    }
    const now = performance.now();
    const start = animationStart.current ?? now;
    animationStart.current = start;
    const elapsed = (now - start) / 1000;
    render(Math.min(total, elapsed), 0, true);
    setFinished(elapsed >= total);
    if (elapsed >= total) return;
    let last = now;
    let id = 0;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      render(t, Math.min((now - last) / 1000, 1 / 30), t >= total);
      last = now;
      if (t < total) id = requestAnimationFrame(tick);
      else setFinished(true);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [layout, n, reduced, progress, total, timeline, paint]);

  const vb = layout?.vb;
  const textProps = {
    fontSize: FS,
    style: {
      fontFamily,
      fontWeight,
      letterSpacing: `${letterSpacing}em`,
      fontKerning: "normal" as const,
    },
  };
  const maxWidth = vb ? (vb[2] * fontSize) / FS : undefined;
  let nextLetter = 0;
  const words = finished && layout && completedWordFills
    ? text.trim().split(/\s+/).map((word) => {
        const letters = layout.letters.slice(nextLetter, nextLetter + Array.from(word).length);
        nextLetter += letters.length;
        return { word, letters, fill: completedWordFills[word] };
      })
    : [];

  return (
    <span
      className={cn("relative flex w-full justify-center", className)}
    >
      <span className="sr-only">{text}</span>
      <svg
        aria-hidden="true"
        focusable="false"
        preserveAspectRatio={preserveAspectRatio}
        viewBox={vb ? vb.map((v) => v.toFixed(2)).join(" ") : "0 -100 600 130"}
        className="block h-auto w-full overflow-visible"
        style={{
          maxWidth,
          aspectRatio: vb ? `${vb[2]} / ${vb[3]}` : undefined,
        }}
      >
        <text ref={measureRef} x={0} y={0} {...textProps} visibility="hidden">
          {text}
        </text>
        {layout && vb ? (
          <>
            <defs>
              <filter
                id={ids.goo}
                filterUnits="userSpaceOnUse"
                x={vb[0]}
                y={vb[1] - FS * 0.3}
                width={vb[2]}
                height={vb[3] + FS * 0.6}
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation={FS * 0.032}
                  result="b"
                />
                <feColorMatrix
                  in="b"
                  type="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                  result="g"
                />
                <feGaussianBlur in="g" stdDeviation={FS * 0.008} />
              </filter>
              <mask
                id={ids.mask}
                maskUnits="userSpaceOnUse"
                x={vb[0]}
                y={vb[1] - FS * 0.3}
                width={vb[2]}
                height={vb[3] + FS * 0.6}
              >
                <g filter={`url(#${ids.goo})`} fill="#fff">
                  {layout.letters.map((_, i) => (
                    <path
                      key={i}
                      ref={(el) => void (surfaceEls.current[i] = el)}
                    />
                  ))}
                  {drops.map((d, i) => (
                    <circle
                      key={i}
                      ref={(el) => void (dropEls.current[i] = el)}
                      cx={d.x}
                      cy={layout.bottom + FS}
                      r={d.r}
                    />
                  ))}
                </g>
              </mask>
              <filter
                id={ids.glow}
                filterUnits="userSpaceOnUse"
                x={vb[0]}
                y={vb[1]}
                width={vb[2]}
                height={vb[3]}
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur
                  in="SourceGraphic"
                  stdDeviation={FS * 0.03}
                  result="halo"
                />
                <feMerge>
                  <feMergeNode in="halo" />
                  <feMergeNode in="halo" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g ref={fillGroupRef} mask={`url(#${ids.mask})`} fill={fill}>
              {layout.letters.map((l, i) => (
                <text key={i} x={l.x} y={0} {...textProps}>
                  {l.ch}
                </text>
              ))}
            </g>
            <g
              fill="none"
              stroke={ink}
              strokeWidth={sw}
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              {layout.letters.map((l, i) => (
                <text
                  key={i}
                  ref={(el) => void (strokeEls.current[i] = el)}
                  x={l.x}
                  y={0}
                  {...textProps}
                  style={{ ...textProps.style, opacity: 0 }}
                >
                  {l.ch}
                </text>
              ))}
            </g>
            <g
              fill="none"
              stroke={accent}
              strokeWidth={sw * 2.4}
              strokeLinecap="round"
              filter={!reduced ? `url(#${ids.glow})` : undefined}
            >
              {layout.letters.map((l, i) => (
                <text
                  key={i}
                  ref={(el) => void (tipEls.current[i] = el)}
                  x={l.x}
                  y={0}
                  {...textProps}
                  style={{ ...textProps.style, opacity: 0 }}
                >
                  {l.ch}
                </text>
              ))}
            </g>
            {words.map(({ word, letters, fill: wordFill }, index) => {
              if (!wordFill || !letters.length) return null;
              const clipId = `word-${uid}-${index}`;
              const left = letters[0].left - sw;
              const right = letters[letters.length - 1].right + sw;
              return (
                <g key={clipId} data-completed-word={word}>
                  <defs>
                    <clipPath id={clipId}>
                      {letters.map((letter, i) => (
                        <text key={i} x={letter.x} y={0} {...textProps}>{letter.ch}</text>
                      ))}
                    </clipPath>
                  </defs>
                  <g clipPath={`url(#${clipId})`}>
                    <foreignObject x={left} y={vb[1]} width={right - left} height={vb[3]}>
                      {wordFill}
                    </foreignObject>
                    <g className="stroke-draw-inner-edge" fill="none" strokeLinejoin="round">
                      {letters.map((letter, i) => (
                        <text key={i} x={letter.x} y={0} {...textProps}>{letter.ch}</text>
                      ))}
                    </g>
                  </g>
                </g>
              );
            })}
          </>
        ) : null}
      </svg>
    </span>
  );
}

export default StrokeDrawType;
