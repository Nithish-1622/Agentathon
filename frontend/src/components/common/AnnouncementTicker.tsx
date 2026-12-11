import { Flame } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import './AnnouncementTicker.css';

export const ANNOUNCEMENTS = [
  { text: 'Problem statements are', emphasis: 'live' },
  { text: 'Registrations', emphasis: 'open now' },
  { text: 'Additional Prizes Revealed', emphasis: null },
] as const;

export function AnnouncementTicker() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const firstSequenceRef = useRef<HTMLUListElement>(null);
  const [copies, setCopies] = useState(1);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const firstSequence = firstSequenceRef.current;
    if (!viewport || !firstSequence) return;
    const fillTicker = () => {
      const sequenceWidth = firstSequence.offsetWidth;
      if (sequenceWidth > 0) setCopies(Math.max(1, Math.ceil(viewport.clientWidth / sequenceWidth)));
    };
    fillTicker();
    const observer = new ResizeObserver(fillTicker);
    observer.observe(viewport);
    observer.observe(firstSequence);
    return () => observer.disconnect();
  }, []);

  return (
    <aside aria-label="Announcements" className="flex items-start gap-3 overflow-hidden border-b-2 border-black bg-[#dcae26] px-3 py-2.5 text-xs text-[#060a0e] shadow-md sm:items-center sm:px-5 sm:text-sm">
      <span className="inline-flex shrink-0 items-center gap-1.5 bg-[#060a0e] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#fff8e2]">
        <Flame aria-hidden="true" className="size-3.5 text-[#dcae26]" />
        Important
      </span>
      <div ref={viewportRef} className="announcement-ticker flex min-w-0 flex-1 overflow-hidden">
        {[false, true].map(duplicate => (
          <div
            key={String(duplicate)}
            aria-hidden={duplicate || undefined}
            className="announcement-ticker__track"
            style={{ animationDuration: `${copies * 9}s` }}
          >
            {Array.from({ length: copies }, (_, index) => (
              <ul
                key={index}
                ref={!duplicate && index === 0 ? firstSequenceRef : undefined}
                aria-hidden={index > 0 || undefined}
                className="announcement-ticker__items font-bold"
              >
                {ANNOUNCEMENTS.map(({ text, emphasis }) => (
                  <li key={text}>{text}{emphasis && <> <strong>{emphasis}</strong>.</>}</li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
}
