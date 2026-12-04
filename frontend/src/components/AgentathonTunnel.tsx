import { useEffect, useRef } from 'react';

interface RingData {
  hw: number;
  hh: number;
  nextHw: number;
  nextHh: number;
  bandTop: number;
  bandSide: number;
  fontSize: number;
  font: string;
  unitWidth: number;
  repeated: string;
  speed: number;
  dir: number;
}

const WORD = 'AGENTATHON';
const RING_COUNT = 40;
const Q = 0.82;

export default function AgentathonTunnel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let rings: RingData[] = [];
    let hwC = 0;
    let hhC = 0;
    let hw0 = 0;
    let hh0 = 0;
    let elapsed = 0;
    let lastTime = 0;
    let rafId = 0;
    let inView = true;
    let disposed = false;

    const buildRings = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(2, rect.width);
      H = Math.max(2, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      hw0 = 0.55 * W;
      hh0 = 0.55 * H;
      hwC = 0.016 * W;
      hhC = 0.15 * H;

      const nextRings: RingData[] = [];
      for (let i = 0; i < RING_COUNT; i++) {
        const qPow = Math.pow(Q, i);
        const qNext = Math.pow(Q, i + 1);
        const hw = hwC + (hw0 - hwC) * qPow;
        const hh = hhC + (hh0 - hhC) * qPow;
        const nextHw = hwC + (hw0 - hwC) * qNext;
        const nextHh = hhC + (hh0 - hhC) * qNext;
        const bandTop = Math.max(1, hh - nextHh);
        const bandSide = Math.max(1, hw - nextHw);
        const bandThickness = Math.min(bandTop, bandSide);
        const fontSize = Math.max(2, bandThickness / 0.72);
        const font = `900 ${fontSize.toFixed(2)}px "Outfit", "Space Grotesk", "Montserrat", sans-serif`;

        ctx.font = font;
        const unitWidth = Math.max(1, ctx.measureText(WORD).width);
        const maxSpan = Math.max(hw * 2, hh * 2);
        const repeatCount = Math.max(3, Math.ceil(maxSpan / unitWidth) + 3);
        const repeated = WORD.repeat(repeatCount);

        nextRings.push({
          hw,
          hh,
          nextHw,
          nextHh,
          bandTop,
          bandSide,
          fontSize,
          font,
          unitWidth,
          repeated,
          speed: fontSize * 0.6,
          dir: i % 2 === 0 ? 1 : -1,
        });
      }
      rings = nextRings;
    };

    const drawFrame = () => {
      if (disposed || W <= 0 || H <= 0) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);

      const cx = W * 0.5;
      const cy = H * 0.5;

      // Faint perspective corner lines from outer ring to center slot
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 29, 29, 0.22)';
      ctx.lineWidth = 1;
      const corners: [number, number][] = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ];
      for (const [sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * hw0, cy + sy * hh0);
        ctx.lineTo(cx + sx * hwC, cy + sy * hhC);
        ctx.stroke();
      }
      ctx.restore();

      // Draw concentric rings outermost first
      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        const offset = ((elapsed * r.speed * r.dir) % r.unitWidth + r.unitWidth) % r.unitWidth;
        const textOffset = offset - r.unitWidth;

        ctx.font = r.font;
        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';

        // Thin 1px red ring outline
        ctx.strokeStyle = 'rgba(225, 29, 29, 0.8)';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - r.hw, cy - r.hh, r.hw * 2, r.hh * 2);

        if (r.fontSize < 3.5) continue;

        // Top band: upright, baseline facing tunnel center (bottom of top band)
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - r.hw, cy - r.hh, r.hw * 2, r.bandTop);
        ctx.clip();
        ctx.fillText(r.repeated, cx - r.hw + textOffset, cy - r.nextHh - r.bandTop * 0.14);
        ctx.restore();

        // Bottom band: rotated 180deg, baseline facing tunnel center
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - r.hw, cy + r.nextHh, r.hw * 2, r.bandTop);
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI);
        ctx.fillText(r.repeated, -r.hw + textOffset, -r.nextHh - r.bandTop * 0.14);
        ctx.restore();

        // Left band: rotated -90deg (reads bottom to top), fills between top & bottom bands
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx - r.hw, cy - r.nextHh, r.bandSide, r.nextHh * 2);
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(r.repeated, -r.nextHh + textOffset, -r.nextHw - r.bandSide * 0.14);
        ctx.restore();

        // Right band: rotated +90deg (reads top to bottom), fills between top & bottom bands
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx + r.nextHw, cy - r.nextHh, r.bandSide, r.nextHh * 2);
        ctx.clip();
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 2);
        ctx.fillText(r.repeated, -r.nextHh + textOffset, -r.nextHw - r.bandSide * 0.14);
        ctx.restore();
      }

      // Glowing red slot in the center
      ctx.save();
      ctx.shadowColor = 'rgba(217, 43, 37, 0.85)';
      ctx.shadowBlur = 24;
      const slotGrad = ctx.createLinearGradient(0, cy - hhC, 0, cy + hhC);
      slotGrad.addColorStop(0, '#7f1d1d');
      slotGrad.addColorStop(0.25, '#d92b25');
      slotGrad.addColorStop(0.5, '#ef4444');
      slotGrad.addColorStop(0.75, '#d92b25');
      slotGrad.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = slotGrad;
      ctx.fillRect(cx - hwC, cy - hhC, hwC * 2, hhC * 2);
      ctx.restore();
    };

    const tick = (now: number) => {
      if (disposed || !inView || document.visibilityState !== 'visible') {
        rafId = 0;
        return;
      }
      if (!lastTime) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;
      drawFrame();
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || disposed || rafId || !inView || document.visibilityState !== 'visible') return;
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    buildRings();
    drawFrame();

    const ro = new ResizeObserver(() => {
      buildRings();
      drawFrame();
    });
    ro.observe(canvas);

    const io = new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView) startLoop();
      else stopLoop();
    });
    io.observe(canvas);

    const onVis = () => {
      if (document.visibilityState === 'visible') startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVis);

    if (!reducedMotion) startLoop();

    return () => {
      disposed = true;
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  );
}
