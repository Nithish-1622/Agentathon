import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoOrthographic, geoPath } from 'd3';
import type { GeoPermissibleObjects } from 'd3';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { useReducedMotion } from 'motion/react';

interface WorldAtlasTopology extends Topology {
  objects: {
    countries: GeometryCollection;
  };
}

const WORLD_ATLAS_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

export const ContactGlobe: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<{ id: number; x: number } | null>(null);
  const [rotation, setRotation] = useState(-73);
  const [isDragging, setIsDragging] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hasBeenVisible, setHasBeenVisible] = useState(false);
  const [countries, setCountries] = useState<GeoPermissibleObjects[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const clipId = `contact-globe-clip-${useId().replace(/:/g, '')}`;
  const gradientId = `contact-globe-gradient-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting);
        setIsVisible(visible);
        if (visible) setHasBeenVisible(true);
      },
      { threshold: 0.1 },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasBeenVisible) return;

    const controller = new AbortController();

    const loadCountries = async () => {
      try {
        const response = await fetch(WORLD_ATLAS_URL, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`World map request failed with status ${response.status}`);
        }

        const topology = (await response.json()) as WorldAtlasTopology;
        const countryFeatures = feature(topology, topology.objects.countries).features;
        setCountries(countryFeatures as GeoPermissibleObjects[]);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Unable to load contact globe map:', error);
        setLoadError('Map details are temporarily unavailable.');
      }
    };

    void loadCountries();
    return () => controller.abort();
  }, [hasBeenVisible]);

  useEffect(() => {
    if (!isVisible || isDragging || prefersReducedMotion) return;

    let frame = 0;
    let lastUpdate = 0;
    const spin = (time: number) => {
      if (time - lastUpdate > 40) {
        setRotation((current) => (current + 0.3) % 360);
        lastUpdate = time;
      }
      frame = requestAnimationFrame(spin);
    };

    frame = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(frame);
  }, [isVisible, isDragging, prefersReducedMotion]);

  const globe = useMemo(() => {
    const projection = geoOrthographic()
      .scale(132)
      .translate([150, 150])
      .rotate([rotation, -18])
      .clipAngle(90)
      .precision(0.35);
    const path = geoPath(projection);
    const countryPaths = countries
      .map((country, index) => ({ id: index, path: path(country) }))
      .filter((country): country is { id: number; path: string } => typeof country.path === 'string');

    return {
      countryPaths,
      graticulePath: path(geoGraticule10()) || '',
      spherePath: path({ type: 'Sphere' }) || '',
    };
  }, [countries, rotation]);

  const handlePointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    pointerRef.current = { id: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    const pointer = pointerRef.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    const delta = event.clientX - pointer.x;
    pointerRef.current = { ...pointer, x: event.clientX };
    setRotation((current) => (current + delta * 0.45) % 360);
  };

  const handlePointerEnd = (event: React.PointerEvent<SVGSVGElement>) => {
    if (pointerRef.current?.id !== event.pointerId) return;
    pointerRef.current = null;
    setIsDragging(false);
  };

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-[300px]">
      <div aria-hidden="true" className="absolute inset-8 rounded-full bg-gold-500/20 blur-3xl" />
      <svg
        viewBox="0 0 300 300"
        role="img"
        aria-label="Interactive rotating globe showing the world map"
        className={`relative z-10 block w-full select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        style={{ touchAction: 'pan-y' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <defs>
          <radialGradient id={gradientId} cx="35%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#fdebb5" stopOpacity="0.34" />
            <stop offset="68%" stopColor="#d9ad28" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#b9921c" stopOpacity="0.08" />
          </radialGradient>
          <clipPath id={clipId}>
            <circle cx="150" cy="150" r="132" />
          </clipPath>
        </defs>
        <circle cx="150" cy="150" r="132" fill={`url(#${gradientId})`} />
        <g clipPath={`url(#${clipId})`}>
          <path
            d={globe.graticulePath}
            fill="none"
            stroke="#fdebb5"
            strokeOpacity="0.24"
            strokeWidth="0.7"
          />
          {globe.countryPaths.map(({ id, path }) => (
            <path
              key={id}
              d={path}
              fill="#f6d05c"
              fillOpacity="0.23"
              stroke="#fef1ca"
              strokeOpacity="0.42"
              strokeWidth="0.45"
            />
          ))}
        </g>
        <path
          d={globe.spherePath}
          fill="none"
          stroke="#fade8b"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />
      </svg>
      {loadError && (
        <p role="status" className="relative z-10 -mt-2 text-center text-[10px] text-gold-700">
          {loadError}
        </p>
      )}
    </div>
  );
};

export default ContactGlobe;
