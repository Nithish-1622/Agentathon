import { useEffect, useRef, type ReactNode } from 'react';
import { ParticleTitle } from '@/components/ui/particle-title';
import { CountdownTimer } from '../common/CountdownTimer';
import { GradientText } from '@/components/ui/gradient-text-fill';
import GifText from '@/components/ui/gif-text';
import { StrokeDrawType } from '@/components/ui/stroke-draw-type';
import './HeroSection.css';

const titleFont = "'BBH Bartle', 'Outfit', sans-serif";
const wordFills = {
  AI: <GifText text="AI" gif="/hero/ai-fill.gif" className="orb-hero__ai-gif-text font-normal tracking-[-0.045em] text-[100px]" containerClassName="orb-hero__ai-gif-container" />,
  AGENTATHON: <GradientText className="orb-hero__agentathon-gradient py-0"
    colors="#FFF1B8, #F5D46A, #DCAE26, #B8860B"
    style={{ backgroundImage: 'linear-gradient(90deg, #FFF1B8, #DCAE26, #B8860B)', fontFamily: titleFont,
      fontSize: 100, fontWeight: 400, letterSpacing: '-4.5px', fontKerning: 'normal' }}>
    AGENTATHON
  </GradientText>,
};

export function HeroSection({ navigation }: { navigation: ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (motion.matches || document.hidden) video.pause();
      else void video.play().catch(() => { /* Keep the poster when autoplay is blocked. */ });
    };
    sync();
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      video.pause();
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  return (
    <section id="home" className="orb-hero" aria-labelledby="orb-title">
      <video ref={videoRef} className="orb-hero__background" src="/hero/agentathon-background.mp4"
        poster="/hero/agentathon-background.jpg" muted playsInline loop preload="auto" disablePictureInPicture aria-hidden="true" />
      <div className="orb-hero__navigation">{navigation}</div>
      <div className="orb-hero__copy">
        <p className="orb-hero__dept"><ParticleTitle text="Dept. of AI & Data Science" /></p>
        <h1 id="orb-title" aria-label="AI AGENTATHON">
          {(['AI', 'AGENTATHON'] as const).map(word => (
            <StrokeDrawType key={word} text={word} fontFamily={titleFont} preserveAspectRatio="none"
              color="#ffe6a2" accentColor="#efbd4b" completedWordFills={wordFills}
              className={word === 'AI' ? 'orb-hero__ai' : 'orb-hero__name'} />
          ))}
        </h1>
        <p className="orb-hero__tagline"><ParticleTitle text="Build Agents, Create Impact" /></p>
        <CountdownTimer className="orb-hero__countdown" revealHeading />
      </div>
      <footer className="orb-hero__facts">
        <time dateTime="2027-01-28">28 Jan 2027</time><span>9:30 AM–5:00 PM IST</span>
        <span>Collab Space</span><span>Teams of 3–4</span>
      </footer>
    </section>
  );
}

export default HeroSection;
