"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

interface Vector2D {
  x: number;
  y: number;
}

class Particle {
  pos: Vector2D = { x: 0, y: 0 };
  vel: Vector2D = { x: 0, y: 0 };
  acc: Vector2D = { x: 0, y: 0 };
  target: Vector2D = { x: 0, y: 0 };

  closeEnoughTarget = 100;
  maxSpeed = 1.0;
  maxForce = 0.1;
  particleSize = 10;
  isKilled = false;

  startColor = { r: 255, g: 255, b: 255 };
  targetColor = { r: 255, g: 255, b: 255 };
  colorWeight = 0;
  colorBlendRate = 0.01;

  move() {
    let proximityMult = 1;
    const distance = Math.sqrt(
      Math.pow(this.pos.x - this.target.x, 2) + Math.pow(this.pos.y - this.target.y, 2),
    );

    if (distance < this.closeEnoughTarget) {
      proximityMult = distance / this.closeEnoughTarget;
    }

    const towardsTarget = {
      x: this.target.x - this.pos.x,
      y: this.target.y - this.pos.y,
    };

    const magnitude = Math.sqrt(towardsTarget.x * towardsTarget.x + towardsTarget.y * towardsTarget.y);
    if (magnitude > 0) {
      towardsTarget.x = (towardsTarget.x / magnitude) * this.maxSpeed * proximityMult;
      towardsTarget.y = (towardsTarget.y / magnitude) * this.maxSpeed * proximityMult;
    }

    const steer = {
      x: towardsTarget.x - this.vel.x,
      y: towardsTarget.y - this.vel.y,
    };

    const steerMagnitude = Math.sqrt(steer.x * steer.x + steer.y * steer.y);
    if (steerMagnitude > 0) {
      steer.x = (steer.x / steerMagnitude) * this.maxForce;
      steer.y = (steer.y / steerMagnitude) * this.maxForce;
    }

    this.acc.x += steer.x;
    this.acc.y += steer.y;

    this.vel.x += this.acc.x;
    this.vel.y += this.acc.y;
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
    this.acc.x = 0;
    this.acc.y = 0;
  }

  draw(ctx: CanvasRenderingContext2D, drawAsPoints: boolean) {
    if (this.colorWeight < 1.0) {
      this.colorWeight = Math.min(this.colorWeight + this.colorBlendRate, 1.0);
    }

    const currentColor = {
      r: Math.round(this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight),
      g: Math.round(this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight),
      b: Math.round(this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight),
    };

    ctx.fillStyle = `rgb(${currentColor.r}, ${currentColor.g}, ${currentColor.b})`;
    if (drawAsPoints) {
      ctx.fillRect(this.pos.x, this.pos.y, 2.2, 2.2);
    } else {
      ctx.beginPath();
      ctx.arc(this.pos.x, this.pos.y, this.particleSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  kill(width: number, height: number) {
    if (!this.isKilled) {
      const randomPos = this.generateEdgePos(width, height);
      this.target.x = randomPos.x;
      this.target.y = randomPos.y;

      this.startColor = {
        r: this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight,
        g: this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight,
        b: this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight,
      };
      this.targetColor = { r: 0, g: 0, b: 0 };
      this.colorWeight = 0;

      this.isKilled = true;
    }
  }

  private generateEdgePos(w: number, h: number): Vector2D {
    const r = Math.random();
    if (r < 0.8) return { x: w + 40, y: Math.random() * h };
    if (r < 0.9) return { x: w * (0.58 + Math.random() * 0.42), y: -40 };
    return { x: w * (0.58 + Math.random() * 0.42), y: h + 40 };
  }
}

export interface ParticleStateItem {
  word: string;
  caption: string;
}

export const TEAM_PARTICLE_ITEMS: ParticleStateItem[] = [
  { word: "3–5 MEMBERS", caption: "Every team must have 3 to 5 members. Solo entries not encouraged." },
  { word: "INTERDISCIPLINARY", caption: "Cross-department & cross-year collaborations welcome." },
  { word: "ONE TEAM ONLY", caption: "Each participant must join one team only." },
  { word: "1 TEAM LEAD", caption: "Nominate one lead as SPOC for all official communication." },
];

const DARK_PALETTE = [
  { r: 255, g: 255, b: 255 },
  { r: 212, g: 175, b: 55 },
  { r: 234, g: 179, b: 8 },
  { r: 251, g: 191, b: 36 },
];

const LIGHT_PALETTE = [
  { r: 24, g: 33, b: 43 },
  { r: 185, g: 146, b: 28 },
  { r: 138, g: 100, b: 0 },
  { r: 212, g: 168, b: 32 },
];

interface ParticleTextEffectProps {
  items?: ParticleStateItem[];
  onStateChange?: (item: ParticleStateItem) => void;
  contained?: boolean;
}

export function ParticleTextEffect({
  items = TEAM_PARTICLE_ITEMS,
  onStateChange,
  contained = false,
}: ParticleTextEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const particlesRef = useRef<Particle[]>([]);
  const frameCountRef = useRef(0);
  const wordIndexRef = useRef(0);
  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;
  const [activeIndex, setActiveIndex] = useState(0);

  const pixelSteps = 5;
  const drawAsPoints = true;

  const generateEdgePos = (w: number, h: number): Vector2D => {
    const r = Math.random();
    if (r < 0.8) return { x: w + 30, y: Math.random() * h };
    if (r < 0.9) return { x: w * (0.58 + Math.random() * 0.42), y: -30 };
    return { x: w * (0.58 + Math.random() * 0.42), y: h + 30 };
  };

  const nextWord = (word: string, canvas: HTMLCanvasElement, colorIdx: number) => {
    const offscreenCanvas = document.createElement("canvas");
    offscreenCanvas.width = canvas.width;
    offscreenCanvas.height = canvas.height;
    const offscreenCtx = offscreenCanvas.getContext("2d")!;

    const isDesktop = canvas.width >= 1024;
    const maxTextWidth = contained ? canvas.width * 0.88 : isDesktop ? canvas.width * 0.42 : canvas.width * 0.85;
    const centerX = contained ? canvas.width * 0.5 : isDesktop ? canvas.width * 0.73 : canvas.width * 0.5;
    const centerY = contained ? canvas.height * 0.42 : isDesktop ? canvas.height * 0.48 : canvas.height * 0.64;

    let fontSize = contained ? (canvas.width >= 520 ? 58 : 42) : isDesktop ? 76 : 48;
    offscreenCtx.font = `900 ${fontSize}px Outfit, Arial, sans-serif`;
    while (offscreenCtx.measureText(word).width > maxTextWidth && fontSize > 22) {
      fontSize -= 3;
      offscreenCtx.font = `900 ${fontSize}px Outfit, Arial, sans-serif`;
    }

    offscreenCtx.fillStyle = "white";
    offscreenCtx.textAlign = "center";
    offscreenCtx.textBaseline = "middle";
    offscreenCtx.fillText(word, centerX, centerY);

    const imageData = offscreenCtx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;

    const isLight = document.documentElement.classList.contains("theme-light");
    const activePalette = isLight ? LIGHT_PALETTE : DARK_PALETTE;
    const newColor = activePalette[colorIdx % activePalette.length];
    const particles = particlesRef.current;
    let particleIndex = 0;

    const coordsIndexes: number[] = [];
    for (let i = 0; i < pixels.length; i += pixelSteps * 4) {
      coordsIndexes.push(i);
    }

    for (let i = coordsIndexes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [coordsIndexes[i], coordsIndexes[j]] = [coordsIndexes[j], coordsIndexes[i]];
    }

    for (const coordIndex of coordsIndexes) {
      const alpha = pixels[coordIndex + 3];
      if (alpha > 0) {
        const x = (coordIndex / 4) % canvas.width;
        const y = Math.floor(coordIndex / 4 / canvas.width);

        let particle: Particle;
        if (particleIndex < particles.length) {
          particle = particles[particleIndex];
          particle.isKilled = false;
          particleIndex++;
        } else {
          particle = new Particle();
          const startPos = generateEdgePos(canvas.width, canvas.height);
          particle.pos.x = startPos.x;
          particle.pos.y = startPos.y;
          particle.maxSpeed = Math.random() * 7 + 5;
          particle.maxForce = particle.maxSpeed * 0.055;
          particle.particleSize = Math.random() * 5 + 4;
          particle.colorBlendRate = Math.random() * 0.0275 + 0.006;
          particles.push(particle);
        }

        particle.startColor = {
          r: particle.startColor.r + (particle.targetColor.r - particle.startColor.r) * particle.colorWeight,
          g: particle.startColor.g + (particle.targetColor.g - particle.startColor.g) * particle.colorWeight,
          b: particle.startColor.b + (particle.targetColor.b - particle.startColor.b) * particle.colorWeight,
        };
        particle.targetColor = newColor;
        particle.colorWeight = 0;
        particle.target.x = x;
        particle.target.y = y;
      }
    }

    for (let i = particleIndex; i < particles.length; i++) {
      particles[i].kill(canvas.width, canvas.height);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width));
      const h = Math.max(260, Math.round(rect.height));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        nextWord(items[wordIndexRef.current].word, canvas, wordIndexRef.current);
      }
    };

    resize();
    onStateChangeRef.current?.(items[0]);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const mo = new MutationObserver(() => {
      nextWord(items[wordIndexRef.current].word, canvas, wordIndexRef.current);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const animate = () => {
      const particles = particlesRef.current;
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";

      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.move();
        particle.draw(ctx, drawAsPoints);

        if (particle.isKilled) {
          if (
            particle.pos.x < -60 ||
            particle.pos.x > canvas.width + 60 ||
            particle.pos.y < -60 ||
            particle.pos.y > canvas.height + 60
          ) {
            particles.splice(i, 1);
          }
        }
      }

      frameCountRef.current++;
      if (frameCountRef.current % 210 === 0) {
        wordIndexRef.current = (wordIndexRef.current + 1) % items.length;
        const nextItem = items[wordIndexRef.current];
        setActiveIndex(wordIndexRef.current);
        onStateChangeRef.current?.(nextItem);
        nextWord(nextItem.word, canvas, wordIndexRef.current);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      ro.disconnect();
      mo.disconnect();
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [items, contained]);

  const activeItem = items[activeIndex] || items[0];

  return (
    <div className="pointer-events-none absolute inset-0 h-full w-full">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      />
      <div
        className={
          contained
            ? "absolute left-1/2 top-[calc(42%+42px)] w-[min(92%,420px)] -translate-x-1/2 text-center"
            : "absolute left-1/2 top-[calc(64%+46px)] w-[min(90%,420px)] -translate-x-1/2 text-center lg:left-[73%] lg:top-[calc(48%+52px)]"
        }
      >
        <AnimatePresence mode="wait">
          <motion.p
            key={activeItem.word}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="text-sm font-light tracking-wide text-neutral-300"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            {activeItem.caption}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default ParticleTextEffect;
