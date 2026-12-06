"use client";

import { useEffect, useRef } from "react";
import liquidModule from "threejs-components/build/backgrounds/liquid1.min.js?url";

const texture = "/images/explore-liquid-surface.webp";

// The upstream renderer installs document-wide listeners. Give it a menu-scoped
// document so closing Explore releases its listeners, render loop and GPU context.
export function LiquidEffectAnimation() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = host.current;
    const menu = container?.closest(".sg-nav-overlay-wrapper");
    if (!container || !menu) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame: HTMLIFrameElement | undefined;

    const stop = () => {
      frame?.remove();
      frame = undefined;
      delete container.dataset.ready;
    };
    const start = () => {
      stop();
      if (motion.matches) return;
      frame = document.createElement("iframe");
      frame.tabIndex = -1;
      frame.title = "Decorative crimson liquid surface";
      frame.srcdoc = `<!doctype html><meta name="viewport" content="width=device-width">
        <style>*{box-sizing:border-box}html,body,canvas{width:100%;height:100%;margin:0;overflow:hidden}</style>
        <canvas></canvas>
        <script type="module">
          import LiquidBackground from ${JSON.stringify(new URL(liquidModule, location.href).href)};
          const canvas = document.querySelector("canvas");
          const app = LiquidBackground(canvas);
          app.setRain(false);
          app.liquidPlane.material.metalness = 0.75;
          app.liquidPlane.material.roughness = 0.25;
          app.liquidPlane.uniforms.displacementScale.value = 5;
          addEventListener("pagehide", () => app.dispose(), { once: true });
          await app.loadImage(${JSON.stringify(new URL(texture, location.href).href)});
          app.liquidPlane.addDrop(.8, .85, .025, .05);
          if (frameElement) frameElement.parentElement.dataset.ready = "true";
        </script>`;
      container.append(frame);
    };

    // Relay positions, while the real links retain taps, scrolling and focus.
    const relay = (event: Event) => {
      if (!(event instanceof MouseEvent) || !frame || !container.dataset.ready) return;
      const bounds = frame.getBoundingClientRect();
      frame.contentDocument?.body.dispatchEvent(new MouseEvent(event.type, {
        clientX: event.clientX - bounds.left,
        clientY: event.clientY - bounds.top,
      }));
    };
    start();
    menu.addEventListener("pointermove", relay, { passive: true });
    menu.addEventListener("click", relay);
    motion.addEventListener("change", start);
    return () => {
      menu.removeEventListener("pointermove", relay);
      menu.removeEventListener("click", relay);
      motion.removeEventListener("change", start);
      stop();
    };
  }, []);

  return <div ref={host} className="sg-liquid-simulation" aria-hidden="true" />;
}
