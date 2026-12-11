import { ScrambleText } from "@/components/ui/motion-scramble-text";
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { ParticleTitle } from '@/components/ui/particle-title';
import { CountdownTimer } from '../common/CountdownTimer';
import './HeroSection.css';

export function HeroSection({ navigation, lightMode }: { navigation: ReactNode; lightMode: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const source = lightMode ? '/hero/agentathon-background-light-hd.mp4' : '/hero/agentathon-background.mp4';
    const position = video.currentTime;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (motion.matches || document.hidden) video.pause();
      else void video.play().catch(() => { /* Keep the poster when autoplay is blocked. */ });
    };
    const resume = () => {
      if (position > 0 && Number.isFinite(video.duration)) video.currentTime = position % video.duration;
      sync();
    };
    if (video.getAttribute('src') === source) {
      sync();
    } else {
      video.addEventListener('loadedmetadata', resume, { once: true });
      video.src = source;
    }
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      video.pause();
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
          src="/images/thiran-2027-logo.png"
          alt="Sri Eshwar Thiran 2027 — Confluence of Talents"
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
        <p className="orb-hero__tagline">
          {/* <ParticleTitle key={lightMode ? 'light' : 'dark'} text="Build Agents, Create Impact" /> */}
          <ParticleTitle
            key={lightMode ? 'light' : 'dark'}
            text="From the Department of Artificial Intelligence and Data Science"
          />
        </p>
        <CountdownTimer className="orb-hero__countdown" revealHeading lightMode={lightMode} />
        <div className="orb-hero__actions">
          <a className="orb-hero__status-box" href="#student-portal">REGISTER NOW</a>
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
