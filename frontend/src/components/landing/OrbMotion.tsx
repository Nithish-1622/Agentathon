import type { RefObject } from 'react';
import { useEffect, useId, useRef } from 'react';
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, VideoTexture, WebGLRenderer } from 'three';
import { drawOrbFleet } from './orbFleet';

type Frame = (time: number, width: number, height: number) => void;

// Keep phase across viewport exits, and freeze the scene for reduced motion.
function animateVisible(canvas: HTMLCanvasElement, draw: Frame) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let frame = 0;
  let elapsed = 0;
  let previous = 0;
  const tick = (now: number) => {
    frame = 0;
    if (!visible || document.hidden) return;
    if (previous) elapsed += Math.min(now - previous, 64) / 1000;
    previous = now;
    const ratio = Math.min(devicePixelRatio, 2);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (width && height) draw(motion.matches ? 0 : elapsed, width, height);
    if (!motion.matches) frame = requestAnimationFrame(tick);
  };
  const refresh = () => {
    cancelAnimationFrame(frame);
    previous = 0;
    frame = requestAnimationFrame(tick);
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(refresh);
  resize.observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', refresh);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resize.disconnect();
    document.removeEventListener('visibilitychange', refresh);
    motion.removeEventListener('change', refresh);
  };
}

const vertexShader = `
  varying vec2 filmUV;
  uniform float seconds;
  uniform float assembly;
  void main() {
    filmUV = uv;
    // Coordinates in units of film height. The core follows the filmed camera.
    vec2 core = vec2(mix(.52, .652, assembly * assembly), .5);
    vec2 delta = (uv - core) * vec2(16. / 9., 1.);
    float radius = length(delta);
    vec2 radial = delta / max(radius, .001);
    vec2 tangent = vec2(-radial.y, radial.x);
    float phase = 2.5 * radial.x - 2.1 * radial.y + radius * 6.;
    float shell = smoothstep(.085, .23, radius);
    float force = sin(seconds * 1.43 + phase) + .26 * sin(seconds * 2.14 - phase);
    vec2 drift = radial * force * .011 + tangent * sin(seconds * .94 + phase) * .0035;
    vec2 coreDrift = vec2(sin(seconds * 1.05), cos(seconds * 1.23)) * .002;
    drift = mix(coreDrift, drift, shell) * (1. - smoothstep(.62, .85, assembly));
    gl_Position = vec4(position.xy + 2. * drift / vec2(16. / 9., 1.), 0., 1.);
  }
`;
const fragmentShader = `
  uniform sampler2D film;
  varying vec2 filmUV;
  void main() { gl_FragColor = texture2D(film, filmUV); }
`;

export function OrbMotion({ videoRef, complete }: {
  videoRef: RefObject<HTMLVideoElement | null>;
  complete: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const atlasRef = useRef<HTMLImageElement | null>(null);
  const filterId = 'orb-field-' + useId().replace(/[^a-zA-Z0-9_-]/g, '');

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    if (!atlasRef.current) {
      atlasRef.current = new Image();
      atlasRef.current.src = '/hero/tech-orb-continuation.webp';
      void atlasRef.current.decode().catch(() => {});
    }
    if (complete) {
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      const atlas = atlasRef.current;
      let stop: (() => void) | undefined;
      let disposed = false;
      void atlas.decode().then(() => {
        if (disposed) return;
        stop = animateVisible(canvas, (time, width, height) => {
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
          }
          ctx.setTransform(width / 960, 0, 0, height / 540, 0, 0);
          drawOrbFleet(ctx, atlas, time);
          if (time < .12 && video.readyState >= 2 && video.currentTime >= video.duration - .06) {
            ctx.globalAlpha = (1 - time / .12) ** 2;
            ctx.drawImage(video, 0, 0, 960, 540);
            ctx.globalAlpha = 1;
          }
          canvas.dataset.ready = 'true';
        });
      }).catch(() => { /* The filmed closing frame remains underneath. */ });
      return () => { disposed = true; stop?.(); };
    }

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false });
    } catch {
      video.style.filter = `url(#${filterId})`;
      return () => { video.style.removeProperty('filter'); };
    }
    const film = new VideoTexture(video);
    const uniforms = { film: { value: film }, seconds: { value: 0 }, assembly: { value: 0 } };
    const material = new ShaderMaterial({ uniforms, vertexShader, fragmentShader });
    const plane = new PlaneGeometry(2, 2, 64, 36);
    const scene = new Scene();
    const mesh = new Mesh(plane, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    const camera = new OrthographicCamera();
    let uploadedTime = -1;
    const stop = animateVisible(canvas, (time, width, height) => {
      if (uploadedTime < 0 && video.readyState < 2) return;
      if (width !== canvas.width || height !== canvas.height) renderer.setSize(width, height, false);
      if (video.readyState >= 2 && uploadedTime !== video.currentTime) {
        film.needsUpdate = true;
        uploadedTime = video.currentTime;
      }
      uniforms.seconds.value = time;
      uniforms.assembly.value = uploadedTime / video.duration;
      renderer.render(scene, camera);
      canvas.dataset.ready = 'true';
    });
    return () => {
      stop();
      plane.dispose();
      material.dispose();
      film.dispose();
      renderer.dispose();
      queueMicrotask(() => { if (!canvas.isConnected) renderer.forceContextLoss(); });
    };
  }, [complete, videoRef, filterId]);

  return <>
    <canvas key={complete ? 'fleet' : 'assembly'} ref={canvasRef}
      className="orb-hero__motion" data-scene={complete ? 'fleet' : 'assembly'} />
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <filter id={filterId} x="0" y="0" width="100%" height="100%" primitiveUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB">
          <feImage href="/hero/tech-orb-field.png" width="1" height="1" preserveAspectRatio="none" result="field" />
          <feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G">
            <animate attributeName="scale" values="-.018;.018;-.018" dur="4.8s" repeatCount="indefinite"
              calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" />
          </feDisplacementMap>
        </filter>
      </defs>
    </svg>
  </>;
}
