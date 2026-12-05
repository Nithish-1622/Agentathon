import { useEffect, useRef } from 'react';
import { ShimmeringText } from '@/components/ui/shimmering-text';
import { CountdownTimer } from '../common/CountdownTimer';
import './HeroSection.css';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!section || !stage || !video) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let desiredTime = 0;

    // Finish the outstanding seek before requesting the newest scroll position.
    const seek = () => {
      if (video.readyState >= 1 && !video.seeking && Math.abs(video.currentTime - desiredTime) >= 1 / 48) {
        video.currentTime = desiredTime;
      }
    };

    const update = () => {
      frame = 0;
      const distance = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      const progress = motion.matches ? 1 : clamp((stickyTop - section.getBoundingClientRect().top) / distance);
      const title = clamp((progress - 0.04) / 0.56);
      const countdown = clamp((progress - 0.78) / 0.14);
      stage.style.setProperty('--title-reveal', String(title));
      stage.style.setProperty('--timer-reveal', String(countdown));
      stage.style.setProperty('--assemble', String(clamp(progress / 0.78)));
      if (Number.isFinite(video.duration)) {
        desiredTime = clamp(progress / 0.78) * Math.max(0, video.duration - 1 / 24);
        seek();
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    video.addEventListener('loadedmetadata', schedule);
    video.addEventListener('seeked', seek);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener('change', schedule);
      video.removeEventListener('loadedmetadata', schedule);
      video.removeEventListener('seeked', seek);
    };
  }, []);

  return (
    <section id="home" ref={sectionRef} className="orb-hero" aria-labelledby="orb-title">
      <div ref={stageRef} className="orb-hero__stage">
        <div className="orb-hero__film" aria-hidden="true">
          <video ref={videoRef} src="/hero/clockwork-orb.mp4" poster="/hero/clockwork-orb.jpg"
            muted playsInline preload="auto" disablePictureInPicture />
        </div>
        <h1 id="orb-title" className="orb-hero__title">
          <ShimmeringText text="AI AGENTATHON" duration={1.5} />
        </h1>
        <div className="orb-hero__timer"><CountdownTimer /></div>
        <div className="orb-hero__cue" aria-hidden="true">Scroll <i /></div>
      </div>
    </section>
  );
}

export default HeroSection;
