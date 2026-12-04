import React, { useLayoutEffect, useRef, useState } from 'react';
import { MotionValue, useTransform, motion } from 'motion/react';
import { yGlyph } from './yGlyphData';

interface YGlyphProps {
  fillPercent: MotionValue<number>;
  outlineWidth: MotionValue<string>;
  reducedMotion: boolean;
  className?: string;
}

const { d, advanceWidth } = yGlyph;

// The path was generated with getPath(0, ascender, unitsPerEm).
// In SVG space: y=649 is the glyph top, y=2409 is the baseline (stem bottom).
// viewBox spans only the actual ink: x=0, y=649, w=advanceWidth, h=(2409-649)=1760
const GLYPH_TOP_SVG = 649;
const GLYPH_BOT_SVG = 2409;
const GLYPH_H_SVG = GLYPH_BOT_SVG - GLYPH_TOP_SVG; // 1760

// Width in em relative to unitsPerEm=2048
const WIDTH_EM = advanceWidth / 2048; // ~0.4463em
// Height in em: cap-height / unitsPerEm (1760/2048 ≈ 0.8594em)
const HEIGHT_EM = GLYPH_H_SVG / 2048;

export const YGlyph: React.FC<YGlyphProps> = ({
  fillPercent,
  outlineWidth,
  reducedMotion,
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  // Track the Y glyph's position fraction within the heading (0–1)
  const [posFrac, setPosFrac] = useState({ start: 0.11, end: 0.22 });

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const measure = () => {
      // Find the motion.span that actually holds the inline-block text and has the background-image
      const textSpan = svg.closest('.whitespace-nowrap') as HTMLElement | null;
      const heading = textSpan || (svg.closest('.vyugam-main-title') as HTMLElement | null);
      if (!heading) return;
      const svgRect = svg.getBoundingClientRect();
      const headingRect = heading.getBoundingClientRect();
      if (headingRect.width === 0) return;
      const start = (svgRect.left - headingRect.left) / headingRect.width;
      const end = (svgRect.right - headingRect.left) / headingRect.width;
      setPosFrac({ start, end });
    };

    // Measure after fonts load and on resize
    measure();
    const ro = new ResizeObserver(measure);
    const target = svg.closest('.whitespace-nowrap') || svg.closest('.vyugam-main-title');
    if (target) ro.observe(target);
    if (document.fonts?.ready) document.fonts.ready.then(measure);

    return () => ro.disconnect();
  }, []);

  // Map heading-level fillPercent to a local 0–100 fill within just the Y glyph
  const localFill = useTransform(fillPercent, (v: number) => {
    if (reducedMotion) return '100%';
    const startPct = posFrac.start * 100;
    const endPct = posFrac.end * 100;
    const range = endPct - startPct;
    if (range <= 0) return v >= startPct ? '100%' : '0%';
    const local = Math.max(0, Math.min(1, (v - startPct) / range));
    return `${(local * 100).toFixed(2)}%`;
  });

  return (
    <svg
      ref={svgRef}
      data-y-glyph="true"
      aria-hidden="true"
      viewBox={`0 ${GLYPH_TOP_SVG} ${advanceWidth} ${GLYPH_H_SVG}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        display: 'inline-block',
        // Width matches the advance width in em
        width: `${WIDTH_EM.toFixed(5)}em`,
        // Height matches the cap-height so it aligns with V, U, G…
        height: `${HEIGHT_EM.toFixed(5)}em`,
        // Align bottom of SVG box with the text baseline
        verticalAlign: 'baseline',
        overflow: 'visible',
        // Slight kerning correction: Anton V→Y and Y→U kerning
        marginLeft: '-0.01em',
        marginRight: '-0.005em',
      }}
    >
      <defs>
        <linearGradient
          id="y-glyph-fill"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
          gradientUnits="objectBoundingBox"
        >
          {/* Stop position is derived from heading-level fillPercent mapped to local Y progress */}
          <motion.stop offset={localFill} stopColor="#ffffff" />
          <motion.stop offset={localFill} stopColor="transparent" />
        </linearGradient>
      </defs>
      <motion.path
        d={d}
        fill="url(#y-glyph-fill)"
        stroke="rgba(255,255,255,0.92)"
        strokeWidth={reducedMotion ? 0 : outlineWidth}
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        paintOrder="stroke"
      />
    </svg>
  );
};

export default YGlyph;
