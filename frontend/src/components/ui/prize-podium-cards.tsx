import React from 'react';
import { cn } from '@/lib/utils';

export interface PrizeCardItem {
  rank: 1 | 2 | 3;
  prize: string;
  place: string;
  badge: string;
}

const DEFAULT_PRIZES: PrizeCardItem[] = [
  { rank: 2, prize: '₹10,000', place: 'Second Prize', badge: '2' },
  { rank: 1, prize: '₹20,000', place: 'First Prize', badge: '1' },
  { rank: 3, prize: '₹5,000', place: 'Third Prize', badge: '3' },
];

const CARD_THEMES: Record<
  1 | 2 | 3,
  {
    bgGradient: string;
    glowColor: string;
    heightClass: string;
    orderClass: string;
    crystalStops: [string, string, string, string];
    baseStops: [string, string];
    plaqueStops: [string, string];
    inkColor: string;
  }
> = {
  1: {
    bgGradient: 'linear-gradient(145deg, #e5c975 0%, #b89839 48%, #7d6212 100%)',
    glowColor: 'rgba(234, 196, 82, 0.55)',
    heightClass: 'min-h-[340px] sm:min-h-[385px] md:-translate-y-4',
    orderClass: 'order-1 sm:order-2',
    crystalStops: ['#fff9dc', '#f5d76e', '#d4a62a', '#8c6a0e'],
    baseStops: ['#4b3610', '#241905'],
    plaqueStops: ['#fff3c4', '#c59924'],
    inkColor: '#fffdf5',
  },
  2: {
    bgGradient: 'linear-gradient(145deg, #d1d4dc 0%, #8e929e 50%, #52555f 100%)',
    glowColor: 'rgba(216, 222, 236, 0.45)',
    heightClass: 'min-h-[310px] sm:min-h-[345px]',
    orderClass: 'order-2 sm:order-1',
    crystalStops: ['#ffffff', '#e3e7f0', '#a6aebf', '#5c6373'],
    baseStops: ['#353942', '#191b20'],
    plaqueStops: ['#f7f9fc', '#9ea6b8'],
    inkColor: '#ffffff',
  },
  3: {
    bgGradient: 'linear-gradient(145deg, #dfab7c 0%, #a96d3c 50%, #6b3e1b 100%)',
    glowColor: 'rgba(217, 146, 88, 0.45)',
    heightClass: 'min-h-[295px] sm:min-h-[330px]',
    orderClass: 'order-3 sm:order-3',
    crystalStops: ['#fff0e0', '#ebb180', '#b8743e', '#6e3d18'],
    baseStops: ['#472814', '#211107'],
    plaqueStops: ['#ffe6cf', '#bd7a44'],
    inkColor: '#fff8f0',
  },
};

const FacetedCrystalTrophySvg: React.FC<{
  rank: 1 | 2 | 3;
  badge: string;
  crystalStops: [string, string, string, string];
  baseStops: [string, string];
  plaqueStops: [string, string];
  inkColor: string;
}> = ({ rank, badge, crystalStops, baseStops, plaqueStops, inkColor }) => {
  const gradId = `crystal-grad-${rank}`;
  const facetLightId = `crystal-light-${rank}`;
  const facetDarkId = `crystal-dark-${rank}`;
  const baseId = `crystal-base-${rank}`;
  const plaqueId = `crystal-plaque-${rank}`;

  // Distinct crystal silhouette per rank (matching the reference faceted awards)
  const outerShape =
    rank === 1
      ? 'M70 10 L114 34 L122 72 L90 120 L50 120 L18 72 L26 34 Z' // Hexagonal Diamond Shield
      : rank === 2
        ? 'M70 10 L108 26 L124 66 L104 112 L70 122 L36 112 L16 66 L32 26 Z' // Octagonal Facet
        : 'M70 8 L112 52 L96 116 L44 116 L28 52 Z'; // Spear / Obelisk Facet

  const innerBevel =
    rank === 1
      ? 'M70 22 L103 40 L109 70 L84 110 L56 110 L31 70 L37 40 Z'
      : rank === 2
        ? 'M70 22 L99 35 L111 66 L96 102 L70 111 L44 102 L29 66 L41 35 Z'
        : 'M70 22 L100 54 L88 106 L52 106 L40 54 Z';

  return (
    <svg
      viewBox="0 0 140 165"
      className="h-36 w-32 sm:h-40 sm:w-36 drop-shadow-[0_14px_22px_rgba(0,0,0,0.45)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2 group-hover:scale-110"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={crystalStops[0]} />
          <stop offset="36%" stopColor={crystalStops[1]} />
          <stop offset="74%" stopColor={crystalStops[2]} />
          <stop offset="100%" stopColor={crystalStops[3]} />
        </linearGradient>
        <linearGradient id={facetLightId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={facetDarkId} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={crystalStops[3]} stopOpacity="0.5" />
          <stop offset="100%" stopColor={crystalStops[3]} stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id={baseId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={baseStops[0]} />
          <stop offset="100%" stopColor={baseStops[1]} />
        </linearGradient>
        <linearGradient id={plaqueId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={plaqueStops[1]} />
          <stop offset="50%" stopColor={plaqueStops[0]} />
          <stop offset="100%" stopColor={plaqueStops[1]} />
        </linearGradient>
      </defs>

      {/* Outer faceted crystal body */}
      <path d={outerShape} fill={`url(#${gradId})`} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.2" />

      {/* Left-top bright facet */}
      <path d="M70 10 L26 34 L18 72 L70 64 Z" fill={`url(#${facetLightId})`} />
      {/* Right-bottom shadow facet */}
      <path d="M122 72 L90 120 L70 120 L70 64 Z" fill={`url(#${facetDarkId})`} />

      {/* Inner beveled crystal face */}
      <path d={innerBevel} fill={`url(#${gradId})`} stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.2" />

      {/* Laurel wreath arcs */}
      <path
        d="M46 56 C38 70, 42 90, 56 98 M94 56 C102 70, 98 90, 84 98"
        fill="none"
        stroke={inkColor}
        strokeOpacity="0.9"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="2 5"
      />
      <path
        d="M49 59 C43 71, 46 87, 57 94 M91 59 C97 71, 94 87, 83 94"
        fill="none"
        stroke={inkColor}
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* 3 Crown Stars */}
      <polygon points="70,30 72,35 77,35 73,38 74.5,43 70,40 65.5,43 67,38 63,35 68,35" fill={inkColor} />
      <polygon points="56,36 57.5,39.5 61,39.5 58.2,41.6 59.2,45 56,42.9 52.8,45 53.8,41.6 51,39.5 54.5,39.5" fill={inkColor} opacity="0.9" />
      <polygon points="84,36 85.5,39.5 89,39.5 86.2,41.6 87.2,45 84,42.9 80.8,45 81.8,41.6 79,39.5 82.5,39.5" fill={inkColor} opacity="0.9" />

      {/* Rank Number */}
      <text
        x="70"
        y="79"
        textAnchor="middle"
        dominantBaseline="central"
        fill={inkColor}
        fontFamily="Outfit, sans-serif"
        fontWeight="900"
        fontSize="40"
      >
        {badge}
      </text>

      {/* Pedestal Base */}
      <path d="M40 121 L100 121 L108 136 L32 136 Z" fill={`url(#${baseId})`} />
      <rect x="26" y="136" width="88" height="16" rx="3" fill={`url(#${baseId})`} stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1" />
      {/* Metallic Nameplate on Pedestal */}
      <rect x="46" y="139" width="48" height="9" rx="1.5" fill={`url(#${plaqueId})`} />

      {/* Sparkle Star Flares */}
      <g fill="#ffffff">
        <path d="M26 30 L28 36 L34 38 L28 40 L26 46 L24 40 L18 38 L24 36 Z" opacity="0.92" />
        <path d="M114 58 L115.5 62.5 L120 64 L115.5 65.5 L114 70 L112.5 65.5 L108 64 L112.5 62.5 Z" opacity="0.88" />
        <path d="M96 18 L97 21 L100 22 L97 23 L96 26 L95 23 L92 22 L95 21 Z" opacity="0.8" />
      </g>
    </svg>
  );
};

export interface PrizePodiumCardsProps {
  items?: PrizeCardItem[];
  className?: string;
  onHoverRank?: (rank: 1 | 2 | 3 | null) => void;
}

export const PrizePodiumCards: React.FC<PrizePodiumCardsProps> = ({
  items = DEFAULT_PRIZES,
  className,
  onHoverRank,
}) => {
  return (
    <div
      className={cn(
        'mx-auto grid w-full max-w-4xl grid-cols-1 items-end gap-5 sm:grid-cols-3 sm:gap-6',
        className,
      )}
    >
      {items.map((item) => {
        const theme = CARD_THEMES[item.rank];
        return (
          <div
            key={item.rank}
            className={cn('group relative', theme.orderClass)}
            onMouseEnter={() => onHoverRank?.(item.rank)}
            onMouseLeave={() => onHoverRank?.(null)}
            onFocus={() => onHoverRank?.(item.rank)}
            onBlur={() => onHoverRank?.(null)}
          >
            {/* Ambient hover glow */}
            <div
              className="pointer-events-none absolute -inset-2 rounded-[2rem] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
              style={{ background: theme.glowColor }}
            />

            <div
              className={cn(
                'prize-podium-card relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] p-6 text-left shadow-[0_20px_45px_rgba(0,0,0,0.6)] ring-1 ring-white/25 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-3 group-hover:scale-[1.03] group-hover:ring-white/60',
                theme.heightClass,
              )}
              style={{ background: theme.bgGradient }}
            >
              {/* Diagonal light sheen sweep on hover */}
              <div
                className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[200%]"
                aria-hidden="true"
              />

              {/* Top-center: Cash Prize */}
              <div className="relative z-10 text-center">
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/85"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                >
                  Cash Prize
                </p>
                <p
                  className="mt-1 text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.25)] sm:text-[2.65rem]"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {item.prize}
                </p>
              </div>

              {/* Center: Upright Faceted Crystal Trophy */}
              <div className="relative z-10 my-3 flex items-center justify-center">
                <FacetedCrystalTrophySvg
                  rank={item.rank}
                  badge={item.badge}
                  crystalStops={theme.crystalStops}
                  baseStops={theme.baseStops}
                  plaqueStops={theme.plaqueStops}
                  inkColor={theme.inkColor}
                />
              </div>

              {/* Bottom-center: Xth Prize in Outfit */}
              <div className="relative z-10 text-center">
                <p
                  className="text-2xl font-extrabold uppercase tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] sm:text-[1.7rem]"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {item.place}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PrizePodiumCards;
