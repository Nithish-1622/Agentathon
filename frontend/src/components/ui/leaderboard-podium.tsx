"use client";

import * as React from "react";
import { Crown } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

interface LeaderboardRanking {
  userId: string;
  userName: string | null;
  rank: number;
  value: number;
  avatarUrl?: string | null;
}

type PodiumSize = "sm" | "default" | "lg";

const SIZE_GAP: Record<PodiumSize, string> = {
  sm: "gap-3",
  default: "gap-5 sm:gap-7",
  lg: "gap-5 sm:gap-8",
};

const PODIUM_CONFIG = {
  1: {
    icon: Crown,
    color: "text-white",
    crownColor: "text-gold-400",
    bg: "bg-gradient-to-t from-[#7f661d] via-[#b9921c] to-[#dcae26] border border-gold-400/50 shadow-[0_0_40px_rgba(220,174,38,0.35)]",
    badgeBg: "bg-[#dcae26] border border-white/30",
    height: "h-36",
    heightSm: "h-28",
    heightLg: "h-48 sm:h-56",
  },
  2: {
    icon: Crown,
    color: "text-white",
    crownColor: "text-neutral-200",
    bg: "bg-gradient-to-t from-zinc-950 via-zinc-900 to-zinc-700 border border-white/25",
    badgeBg: "bg-zinc-900 border border-white/30",
    height: "h-28",
    heightSm: "h-22",
    heightLg: "h-36 sm:h-40",
  },
  3: {
    icon: Crown,
    color: "text-neutral-200",
    crownColor: "text-gold-500/80",
    bg: "bg-gradient-to-t from-black via-zinc-950 to-zinc-800 border border-white/15",
    badgeBg: "bg-[#06080c] border border-white/20",
    height: "h-22",
    heightSm: "h-16",
    heightLg: "h-28 sm:h-32",
  },
} as const;

interface LeaderboardPodiumProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: PodiumSize;
  rankings: LeaderboardRanking[];
  showValue?: boolean;
  showAvatar?: boolean;
  medalStyle?: "classic" | "modern" | "minimal";
  currencyPrefix?: string;
}

const LeaderboardPodium = React.forwardRef<HTMLDivElement, LeaderboardPodiumProps>(
  (
    {
      className,
      size = "default",
      rankings,
      showValue = true,
      showAvatar = false,
      medalStyle = "classic",
      currencyPrefix = "₹",
      ...props
    },
    ref,
  ) => {
    const top3 = rankings.slice(0, 3);
    const podiumOrder = [
      top3.find((r) => r.rank === 2),
      top3.find((r) => r.rank === 1),
      top3.find((r) => r.rank === 3),
    ].filter(Boolean) as LeaderboardRanking[];

    if (podiumOrder.length === 0) {
      return null;
    }

    const avatarSize = {
      sm: "h-10 w-10 text-sm",
      default: "h-12 w-12 text-lg",
      lg: "h-14 w-14 text-xl",
    }[size ?? "default"];

    const iconSize = {
      sm: "h-4 w-4",
      default: "h-5 w-5",
      lg: "h-6 w-6",
    }[size ?? "default"];

    return (
      <div
        ref={ref}
        className={cn("flex items-end justify-center", SIZE_GAP[size], className)}
        role="list"
        aria-label="Prize pool podium rankings"
        {...props}
      >
        {podiumOrder.map((ranking, idx) => {
          const config = PODIUM_CONFIG[ranking.rank as 1 | 2 | 3];
          if (!config) return null;

          const displayName =
            ranking.userName || `Rank ${ranking.rank}`;
          const avatarSrc =
            ranking.avatarUrl ??
            `https://i.pravatar.cc/96?u=${encodeURIComponent(ranking.userId)}`;
          const podiumHeight = {
            sm: config.heightSm,
            default: config.height,
            lg: config.heightLg,
          }[size ?? "default"];

          const formattedAmount = `${currencyPrefix}${ranking.value.toLocaleString("en-IN")}`;
          const itemLabel = `${displayName}: ${formattedAmount}`;

          return (
            <motion.div
              key={ranking.userId}
              role="listitem"
              aria-label={itemLabel}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              {/* Crown / Avatar */}
              {showAvatar ? (
                <div className="relative mb-2" aria-hidden="true">
                  <img
                    src={avatarSrc}
                    alt={`${displayName} avatar`}
                    className={cn("rounded-full object-cover", avatarSize)}
                  />
                  {medalStyle !== "minimal" && (
                    <div
                      className={cn(
                        "absolute -right-1 -bottom-1 flex items-center justify-center rounded-full shadow-sm",
                        config.badgeBg,
                        size === "sm" ? "h-5 w-5" : size === "lg" ? "h-7 w-7" : "h-6 w-6",
                      )}
                    >
                      <config.icon
                        className={cn(
                          config.crownColor,
                          size === "sm" ? "h-3 w-3" : size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5",
                        )}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className={cn(
                    "mb-2.5 flex items-center justify-center rounded-full",
                    avatarSize,
                    config.badgeBg,
                  )}
                >
                  <config.icon className={cn(iconSize, config.crownColor)} />
                </div>
              )}

              {/* Place label */}
              <span
                className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                {displayName}
              </span>

              {/* Respective Prize Amount right on top of the respective bin */}
              {showValue && (
                <span
                  className={cn(
                    "mt-1 font-extrabold tabular-nums tracking-tight text-white",
                    ranking.rank === 1 ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl",
                  )}
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {formattedAmount}
                </span>
              )}

              {/* Podium bin */}
              <div
                aria-hidden="true"
                className={cn(
                  "mt-3 w-24 rounded-t-xl sm:w-32",
                  size === "sm" && "w-20 sm:w-24",
                  size === "lg" && "w-26 sm:w-36",
                  podiumHeight,
                  config.bg,
                  medalStyle === "modern" && "rounded-t-2xl",
                )}
              >
                <div
                  className={cn(
                    "flex h-10 items-center justify-center font-mono text-sm font-black tracking-widest",
                    config.color,
                  )}
                >
                  #{ranking.rank}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  },
);
LeaderboardPodium.displayName = "LeaderboardPodium";

export { LeaderboardPodium };
export type { LeaderboardPodiumProps, LeaderboardRanking };
