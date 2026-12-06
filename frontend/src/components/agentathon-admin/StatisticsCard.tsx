import React from 'react';

interface StatisticsCardProps {
  label: string;
  value: number;
  tone?: 'default' | 'amber' | 'emerald' | 'red';
  icon?: React.ReactNode;
}

const TONE_MAP = {
  default: 'border-white/15 text-white',
  amber: 'border-amber-500/40 text-amber-300',
  emerald: 'border-emerald-500/40 text-emerald-300',
  red: 'border-red-500/40 text-red-300',
};

export const StatisticsCard: React.FC<StatisticsCardProps> = ({
  label,
  value,
  tone = 'default',
  icon,
}) => {
  return (
    <div className={`border bg-[#0a0a0b] p-4 transition-colors hover:border-[#dc2626]/60 ${TONE_MAP[tone]}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-400">
          {label}
        </span>
        {icon && <span className="text-neutral-400">{icon}</span>}
      </div>
      <div className="mt-2 font-heading text-2xl font-bold tabular-nums">{value}</div>
    </div>
  );
};
