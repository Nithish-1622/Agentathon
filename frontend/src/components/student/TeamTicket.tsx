import React, { useLayoutEffect, useRef, useState } from 'react';

const TICKET_CORNER_RADIUS = 25 / 741;
const TICKET_NOTCH_RADIUS = 21 / 741;
const TICKET_PERFORATION = 562 / 741;

interface TeamTicketProps {
  teamName: string;
  leaderName: string;
  department: string;
}

function createTicketClipPath(width: number, height: number) {
  const radius = TICKET_CORNER_RADIUS * width;
  const notch = TICKET_NOTCH_RADIUS * width;
  const perforation = TICKET_PERFORATION * width;

  return [
    `M ${radius} 0`,
    `L ${perforation - notch} 0`,
    `A ${notch} ${notch} 0 0 0 ${perforation + notch} 0`,
    `L ${width - radius} 0`,
    `A ${radius} ${radius} 0 0 0 ${width} ${radius}`,
    `L ${width} ${height - radius}`,
    `A ${radius} ${radius} 0 0 0 ${width - radius} ${height}`,
    `L ${perforation + notch} ${height}`,
    `A ${notch} ${notch} 0 0 0 ${perforation - notch} ${height}`,
    `L ${radius} ${height}`,
    `A ${radius} ${radius} 0 0 0 0 ${height - radius}`,
    `L 0 ${radius}`,
    `A ${radius} ${radius} 0 0 0 ${radius} 0`,
    'Z',
  ].join(' ');
}

export const TeamTicket: React.FC<TeamTicketProps> = ({ teamName, leaderName, department }) => {
  const tiltRef = useRef<HTMLDivElement>(null);
  const ticketRef = useRef<HTMLElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const [clipPath, setClipPath] = useState<string>();
  const [isHovering, setIsHovering] = useState(false);

  useLayoutEffect(() => {
    const ticket = ticketRef.current;
    if (!ticket) return;

    const updateClipPath = () => {
      const { width, height } = ticket.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setClipPath(`path('${createTicketClipPath(width, height)}')`);
      }
    };

    updateClipPath();
    const observer = new ResizeObserver(updateClipPath);
    observer.observe(ticket);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;

    const tilt = tiltRef.current;
    if (!tilt) return;

    const rect = tilt.getBoundingClientRect();
    const dx = (event.clientX - rect.left) / rect.width - 0.5;
    const dy = (event.clientY - rect.top) / rect.height - 0.5;
    const maxTilt = 9;

    tilt.style.transform = `perspective(1200px) rotateX(${-dy * 2 * maxTilt}deg) rotateY(${dx * 2 * maxTilt}deg) scale(1.02)`;
    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(38% 55% at ${(dx + 0.5) * 100}% ${(dy + 0.5) * 100}%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 70%)`;
    }
  };

  const handlePointerLeave = () => {
    setIsHovering(false);
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)';
    }
    if (glareRef.current) glareRef.current.style.background = 'transparent';
  };

  return (
    <div
      ref={tiltRef}
      onPointerEnter={() => setIsHovering(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className="relative mx-auto aspect-[741/425] w-full max-w-[980px] drop-shadow-[0_24px_36px_rgba(101, 80, 16, 0.3)] will-change-transform"
      style={{
        transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg) scale(1)',
        transformStyle: 'preserve-3d',
        transition: isHovering ? 'none' : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <article
        ref={ticketRef}
        aria-label={`AI Agentathon 2027 team ticket for ${teamName}`}
        className="relative isolate flex h-full w-full overflow-hidden bg-gradient-to-br from-[#382c08] via-[#b9921c] to-[#c29715] text-white"
        style={{ clipPath }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(252, 222, 132, 0.28),transparent_58%),radial-gradient(ellipse_at_90%_100%,rgba(237, 192, 58, 0.35),transparent_52%)]" />

        <div className="absolute left-[7.7%] top-[13.6%]">
          <p className="text-[clamp(0.55rem,1.25vw,0.8rem)] font-bold uppercase tracking-[0.2em] text-gold-200">
            Sri Eshwar College Presents
          </p>
          <p className="mt-1 text-[clamp(0.65rem,1.45vw,0.95rem)] font-extrabold uppercase tracking-[0.18em] text-white">
            AI Agentathon 2027
          </p>
        </div>

        <h1 className="absolute left-[7.7%] right-[29%] top-[42%] break-words text-[clamp(1.6rem,6vw,4.5rem)] font-black leading-[0.98] tracking-tight text-white">
          {teamName}
        </h1>

        <div className="absolute bottom-[11%] left-[7.7%] right-[28%] grid grid-cols-2 gap-3 border-t border-white/25 pt-[2.4%]">
          <div className="min-w-0">
            <p className="truncate text-[clamp(0.48rem,0.9vw,0.65rem)] font-bold uppercase tracking-[0.16em] text-gold-200">
              Team Leader
            </p>
            <p className="mt-1 truncate text-[clamp(0.62rem,1.2vw,0.85rem)] font-semibold text-white">
              {leaderName}
            </p>
          </div>
          <div className="min-w-0">
            <p className="truncate text-[clamp(0.48rem,0.9vw,0.65rem)] font-bold uppercase tracking-[0.16em] text-gold-200">
              Department
            </p>
            <p className="mt-1 truncate text-[clamp(0.62rem,1.2vw,0.85rem)] font-semibold text-white">
              {department}
            </p>
          </div>
        </div>

        <div className="absolute inset-y-0 left-[75.84%] border-l border-dashed border-white/40" />
        <div className="absolute inset-y-0 right-0 flex w-[24.16%] items-center justify-center bg-white/5">
          <span
            aria-hidden="true"
            className="pointer-events-none text-[clamp(3rem,13vw,8rem)] font-black tracking-widest text-white/15"
            style={{ writingMode: 'vertical-rl' }}
          >
            2027
          </span>
          <span
            className="absolute text-[clamp(0.7rem,1.5vw,1.1rem)] font-black uppercase tracking-[0.2em] text-white"
            style={{ writingMode: 'vertical-rl' }}
          >
            ROUND 1
          </span>
        </div>
      </article>

      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ clipPath, transition: isHovering ? 'none' : 'background 420ms ease-out' }}
      />
    </div>
  );
};

export default TeamTicket;
