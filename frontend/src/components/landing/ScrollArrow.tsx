/**
 * ScrollArrow — Scroll-driven arrow that emerges from the Y-stem bottom
 * when the heading fill reaches halfway through the first "A",
 * stays white over the hero div, turns gold as it enters AboutSection,
 * follows a sweeping curve with a loop-de-loop on the right, and vanishes at End.
 */
import React, { useLayoutEffect, useRef } from 'react';
import { useReducedMotion, useScroll, useMotionValueEvent } from 'motion/react';
import { yGlyph } from './yGlyphData';

// ─── Tunable constants ────────────────────────────────────────────────────────
const ARROW_HEAD_WIDTH_RATIO  = 2.2;    // arrowhead base = shaft × this
const ARROW_HEAD_LENGTH_RATIO = 1.4;    // arrowhead length = shaft × this
const BIRTH_START_PROGRESS    = 0.41;   // Hero scrollYProgress where fill is halfway through first "A"
const BIRTH_END_PROGRESS      = 0.72;   // Hero scrollYProgress where birth phase finishes
const TRAIL_MAX_PX            = 180;    // max tail lag behind head during TRAVEL
const BRAND_RED               = '#d9ad28'; // brand gold (from REGISTER TEAM button)
const BOUNDARY_BLEND_PX       = 30;     // half-width of soft white-to-gold blend (60px total)
const DEBUG                   = false;  // gold guide path + S/E dots + console.log
// ─────────────────────────────────────────────────────────────────────────────

const STEM_X0 = yGlyph.stem.x0;          // 291
const STEM_X1 = yGlyph.stem.x1;          // 623
const ADV_W   = yGlyph.advanceWidth;     // 914
const STEM_CENTER_FRAC = (STEM_X0 + STEM_X1) / 2 / ADV_W;
const STEM_WIDTH_FRAC  = (STEM_X1 - STEM_X0) / ADV_W;

interface Pt { x: number; y: number }

export const ScrollArrow: React.FC<{
  wrapperRef: React.RefObject<HTMLDivElement | null>;
}> = ({ wrapperRef }) => {
  const prefersReducedMotion = useReducedMotion();
  const svgRef      = useRef<SVGSVGElement>(null);
  const measureRef  = useRef<SVGPathElement>(null);
  const shaftRef    = useRef<SVGPathElement>(null);
  const headRef     = useRef<SVGPolygonElement>(null);
  const gradRef     = useRef<SVGLinearGradientElement>(null);
  const debugRef    = useRef<SVGPathElement>(null);
  const debugSRef   = useRef<SVGCircleElement>(null);
  const debugERef   = useRef<SVGCircleElement>(null);
  const drawRef = useRef<(sy: number) => void>(() => {});
  const drawFrameRef = useRef<number | null>(null);
  const latestScrollRef = useRef(0);

  const { scrollY } = useScroll();

  const buildPath = (
    S: Pt,
    heroBotY: number,
    aboutTopY: number,
    aboutH: number,
    wrapW: number,
  ): { d: string; E: Pt } => {
    const isMobile = wrapW < 640;

    // Hero bottom crossing point (sweeps gently right from S.x)
    const crossX = Math.max(S.x + (isMobile ? 40 : 120), wrapW * (isMobile ? 0.56 : 0.50));
    const crossY = Math.max(S.y + 80, heroBotY);

    // First control point straight below S so the arrow exits vertically
    const drop1 = Math.max(60, (crossY - S.y) * 0.45);

    // Loop center on the right side of AboutSection (generous radius for clean bold loop)
    const loopCx = wrapW * (isMobile ? 0.76 : 0.78);
    const loopCy = aboutTopY + aboutH * 0.56;
    const rX = isMobile ? Math.max(36, wrapW * 0.09) : Math.min(82, wrapW * 0.062);
    const rY = isMobile ? 52 : 88;

    // Loop entry (from top-left), bottom-left swing, top-over-right exit
    const loopIn: Pt   = { x: loopCx + rX * 0.15, y: loopCy + rY * 0.55 };
    const loopMid: Pt  = { x: loopCx - rX * 0.85, y: loopCy - rY * 0.15 };
    const loopOut: Pt  = { x: loopCx + rX * 0.55, y: loopCy - rY * 0.35 };

    // End point near bottom-right of AboutSection
    const E: Pt = {
      x: wrapW * (isMobile ? 0.94 : 0.965),
      y: aboutTopY + aboutH * 0.84,
    };

    const d = [
      `M ${S.x.toFixed(1)} ${S.y.toFixed(1)}`,
      // Seg 1: Vertical start from Y stem -> sweep down-right to hero bottom
      `C ${S.x.toFixed(1)} ${(S.y + drop1).toFixed(1)}, ${(crossX - wrapW * 0.18).toFixed(1)} ${(crossY - 30).toFixed(1)}, ${crossX.toFixed(1)} ${crossY.toFixed(1)}`,
      // Seg 2: Hero bottom -> curve down-right into loop entry
      `C ${(crossX + wrapW * 0.12).toFixed(1)} ${(crossY + 30).toFixed(1)}, ${(loopCx + rX * 0.9).toFixed(1)} ${(loopCy - rY * 0.3).toFixed(1)}, ${loopIn.x.toFixed(1)} ${loopIn.y.toFixed(1)}`,
      // Seg 3: Loop bottom -> swing left and up
      `C ${(loopCx - rX * 0.4).toFixed(1)} ${(loopCy + rY * 1.15).toFixed(1)}, ${(loopCx - rX * 1.15).toFixed(1)} ${(loopCy + rY * 0.45).toFixed(1)}, ${loopMid.x.toFixed(1)} ${loopMid.y.toFixed(1)}`,
      // Seg 4: Loop top -> curve over and exit right
      `C ${(loopCx - rX * 0.55).toFixed(1)} ${(loopCy - rY * 0.95).toFixed(1)}, ${(loopCx + rX * 0.15).toFixed(1)} ${(loopCy - rY * 0.75).toFixed(1)}, ${loopOut.x.toFixed(1)} ${loopOut.y.toFixed(1)}`,
      // Seg 5: Loop exit -> sweep down-right to End
      `C ${(loopOut.x + wrapW * 0.08).toFixed(1)} ${(loopOut.y + aboutH * 0.10).toFixed(1)}, ${(E.x - wrapW * 0.06).toFixed(1)} ${(E.y + 10).toFixed(1)}, ${E.x.toFixed(1)} ${E.y.toFixed(1)}`,
    ].join(' ');

    return { d, E };
  };

  const draw = (sy: number) => {
    const wrap = wrapperRef.current;
    const svg  = svgRef.current;
    const mPath = measureRef.current;
    const shaft = shaftRef.current;
    const head  = headRef.current;
    const grad  = gradRef.current;
    if (!wrap || !svg || !mPath || !shaft || !head || !grad) return;

    const ySvg          = wrap.querySelector<SVGSVGElement>('[data-y-glyph]');
    const heroSection   = wrap.querySelector<HTMLElement>('#home');
    const heroContainer = wrap.querySelector<HTMLElement>('[data-hero-container]');
    const aboutSection  = wrap.querySelector<HTMLElement>('#about');
    if (!ySvg || !heroSection || !heroContainer || !aboutSection) return;

    const wrapRect = wrap.getBoundingClientRect();
    const heroRect = heroSection.getBoundingClientRect();
    const vh = window.innerHeight;
    const heroScrollRange = Math.max(1, heroRect.height - vh);
    const heroTopPage = heroRect.top + sy;
    const heroProgress = (sy - heroTopPage) / heroScrollRange;

    if (heroProgress < BIRTH_START_PROGRESS) {
      if (svg.style.display !== 'none') svg.style.display = 'none';
      return;
    }
    if (svg.style.display === 'none') svg.style.display = '';

    const yRect = ySvg.getBoundingClientRect();
    const contRect = heroContainer.getBoundingClientRect();
    const aboutRect = aboutSection.getBoundingClientRect();
    const wrapW = wrapRect.width;
    const wrapH = wrapRect.height;
    if (wrapW <= 0 || wrapH <= 0) return;

    // Keep SVG sized to wrapper
    svg.setAttribute('viewBox', `0 0 ${wrapW} ${wrapH}`);
    svg.style.width  = `${wrapW}px`;
    svg.style.height = `${wrapH}px`;

    // Live wrapper-relative coordinates (-1.5px Y overlap seals subpixel hairline seam with Y stem)
    const S: Pt = {
      x: (yRect.left - wrapRect.left) + yRect.width * STEM_CENTER_FRAC,
      y: yRect.bottom - wrapRect.top - 1.5,
    };
    const shaftW = Math.max(4, yRect.width * STEM_WIDTH_FRAC);
    const heroBotY  = contRect.bottom - wrapRect.top;
    const aboutTopY = aboutRect.top - wrapRect.top;
    const aboutH    = aboutRect.height;

    const { d, E } = buildPath(S, heroBotY, aboutTopY, aboutH, wrapW);
    mPath.setAttribute('d', d);
    const totalLen = mPath.getTotalLength();
    if (totalLen <= 0) return;

    // Timeline keyframes:
    // 1. BIRTH: heroProgress [BIRTH_START_PROGRESS .. BIRTH_END_PROGRESS]
    // 2. TRAVEL: from birthEndScroll until E reaches ~72% of viewport height
    // 3. SEGREGATE: tail stays connected to Y (tailLen = 0) until VYUGAM clears the navbar (yRect.bottom <= 72)
    // 4. ARRIVE & VANISH: next ~220px of scroll after arrival
    const birthStartScroll = heroTopPage + BIRTH_START_PROGRESS * heroScrollRange;
    const birthEndScroll   = heroTopPage + BIRTH_END_PROGRESS * heroScrollRange;
    const ePageY           = wrapRect.top + sy + E.y;
    const vyugamClearScroll = heroProgress >= 1
      ? sy + (yRect.bottom - 72)
      : Number.POSITIVE_INFINITY;
    const arriveScroll     = Math.max(birthEndScroll + 150, ePageY - vh * 0.72);
    const vanishScroll     = arriveScroll + 220;

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const birthFrac  = clamp01((sy - birthStartScroll) / Math.max(1, birthEndScroll - birthStartScroll));
    const travelFrac = clamp01((sy - birthEndScroll) / Math.max(1, arriveScroll - birthEndScroll));
    const vanishFrac = clamp01((sy - arriveScroll) / Math.max(1, vanishScroll - arriveScroll));

    // Birth grows arrow along the hero portion of the path
    const birthTargetLen = Math.min(totalLen * 0.24, Math.max(100, (heroBotY - S.y) * 0.65));

    let headLen: number;
    let tailLen: number;

    if (vanishFrac > 0) {
      headLen = totalLen;
      const startTail = Math.max(0, totalLen - TRAIL_MAX_PX);
      tailLen = startTail + (totalLen - startTail) * vanishFrac;
    } else if (travelFrac > 0) {
      headLen = birthTargetLen + (totalLen - birthTargetLen) * travelFrac;
      // Stay connected to Y until VYUGAM has scrolled out of view, then detach smoothly
      const detachFrac = clamp01((sy - vyugamClearScroll) / 180);
      const targetTail = Math.max(0, headLen - TRAIL_MAX_PX);
      tailLen = targetTail * detachFrac;
    } else {
      headLen = birthTargetLen * birthFrac;
      tailLen = 0;
    }

    // Shaft
    const visibleLen = Math.max(0, headLen - tailLen);
    shaft.setAttribute('d', d);
    shaft.setAttribute('stroke-width', String(shaftW));
    shaft.setAttribute('stroke-dasharray', `${visibleLen} ${totalLen}`);
    shaft.setAttribute('stroke-dashoffset', `${-tailLen}`);

    // Arrowhead
    const headPt = mPath.getPointAtLength(Math.min(totalLen, headLen));
    const prevPt = mPath.getPointAtLength(Math.max(0, headLen - 4));
    const angle  = Math.atan2(headPt.y - prevPt.y, headPt.x - prevPt.x);

    // Scale head smoothly in at birth (first 25% of birth) and out at vanish (last 20%)
    let headScale = 1;
    if (birthFrac < 0.25) {
      headScale = birthFrac / 0.25;
    } else if (vanishFrac > 0.8) {
      headScale = 1 - (vanishFrac - 0.8) / 0.2;
    }
    headScale = clamp01(headScale);

    const hw = (shaftW * ARROW_HEAD_WIDTH_RATIO) / 2;
    const hl = shaftW * ARROW_HEAD_LENGTH_RATIO;
    const overlap = 1; // 1px overlap with shaft to prevent seam
    const localPts: Pt[] = [
      { x: hl - overlap, y: 0 },
      { x: -overlap,     y: -hw },
      { x: -overlap,     y: hw },
    ];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const polyPts = localPts
      .map((p) => ({
        x: headPt.x + p.x * cos - p.y * sin,
        y: headPt.y + p.x * sin + p.y * cos,
      }))
      .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
      .join(' ');

    head.setAttribute('points', polyPts);
    head.style.transformOrigin = `${headPt.x.toFixed(2)}px ${headPt.y.toFixed(2)}px`;
    head.style.transform = `scale(${headScale.toFixed(4)})`;
    head.style.opacity = vanishFrac >= 1 ? '0' : String(headScale);

    // Live white-to-gold gradient anchored to the hero div's bottom edge
    grad.setAttribute('x1', '0');
    grad.setAttribute('x2', '0');
    grad.setAttribute('y1', String(heroBotY - BOUNDARY_BLEND_PX));
    grad.setAttribute('y2', String(heroBotY + BOUNDARY_BLEND_PX));

    if (DEBUG) {
      debugRef.current?.setAttribute('d', d);
      debugSRef.current?.setAttribute('cx', String(S.x));
      debugSRef.current?.setAttribute('cy', String(S.y));
      debugERef.current?.setAttribute('cx', String(E.x));
      debugERef.current?.setAttribute('cy', String(E.y));
    }
  };

  drawRef.current = draw;

  const scheduleDraw = (sy: number) => {
    latestScrollRef.current = sy;
    if (drawFrameRef.current !== null) return;

    drawFrameRef.current = window.requestAnimationFrame(() => {
      drawFrameRef.current = null;
      drawRef.current(latestScrollRef.current);
    });
  };

  useLayoutEffect(() => {
    if (prefersReducedMotion) return;
    const update = () => drawRef.current(window.scrollY);
    update();
    document.fonts?.ready?.then(update);
    const ro = new ResizeObserver(update);
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    return () => {
      ro.disconnect();
      if (drawFrameRef.current !== null) {
        window.cancelAnimationFrame(drawFrameRef.current);
        drawFrameRef.current = null;
      }
    };
  }, [prefersReducedMotion, wrapperRef]);

  useMotionValueEvent(scrollY, 'change', (sy) => {
    if (prefersReducedMotion) return;
    scheduleDraw(sy);
  });

  if (prefersReducedMotion) return null;

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        overflow: 'visible',
        zIndex: 20,
        display: 'none',
      }}
    >
      <defs>
        <linearGradient
          ref={gradRef}
          id="scroll-arrow-gradient"
          x1="0"
          y1="0"
          x2="0"
          y2="100"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor={BRAND_RED} />
        </linearGradient>
      </defs>

      {/* Hidden path used for getTotalLength / getPointAtLength */}
      <path ref={measureRef} fill="none" stroke="none" />

      {/* Visible shaft */}
      <path
        ref={shaftRef}
        fill="none"
        stroke="url(#scroll-arrow-gradient)"
        strokeLinecap="butt"
        strokeLinejoin="round"
      />

      {/* Arrowhead */}
      <polygon ref={headRef} fill="url(#scroll-arrow-gradient)" />

      {DEBUG && (
        <>
          <path ref={debugRef} fill="none" stroke="gold" strokeWidth="2" opacity="0.5" />
          <circle ref={debugSRef} r="6" fill="lime" />
          <circle ref={debugERef} r="6" fill="gold" />
        </>
      )}
    </svg>
  );
};

export default ScrollArrow;
