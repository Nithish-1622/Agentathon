"use client";

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Bubbles, useReducedMotion, type BubbleMask } from '@/components/ui/astro-bubble-hero';

export interface WovenLightHeroProps {
  onExploreClick?: () => void;
  onPortalClick?: () => void;
}

const HERO_BUBBLE_COLORS = [
  '#7f661d',
  '#dcae26',
  '#efc444',
  '#ffffff',
  '#fce6a5',
  '#997a1b',
  '#45360a',
  '#fef1ca',
  '#b9921c',
  '#f8d671',
];

export const WovenLightHero: React.FC<WovenLightHeroProps> = () => {
  const reduced = useReducedMotion();

  const wordMask = useMemo<BubbleMask>(
    () => ({
      kind: 'text',
      text: 'AI AGENTATHON',
      font: '"Outfit", sans-serif',
      fit: 0.92,
      x: 0,
      baseline: 0.52,
      align: 'center',
      weight: 900,
    }),
    [],
  );

  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100svh-112px)] w-full flex-col items-center justify-center overflow-hidden bg-[#060a0e]"
    >
      <WovenCanvas />

      {/* Center giant living Astro-style "AI AGENTATHON" bubble wordmark */}
      <h1 className="sr-only">AI AGENTATHON</h1>
      <div
        className="relative z-10 w-full cursor-crosshair select-none touch-pan-y"
        style={{ height: 'clamp(150px, 24vw, 320px)' }}
      >
        <Bubbles
          seed={102}
          colors={HERO_BUBBLE_COLORS}
          density={2.2}
          scale={0.36}
          mask={wordMask}
          reduced={reduced}
        />
      </div>
      <p
        className="pointer-events-none relative z-10 mt-2 text-center text-xs font-semibold uppercase tracking-[0.34em] text-neutral-300 sm:text-sm"
        style={{ fontFamily: "'Outfit', sans-serif" }}
      >
        THINK - BUILD - DEPLOY
      </p>
    </section>
  );
};

/* --- Extruded 3D Zenith-style geometric shapes in gold / Black / White --- */
function createPlusShape(size: number, arm: number): THREE.Shape {
  const s = new THREE.Shape();
  const h = size;
  const a = arm;
  s.moveTo(-a, h);
  s.lineTo(a, h);
  s.lineTo(a, a);
  s.lineTo(h, a);
  s.lineTo(h, -a);
  s.lineTo(a, -a);
  s.lineTo(a, -h);
  s.lineTo(-a, -h);
  s.lineTo(-a, -a);
  s.lineTo(-h, -a);
  s.lineTo(-h, a);
  s.lineTo(-a, a);
  s.closePath();
  return s;
}

function createStarBurstShape(outerR: number, innerR: number, points: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const ang = (i / (points * 2)) * Math.PI * 2;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

const WovenCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let rafId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      65,
      mount.clientWidth / Math.max(mount.clientHeight, 1),
      0.1,
      100,
    );
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    mount.appendChild(renderer.domElement);

    // Lighting for Zenith-style 3D shapes
    const ambLight = new THREE.AmbientLight(0xffffff, 0.7);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-4, 6, 5);
    const rimLight = new THREE.DirectionalLight(0xdc2626, 1.8);
    rimLight.position.set(5, -3, 2);
    scene.add(ambLight, keyLight, rimLight);

    // Floating 3D geometric shapes around edges (Zenith-inspired, gold/Black/White)
    const shapesGroup = new THREE.Group();
    scene.add(shapesGroup);

    const extrudeOpts = {
      depth: 0.45,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 3,
    };

    const plusGeo = new THREE.ExtrudeGeometry(createPlusShape(0.72, 0.25), extrudeOpts);
    plusGeo.center();
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#dcae26',
      roughness: 0.32,
      metalness: 0.25,
    });
    const plusMesh = new THREE.Mesh(plusGeo, goldMat);
    plusMesh.scale.setScalar(1.2);
    plusMesh.rotation.set(0.45, 0.3, 0.2);
    shapesGroup.add(plusMesh);

    const torusGeo = new THREE.TorusGeometry(0.95, 0.34, 24, 48);
    const darkMat = new THREE.MeshStandardMaterial({
      color: '#202026',
      roughness: 0.28,
      metalness: 0.65,
    });
    const torusMesh = new THREE.Mesh(torusGeo, darkMat);
    torusMesh.scale.setScalar(1.25);
    torusMesh.rotation.set(0.3, 0.7, 0.15);
    shapesGroup.add(torusMesh);

    const starGeo = new THREE.ExtrudeGeometry(createStarBurstShape(1.05, 0.48, 6), extrudeOpts);
    starGeo.center();
    const whiteMat = new THREE.MeshStandardMaterial({
      color: '#e5e7eb',
      roughness: 0.3,
      metalness: 0.35,
    });
    const starMesh = new THREE.Mesh(starGeo, whiteMat);
    starMesh.scale.setScalar(1.2);
    starMesh.rotation.set(-0.25, -0.5, 0.4);
    shapesGroup.add(starMesh);

    const icoGeo = new THREE.IcosahedronGeometry(0.55, 0);
    const icoMesh = new THREE.Mesh(icoGeo, goldMat);
    icoMesh.scale.setScalar(1.15);
    shapesGroup.add(icoMesh);

    const octaGeo = new THREE.OctahedronGeometry(0.75, 0);
    const octaMesh = new THREE.Mesh(octaGeo, whiteMat);
    octaMesh.scale.setScalar(1.15);
    shapesGroup.add(octaMesh);

    const halfFovRad = THREE.MathUtils.degToRad(camera.fov / 2);
    let torusBaseY = 0;
    let starBaseY = 0;
    let octaBaseY = 0.25;

    const placeShapesAtEdges = () => {
      const halfH = (z: number) => Math.tan(halfFovRad) * (camera.position.z - z);
      const halfW = (z: number) => halfH(z) * camera.aspect;

      // gold plus -> Top-left edge (partially visible)
      plusMesh.position.set(-halfW(-0.5) * 0.65, halfH(-0.5) + 0.15, -0.5);
      // White star -> Bottom-left edge (partially visible)
      starBaseY = -halfH(-0.4) + 0.25;
      starMesh.position.set(-halfW(-0.4) - 0.1, starBaseY, -0.4);
      // Dark torus -> Bottom-right edge (partially visible)
      torusBaseY = -halfH(-0.4) - 0.05;
      torusMesh.position.set(halfW(-0.4) * 0.72, torusBaseY, -0.4);
      // gold icosahedron -> Top-right corner/edge (partially visible)
      icoMesh.position.set(halfW(-0.9) - 0.1, halfH(-0.9) - 0.05, -0.9);
      // 5th shape: White octahedron -> Middle-right edge (partially visible)
      octaBaseY = 0.25;
      octaMesh.position.set(halfW(-0.45) + 0.12, octaBaseY, -0.45);
    };
    placeShapesAtEdges();

    // Interactive "A" Particle Cloud — centered, slightly brighter with white particles
    const particleCount = 4600;
    const positions = new Float32Array(particleCount * 3);
    const originalPositions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    const geometry = new THREE.BufferGeometry();
    const material = new THREE.PointsMaterial({
      size: 0.026,
      vertexColors: true,
      blending: THREE.NormalBlending,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });

    // Default fallback triangle points while logo loads
    for (let i = 0; i < particleCount; i++) {
      const t = Math.random();
      const s = (Math.random() - 0.5) * 0.6;
      const x = (t - 0.5) * 4.2 + s * 0.3;
      const y = (1 - Math.abs(t - 0.5) * 2) * 4.4 - 2.2;
      const z = (Math.random() - 0.5) * 0.65 - 0.4;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      originalPositions[i * 3] = x;
      originalPositions[i * 3 + 1] = y;
      originalPositions[i * 3 + 2] = z;

      const paletteRoll = Math.random();
      const col = new THREE.Color(
        paletteRoll < 0.45
          ? '#dcae26'
          : paletteRoll < 0.7
            ? '#efc444'
            : paletteRoll < 0.88
              ? '#ffffff'
              : '#997a1b',
      );
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Load the supplied gold wordmark and isolate the "A" glyph
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/images/agentathon-gold-logo.png';
    img.onload = () => {
      if (disposed) return;
      const off = document.createElement('canvas');
      off.width = img.width;
      off.height = img.height;
      const ctx = off.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, off.width, off.height).data;

      // Find the first transparent column gap after the "A" glyph starts
      let started = false;
      let aEndX = Math.floor(off.width * 0.16);
      for (let x = 0; x < Math.floor(off.width * 0.25); x++) {
        let colHasInk = false;
        for (let y = 0; y < off.height; y++) {
          const idx = (y * off.width + x) * 4;
          if (data[idx + 3] > 50) {
            colHasInk = true;
            break;
          }
        }
        if (colHasInk) started = true;
        else if (started) {
          aEndX = x;
          break;
        }
      }

      const samples: [number, number][] = [];
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (let y = 0; y < off.height; y++) {
        for (let x = 0; x < aEndX; x++) {
          const idx = (y * off.width + x) * 4;
          if (data[idx + 3] > 60) {
            samples.push([x, y]);
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (samples.length > 0) {
        const spanW = Math.max(1, maxX - minX);
        const spanH = Math.max(1, maxY - minY);
        const targetH = 6.2;
        const targetW = targetH * (spanW / spanH) * 1.18;

        for (let i = 0; i < particleCount; i++) {
          const [sx, sy] = samples[Math.floor((i / particleCount) * samples.length) % samples.length];
          const nx = ((sx - minX) / spanW - 0.5) * targetW + (Math.random() - 0.5) * 0.08;
          const ny = -((sy - minY) / spanH - 0.5) * targetH + (Math.random() - 0.5) * 0.08;
          const nz = (Math.random() - 0.5) * 0.7 - 0.4;
          positions[i * 3] = nx;
          positions[i * 3 + 1] = ny;
          positions[i * 3 + 2] = nz;
          originalPositions[i * 3] = nx;
          originalPositions[i * 3 + 1] = ny;
          originalPositions[i * 3 + 2] = nz;
          velocities[i * 3] = 0;
          velocities[i * 3 + 1] = 0;
          velocities[i * 3 + 2] = 0;
        }
        geometry.attributes.position.needsUpdate = true;
      }
    };

    const mouse = new THREE.Vector2(99, 99);
    const clock = new THREE.Clock();

    const handleMouseMove = (event: MouseEvent) => {
      const rect = mount.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const mouseWorld = new THREE.Vector3();
    const curPos = new THREE.Vector3();
    const origPos = new THREE.Vector3();
    const vel = new THREE.Vector3();
    const dir = new THREE.Vector3();

    const animate = () => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      mouseWorld.set(mouse.x * 5.0, mouse.y * 3.4, -0.4);

      for (let i = 0; i < particleCount; i++) {
        const ix = i * 3;
        const iy = ix + 1;
        const iz = ix + 2;

        curPos.set(positions[ix], positions[iy], positions[iz]);
        origPos.set(originalPositions[ix], originalPositions[iy], originalPositions[iz]);
        vel.set(velocities[ix], velocities[iy], velocities[iz]);

        const dist = curPos.distanceTo(mouseWorld);
        if (dist < 1.8) {
          const force = (1.8 - dist) * 0.011;
          dir.subVectors(curPos, mouseWorld).normalize();
          vel.addScaledVector(dir, force);
        }

        // Return spring + damping
        vel.x += (origPos.x - curPos.x) * 0.035;
        vel.y += (origPos.y - curPos.y) * 0.035;
        vel.z += (origPos.z - curPos.z) * 0.035;
        vel.multiplyScalar(0.9);

        positions[ix] += vel.x;
        positions[iy] += vel.y;
        positions[iz] += vel.z;

        velocities[ix] = vel.x;
        velocities[iy] = vel.y;
        velocities[iz] = vel.z;
      }
      geometry.attributes.position.needsUpdate = true;

      points.rotation.y = Math.sin(elapsedTime * 0.4) * 0.1;

      // Animate Zenith-style floating 3D shapes
      plusMesh.rotation.y = elapsedTime * 0.35;
      plusMesh.rotation.z = Math.sin(elapsedTime * 0.5) * 0.25;
      torusMesh.rotation.x = 0.3 + elapsedTime * 0.25;
      torusMesh.position.y = torusBaseY + Math.sin(elapsedTime * 0.8) * 0.14;
      starMesh.rotation.z = elapsedTime * 0.3;
      starMesh.position.y = starBaseY + Math.cos(elapsedTime * 0.7) * 0.14;
      icoMesh.rotation.x = elapsedTime * 0.4;
      icoMesh.rotation.y = elapsedTime * 0.5;
      octaMesh.rotation.x = elapsedTime * 0.3;
      octaMesh.rotation.y = -elapsedTime * 0.45;
      octaMesh.position.y = octaBaseY + Math.sin(elapsedTime * 0.65) * 0.14;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = Math.max(mount.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      placeShapesAtEdges();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      geometry.dispose();
      material.dispose();
      plusGeo.dispose();
      torusGeo.dispose();
      starGeo.dispose();
      icoGeo.dispose();
      octaGeo.dispose();
      goldMat.dispose();
      darkMat.dispose();
      whiteMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 z-0" />;
};

export default WovenLightHero;
