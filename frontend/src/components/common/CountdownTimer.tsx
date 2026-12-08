import React, { useEffect, useState } from 'react';
import NumberFlow from '@number-flow/react';

export const EVENT_START_TIME = Date.parse('2027-01-28T09:00:00+05:30');

function getTimeLeft(targetMs: number) {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

export const CountdownTimer: React.FC<{
  className?: string;
  revealHeading?: boolean;
  lightMode?: boolean;
}> = ({ className = '', lightMode = false }) => {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(EVENT_START_TIME));

  useEffect(() => {
    const update = () => setTimeLeft(getTimeLeft(EVENT_START_TIME));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const groups = [
    { value: timeLeft.days, label: 'DAYS' },
    { value: timeLeft.hours, label: 'HOURS' },
    { value: timeLeft.minutes, label: 'MINUTES' },
    { value: timeLeft.seconds, label: 'SECONDS' },
  ];

  return (
    <div
      className={`flex w-full items-center justify-center sm:justify-start ${className}`}
      style={{ color: lightMode ? '#060a0e' : '#ffffff' }}
    >
      <time
        dateTime={`P${timeLeft.days}DT${timeLeft.hours}H${timeLeft.minutes}M${timeLeft.seconds}S`}
        className="grid grid-cols-4 gap-3 sm:gap-6"
      >
        {groups.map(({ value, label }) => (
          <div key={label} className="flex flex-col items-center">
            <span
              className="inline-flex min-w-[2.2ch] justify-center font-mono font-bold leading-none tabular-nums tracking-tight"
              style={{ fontSize: 'var(--countdown-size, clamp(1.35rem, 3.4vw, 3rem))' }}
            >
              <NumberFlow
                value={value}
                format={{ minimumIntegerDigits: 2, useGrouping: false }}
              />
            </span>
            <span
              className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] sm:text-[10px]"
              style={{ color: lightMode ? 'rgba(6,10,14,0.68)' : 'rgba(248,246,237,0.72)' }}
            >
              {label}
            </span>
          </div>
        ))}
      </time>
    </div>
  );
};

export default CountdownTimer;
