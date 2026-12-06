"use client";

import { useEffect, useRef, type ButtonHTMLAttributes } from "react";
import { createWovenRenderer } from "./woven-glass-renderer";

export default function WovenGlassButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = triggerRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !button || !ctx) return;
    const renderer = createWovenRenderer();
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let collapse = 0;
    let open = 0;
    let frame = 0;
    let blooming = false;

    const paint = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio, 2);
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const scale = (width / 345) * ratio * (1 - collapse * 0.22 - open * 0.12);
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2 - 400 * scale, canvas.height / 2 - 310 * scale);
      renderer.draw(ctx, { collapse, open }, 800, 620);
      button.style.setProperty("--woven-label-opacity", String(Math.max(0, 1 - collapse * 2)));
      button.dataset.painted = "true";
    };

    const ease = (t: number) => t * t * (3 - 2 * t);
    const settle = () => {
      if (blooming) return;
      cancelAnimationFrame(frame);
      const from = collapse;
      const target = !preference.matches && button.getAttribute("aria-expanded") !== "true" &&
        (button.matches(":focus-visible") || (matchMedia("(hover: hover)").matches && button.matches(":hover"))) ? 1 : 0;
      const start = performance.now();
      const tick = (now: number) => {
        const t = preference.matches ? 1 : Math.min(1, (now - start) / 500);
        collapse = from + (target - from) * ease(t);
        paint();
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const bloom = () => {
      if (preference.matches || blooming || button.getAttribute("aria-expanded") === "true") return;
      cancelAnimationFrame(frame);
      blooming = true;
      const from = collapse;
      const start = performance.now();
      const tick = (now: number) => {
        const t = (now - start) / 1000;
        collapse = from + (1 - from) * ease(Math.min(1, t / 0.28));
        open = ease(Math.min(1, Math.max(0, (t - 0.28) / 0.4))) *
          (1 - ease(Math.min(1, Math.max(0, (t - 0.78) / 0.32))));
        paint();
        if (t < 1.1 && !preference.matches) frame = requestAnimationFrame(tick);
        else { blooming = false; open = 0; settle(); }
      };
      frame = requestAnimationFrame(tick);
    };
    const controller = new AbortController();
    for (const event of ["pointerenter", "pointerleave", "focus", "blur"]) {
      button.addEventListener(event, settle, { signal: controller.signal });
    }
    button.addEventListener("click", bloom, { signal: controller.signal });
    preference.addEventListener("change", settle, { signal: controller.signal });
    const resize = new ResizeObserver(paint);
    resize.observe(button);
    paint();
    return () => {
      resize.disconnect();
      controller.abort();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button {...props} ref={triggerRef} data-woven-trigger="">
      <canvas ref={canvasRef} aria-hidden="true" />
      {children}
    </button>
  );
}
