import React, { useEffect, useRef, useState } from 'react';

interface Spark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  width: number;
  hot: number;
}

/**
 * Site-wide gold mechanical grinding sparks strictly confined to the outer left
 * and right viewport edges across content divisions (hidden on Hero & 3D Timeline).
 */
export const EdgeMechanicalSparks: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);

  // Hide sparks while viewing Hero (#home) or 3D Timeline (#timeline)
  useEffect(() => {
    const checkVisibility = () => {
      const home = document.getElementById('home');
      const timeline = document.getElementById('timeline');
      const vh = window.innerHeight || 800;

      let hide = false;
      if (home) {
        const r = home.getBoundingClientRect();
        if (r.bottom > vh * 0.45 && r.top < vh * 0.65) hide = true;
      }
      if (!hide && timeline) {
        const r = timeline.getBoundingClientRect();
        if (r.top < vh * 0.4 && r.bottom > vh * 0.6) hide = true;
      }
      setVisible(!hide);
    };

    checkVisibility();
    window.addEventListener('scroll', checkVisibility, { passive: true });
    window.addEventListener('resize', checkVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkVisibility);
      window.removeEventListener('resize', checkVisibility);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const sparks: Spark[] = [];
    const MAX_SPARKS = 140;

    const spawnBurst = (side: 'left' | 'right', count: number) => {
      const originX = side === 'left' ? 1 : w - 1;
      const originY = h * (0.15 + Math.random() * 0.72);
      const baseAngle = side === 'left' ? (Math.random() - 0.52) * 1.15 : Math.PI + (Math.random() - 0.48) * 1.15;

      for (let i = 0; i < count; i++) {
        if (sparks.length >= MAX_SPARKS) break;
        const spread = (Math.random() - 0.5) * 0.45;
        const speed = 4.5 + Math.random() * 9.5;
        const ang = baseAngle + spread;
        const maxLife = 22 + Math.random() * 28;
        sparks.push({
          x: originX,
          y: originY + (Math.random() - 0.5) * 18,
          px: originX,
          py: originY,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - Math.random() * 1.6,
          life: maxLife,
          maxLife,
          width: 0.9 + Math.random() * 1.4,
          hot: Math.random(),
        });
      }
    };

    let frame = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      frame++;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Periodic grinding bursts from left & right edges
      if (frame % 7 === 0) spawnBurst('left', 3 + Math.floor(Math.random() * 4));
      if (frame % 9 === 0) spawnBurst('right', 3 + Math.floor(Math.random() * 4));
      if (Math.random() < 0.28) spawnBurst(Math.random() < 0.5 ? 'left' : 'right', 2);

      ctx.lineCap = 'round';
      ctx.globalCompositeOperation = 'lighter';

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;

        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.19; // gravity arc
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 1;

        const t = Math.max(0, s.life / s.maxLife);
        if (s.life <= 0 || s.y > h + 40) {
          sparks.splice(i, 1);
          continue;
        }

        // Tail streak in deep and bright gold
        ctx.strokeStyle =
          t > 0.65
            ? `rgba(255, 208, 68, ${0.85 * t})`
            : `rgba(185, 146, 28, ${0.75 * t})`;
        ctx.lineWidth = s.width * (0.6 + 0.7 * t);
        ctx.beginPath();
        ctx.moveTo(s.px - s.vx * 0.65, s.py - s.vy * 0.65);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // White-hot / bright-gold spark tip
        if (t > 0.45 && s.hot > 0.35) {
          ctx.strokeStyle = `rgba(255, 248, 228, ${0.9 * t})`;
          ctx.lineWidth = Math.max(0.7, s.width * 0.48);
          ctx.beginPath();
          ctx.moveTo(s.x - s.vx * 0.2, s.y - s.vy * 0.2);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-20 transition-opacity duration-500 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        maskImage:
          'linear-gradient(to right, #060a0e 0%, #060a0e 3.5%, transparent 10.5%, transparent 89.5%, #060a0e 96.5%, #060a0e 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, #060a0e 0%, #060a0e 3.5%, transparent 10.5%, transparent 89.5%, #060a0e 96.5%, #060a0e 100%)',
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};

export default EdgeMechanicalSparks;
