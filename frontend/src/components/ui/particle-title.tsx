import { useEffect, useRef } from 'react';

import { gatherParticles } from './gather-particles';

export function ParticleTitle({ text }: { text: string }) {
  const labelRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const label = labelRef.current;
    const canvas = canvasRef.current;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    if (!label || !canvas || preference.matches) return;
    const raster = document.createElement('canvas');
    const ink = raster.getContext('2d', { willReadFrequently: true });
    if (!ink) return;

    const bounds = label.getBoundingClientRect();
    const style = getComputedStyle(label);
    const padding = 12;
    const width = Math.ceil(bounds.width) + padding * 2;
    const height = Math.ceil(bounds.height) + padding * 2;
    canvas.width = raster.width = width;
    canvas.height = raster.height = height;
    ink.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ink.fillStyle = style.color;
    ink.textBaseline = 'middle';

    // Read each character's laid-out position so the particles follow wrapped text too.
    const range = document.createRange();
    const node = label.firstChild;
    if (!node) return;
    for (let index = 0; index < text.length; index++) {
      range.setStart(node, index);
      range.setEnd(node, index + 1);
      const rect = range.getBoundingClientRect();
      ink.fillText(text[index], padding + rect.left - bounds.left,
        padding + rect.top - bounds.top + rect.height / 2);
    }

    const finish = () => {
      stop?.();
      delete label.dataset.particleRevealing;
      canvas.hidden = true;
    };
    const stop = gatherParticles(canvas, ink, style.color,
      opacity => label.style.setProperty('--particle-text-opacity', String(opacity)), finish);
    if (!stop) return;
    label.dataset.particleRevealing = '';
    preference.addEventListener('change', finish);
    return () => {
      finish();
      preference.removeEventListener('change', finish);
    };
  }, [text]);

  return (
    <span className="relative inline-block max-w-full">
      <span ref={labelRef} className="data-[particle-revealing]:opacity-[var(--particle-text-opacity)]">
        {text}
      </span>
      <canvas ref={canvasRef} aria-hidden="true" hidden className="pointer-events-none absolute -left-3 -top-3 max-w-none" />
    </span>
  );
}
