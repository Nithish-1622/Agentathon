import * as React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, Lock, X } from 'lucide-react';

export interface TravelCardProps extends React.HTMLAttributes<HTMLDivElement> {
  imageUrl: string;
  imageAlt: string;
  problemId: string;
  category: string;
  title: string;
  subtitle?: string;
  overview: string;
  outcome?: string;
  complexity?: string;
  isLocked?: boolean;
  onLockProblem: () => void;
  onClose: () => void;
}

const TravelCard = React.forwardRef<HTMLDivElement, TravelCardProps>(
  (
    {
      className,
      imageUrl,
      imageAlt,
      problemId,
      category,
      title,
      overview,
      isLocked = false,
      onLockProblem,
      onClose,
      ...props
    },
    ref,
  ) => {
    return (
      <div className="relative flex w-full max-w-lg flex-col items-center gap-4">
        {/* Top external Lock button (gold & white, expands on hover) */}
        <button
          type="button"
          onClick={onLockProblem}
          className={cn(
            'group/lock inline-flex h-11 items-center overflow-hidden rounded-full border px-3.5 text-xs font-bold shadow-lg transition-all duration-300 cursor-pointer',
            isLocked
              ? 'border-emerald-400 bg-emerald-600 text-white'
              : 'border-white/30 bg-[#dcae26] text-white hover:bg-white hover:text-[#dcae26]',
          )}
          style={{ fontFamily: "'DM Sans', sans-serif" }}
          aria-label={isLocked ? 'Problem statement locked' : 'Lock the Problem statement?'}
        >
          {isLocked ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <Lock className="h-4 w-4 shrink-0" />
          )}
          <span
            className={cn(
              'whitespace-nowrap transition-all duration-300 ease-out',
              isLocked
                ? 'ml-2 max-w-[200px] opacity-100'
                : 'max-w-0 opacity-0 group-hover/lock:ml-2 group-hover/lock:max-w-[220px] group-hover/lock:opacity-100',
            )}
          >
            {isLocked ? 'Problem Statement Locked' : 'Lock the Problem statement?'}
          </span>
        </button>

        {/* Main Card */}
        <div
          ref={ref}
          className={cn(
            'group relative w-full overflow-hidden rounded-2xl border border-white/15 bg-[#06080c] shadow-2xl shadow-gold-950/40',
            'transition-all duration-300 ease-in-out',
            className,
          )}
          {...props}
        >
          {/* Background Image with subtle zoom */}
          <img
            src={imageUrl}
            alt={imageAlt}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* High-contrast dark gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/82 to-black/50" />

          {/* Card Content */}
          <div className="relative z-10 flex flex-col gap-5 p-6 text-white sm:p-8">
            <div>
              <h3
                className="text-2xl font-bold leading-snug text-white sm:text-3xl"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {title}
              </h3>
              <div
                className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                <p className="text-neutral-200">
                  Category: <span className="font-bold text-white">{category}</span>
                </p>
                <p className="text-neutral-200">
                  ID: <span className="font-bold text-gold-400">{problemId}</span>
                </p>
              </div>
            </div>

            <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-400">
                Overview
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-neutral-100">{overview}</p>
            </div>
          </div>
        </div>

        {/* Bottom external Close X button (gold & white) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close problem statement card"
          className="inline-flex size-11 items-center justify-center rounded-full border border-white/30 bg-[#dcae26] text-white shadow-lg transition-colors hover:bg-white hover:text-[#dcae26] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    );
  },
);
TravelCard.displayName = 'TravelCard';

export { TravelCard };
