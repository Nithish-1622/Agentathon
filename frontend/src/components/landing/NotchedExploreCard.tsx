import React from 'react';
import { ArrowRight } from '@/components/ui/google-material-icons';

interface NotchedExploreCardProps {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  onClick: () => void;
}

const DISC = 56;
const BLOCK = 72;
const FILLET = 22;
const SURFACE = '#fff1f2';

export const NotchedExploreCard: React.FC<NotchedExploreCardProps> = ({
  title,
  description,
  image,
  imageAlt,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="group flex h-full w-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d92833] focus-visible:ring-offset-4"
  >
    <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-red-100">
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover grayscale transition-[filter,scale] duration-500 ease-out group-hover:scale-[1.04] group-hover:grayscale-0 group-focus-visible:grayscale-0"
      />

      <span
        aria-hidden="true"
        className="absolute bottom-0 right-0"
        style={{
          width: BLOCK,
          height: BLOCK,
          borderTopLeftRadius: BLOCK - DISC / 2,
          background: SURFACE,
        }}
      />
      {[
        { bottom: BLOCK, right: 0 },
        { bottom: 0, right: BLOCK },
      ].map((position, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="absolute"
          style={{
            ...position,
            width: FILLET,
            height: FILLET,
            background: `radial-gradient(circle at top left, transparent ${FILLET - 0.5}px, ${SURFACE} ${FILLET}px)`,
          }}
        />
      ))}

      <span
        aria-hidden="true"
        className="absolute bottom-0 right-0 flex items-center justify-center rounded-full bg-[#d92833] text-white transition-[background-color,scale] duration-300 group-hover:scale-105 group-hover:bg-[#951d24]"
        style={{ width: DISC, height: DISC }}
      >
        <ArrowRight className="h-5 w-5 -rotate-45 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </span>

    <span className="mt-5 text-xl font-bold tracking-tight text-slate-950 transition-colors group-hover:text-[#b6212a]" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
      {title}
    </span>
    <span className="mt-2 text-sm leading-relaxed text-slate-600">{description}</span>
  </button>
);
