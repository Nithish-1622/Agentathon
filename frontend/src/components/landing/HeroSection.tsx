import { useEffect, useRef, useState } from 'react';
import { StrokeDrawType } from '@/components/ui/stroke-draw-type';
import GifText from '@/components/ui/gif-text';
import { GradientText } from '@/components/ui/gradient-text-fill';
import { CountdownTimer } from '../common/CountdownTimer';
import './HeroSection.css';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function RunningOrb({ active }: { active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || !active) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const update = () => {
      if (visible && !document.hidden && !motion.matches) {
        void video.play().catch(() => setPlaying(false));
      } else {
        video.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    if (video.readyState >= 1) video.currentTime = 0;
    observer.observe(video);
    document.addEventListener('visibilitychange', update);
    motion.addEventListener('change', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      motion.removeEventListener('change', update);
      video.pause();
      setPlaying(false);
    };
  }, [active]);

  return <video ref={ref} className="orb-hero__running" data-playing={active && playing}
    src="/hero/clockwork-running.mp4" preload="none" muted playsInline loop disablePictureInPicture
    onPlaying={() => setPlaying(true)} />;
}

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const idleRef = useRef<HTMLVideoElement>(null);
  const [showTitle, setShowTitle] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    const idle = idleRef.current;
    if (!section || !stage || !video || !idle) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let desiredTime = 0;
    let idleActive = false;
    let assemblyComplete = false;

    // Finish the outstanding seek before requesting the newest scroll position.
    const seek = () => {
      if (video.readyState >= 1 && !video.seeking && Math.abs(video.currentTime - desiredTime) >= 1 / 48) {
        video.currentTime = desiredTime;
      }
      setShowTitle(assemblyComplete && (motion.matches || !!video.error ||
        (video.readyState >= 2 && !video.seeking && Math.abs(video.currentTime - desiredTime) < 1 / 48)));
    };

    const update = () => {
      frame = 0;
      const distance = Math.max(1, section.offsetHeight - stage.offsetHeight);
      const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      const progress = motion.matches ? 1 : clamp((stickyTop - section.getBoundingClientRect().top) / distance);
      const assembly = clamp(progress / 0.65);
      assemblyComplete = assembly === 1;
      const countdown = clamp((progress - 0.82) / 0.12);
      // Blend the floating pieces into their filmed positions as scrolling starts.
      const idleOpacity = 1 - clamp(progress / 0.025);
      stage.style.setProperty('--idle-opacity', String(idleOpacity));
      const showIdle = idleOpacity > 0 && !document.hidden;
      if (idleActive !== showIdle) {
        idleActive = showIdle;
        if (showIdle) {
          void idle.play().catch(() => { /* The opening poster covers blocked autoplay. */ });
        } else {
          idle.pause();
        }
      }
      stage.style.setProperty('--timer-reveal', String(countdown));
      stage.style.setProperty('--assemble', String(assembly));
      if (Number.isFinite(video.duration)) {
        desiredTime = assembly * Math.max(0, video.duration - 1 / 24);
      }
      seek();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    video.addEventListener('loadedmetadata', schedule);
    video.addEventListener('loadeddata', schedule);
    video.addEventListener('error', schedule);
    video.addEventListener('seeked', seek);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      motion.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
      idle.pause();
      video.removeEventListener('loadedmetadata', schedule);
      video.removeEventListener('loadeddata', schedule);
      video.removeEventListener('error', schedule);
      video.removeEventListener('seeked', seek);
    };
  }, []);

  return (
    <section id="home" ref={sectionRef} className="orb-hero" aria-labelledby="orb-title">
      <div ref={stageRef} className="orb-hero__stage">
        <div className="orb-hero__film" aria-hidden="true">
          <video ref={videoRef} src="/hero/clockwork-orb.mp4" poster="/hero/clockwork-orb.jpg"
            muted playsInline preload="auto" disablePictureInPicture />
          <video ref={idleRef} className="orb-hero__idle" src="/hero/clockwork-idle.mp4"
            poster="/hero/clockwork-orb.jpg" muted playsInline loop preload="none" disablePictureInPicture />
          <RunningOrb active={showTitle} />
        </div>
        <h1 id="orb-title" className="orb-hero__title" aria-label="AI AGENTATHON">
          {showTitle && (
            <StrokeDrawType text="AI AGENTATHON" fontFamily="'BBH Bartle', 'Outfit', sans-serif"
              completedWordFills={{
                AI: <GifText text="AI" containerClassName="orb-hero__gif" className="orb-hero__gif-fill" />,
                AGENTATHON: (
                  <GradientText className="orb-hero__word-fill" colors="#2e0e84, #6a04b6, #db66f9, #fe40fb">
                    AGENTATHON
                  </GradientText>
                ),
              }}
            />
          )}
        </h1>
        <div className="orb-hero__timer" hidden={!showTitle}><CountdownTimer /></div>
        <div className="orb-hero__cue" aria-hidden="true">Scroll <i /></div>
      </div>
    </section>
  );
}

export default HeroSection;
