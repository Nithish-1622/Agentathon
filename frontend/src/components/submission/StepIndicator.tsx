import React from 'react';
import { Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: 1 | 2;
}

const STEPS = [
  { number: 1 as const, title: 'Team Registration & Payment', subtitle: 'Team details & fee checkout' },
  { number: 2 as const, title: 'Project Submission', subtitle: 'Proof, deck & project links' },
];

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  return (
    <nav aria-label="Submission progress" className="w-full">
      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;
          return (
            <li
              key={step.number}
              aria-current={isActive ? 'step' : undefined}
              className={`flex items-center gap-4 border px-6 py-5 transition-colors ${
                isActive
                  ? 'border-[#dc2626] bg-[#140708]'
                  : isCompleted
                  ? 'border-emerald-500/40 bg-emerald-950/20'
                  : 'border-white/15 bg-[#0a0a0b]'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center border text-base font-bold ${
                  isCompleted
                    ? 'border-emerald-500 bg-emerald-600 text-white'
                    : isActive
                    ? 'border-[#dc2626] bg-[#dc2626] text-white'
                    : 'border-white/20 bg-black text-neutral-400'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" aria-hidden="true" /> : step.number}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-red-400">
                  Step {step.number} of 2
                </div>
                <div className="truncate font-heading text-sm font-bold text-white sm:text-base">
                  {step.title}
                </div>
                <div className="truncate text-xs text-neutral-400">{step.subtitle}</div>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
