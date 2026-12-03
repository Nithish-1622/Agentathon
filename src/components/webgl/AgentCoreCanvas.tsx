"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type AccentMood = "ice" | "volt" | "coral";

interface AgentCoreCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  mood: AccentMood;
}

const MOOD_COLORS: Record<AccentMood, string> = {
  ice: "#66e6ff",
  volt: "#d4ff00",
  coral: "#ff4f5e",
};

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform vec2 uPointer;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    float pointerInfluence = length(uPointer) * 0.08;
    float n1 = snoise(position * 1.15 + vec3(uTime * 0.28, uTime * 0.22, 0.0));
    float n2 = snoise(position * 2.35 - vec3(0.0, uTime * 0.36, uTime * 0.18));
    float disp = (n1 * 0.22 + n2 * 0.09) * (uMorph + pointerInfluence);

    vec3 displaced = position + normal * disp;
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);

    vNoise = n1 * 0.5 + 0.5;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vWorldPos = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAccentColor;
  uniform vec3 uSecondaryColor;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 2.6);

    vec3 baseDark = vec3(0.025, 0.035, 0.055);
    float band = 0.5 + 0.5 * sin(vNoise * 6.0 - uTime * 0.8);
    vec3 iridescent = mix(uAccentColor, uSecondaryColor, band);

    vec3 color = mix(baseDark, iridescent, fresnel * 0.92);
    color += uAccentColor * pow(fresnel, 4.0) * 0.85;
    color += vec3(0.95, 0.98, 1.0) * pow(fresnel, 6.5) * 0.65;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  attribute float aScale;
  attribute float aSeed;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aSeed * 6.28) * 0.25;
    pos.x += cos(uTime * 0.25 + aSeed * 6.28) * 0.2;
    pos.xy += uPointer * (0.25 * aSeed);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (38.0 / -mvPosition.z);

    vAlpha = 0.35 + 0.45 * sin(uTime * 1.1 + aSeed * 12.0);
    vSeed = aSeed;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAccentColor;
  varying float vAlpha;
  varying float vSeed;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = smoothstep(0.5, 0.05, dist);
    vec3 col = mix(vec3(0.85, 0.94, 1.0), uAccentColor, step(0.45, vSeed));
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

interface FloatingAgentDrone {
  group: THREE.Group;
  ring: THREE.Mesh;
  beacon: THREE.Mesh;
  basePos: THREE.Vector3;
  speed: number;
  phase: number;
  orbitAmp: THREE.Vector3;
}

export default function AgentCoreCanvas({ scrollProgressRef, mood }: AgentCoreCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);
  const moodRef = useRef<AccentMood>(mood);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: isMobile ? "low-power" : "high-performance",
      });
    } catch {
      if (fallbackRef.current) {
        fallbackRef.current.style.opacity = "1";
      }
      return;
    }

    let disposed = false;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = isMobile
      ? Math.min(window.devicePixelRatio || 1, 1.25)
      : Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040507, 0.048);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, isMobile ? 7.0 : 6.4);

    const rig = new THREE.Group();
    scene.add(rig);

    const targetColor = new THREE.Color(MOOD_COLORS[moodRef.current]);
    const currentAccent = new THREE.Color(MOOD_COLORS[moodRef.current]);
    const baseSecondary = new THREE.Color("#d4ff00");
    const secondaryColor = new THREE.Color("#d4ff00");
    const deepCrimson = new THREE.Color("#ff0a2b");
    const crimsonGlow = new THREE.Color("#ff2e4c");

    // 1. Lusion liquid shader core (scaled geometry resolution for mobile)
    const coreGeo = new THREE.IcosahedronGeometry(1.32, isMobile ? 16 : 36);
    const coreMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0.95 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uAccentColor: { value: currentAccent },
        uSecondaryColor: { value: secondaryColor },
      },
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rig.add(coreMesh);

    // 2. Igloo crystalline geodesic wireframe cage
    const cageGeo = new THREE.IcosahedronGeometry(1.92, 1);
    const cageEdges = new THREE.EdgesGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({
      color: 0x8be9fd,
      transparent: true,
      opacity: 0.28,
    });
    const cageLines = new THREE.LineSegments(cageEdges, cageMat);
    rig.add(cageLines);

    // 3. Orbital telemetry rings
    const ringSegments = isMobile ? 64 : 120;
    const ringGeo1 = new THREE.TorusGeometry(2.5, 0.008, 6, ringSegments);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x66e6ff,
      transparent: true,
      opacity: 0.32,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.12;
    rig.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(3.0, 0.006, 6, ringSegments);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xd4ff00,
      transparent: true,
      opacity: 0.22,
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.z = Math.PI * 0.22;
    rig.add(ring2);

    // 4. Articulated 3D Floating AI Agent Drones
    const swarmGroup = new THREE.Group();
    scene.add(swarmGroup);

    const droneBodyGeo = new THREE.OctahedronGeometry(0.14, 0);
    const droneShieldGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.22, 0));
    const droneRingGeo = new THREE.TorusGeometry(0.28, 0.007, 5, isMobile ? 24 : 40);
    const droneBeaconGeo = new THREE.SphereGeometry(0.036, 8, 8);

    const dronePalette = [0x66e6ff, 0xd4ff00, 0xff4f5e, 0x9bf6ff, 0xa5b4fc, 0x66e6ff, 0xd4ff00, 0xff4f5e];
    const allDronePositions = [
      new THREE.Vector3(-3.6, 1.55, -0.6),
      new THREE.Vector3(3.45, 1.85, -1.2),
      new THREE.Vector3(-4.1, -1.25, -1.6),
      new THREE.Vector3(3.9, -1.45, -0.8),
      new THREE.Vector3(-2.3, 2.35, -2.5),
      new THREE.Vector3(2.45, -2.1, -2.1),
      new THREE.Vector3(-4.8, 0.25, -3.0),
      new THREE.Vector3(4.6, 0.4, -2.8),
    ];
    const dronePositions = isMobile ? allDronePositions.slice(0, 4) : allDronePositions;

    const disposableMaterials: THREE.Material[] = [];
    const drones: FloatingAgentDrone[] = dronePositions.map((pos, idx) => {
      const hex = dronePalette[idx % dronePalette.length];
      const group = new THREE.Group();
      group.position.copy(pos);

      const bodyMat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.92 });
      const shieldMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 });
      const haloMat = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.55 });
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      disposableMaterials.push(bodyMat, shieldMat, haloMat, beaconMat);

      const body = new THREE.Mesh(droneBodyGeo, bodyMat);
      const shield = new THREE.LineSegments(droneShieldGeo, shieldMat);
      const ring = new THREE.Mesh(droneRingGeo, haloMat);
      ring.rotation.x = Math.PI * 0.42;

      const beacon = new THREE.Mesh(droneBeaconGeo, beaconMat);
      beacon.position.set(0.28, 0, 0);

      group.add(body, shield, ring, beacon);
      swarmGroup.add(group);

      return {
        group,
        ring,
        beacon,
        basePos: pos.clone(),
        speed: 0.45 + (idx % 4) * 0.14,
        phase: idx * 0.92,
        orbitAmp: new THREE.Vector3(
          0.35 + (idx % 3) * 0.14,
          0.42 + ((idx + 1) % 3) * 0.12,
          0.3 + (idx % 2) * 0.18
        ),
      };
    });

    const tetherVertexCount = drones.length * 4;
    const tetherPositions = new Float32Array(tetherVertexCount * 3);
    const tetherGeo = new THREE.BufferGeometry();
    tetherGeo.setAttribute("position", new THREE.BufferAttribute(tetherPositions, 3));
    const tetherMat = new THREE.LineBasicMaterial({
      color: 0x66e6ff,
      transparent: true,
      opacity: 0.22,
    });
    const tetherLines = new THREE.LineSegments(tetherGeo, tetherMat);
    scene.add(tetherLines);

    // 5. Active Theory GPU particle field (scaled count for mobile)
    const particleCount = isMobile ? 480 : 1850;
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const seeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const r = 3.2 + Math.random() * 11.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi) - 2.0;
      scales[i] = 0.6 + Math.random() * 2.2;
      seeds[i] = Math.random();
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    particleGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    const particleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uAccentColor: { value: currentAccent },
      },
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 6. Post-Processing Bloom — ONLY loaded on desktop GPUs for zero mobile lag
    let composer: { render: () => void; setSize: (w: number, h: number) => void; dispose: () => void } | null = null;
    if (!isMobile) {
      void Promise.all([
        import("three/examples/jsm/postprocessing/EffectComposer.js"),
        import("three/examples/jsm/postprocessing/RenderPass.js"),
        import("three/examples/jsm/postprocessing/UnrealBloomPass.js"),
      ]).then(([{ EffectComposer }, { RenderPass }, { UnrealBloomPass }]) => {
        if (disposed) return;
        const c = new EffectComposer(renderer);
        c.addPass(new RenderPass(scene, camera));
        c.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.4, 0.38, 0.58));
        composer = c;
      });
    }

    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerSmooth = new THREE.Vector2(0, 0);

    const onPointerMove = (e: MouseEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
    };

    if (!isMobile) {
      window.addEventListener("mousemove", onPointerMove, { passive: true });
    }
    window.addEventListener("resize", onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const renderFrame = (elapsed: number) => {
      const scroll = scrollProgressRef.current;
      const redProgress = Math.min(1, Math.pow(scroll, 0.85));

      pointerSmooth.lerp(pointerTarget, 0.06);
      targetColor.set(MOOD_COLORS[moodRef.current]).lerp(deepCrimson, redProgress);
      currentAccent.lerp(targetColor, 0.08);
      secondaryColor.copy(baseSecondary).lerp(crimsonGlow, redProgress);

      coreMat.uniforms.uTime.value = elapsed;
      coreMat.uniforms.uPointer.value.copy(pointerSmooth);
      coreMat.uniforms.uMorph.value = 0.85 + Math.sin(scroll * Math.PI) * 0.65;

      particleMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uPointer.value.copy(pointerSmooth);

      const isDesktop = window.innerWidth >= 1024;
      const desiredX = isDesktop ? Math.sin(scroll * Math.PI * 2.2) * 1.95 : 0;
      const desiredY = Math.cos(scroll * Math.PI * 1.5) * 0.35 - 0.1;
      const desiredZ = (isMobile ? 7.0 : 6.4) - Math.sin(scroll * Math.PI) * 1.05;

      rig.position.x += (desiredX - rig.position.x) * 0.05;
      rig.position.y += (desiredY - rig.position.y) * 0.05;
      camera.position.z += (desiredZ - camera.position.z) * 0.05;
      camera.position.x += (pointerSmooth.x * 0.42 - camera.position.x) * 0.04;
      camera.position.y += (pointerSmooth.y * 0.26 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      coreMesh.rotation.y = elapsed * 0.18 + scroll * Math.PI * 1.4;
      coreMesh.rotation.x = pointerSmooth.y * 0.25;

      cageLines.rotation.y = -elapsed * 0.14 - scroll * Math.PI;
      cageLines.rotation.z = elapsed * 0.08;
      cageLines.scale.setScalar(1 + Math.sin(scroll * Math.PI * 2) * 0.09);
      cageMat.color.copy(currentAccent);

      ringMat1.color.copy(currentAccent);
      ringMat2.color.copy(secondaryColor);
      ring1.rotation.z = elapsed * 0.2;
      ring2.rotation.y = -elapsed * 0.16;

      const tetherArr = tetherGeo.attributes.position.array as Float32Array;
      let tIdx = 0;

      drones.forEach((d, idx) => {
        const t = elapsed * d.speed + d.phase;
        d.group.position.set(
          d.basePos.x + Math.sin(t) * d.orbitAmp.x + pointerSmooth.x * (idx % 2 === 0 ? 0.32 : -0.24),
          d.basePos.y + Math.cos(t * 1.15) * d.orbitAmp.y + pointerSmooth.y * 0.25,
          d.basePos.z + Math.sin(t * 0.7) * d.orbitAmp.z
        );
        d.group.rotation.y = elapsed * 0.7 + d.phase;
        d.group.rotation.x = Math.sin(t * 0.8) * 0.28;
        d.ring.rotation.z = elapsed * 1.4;

        const beaconOrbit = elapsed * 2.2 + d.phase;
        d.beacon.position.set(Math.cos(beaconOrbit) * 0.28, 0, Math.sin(beaconOrbit) * 0.28);

        const nextDrone = drones[(idx + 1) % drones.length];
        tetherArr[tIdx++] = d.group.position.x;
        tetherArr[tIdx++] = d.group.position.y;
        tetherArr[tIdx++] = d.group.position.z;
        tetherArr[tIdx++] = nextDrone.group.position.x;
        tetherArr[tIdx++] = nextDrone.group.position.y;
        tetherArr[tIdx++] = nextDrone.group.position.z;

        tetherArr[tIdx++] = d.group.position.x;
        tetherArr[tIdx++] = d.group.position.y;
        tetherArr[tIdx++] = d.group.position.z;
        tetherArr[tIdx++] = rig.position.x;
        tetherArr[tIdx++] = rig.position.y;
        tetherArr[tIdx++] = rig.position.z;
      });
      tetherGeo.attributes.position.needsUpdate = true;
      tetherMat.color.copy(currentAccent);

      particles.rotation.y = elapsed * 0.025 + scroll * 0.45;
      particles.rotation.x = pointerSmooth.y * 0.06;

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    const animate = () => {
      if (disposed) return;
      if (!document.hidden && !prefersReducedMotion) {
        renderFrame(clock.getElapsedTime());
      }
      rafId = requestAnimationFrame(animate);
    };

    if (prefersReducedMotion) {
      renderFrame(0);
    } else {
      animate();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (!isMobile) {
        window.removeEventListener("mousemove", onPointerMove);
      }
      window.removeEventListener("resize", onResize);

      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageEdges.dispose();
      cageMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      droneBodyGeo.dispose();
      droneShieldGeo.dispose();
      droneRingGeo.dispose();
      droneBeaconGeo.dispose();
      disposableMaterials.forEach((m) => m.dispose());
      tetherGeo.dispose();
      tetherMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      composer?.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 bg-[#040507]"
    >
      <div
        ref={fallbackRef}
        style={{ opacity: 0 }}
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(102,230,255,0.22),rgba(212,255,0,0.08)_40%,transparent_70%)] transition-opacity duration-500"
      />
    </div>
  );
}
