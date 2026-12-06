import React, { useEffect, useRef } from 'react';

interface FloatingNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  depth: number;
  hue: 'deep' | 'vivid' | 'lilac' | 'white';
  phase: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

/**
 * PurpleInteractiveBg
 * Full-viewport gold + white animated background that reacts smoothly to:
 * - Page scrolling (parallax depth shift + kinetic wave surge proportional to scroll speed)
 * - Mouse movement (magnetic node repulsion/attraction, spotlight glow, constellation links)
 * - Mouse clicks (expanding gold shockwave ripples)
 */
export const PurpleInteractiveBg: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbTopRef = useRef<HTMLDivElement>(null);
  const orbMidRef = useRef<HTMLDivElement>(null);
  const orbBotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Track scroll position & velocity for scroll-driven background motion
    let currentScrollY = window.scrollY;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let scrollPulsePhase = 0;

    const handleScroll = () => {
      const nextY = window.scrollY;
      const delta = nextY - lastScrollY;
      lastScrollY = nextY;
      currentScrollY = nextY;
      // Accumulate smoothed kinetic energy from scroll
      scrollVelocity = Math.min(28, scrollVelocity + Math.abs(delta) * 0.22);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Track pointer for interactive magnetism & constellation links
    const pointer = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      active: false,
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const ripples: Ripple[] = [];
    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: Math.max(width, height) * 0.42,
        alpha: 0.75,
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });

    // Create floating geometric nodes
    const nodeCount = Math.min(54, Math.max(26, Math.floor((width * height) / 28000)));
    const hues: FloatingNode['hue'][] = ['deep', 'vivid', 'lilac', 'white'];
    const nodes: FloatingNode[] = Array.from({ length: nodeCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      radius: 2 + Math.random() * 3.2,
      depth: 0.35 + Math.random() * 0.85,
      hue: hues[idx % hues.length],
      phase: Math.random() * Math.PI * 2,
    }));

    const DOT_SPACING = 34;
    let t = 0;

    const renderFrame = () => {
      t += 0.015;

      // Decay scroll velocity smoothly
      scrollVelocity *= 0.91;
      scrollPulsePhase += 0.03 + scrollVelocity * 0.012;

      // Update parallax CSS orbs smoothly from scroll + gentle time drift
      const scrollNorm = currentScrollY * 0.06;
      if (orbTopRef.current) {
        orbTopRef.current.style.transform = `translate3d(${Math.sin(t * 0.5) * 28}px, ${-scrollNorm * 0.45 + Math.cos(t * 0.4) * 18}px, 0)`;
      }
      if (orbMidRef.current) {
        orbMidRef.current.style.transform = `translate3d(${Math.cos(t * 0.45) * 34}px, ${-scrollNorm * 0.25 + Math.sin(t * 0.6) * 24}px, 0)`;
      }
      if (orbBotRef.current) {
        orbBotRef.current.style.transform = `translate3d(${Math.sin(t * 0.35) * 24}px, ${-scrollNorm * 0.15 + Math.cos(t * 0.5) * 20}px, 0)`;
      }

      if (pointer.active) {
        if (pointer.x < -1000) {
          pointer.x = pointer.targetX;
          pointer.y = pointer.targetY;
        } else {
          pointer.x += (pointer.targetX - pointer.x) * 0.16;
          pointer.y += (pointer.targetY - pointer.y) * 0.16;
        }
      } else {
        pointer.x = -9999;
        pointer.y = -9999;
      }

      ctx.clearRect(0, 0, width, height);

      // Update expanding click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += 7.5;
        rip.alpha *= 0.96;
        if (rip.radius > rip.maxRadius || rip.alpha < 0.02) {
          ripples.splice(i, 1);
        }
      }

      // 1. Pointer spotlight halo (bright white core + gold bloom)
      if (pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260);
        halo.addColorStop(0, 'rgba(255,255,255,0.78)');
        halo.addColorStop(0.28, 'rgba(247, 206, 85, 0.28)');
        halo.addColorStop(0.65, 'rgba(194, 151, 21, 0.14)');
        halo.addColorStop(1, 'rgba(194, 151, 21, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 260, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Scroll-reactive & pointer-interactive gold dot lattice
      const scrollOffset = (currentScrollY * 0.35) % DOT_SPACING;
      const cols = Math.ceil(width / DOT_SPACING) + 2;
      const rows = Math.ceil(height / DOT_SPACING) + 2;
      const scrollEnergyBoost = Math.min(1, scrollVelocity / 12);

      const activeDots: Array<{ x: number; y: number; r: number; alpha: number }> = [];

      ctx.save();
      ctx.fillStyle = `rgba(194, 151, 21, ${0.19 + scrollEnergyBoost * 0.12})`;
      ctx.beginPath();

      for (let c = 0; c < cols; c++) {
        for (let r = -1; r < rows; r++) {
          const baseX = c * DOT_SPACING;
          const baseY = r * DOT_SPACING - scrollOffset;

          const wavePhase = baseX * 0.008 + (baseY + currentScrollY * 0.25) * 0.007 - t * 1.4 - scrollPulsePhase * 0.25;
          const waveY = prefersReducedMotion ? 0 : Math.sin(wavePhase) * (2.2 + scrollEnergyBoost * 4.2);

          let px = baseX;
          let py = baseY + waveY;
          let energy = Math.max(0, Math.sin(wavePhase) * (0.22 + scrollEnergyBoost * 0.65));

          if (pointer.active) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 185) {
              const force = Math.pow(1 - dist / 185, 1.7);
              energy += force * 1.25;
              if (!prefersReducedMotion && dist > 1) {
                px += (dx / dist) * force * 7;
                py += (dy / dist) * force * 7;
              }
            }
          }

          for (let ri = 0; ri < ripples.length; ri++) {
            const rip = ripples[ri];
            const distRip = Math.hypot(px - rip.x, py - rip.y);
            const band = Math.abs(distRip - rip.radius);
            if (band < 52) {
              energy += (1 - band / 52) * rip.alpha * 1.35;
            }
          }

          if (energy > 0.22) {
            const norm = Math.min(1.5, energy);
            activeDots.push({
              x: px,
              y: py,
              r: 1.7 + norm * 2.4,
              alpha: Math.min(0.95, 0.28 + norm * 0.52),
            });
          } else {
            ctx.moveTo(px + 1.5, py);
            ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();
      ctx.restore();

      // Render energized gold-and-white dots
      for (let i = 0; i < activeDots.length; i++) {
        const d = activeDots[i];
        ctx.fillStyle = `rgba(247, 206, 85, ${d.alpha * 0.42})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 1.75, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = d.alpha > 0.62 ? `rgba(255,255,255,0.96)` : `rgba(194, 151, 21, ${d.alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();

        if (d.alpha > 0.62) {
          ctx.strokeStyle = `rgba(194, 151, 21, ${d.alpha})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // 3. Scroll-reactive gold flowing sine ribbons
      const ribbonDefs = [
        { freq: 0.0024, amp: 32 + scrollEnergyBoost * 22, speed: 0.65, yBase: height * 0.26, color: `rgba(247, 206, 85, ${0.22 + scrollEnergyBoost * 0.14})` },
        { freq: 0.0019, amp: 40 + scrollEnergyBoost * 24, speed: -0.5, yBase: height * 0.56, color: `rgba(194, 151, 21, ${0.18 + scrollEnergyBoost * 0.12})` },
        { freq: 0.0028, amp: 26 + scrollEnergyBoost * 18, speed: 0.45, yBase: height * 0.78, color: `rgba(101, 80, 16, ${0.14 + scrollEnergyBoost * 0.12})` },
      ];

      ribbonDefs.forEach((rb, idx) => {
        ctx.beginPath();
        ctx.strokeStyle = rb.color;
        ctx.lineWidth = 1.8;
        const scrollWaveShift = currentScrollY * (0.0045 * (idx % 2 === 0 ? 1 : -1));
        for (let x = 0; x <= width; x += 16) {
          const y =
            rb.yBase +
            Math.sin(x * rb.freq + t * rb.speed + scrollWaveShift) * rb.amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      // 4. Floating Interactive Constellation Nodes (with scroll parallax + pointer links)
      const projectedNodes: Array<{ x: number; y: number; r: number; hue: FloatingNode['hue'] }> = [];

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.x += n.vx + Math.sin(t + n.phase) * 0.14;
          n.y += n.vy - scrollVelocity * 0.14 * n.depth;

          if (n.x < -30) n.x = width + 30;
          if (n.x > width + 30) n.x = -30;
          if (n.y < -30) n.y = height + 30;
          if (n.y > height + 30) n.y = -30;
        }

        // Scroll parallax wrap for smooth depth feel
        const parallaxY = ((n.y - currentScrollY * 0.2 * n.depth) % (height + 60) + (height + 60)) % (height + 60) - 30;
        let drawX = n.x;
        let drawY = parallaxY;

        if (pointer.active && !prefersReducedMotion) {
          const dx = drawX - pointer.x;
          const dy = drawY - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 190 && dist > 1) {
            const pull = (1 - dist / 190) * 16;
            drawX += (dx / dist) * pull;
            drawY += (dy / dist) * pull;
          }
        }

        projectedNodes.push({ x: drawX, y: drawY, r: n.radius, hue: n.hue });
      }

      // Draw gold links between close nodes and cursor
      ctx.lineWidth = 1.15;
      for (let i = 0; i < projectedNodes.length; i++) {
        const a = projectedNodes[i];
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const b = projectedNodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 155) {
            const alpha = (1 - dist / 155) * (0.28 + scrollEnergyBoost * 0.16);
            ctx.strokeStyle = `rgba(194, 151, 21, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (pointer.active) {
          const distMouse = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (distMouse < 205) {
            const alpha = (1 - distMouse / 205) * 0.55;
            ctx.strokeStyle = `rgba(194, 151, 21, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw crisp gold and white node shapes
      for (let i = 0; i < projectedNodes.length; i++) {
        const p = projectedNodes[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        if (p.hue === 'white') {
          ctx.fillStyle = 'rgba(255,255,255,0.96)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(194, 151, 21, 0.65)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else if (p.hue === 'deep') {
          ctx.fillStyle = 'rgba(101, 80, 16, 0.52)';
          ctx.fill();
        } else if (p.hue === 'vivid') {
          ctx.fillStyle = 'rgba(194, 151, 21, 0.56)';
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(247, 206, 85, 0.62)';
          ctx.fill();
        }
      }

      // 5. Render expanding click shockwave rings
      for (let i = 0; i < ripples.length; i++) {
        const rip = ripples[i];
        ctx.strokeStyle = `rgba(194, 151, 21, ${rip.alpha * 0.55})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-gradient-to-br from-[#fffcf1] via-[#fffcf1] to-[#fef7e2]"
      aria-hidden="true"
    >
      {/* Scroll-parallax atmospheric gold glows */}
      <div
        ref={orbTopRef}
        className="absolute -top-24 -left-24 w-[580px] h-[580px] rounded-full bg-gold-500/30 blur-3xl will-change-transform"
      />
      <div
        ref={orbMidRef}
        className="absolute top-[26%] -right-24 w-[520px] h-[520px] rounded-full bg-gold-400/25 blur-3xl will-change-transform"
      />
      <div
        ref={orbBotRef}
        className="absolute -bottom-28 left-[18%] w-[620px] h-[620px] rounded-full bg-[#c29715]/22 blur-3xl will-change-transform"
      />
      <div className="absolute top-[55%] left-[5%] w-[360px] h-[360px] rounded-full bg-gold-400/20 blur-3xl pointer-events-none" />

      {/* 60fps Interactive Dot Matrix + Constellation Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

export default PurpleInteractiveBg;
