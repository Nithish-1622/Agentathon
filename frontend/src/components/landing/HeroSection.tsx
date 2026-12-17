import { ScrambleText } from "@/components/ui/motion-scramble-text";
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { WaveText } from '@/components/ui/wave-text';
import { CountdownTimer } from '../common/CountdownTimer';
import './HeroSection.css';

export interface HeroSectionProps {
  navigation: ReactNode;
  lightMode: boolean;
  onVideoProgress?: (ratio: number) => void;
  onVideoReady?: () => void;
  onRegisterClick?: () => void;
}

export function HeroSection({
  navigation,
  lightMode,
  onVideoProgress,
  onVideoReady,
  onRegisterClick,
}: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressCbRef = useRef(onVideoProgress);
  const readyCbRef = useRef(onVideoReady);

  useEffect(() => {
    progressCbRef.current = onVideoProgress;
    readyCbRef.current = onVideoReady;
  }, [onVideoProgress, onVideoReady]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const source = lightMode ? '/hero/agentathon-background-light-hd.mp4' : '/hero/agentathon-background.mp4';
    const position = video.currentTime;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reportedReady = false;

    const markReady = () => {
      if (reportedReady) return;
      reportedReady = true;
      progressCbRef.current?.(1);
      readyCbRef.current?.();
    };

    const reportBuffered = () => {
      if (reportedReady) return;
      if (video.readyState >= 3) {
        markReady();
        return;
      }
      if (Number.isFinite(video.duration) && video.duration > 0 && video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        const bufferedRatio = Math.min(1, bufferedEnd / video.duration);
        progressCbRef.current?.(Math.min(0.95, bufferedRatio / 0.35));
      }
    };

    const sync = () => {
      if (motion.matches || document.hidden) video.pause();
      else void video.play().catch(() => { /* Keep the poster when autoplay is blocked. */ });
    };
    const resume = () => {
      if (position > 0 && Number.isFinite(video.duration)) video.currentTime = position % video.duration;
      reportBuffered();
      sync();
    };

    video.addEventListener('progress', reportBuffered);
    video.addEventListener('loadeddata', reportBuffered);
    video.addEventListener('canplay', markReady);
    video.addEventListener('canplaythrough', markReady);
    video.addEventListener('error', markReady);

    if (motion.matches) {
      markReady();
    }

    if (video.getAttribute('src') === source) {
      sync();
      reportBuffered();
    } else {
      video.addEventListener('loadedmetadata', resume, { once: true });
      video.src = source;
    }

    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      video.pause();
      video.removeEventListener('progress', reportBuffered);
      video.removeEventListener('loadeddata', reportBuffered);
      video.removeEventListener('canplay', markReady);
      video.removeEventListener('canplaythrough', markReady);
      video.removeEventListener('error', markReady);
      video.removeEventListener('loadedmetadata', resume);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [lightMode]);

  return (
    <section id="home" className="orb-hero" aria-labelledby="orb-title">
      <video ref={videoRef} className="orb-hero__background"
        poster={lightMode ? '/hero/agentathon-background-light-hd.jpg' : '/hero/agentathon-background.jpg'}
        muted playsInline loop preload="auto" disablePictureInPicture aria-hidden="true" />
      <div className="orb-hero__navigation">{navigation}</div>
      <div className="orb-hero__copy">
        <img
          src="/images/thiran-2027-logo.webp"
          alt="Sri Eshwar Thiran 2027 — Confluence of Talents"
          decoding="async"
          className="orb-hero__thiran"
        />
        <h1 id="orb-title" aria-label="AI AGENTATHON">
          <svg width="0" height="0" aria-hidden="true" className="absolute">
            <filter id="orb-wordmark-transparency" colorInterpolationFilters="sRGB">
              {/* Derive transparency from the red channel to drop the JPEG's black background. */}
              <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  1.55 0 0 0 -0.06" />
            </filter>
          </svg>
          <img
            src="/images/agentathon-hero-wordmark.jpg"
            alt=""
            className="orb-hero__logo"
          />
        </h1>
        <p className="orb-hero__tagline flex flex-col items-center gap-0.5">
          {/* <ParticleTitle key={lightMode ? 'light' : 'dark'} text="Build Agents, Create Impact" /> */}
          <span className="text-[0.65em] font-medium uppercase tracking-[0.2em] opacity-85">
            Powered by
          </span>
          <WaveText
            as="span"
            repeat
            base={lightMode ? '#060a0e' : '#f8f6ed'}
            colors={
              lightMode
                ? ['#b8860b', '#dcae26', '#8a6400', '#e5b82e', '#9c6f00', '#d4af37']
                : ['#ffcf67', '#dcae26', '#fff3c4', '#b8860b', '#ffe082', '#f59e0b']
            }
            className="orb-hero__dept-wave"
          >
            Department of Artificial Intelligence &amp; Data Science
          </WaveText>
        </p>
        <CountdownTimer className="orb-hero__countdown" revealHeading lightMode={lightMode} />
        <div className="orb-hero__actions">
          <button
            type="button"
            className="orb-hero__status-box"
            aria-haspopup="dialog"
            onClick={onRegisterClick}
          >
            REGISTER NOW
          </button>
          <a
            href="#problems-section"
            className="orb-hero__explore-btn"
            onClick={(event) => {
              event.preventDefault();
              document.getElementById('problems-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            Explore Problem Statements <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>
      </div>
      <footer className="orb-hero__facts">
        <time dateTime="2027-01-28"><ScrambleText text="28 Jan 2027" /></time>
        <span><ScrambleText text="9:00 AM–4:30 PM IST" /></span>
        <span><ScrambleText text="Collab Space, AI Block" /></span>
        <span><ScrambleText text="Teams of 3–5" /></span>
      </footer>
    </section>
  );
}

export default HeroSection;
