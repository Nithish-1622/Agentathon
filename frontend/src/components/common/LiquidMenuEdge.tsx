import { useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';

interface LiquidMenuEdgeProps {
  open: boolean;
  navigation: RefObject<HTMLDivElement | null>;
}

/** One moving path trims the glass and draws the highlight on its leading edge. */
export function LiquidMenuEdge({ open, navigation }: LiquidMenuEdgeProps) {
  const edge = useRef<SVGPathElement>(null);
  const progress = useRef({ value: 0 });

  useLayoutEffect(() => {
    const trigger = navigation.current?.querySelector('[data-woven-trigger]');
    const path = edge.current;
    if (!trigger || !path) return;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const paint = () => {
      const button = trigger.getBoundingClientRect();
      navigation.current?.style.setProperty('--sg-header-bottom', navigation.current.getBoundingClientRect().bottom + 'px');
      const x = (button.left + button.width / 2) / window.innerWidth;
      const y = (button.top + button.height / 2) / window.innerHeight;
      const t = progress.current.value;
      const left = x * (1 - t) ** 2;
      const right = x + (1 - x) * Math.min(1, t * 3);
      const width = right - left;
      const top = y * (1 - t);
      const bottom = y + (1 - y) * t;
      const wave = Math.sin(t * Math.PI) * .23;
      const curl = Math.sin(2 * Math.PI * t) * wave;
      path.setAttribute('d', `M ${left + width * .5} ${top}
        Q ${right} ${top - wave * .2} ${right} ${top + wave}
        L ${right} ${bottom - wave * .18}
        C ${right - width * .07} ${bottom + wave * .92},
          ${left + width * .68} ${bottom - curl}, ${left + width * .44} ${bottom - wave * .12}
        S ${left - width * wave * .3} ${bottom - wave * .68}, ${left} ${bottom - wave * 1.4}
        L ${left} ${top + wave * .75} Q ${left} ${top} ${left + width * .5} ${top} Z`);
    };
    paint();
    const tween = gsap.to(progress.current, {
      value: open ? 1 : 0,
      duration: preference.matches ? 0 : open ? 1.35 : .48,
      delay: open && !preference.matches && progress.current.value === 0 ? .17 : 0,
      ease: 'sine.inOut',
      onUpdate: paint,
    });
    const finish = () => { if (preference.matches) tween.progress(1); };
    window.addEventListener('resize', paint);
    preference.addEventListener('change', finish);
    return () => {
      tween.kill();
      window.removeEventListener('resize', paint);
      preference.removeEventListener('change', finish);
    };
  }, [open, navigation]);

  return (
    <svg className="sg-liquid-edge" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="sg-glass-refraction" x="-4%" y="-4%" width="108%" height="108%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".003 .006" numOctaves="2" seed="8" result="ripples" />
          <feDisplacementMap in="SourceGraphic" in2="ripples" scale="32" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <path ref={edge} id="sg-liquid-shape" d="M1 0Z" />
        <clipPath id="sg-liquid-shape-clip"><use href="#sg-liquid-shape" /></clipPath>
        <clipPath id="sg-liquid-clip" clipPathUnits="objectBoundingBox">
          <use href="#sg-liquid-shape" />
        </clipPath>
        <linearGradient id="sg-liquid-glint" x2="1" y2=".25" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b91c1c" /><stop offset=".32" stopColor="#ffbeb8" />
          <stop offset=".56" stopColor="#f14b57" /><stop offset=".84" stopColor="#fff1e9" />
          <stop offset="1" stopColor="#a51529" />
        </linearGradient>
      </defs>
      <g fill="none" clipPath="url(#sg-liquid-shape-clip)">
        <use href="#sg-liquid-shape" stroke="#62091e" strokeWidth=".024" opacity=".58" />
        <use href="#sg-liquid-shape" stroke="url(#sg-liquid-glint)" strokeWidth=".012" opacity=".42" />
        <use href="#sg-liquid-shape" stroke="#fff1dd" strokeWidth=".003" opacity=".85" />
      </g>
    </svg>
  );
}
