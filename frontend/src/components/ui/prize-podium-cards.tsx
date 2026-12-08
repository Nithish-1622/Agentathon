import React from 'react';
import { cn } from '@/lib/utils';

export interface PrizeCardItem {
  rank: 1 | 2 | 3;
  prize: string;
  place: string;
  badge: string;
}

const DEFAULT_PRIZES: PrizeCardItem[] = [
  { rank: 2, prize: '₹10K', place: '2nd Place', badge: '2nd' },
  { rank: 1, prize: '₹20K', place: '1st Place', badge: '1st' },
  { rank: 3, prize: '₹5K', place: '3rd Place', badge: '3rd' },
];

const CARD_THEMES: Record<
  1 | 2 | 3,
  {
    bgGradient: string;
    glowColor: string;
    heightClass: string;
    orderClass: string;
    trophyStops: [string, string, string, string];
    badgeFill: string;
  }
> = {
  1: {
    bgGradient: 'linear-gradient(145deg, #e0c472 0%, #b89839 48%, #7d6212 100%)',
    glowColor: 'rgba(234, 196, 82, 0.48)',
    heightClass: 'min-h-[290px] sm:min-h-[340px] md:-translate-y-4',
    orderClass: 'order-1 sm:order-2',
    trophyStops: ['#fff0d8', '#f0d584', '#c5a238', '#7a6010'],
    badgeFill: '#72580c',
  },
  2: {
    bgGradient: 'linear-gradient(145deg, #c9c7ce 0%, #8b8790 50%, #545158 100%)',
    glowColor: 'rgba(210, 210, 224, 0.36)',
    heightClass: 'min-h-[270px] sm:min-h-[305px]',
    orderClass: 'order-2 sm:order-1',
    trophyStops: ['#ffffff', '#dedce3', '#9d9aa4', '#57545e'],
    badgeFill: '#49464f',
  },
  3: {
    bgGradient: 'linear-gradient(145deg, #d5c9a6 0%, #9f926a 50%, #685d3b 100%)',
    glowColor: 'rgba(212, 194, 138, 0.38)',
    heightClass: 'min-h-[260px] sm:min-h-[290px]',
    orderClass: 'order-3 sm:order-3',
    trophyStops: ['#fff9e8', '#e6d8b0', '#b3a271', '#695c36'],
    badgeFill: '#5d512c',
  },
};

const MetallicTrophySvg: React.FC<{
  rank: 1 | 2 | 3;
  badge: string;
  stops: [string, string, string, string];
  badgeFill: string;
}> = ({ rank, badge, stops, badgeFill }) => {
  const gradId = `trophy-grad-${rank}`;
  const rimId = `trophy-rim-${rank}`;

  return (
    <svg
      viewBox="0 0 140 160"
      className="h-36 w-32 sm:h-44 sm:w-40 drop-shadow-[0_14px_20px_rgba(0,0,0,0.42)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] -rotate-6 group-hover:rotate-0 group-hover:scale-110 group-hover:-translate-y-1.5"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={stops[0]} />
          <stop offset="38%" stopColor={stops[1]} />
          <stop offset="76%" stopColor={stops[2]} />
          <stop offset="100%" stopColor={stops[3]} />
        </linearGradient>
        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={stops[2]} />
          <stop offset="50%" stopColor={stops[0]} />
          <stop offset="100%" stopColor={stops[3]} />
        </linearGradient>
      </defs>

      {/* Left & Right Handles */}
      <path
        d="M32 34 C10 34, 8 68, 28 76 C33 78, 37 74, 37 70"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M108 34 C130 34, 132 68, 112 76 C107 78, 103 74, 103 70"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="9"
        strokeLinecap="round"
      />

      {/* Cup Body */}
      <path
        d="M30 24 L110 24 L102 74 C98 96, 84 106, 70 106 C56 106, 42 96, 38 74 Z"
        fill={`url(#${gradId})`}
      />

      {/* Top Rim */}
      <ellipse cx="70" cy="24" rx="40" ry="7.5" fill={`url(#${rimId})`} />
      <ellipse cx="70" cy="24" rx="33" ry="4.5" fill={stops[3]} opacity="0.55" />

      {/* Gloss Highlight on Cup */}
      <path
        d="M42 36 C44 62, 50 82, 58 92"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.45"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Stem */}
      <path d="M62 104 L78 104 L75 130 L65 130 Z" fill={`url(#${gradId})`} />
      <ellipse cx="70" cy="117" rx="11" ry="4" fill={`url(#${rimId})`} />

      {/* Pedestal Base */}
      <path d="M44 132 L96 132 L102 146 L38 146 Z" fill={`url(#${gradId})`} />
      <rect x="34" y="145" width="72" height="10" rx="3" fill={`url(#${rimId})`} />

      {/* Rank Text on Cup */}
      <text
        x="70"
        y="71"
        textAnchor="middle"
        fill={badgeFill}
        fontFamily="Outfit, sans-serif"
        fontWeight="800"
        fontSize="24"
        letterSpacing="-0.02em"
      >
        {badge}
      </text>
    </svg>
  );
};

export interface PrizePodiumCardsProps {
  items?: PrizeCardItem[];
  className?: string;
}

export const PrizePodiumCards: React.FC<PrizePodiumCardsProps> = ({
  items = DEFAULT_PRIZES,
  className,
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
          <div key={item.rank} className={cn('group relative', theme.orderClass)}>
            {/* Ambient hover glow */}
            <div
              className="pointer-events-none absolute -inset-2 rounded-[2rem] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
              style={{ background: theme.glowColor }}
            />

            <div
              className={cn(
                'relative flex flex-col justify-between overflow-hidden rounded-[1.75rem] p-6 text-left shadow-[0_20px_45px_rgba(0,0,0,0.6)] ring-1 ring-white/25 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-3 group-hover:scale-[1.03] group-hover:ring-white/60',
                theme.heightClass,
              )}
              style={{ background: theme.bgGradient }}
            >
              {/* Diagonal light sheen sweep on hover */}
              <div
                className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[200%]"
                aria-hidden="true"
              />

              {/* Top-left: Cash Prize */}
              <div className="relative z-10">
                <p
                  className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/85"
                  style={{ fontFamily: "'DM Sans', sans-serif" }}
                >
                  Cash Prize
                </p>
                <p
                  className="mt-1 text-5xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.25)] sm:text-6xl"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {item.prize}
                </p>
              </div>

              {/* Bottom-right: Metallic Trophy */}
              <div className="pointer-events-none absolute -bottom-3 -right-2 z-0">
                <MetallicTrophySvg
                  rank={item.rank}
                  badge={item.badge}
                  stops={theme.trophyStops}
                  badgeFill={theme.badgeFill}
                />
              </div>

              {/* Bottom-left: Xth Place in Outfit */}
              <div className="relative z-10 mt-16">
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
