import React, { useEffect, useState } from 'react';
import { Flame } from '@/components/ui/google-material-icons';
import { apiClient } from '../../api/client';
import type { Announcement } from '../../types';

export const AnnouncementTicker: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    apiClient
      .get('/public/announcements')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.announcements)) {
          setAnnouncements(res.data.announcements);
        }
      })
      .catch(() => {});
  }, []);

  const renderTickerItems = (prefix: string) => (
    <>
      <span className="inline-flex items-center gap-2.5 font-semibold">
        <span className="bg-black px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
          REGISTRATION
        </span>
        <span className="text-white font-bold">
          Round 1 is{' '}
          <span className="bg-white px-2 py-0.5 text-xs font-black uppercase text-black">
            FREE
          </span>{' '}
          for all teams
        </span>
        <span className="text-black font-black">•</span>
        <span className="text-white font-semibold">
          Round 2 (Finalist Teams) requires{' '}
          <span className="mx-1 inline-flex items-center bg-black px-2.5 py-0.5 text-xs font-black tracking-wide text-white ring-1 ring-white">
            ₹400
          </span>{' '}
          registration fee
        </span>
      </span>

      <span className="inline-flex items-center gap-2 font-semibold">
        <span className="bg-black px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
          AI AGENTATHON 2027
        </span>
        <span className="text-white font-bold">6 Problem Statements Live (4 Software, 2 Hardware)</span>
        <span className="text-black font-black">|</span>
        <span className="text-white">Round 1 is completely free to enter</span>
      </span>

      {announcements.map((ann) => (
        <span key={`${prefix}-${ann.id}`} className="inline-flex items-center gap-2 font-semibold">
          <span className="bg-black px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
            {ann.category}
          </span>
          <span className="text-white font-bold">{ann.title.replace(/vyugam\s*ai/gi, 'AI Agentathon').replace(/vyugam/gi, 'AI Agentathon')}</span>
          <span className="text-white/95 font-medium">| {ann.message.replace(/vyugam\s*ai/gi, 'AI Agentathon').replace(/vyugam/gi, 'AI Agentathon')}</span>
        </span>
      ))}
    </>
  );

  return (
    <div className="relative z-20 flex items-center overflow-hidden border-b-2 border-black bg-[#dcae26] px-3 py-2.5 text-xs text-white shadow-md select-none sm:px-5 sm:py-3 md:text-sm">
      <div className="flex shrink-0 items-center gap-1.5 border border-white/25 bg-black px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white sm:px-3.5 sm:text-xs">
        <Flame className="h-3.5 w-3.5 animate-pulse text-[#dcae26]" />
        <span>IMPORTANT</span>
      </div>

      <div
        className="group relative ml-3 flex w-full cursor-default overflow-hidden sm:ml-5"
        title="Hover cursor to pause announcement scrolling"
      >
        <div className="flex shrink-0 animate-marquee items-center gap-12 whitespace-nowrap pr-12 text-xs text-white group-hover:[animation-play-state:paused] sm:text-sm">
          {renderTickerItems('t1')}
        </div>
        <div
          className="flex shrink-0 animate-marquee items-center gap-12 whitespace-nowrap pr-12 text-xs text-white group-hover:[animation-play-state:paused] sm:text-sm"
          aria-hidden="true"
        >
          {renderTickerItems('t2')}
        </div>
      </div>
    </div>
  );
};
