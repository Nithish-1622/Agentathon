import React from 'react';
import { Check } from '@/components/ui/google-material-icons';
import { getPasswordChecks } from '../../utils/passwordValidation';

interface PasswordStrengthMeterProps {
  password: string;
  confirmPassword?: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  confirmPassword,
}) => {
  const checks = getPasswordChecks(password);
  const score = checks.filter((c) => c.met).length;
  const hasSpaces = /\s/.test(password);

  const strengthLabel =
    !password
      ? 'Strong password required'
      : hasSpaces
      ? 'Remove spaces'
      : score <= 2
      ? 'Weak'
      : score <= 4
      ? 'Fair'
      : 'Strong';

  const barColor =
    score <= 2 || hasSpaces
      ? 'bg-rose-500'
      : score <= 4
      ? 'bg-amber-500'
      : 'bg-emerald-500';

  const showMatchMismatch =
    typeof confirmPassword === 'string' &&
    confirmPassword.length > 0 &&
    password !== confirmPassword;

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between gap-2">
        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-200 ${password ? barColor : 'bg-transparent'}`}
            style={{ width: `${(score / checks.length) * 100}%` }}
          />
        </div>
        <span
          className={`text-[10px] font-semibold ${
            !password
              ? 'text-slate-500'
              : hasSpaces || score <= 2
              ? 'text-rose-600'
              : score <= 4
              ? 'text-amber-600'
              : 'text-emerald-600'
          }`}
        >
          {strengthLabel}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {checks.map((rule) => (
          <span
            key={rule.key}
            className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md border transition-colors ${
              rule.met
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
                : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}
          >
            {rule.met ? (
              <Check className="w-2.5 h-2.5 text-emerald-600 stroke-[3]" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            )}
            <span>{rule.label}</span>
          </span>
        ))}
      </div>

      {hasSpaces && (
        <p className="text-[11px] text-rose-600 font-medium">
          Password must not contain spaces.
        </p>
      )}

      {showMatchMismatch && (
        <p className="text-[11px] text-rose-600 font-medium">
          Passwords do not match.
        </p>
      )}
    </div>
  );
};
