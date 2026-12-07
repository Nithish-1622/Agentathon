import React from 'react';
import { ParticleTitle } from '../ui/particle-title';
import { VaporCountdown } from '../ui/countdown-vapor-digits';

export const EVENT_START_TIME = Date.parse('2027-01-28T09:30:00+05:30');

export const CountdownTimer: React.FC<{
  className?: string;
  revealHeading?: boolean;
  lightMode?: boolean;
}> = ({ className = '', revealHeading = false, lightMode = false }) => (
  <div className={`flex w-full flex-col items-center gap-4 text-white sm:gap-5 ${className}`}>
    <div className="text-center">
      <h4
        className="text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm"
        style={{ color: lightMode ? 'rgba(6,10,14,0.8)' : 'rgba(255,255,255,0.8)' }}
      >
        {revealHeading
          ? <ParticleTitle key={lightMode ? 'light' : 'dark'} text="EVENT BEGINS · 28 JAN 2027" />
          : 'EVENT BEGINS · 28 JAN 2027'}
      </h4>
    </div>

    <div className="flex w-full justify-center text-white">
      <VaporCountdown
        key={lightMode ? 'light' : 'dark'}
        targetDate={EVENT_START_TIME}
        revealDigits={revealHeading}
        labels={['DAYS', 'HOURS', 'MINUTES', 'SECONDS']}
        className="justify-center text-white"
        color={lightMode ? '#060a0e' : '#ffffff'}
        style={{
          color: lightMode ? '#060a0e' : '#ffffff',
          fontSize: 'var(--countdown-size, clamp(1.25rem, 6vw, 4.5rem))',
          columnGap: 'var(--countdown-gap, clamp(0.35rem, 3vw, 1em))',
          rowGap: '0.75rem',
          justifyContent: 'center',
        }}
      />
    </div>
  </div>
);

export default CountdownTimer;
