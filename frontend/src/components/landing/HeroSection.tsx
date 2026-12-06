import { useEffect, useRef, useState } from 'react';
import { GradientText } from '@/components/ui/gradient-text-fill';
import GifText from '@/components/ui/gif-text';
import { StrokeDrawType } from '@/components/ui/stroke-draw-type';
import { CountdownTimer } from '../common/CountdownTimer';
import { OrbMotion } from './OrbMotion';
import './HeroSection.css';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [assembly, setAssembly] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!section || !stage || !video) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let target = 0;
    let playBlocked = false;
    let disposed = false;
    const seek = () => {
      if (disposed) return;
      if (motion.matches || video.error) {
        video.pause();
        setAssembly(target);
        return;
      }
      if (video.readyState < 1 || video.seeking || !Number.isFinite(video.duration)) return;
      const lastFrame = video.duration - 1 / 24;
      if (target === 1 && !playBlocked) {
        if (video.ended) {
          setAssembly(1);
          return;
        }
        // A fast scroll can skip much of the assembly. Let the actual closing
        // frames play into the orbit at their filmed speed before switching.
        const closingShot = Math.max(0, video.duration - .75);
        if (video.currentTime < closingShot - 1 / 48) {
          video.currentTime = closingShot;
          return;
        }
        setAssembly(Math.min(.9999, video.currentTime / lastFrame));
        if (video.paused) void video.play().catch((error: DOMException) => {
          if (error.name === 'AbortError' || disposed) return;
          playBlocked = true;
          seek();
        });
        return;
      }
      video.pause();
      const time = target * lastFrame;
      if (Math.abs(video.currentTime - time) >= 1 / 48) {
        setAssembly(Math.min(1, video.currentTime / lastFrame));
        video.currentTime = time;
      } else {
        setAssembly(target);
      }
    };
    const updateReveal = () => {
      frame = 0;
      const distance = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const progress = (top - section.getBoundingClientRect().top) / distance;
      target = motion.matches ? 1 : Math.max(0, Math.min(1, progress / 0.76));
      seek();
      const reveal = motion.matches ? 1 : Math.max(0, Math.min(1, (progress - 0.5) / 0.32));
      stage.style.setProperty('--timer-reveal', String(reveal));
    };
    const scheduleReveal = () => {
      if (!frame) frame = requestAnimationFrame(updateReveal);
    };
    updateReveal();
    video.addEventListener('loadedmetadata', seek);
    video.addEventListener('seeked', seek);
    const followClosingShot = () => { if (target === 1) seek(); };
    video.addEventListener('timeupdate', followClosingShot);
    video.addEventListener('ended', followClosingShot);
    video.addEventListener('error', seek);
    motion.addEventListener('change', scheduleReveal);
    window.addEventListener('scroll', scheduleReveal, { passive: true });
    window.addEventListener('resize', scheduleReveal);
    return () => {
      disposed = true;
      video.pause();
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', scheduleReveal);
      video.removeEventListener('loadedmetadata', seek);
      video.removeEventListener('seeked', seek);
      video.removeEventListener('timeupdate', followClosingShot);
      video.removeEventListener('ended', followClosingShot);
      video.removeEventListener('error', seek);
      window.removeEventListener('scroll', scheduleReveal);
      window.removeEventListener('resize', scheduleReveal);
    };
  }, []);

  return (
    <section id="home" ref={sectionRef} className="orb-hero" aria-labelledby="orb-title">
      <div ref={stageRef} className="orb-hero__stage">
        <div className="orb-hero__scene">
          <h1 id="orb-title" className="orb-hero__title" aria-label="AI AGENTATHON">
            <StrokeDrawType text="AI AGENTATHON" progress={assembly}
              fontFamily="'BBH Bartle', 'Outfit', sans-serif"
              completedWordFills={{
                AI: (
                  <GifText
                    text="AI"
                    gif="/hero/ai-fill.gif"
                    className="orb-hero__ai-gif-text font-normal tracking-[-0.045em] text-[100px]"
                    containerClassName="orb-hero__ai-gif-container"
                  />
                ),
                AGENTATHON: (
                  <GradientText
                    className="orb-hero__agentathon-gradient py-0"
                    colors="#FFCF67, #D3321D, #FFCF67, #D3321D"
                    style={{
                      backgroundImage: 'linear-gradient(90deg, #FFCF67 0%, #D3321D 100%)',
                      fontFamily: "'BBH Bartle', 'Outfit', sans-serif",
                      fontSize: 100,
                      fontWeight: 400,
                      letterSpacing: '-4.5px',
                      fontKerning: 'normal',
                    }}
                  >
                    AGENTATHON
                  </GradientText>
                ),
              }}
            />
          </h1>
          <div className="orb-hero__film" data-assembled={assembly === 1} aria-hidden="true">
            <video ref={videoRef} src="/hero/tech-orb-full.mp4" poster="/hero/tech-orb-opening.jpg"
              muted playsInline preload="auto" disablePictureInPicture />
            <OrbMotion videoRef={videoRef} complete={assembly === 1} />
          </div>
        </div>
        <div className="orb-hero__timer"><CountdownTimer /></div>
        <div className="orb-hero__cue" aria-hidden="true">Scroll <i /></div>
      </div>
    </section>
  );
}

export default HeroSection;
