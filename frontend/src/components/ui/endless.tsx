"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const IMAGE_URLS = [
  "/images/endless/scene-1.jpg",
  "/images/endless/scene-2.jpg",
  "/images/endless/scene-3.jpg",
  "/images/endless/scene-4.jpg",
  "/images/endless/scene-2.jpg",
  "/images/endless/scene-1.jpg",
  "/images/endless/scene-4.jpg",
  "/images/endless/scene-3.jpg",
  "/images/endless/scene-1.jpg",
  "/images/endless/scene-2.jpg",
  "/images/endless/scene-3.jpg",
  "/images/endless/scene-4.jpg",
];

const Z_FAR = -2400;
const Z_NEAR = 780;
const FADE_IN = 0.06;
const FADE_OUT = 0.04;

const css = `
.endless-scroll-section {
  position: relative;
  height: calc(220vh - 72px);
  height: calc(220svh - 72px);
  scroll-margin-top: 72px;
}

.endless-root,
.endless-root *,
.endless-root *::before,
.endless-root *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.endless-root {
  position: sticky;
  top: 72px;
  width: 100%;
  height: calc(100vh - 72px);
  height: calc(100svh - 72px);
  overflow: hidden;
  background: #000;
  color: #fff;
  user-select: none;
  pointer-events: none;
}

.endless-scene,
.endless-world {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}

.endless-scene {
  perspective: 1100px;
  perspective-origin: 50% 50%;
}

.endless-plane {
  position: absolute;
  top: 50%;
  left: 50%;
  background: #000;
  transform-style: preserve-3d;
  transform-origin: 50% 50%;
  backface-visibility: hidden;
  will-change: transform;
}

.endless-plane img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  transform: translateZ(0);
}

.endless-copy-cutout {
  position: absolute;
  inset: 0 22%;
  z-index: 20;
  background: #000;
}

.endless-title,
.endless-definition {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 50;
  width: min(100% - 2rem, 1100px);
  color: #fff;
  text-align: center;
  transform: translate(-50%, -50%);
}

.endless-title {
  width: min(100% - 2rem, 900px);
  font-family: 'Space Grotesk', sans-serif;
  line-height: 1;
}

.endless-title span {
  display: block;
}

.endless-title .endless-kicker {
  margin-bottom: 0.55em;
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(1.25rem, 3vw, 2.4rem);
  font-weight: 700;
  letter-spacing: 0.01em;
}

.endless-title .endless-glow {
  font-family: Outfit, 'Space Grotesk', sans-serif;
  font-size: clamp(1.55rem, 4.5vw, 3.7rem);
  font-weight: 800;
  letter-spacing: 0.01em;
  line-height: 0.95;
  text-transform: uppercase;
  text-shadow: 0 0 12px rgba(255, 255, 255, 0.9), 0 0 32px rgba(255, 255, 255, 0.55), 0 0 72px rgba(255, 255, 255, 0.28);
}

.endless-definition {
  width: min(100% - 2rem, 52vw);
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(1.05rem, 2.2vw, 1.8rem);
  font-weight: 500;
  line-height: 1.65;
  text-shadow: 0 0 22px rgba(255, 255, 255, 0.18);
  opacity: 0;
  visibility: hidden;
}

@supports (-webkit-touch-callout: none) {
  .endless-root {
    overflow: visible;
    -webkit-clip-path: inset(0);
    clip-path: inset(0);
  }
}

@media (max-width: 767px) {
  .endless-copy-cutout {
    right: 9%;
    left: 9%;
  }

  .endless-definition {
    width: min(100% - 2rem, 78vw);
  }
}

@media (prefers-reduced-motion: reduce) {
  .endless-scroll-section {
    height: calc(100vh - 72px);
    height: calc(100svh - 72px);
  }
}
`;

function getLayout() {
  const width = window.innerWidth;
  const planeW = width < 768 ? Math.min(width * 0.16, 128) : Math.min(width * 0.18, 260);

  return {
    planeW,
    planeH: planeW * (4 / 3),
    offsetX: width * 0.44,
    angle: 24,
  };
}

export default function Endless() {
  const sectionRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const definitionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const world = worldRef.current;
    const title = titleRef.current;
    const definition = definitionRef.current;
    if (!section || !world || !title || !definition) return;

    gsap.registerPlugin(ScrollTrigger);

    const planes = Array.from(world.querySelectorAll<HTMLElement>(".endless-plane"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const applyLayout = () => {
      const { planeW, planeH, offsetX, angle } = getLayout();
      planes.forEach((plane, index) => {
        const isLeft = index % 2 === 0;
        plane.style.width = `${planeW}px`;
        plane.style.height = `${planeH}px`;
        gsap.set(plane, {
          xPercent: -50,
          yPercent: -50,
          x: isLeft ? -offsetX : offsetX,
          y: 0,
          rotationY: isLeft ? angle : -angle,
          force3D: true,
        });
      });
    };

    applyLayout();
    planes.forEach((plane) => {
      gsap.set(plane, { z: Z_FAR, zIndex: 0 });
      const img = plane.querySelector("img");
      if (img) img.style.opacity = "0";
    });

    if (reducedMotion) {
      gsap.set(title, { autoAlpha: 0 });
      gsap.set(definition, { autoAlpha: 1, y: 0 });
      return;
    }

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top+=72",
        end: "bottom bottom",
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });

    const imageDuration = 0.7;
    const imageStagger = (1 - imageDuration) / Math.max(1, planes.length - 1);

    planes.forEach((plane, index) => {
      const img = plane.querySelector("img");
      if (!img) return;

      timeline.fromTo(
        plane,
        { z: Z_FAR },
        {
          z: Z_NEAR,
          duration: imageDuration,
          ease: "none",
          onUpdate() {
            const progress = this.progress();
            const opacity =
              progress < FADE_IN
                ? progress / FADE_IN
                : progress > 1 - FADE_OUT
                  ? (1 - progress) / FADE_OUT
                  : 1;
            img.style.opacity = String(Math.max(0, opacity));
            plane.style.zIndex = String(Math.round(progress * 1000));
          },
        },
        index * imageStagger,
      );
    });

    timeline.to(title, { autoAlpha: 0, y: -24, duration: 0.1, ease: "power2.in" }, 0.74);
    timeline.fromTo(
      definition,
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 0.14, ease: "power3.out" },
      0.86,
    );

    const resizeObserver = new ResizeObserver(() => {
      applyLayout();
      ScrollTrigger.refresh();
    });
    resizeObserver.observe(section);

    return () => {
      resizeObserver.disconnect();
      timeline.scrollTrigger?.kill();
      timeline.kill();
      gsap.killTweensOf(planes);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="agentic-engineering"
      className="endless-scroll-section"
      aria-label="What is agentic engineering"
    >
      <style>{css}</style>
      <div className="endless-root">
        <div className="endless-scene" aria-hidden="true">
          <div className="endless-world" ref={worldRef}>
            {IMAGE_URLS.map((url) => (
              <div className="endless-plane" key={url}>
                <img src={url} alt="" loading="eager" decoding="async" />
              </div>
            ))}
          </div>
        </div>
        <div className="endless-copy-cutout" aria-hidden="true" />
        <h2 className="endless-title" ref={titleRef}>
          <span className="endless-kicker">What is</span>
          <span className="endless-glow">Agentic Engineering</span>
        </h2>
        <p className="endless-definition" ref={definitionRef}>
          Agentic engineering is the practice of designing AI systems that can understand a goal, plan steps, use
          tools, observe results, and adapt—while keeping people in control. An agent is more than a chat response:
          it takes actions in a feedback loop to move a real task forward.
        </p>
      </div>
    </section>
  );
}

export { Endless as Component };
