import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AgentathonTunnel from './AgentathonTunnel';

gsap.registerPlugin(ScrollTrigger);

/* ==========================================================================
 * Tunable Constants
 * ========================================================================== */
export const SCROLL_LENGTH_VH = 700;
export const ENDLESS_END = 0.34; // 0.00..0.34: 3D flying cards -> title out -> definition in
export const INFEST_START = 0.38; // 0.34..0.38: Hold on definition; 0.38..0.65: Symbiote infestation
export const INFEST_END = 0.65;
export const ZOOM_START = 0.65;
export const ZOOM_END = 0.96; // Leaves ~28vh buffer at scale = 1 before unpinning
export const START_SCALE_OVERRIDE: number | null = null;
export const SYMBIOTE_SPEED = 0.35;
export const VEIN_DENSITY = 5.5;
export const RED_BRIGHT = '#ef4444';
export const RED_DARK = '#7f1d1d';

/* ==========================================================================
 * Endless 3D Cards Constants (preserved from endless.tsx)
 * ========================================================================== */
const IMAGE_URLS = [
  '/images/endless/scene-1.jpg',
  '/images/endless/scene-2.jpg',
  '/images/endless/scene-3.jpg',
  '/images/endless/scene-4.jpg',
  '/images/endless/scene-2.jpg',
  '/images/endless/scene-1.jpg',
  '/images/endless/scene-4.jpg',
  '/images/endless/scene-3.jpg',
  '/images/endless/scene-1.jpg',
  '/images/endless/scene-2.jpg',
  '/images/endless/scene-3.jpg',
  '/images/endless/scene-4.jpg',
];

const Z_FAR = -2400;
const Z_NEAR = 780;
const FADE_IN = 0.06;
const FADE_OUT = 0.04;

const endlessCss = `
.symbiote-endless-scene,
.symbiote-endless-world {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}

.symbiote-endless-scene {
  perspective: 1100px;
  perspective-origin: 50% 50%;
}

.symbiote-endless-plane {
  position: absolute;
  top: 50%;
  left: 50%;
  background: #000;
  transform-style: preserve-3d;
  transform-origin: 50% 50%;
  backface-visibility: hidden;
  will-change: transform;
}

.symbiote-endless-plane img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  transform: translateZ(0);
}

.symbiote-endless-cutout {
  position: absolute;
  inset: 0 22%;
  z-index: 20;
  background: #000;
}

.symbiote-endless-title,
.symbiote-endless-definition {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 50;
  width: min(100% - 2rem, 1100px);
  color: #fff;
  text-align: center;
  transform: translate(-50%, -50%);
}

.symbiote-endless-title {
  width: min(100% - 2rem, 900px);
  font-family: 'Space Grotesk', sans-serif;
  line-height: 1;
}

.symbiote-endless-title span {
  display: block;
}

.symbiote-endless-kicker {
  margin-bottom: 0.55em;
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(1.25rem, 3vw, 2.4rem);
  font-weight: 700;
  letter-spacing: 0.01em;
}

.symbiote-endless-glow {
  font-family: Outfit, 'Space Grotesk', sans-serif;
  font-size: clamp(1.55rem, 4.5vw, 3.7rem);
  font-weight: 800;
  letter-spacing: 0.01em;
  line-height: 0.95;
  text-transform: uppercase;
  text-shadow: 0 0 12px rgba(255, 255, 255, 0.9), 0 0 32px rgba(255, 255, 255, 0.55), 0 0 72px rgba(255, 255, 255, 0.28);
}

.symbiote-endless-definition {
  width: min(100% - 2rem, 52vw);
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(1.05rem, 2.2vw, 1.8rem);
  font-weight: 500;
  line-height: 1.65;
  text-shadow: 0 0 22px rgba(255, 255, 255, 0.18);
  opacity: 0;
  visibility: hidden;
}

@media (max-width: 767px) {
  .symbiote-endless-cutout {
    right: 9%;
    left: 9%;
  }

  .symbiote-endless-definition {
    width: min(100% - 2rem, 78vw);
  }
}
`;

function getEndlessLayout() {
  const width = window.innerWidth;
  const planeW = width < 768 ? Math.min(width * 0.16, 128) : Math.min(width * 0.18, 260);
  return {
    planeW,
    planeH: planeW * (4 / 3),
    offsetX: width * 0.44,
    angle: 24,
  };
}

/* ==========================================================================
 * Helpers
 * ========================================================================== */
function hexToVec3(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Measures the tunnel's center red rectangle bounds (hwC = 0.016*W, hhC = 0.15*H)
 *  and computes START_SCALE so the red rect fills the entire viewport at zoom start. */
function computeStartScale(vw: number, vh: number): number {
  if (START_SCALE_OVERRIDE !== null && START_SCALE_OVERRIDE > 0) {
    return START_SCALE_OVERRIDE;
  }
  const rectW = Math.max(1, 2 * 0.016 * vw);
  const rectH = Math.max(1, 2 * 0.15 * vh);
  return Math.max(vw / rectW, vh / rectH);
}

/* ==========================================================================
 * Symbiote Fragment Shader (WebGL1)
 * ========================================================================== */
const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform float uProgress;
uniform float uTime;
uniform vec2 uResolution;
uniform float uSpeed;
uniform float uVeinDensity;
uniform vec3 uRedBright;
uniform vec3 uRedDark;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 2.02;
    amp *= 0.5;
  }
  return v;
}

// Two-pass domain-warped fBm for organic Venom-like tendrils
float symbioteField(vec2 uv, float t) {
  vec2 q = vec2(
    fbm(uv * 2.4 + vec2(0.0, t * 0.18)),
    fbm(uv * 2.4 + vec2(5.2, -t * 0.14))
  );
  vec2 r = vec2(
    fbm(uv * 3.1 + 2.2 * q + vec2(1.7, 9.2) + t * 0.12),
    fbm(uv * 3.1 + 2.2 * q + vec2(8.3, 2.8) - t * 0.15)
  );
  return fbm(uv * 2.6 + 2.0 * r);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution.xy;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = uTime * uSpeed;

  // Distance bias from screen edges/corners + 3 seed points so tendrils crawl inward
  vec2 edgeVec = abs(uv - 0.5) * 2.0;
  float edgeDist = max(edgeVec.x, edgeVec.y);
  float cornerDist = length(edgeVec) * 0.72;

  float s1 = 1.0 - smoothstep(0.0, 0.55, length(p - vec2(-0.42 * aspect, 0.28)));
  float s2 = 1.0 - smoothstep(0.0, 0.50, length(p - vec2(0.40 * aspect, -0.25)));
  float s3 = 1.0 - smoothstep(0.0, 0.45, length(p - vec2(0.15 * aspect, 0.36)));
  float seeds = max(s1, max(s2, s3)) * 0.45;

  float spatialBias = clamp(max(edgeDist * 0.85, cornerDist) + seeds, 0.0, 1.25);

  float warpNoise = symbioteField(p * 1.4, t);
  float veins = abs(fbm(p * uVeinDensity + vec2(t * 0.25, -t * 0.2)) - 0.5) * 2.0;
  float veinMask = 1.0 - smoothstep(0.0, 0.18, veins);

  float field = spatialBias * 0.58 + warpNoise * 0.52 + veinMask * 0.22;

  float thresh = mix(1.28, -0.25, uProgress);
  float bodyMask = smoothstep(thresh, thresh + 0.14, field);
  float feelerMask = smoothstep(thresh - 0.14, thresh + 0.04, field) * veinMask * 0.85;
  float alpha = clamp(max(bodyMask, feelerMask), 0.0, 1.0);

  // Fake normal for glossy wet specular highlights
  float eps = 0.008;
  float nx = symbioteField((p + vec2(eps, 0.0)) * 1.4, t) - warpNoise;
  float ny = symbioteField((p + vec2(0.0, eps)) * 1.4, t) - warpNoise;
  vec3 normal = normalize(vec3(-nx * 14.0, -ny * 14.0, 1.0));
  vec3 lightDir = normalize(vec3(0.35, 0.55, 0.75));
  float spec = pow(max(dot(normal, lightDir), 0.0), 22.0);

  float frontEdge = smoothstep(0.02, 0.35, alpha) * (1.0 - smoothstep(0.55, 0.98, alpha));
  float pulse = 0.88 + 0.12 * sin(uTime * 1.6);

  vec3 deepBody = vec3(0.06, 0.005, 0.01);
  vec3 bodyCol = mix(deepBody, uRedDark, warpNoise * 0.75);
  bodyCol += uRedBright * (frontEdge * 1.25 + feelerMask * 0.65) * pulse;
  bodyCol += vec3(1.0, 0.45, 0.45) * spec * 0.55 * alpha;

  // Target final state matching AgentathonTunnel's center red rectangle
  float vy = abs(uv.y - 0.5) * 2.0;
  vec3 rectGrad = mix(uRedBright, uRedDark, smoothstep(0.0, 0.95, vy));
  float bevel = smoothstep(0.92, 1.0, max(abs(uv.x - 0.5) * 2.0, vy));
  rectGrad = mix(rectGrad, uRedDark * 0.65, bevel * 0.6);

  float resolveMix = smoothstep(0.72, 1.0, uProgress);
  vec3 finalCol = mix(bodyCol, rectGrad, resolveMix);
  float finalAlpha = mix(alpha, 1.0, resolveMix);

  gl_FragColor = vec4(finalCol * finalAlpha, finalAlpha);
}
`;

export const SymbioteZoomTransition: React.FC = () => {
  const outerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tunnelWrapRef = useRef<HTMLDivElement>(null);
  const endlessLayerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const definitionRef = useRef<HTMLParagraphElement>(null);
  const shaderCanvasRef = useRef<HTMLCanvasElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const outer = outerRef.current;
    const stage = stageRef.current;
    const tunnelWrap = tunnelWrapRef.current;
    const endlessLayer = endlessLayerRef.current;
    const world = worldRef.current;
    const title = titleRef.current;
    const definition = definitionRef.current;
    const canvas = shaderCanvasRef.current;
    if (!outer || !stage || !tunnelWrap || !endlessLayer || !world || !title || !definition || !canvas) {
      return;
    }

    const planes = Array.from(world.querySelectorAll<HTMLElement>('.symbiote-endless-plane'));
    const planeImgs = planes.map((p) => p.querySelector('img'));

    const applyEndlessLayout = () => {
      const { planeW, planeH, offsetX, angle } = getEndlessLayout();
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

    applyEndlessLayout();

    // WebGL setup for L3 Symbiote Shader
    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });

    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let uProgressLoc: WebGLUniformLocation | null = null;
    let uTimeLoc: WebGLUniformLocation | null = null;
    let uResLoc: WebGLUniformLocation | null = null;
    let uSpeedLoc: WebGLUniformLocation | null = null;
    let uVeinLoc: WebGLUniformLocation | null = null;
    let uBrightLoc: WebGLUniformLocation | null = null;
    let uDarkLoc: WebGLUniformLocation | null = null;

    if (gl) {
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.warn('Symbiote shader error:', gl.getShaderInfoLog(s));
          gl.deleteShader(s);
          return null;
        }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (vs && fs) {
        prog = gl.createProgram();
        if (prog) {
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 3, -1, -1, 3]),
              gl.STATIC_DRAW,
            );
            const loc = gl.getAttribLocation(prog, 'aPos');
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

            uProgressLoc = gl.getUniformLocation(prog, 'uProgress');
            uTimeLoc = gl.getUniformLocation(prog, 'uTime');
            uResLoc = gl.getUniformLocation(prog, 'uResolution');
            uSpeedLoc = gl.getUniformLocation(prog, 'uSpeed');
            uVeinLoc = gl.getUniformLocation(prog, 'uVeinDensity');
            uBrightLoc = gl.getUniformLocation(prog, 'uRedBright');
            uDarkLoc = gl.getUniformLocation(prog, 'uRedDark');
          }
        }
      }
    }

    const brightVec = hexToVec3(RED_BRIGHT);
    const darkVec = hexToVec3(RED_DARK);

    let startScale = computeStartScale(window.innerWidth, window.innerHeight);
    let currentP = 0;
    let inView = true;
    let rafId = 0;
    let disposed = false;
    const startTime = performance.now();

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(2, Math.round(stage.clientWidth * dpr));
      const h = Math.max(2, Math.round(stage.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      applyEndlessLayout();
      startScale = computeStartScale(window.innerWidth, window.innerHeight);
      ScrollTrigger.refresh();
    };

    resizeCanvas();
    document.fonts?.ready?.then(() => {
      if (!disposed) {
        startScale = computeStartScale(window.innerWidth, window.innerHeight);
      }
    });

    const ro = new ResizeObserver(resizeCanvas);
    ro.observe(stage);

    const imageDuration = 0.7;
    const imageStagger = (1 - imageDuration) / Math.max(1, planes.length - 1);

    const applyVisuals = (p: number) => {
      currentP = p;

      // ------------------------------------------------------------------
      // Phase 0 (0.00..ENDLESS_END): Endless 3D cards + Title -> Definition
      // ------------------------------------------------------------------
      const eProg = clamp01(p / ENDLESS_END);

      planes.forEach((plane, index) => {
        const start = index * imageStagger;
        const local = clamp01((eProg - start) / imageDuration);
        const z = Z_FAR + (Z_NEAR - Z_FAR) * local;
        const opacity =
          eProg <= start || eProg >= start + imageDuration
            ? 0
            : local < FADE_IN
              ? local / FADE_IN
              : local > 1 - FADE_OUT
                ? (1 - local) / FADE_OUT
                : 1;

        gsap.set(plane, { z, zIndex: Math.round(local * 1000) });
        const img = planeImgs[index];
        if (img) img.style.opacity = String(Math.max(0, opacity));
      });

      // Title fades out at eProg 0.74..0.84
      const titleFade = 1 - clamp01((eProg - 0.74) / 0.1);
      title.style.opacity = titleFade.toFixed(4);
      title.style.visibility = titleFade <= 0.002 ? 'hidden' : 'visible';
      title.style.transform = `translate(-50%, calc(-50% - ${(1 - titleFade) * 24}px))`;

      // Definition pops in at eProg 0.86..1.00, then holds until consumed at p 0.44..0.58
      const defIn = clamp01((eProg - 0.86) / 0.14);
      const defEatOut = 1 - clamp01((p - 0.44) / 0.14);
      const defOpacity = defIn * defEatOut;
      const defY = (1 - defIn) * 24;
      definition.style.opacity = defOpacity.toFixed(4);
      definition.style.visibility = defOpacity <= 0.002 ? 'hidden' : 'visible';
      definition.style.transform = `translate(-50%, calc(-50% + ${defY.toFixed(2)}px))`;

      // Entire L2 black layer fades once symbiote resolves (0.52..0.60)
      const l2Opacity = 1 - clamp01((p - 0.52) / 0.08);
      endlessLayer.style.opacity = l2Opacity.toFixed(4);
      endlessLayer.style.visibility = l2Opacity <= 0.002 ? 'hidden' : 'visible';

      // ------------------------------------------------------------------
      // Phase 2 & 3: L1 Tunnel B reveal + Exponential Zoom Out (0.65..0.96)
      // ------------------------------------------------------------------
      const zoomT = clamp01((p - ZOOM_START) / (ZOOM_END - ZOOM_START));
      const scale = Math.pow(startScale, 1 - easeInOutCubic(zoomT));
      const tunnelOpacity = p >= 0.58 ? 1 : 0;
      tunnelWrap.style.opacity = String(tunnelOpacity);
      tunnelWrap.style.transform = `scale(${scale.toFixed(4)})`;

      // L3 Symbiote shader canvas: visible during infestation, fades out right after resolve (0.64..0.69)
      const shaderFadeIn = p >= ENDLESS_END ? 1 : 0;
      const shaderFadeOut = 1 - clamp01((p - 0.64) / 0.05);
      canvas.style.opacity = (shaderFadeIn * shaderFadeOut).toFixed(4);
    };

    applyVisuals(0);

    const renderShader = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(renderShader);
      if (!inView || document.visibilityState !== 'visible' || !gl || !prog) return;

      // Skip GL draw before definition phase or after zoom starts
      if (currentP < ENDLESS_END - 0.02 || currentP > 0.70) return;

      const uProg = clamp01((currentP - INFEST_START) / (INFEST_END - INFEST_START));
      const tSec = (performance.now() - startTime) / 1000;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.uniform1f(uProgressLoc, uProg);
      gl.uniform1f(uTimeLoc, tSec);
      gl.uniform2f(uResLoc, canvas.width, canvas.height);
      gl.uniform1f(uSpeedLoc, SYMBIOTE_SPEED);
      gl.uniform1f(uVeinLoc, VEIN_DENSITY);
      gl.uniform3f(uBrightLoc, brightVec[0], brightVec[1], brightVec[2]);
      gl.uniform3f(uDarkLoc, darkVec[0], darkVec[1], darkVec[2]);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    rafId = requestAnimationFrame(renderShader);

    const io = new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
    });
    io.observe(outer);

    const st = ScrollTrigger.create({
      trigger: outer,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        applyVisuals(self.progress);
      },
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      st.kill();
      ro.disconnect();
      io.disconnect();
      gsap.killTweensOf(planes);
      if (gl) {
        if (buf) gl.deleteBuffer(buf);
        if (prog) gl.deleteProgram(prog);
      }
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <div className="bg-black text-white">
        <section
          id="agentic-engineering"
          className="flex min-h-svh flex-col items-center justify-center bg-black px-6 py-24 text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-red-500">What is</p>
          <h2 className="mt-3 font-['Outfit'] text-4xl font-extrabold uppercase tracking-tight text-white sm:text-6xl">
            Agentic Engineering
          </h2>
          <p
            className="mt-6 max-w-3xl text-lg leading-8 text-neutral-200 sm:text-xl"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            Agentic engineering is the practice of designing AI systems that can understand a goal,
            plan steps, use tools, observe results, and adapt—while keeping people in control. An
            agent is more than a chat response: it takes actions in a feedback loop to move a real
            task forward.
          </p>
        </section>
        <section className="relative h-svh w-full overflow-hidden border-t border-white/10 bg-black">
          <AgentathonTunnel />
        </section>
      </div>
    );
  }

  return (
    <section
      ref={outerRef}
      id="agentic-engineering"
      aria-label="What is agentic engineering"
      className="relative w-full bg-black"
      style={{ height: `${SCROLL_LENGTH_VH}vh`, scrollMarginTop: '72px' }}
    >
      <style>{endlessCss}</style>

      <div
        ref={stageRef}
        className="sticky top-0 h-screen w-full overflow-hidden bg-black"
      >
        {/* L1: Tunnel B (scaled down from START_SCALE -> 1 around center red rect) */}
        <div
          ref={tunnelWrapRef}
          className="absolute inset-0 z-0 origin-center will-change-transform"
          style={{ transformOrigin: '50% 50%' }}
        >
          <AgentathonTunnel />
        </div>

        {/* L2: Original Endless Section (3D flying cards + What is Agentic Engineering -> Definition) */}
        <div
          ref={endlessLayerRef}
          className="pointer-events-none absolute inset-0 z-10 select-none bg-black text-white"
        >
          <div className="symbiote-endless-scene" aria-hidden="true">
            <div className="symbiote-endless-world" ref={worldRef}>
              {IMAGE_URLS.map((url, idx) => (
                <div className="symbiote-endless-plane" key={`${url}-${idx}`}>
                  <img src={url} alt="" loading="eager" decoding="async" />
                </div>
              ))}
            </div>
          </div>
          <div className="symbiote-endless-cutout" aria-hidden="true" />
          <h2 className="symbiote-endless-title" ref={titleRef}>
            <span className="symbiote-endless-kicker">What is</span>
            <span className="symbiote-endless-glow">Agentic Engineering</span>
          </h2>
          <p className="symbiote-endless-definition" ref={definitionRef}>
            Agentic engineering is the practice of designing AI systems that can understand a goal,
            plan steps, use tools, observe results, and adapt—while keeping people in control. An
            agent is more than a chat response: it takes actions in a feedback loop to move a real
            task forward.
          </p>
        </div>

        {/* L3: Symbiote WebGL Shader Overlay */}
        <canvas
          ref={shaderCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />
      </div>
    </section>
  );
};

export default SymbioteZoomTransition;
