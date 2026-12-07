import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Volume2, VolumeX, SkipForward } from '@/components/ui/google-material-icons';

interface IntroVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const IntroVideoModal: React.FC<IntroVideoModalProps> = ({ isOpen, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isExiting, setIsExiting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isMobileView, setIsMobileView] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      setIsMobileView(e.matches);
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  // Use moov-first faststart MP4s (mobile uses lightweight 1.85MB vertical opt encode)
  const videoSrc = isMobileView ? '/intro-video-vertical-opt.mp4' : '/intro-video-fast.mp4';

  const handleDismiss = useCallback(() => {
    setIsExiting(true);
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setTimeout(() => {
      onClose();
      setIsExiting(false);
    }, 350);
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const video = videoRef.current;
    if (!video) return;

    video.volume = 1.0;
    video.muted = false;

    const startPlayback = async () => {
      const v = videoRef.current;
      if (!v) return;
      try {
        v.volume = 1.0;
        v.muted = false;
        await v.play();
        setIsMuted(false);
      } catch (err: any) {
        if (err?.name === 'NotAllowedError' && videoRef.current) {
          videoRef.current.muted = true;
          setIsMuted(true);
          videoRef.current.play().catch(() => {});
        }
      }
    };

    startPlayback();

    const unlockAudio = () => {
      const v = videoRef.current;
      if (v && v.muted) {
        v.volume = 1.0;
        v.muted = false;
        v.play()
          .then(() => {
            setIsMuted(false);
          })
          .catch(() => {
            if (videoRef.current) {
              videoRef.current.muted = true;
              videoRef.current.play().catch(() => {});
            }
          });
      }
    };

    const events = [
      'pointerdown',
      'mousedown',
      'touchstart',
      'keydown',
      'click',
    ];
    events.forEach((evt) => window.addEventListener(evt, unlockAudio, { passive: true }));

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      events.forEach((evt) => window.removeEventListener(evt, unlockAudio));
    };
  }, [isOpen, videoSrc, handleDismiss]);

  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.duration) {
      const pct = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(pct);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      const nextMuted = !videoRef.current.muted;
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.volume = 1.0;
        videoRef.current.play().catch(() => {});
      }
      setIsMuted(nextMuted);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={() => {
        if (videoRef.current && videoRef.current.muted) {
          videoRef.current.muted = false;
          videoRef.current.volume = 1.0;
          videoRef.current.play().catch(() => {});
          setIsMuted(false);
        }
      }}
      className={`fixed inset-0 z-[9999] w-full h-[100dvh] bg-[#140405] overflow-hidden select-none transition-opacity duration-350 ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Lightweight startup state while first video bytes decode */}
      {isBuffering && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1d1705] via-[#362b09] to-[#120304] pointer-events-none">
          <div className="w-10 h-10 rounded-full border-2 border-gold-400/30 border-t-gold-400 animate-spin" />
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-gold-200/80">
            Launching VyugamAI 2027
          </span>
        </div>
      )}

      {/* Video Player: Faststart 1.85MB vertical on mobile (< 768px), Faststart landscape on desktop */}
      <video
        key={videoSrc}
        ref={videoRef}
        src={videoSrc}
        className="w-full h-full object-cover"
        playsInline
        autoPlay
        preload="auto"
        onLoadedData={() => setIsBuffering(false)}
        onPlaying={() => setIsBuffering(false)}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => {
          setIsBuffering(false);
          const v = videoRef.current;
          if (v && v.paused) {
            v.volume = 1.0;
            v.muted = false;
            v.play()
              .then(() => setIsMuted(false))
              .catch((err: any) => {
                if (err?.name === 'NotAllowedError' && videoRef.current) {
                  videoRef.current.muted = true;
                  setIsMuted(true);
                  videoRef.current.play().catch(() => {});
                }
              });
          }
        }}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleDismiss}
        onError={handleDismiss}
      />

      {/* Top Bar: Skip Button */}
      <div className="absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-6 z-20 flex items-center justify-end pointer-events-auto">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDismiss();
          }}
          className="flex items-center gap-2 px-3.5 py-2 sm:px-4 rounded-full bg-[#060a0e]/65 hover:bg-[#060a0e]/85 text-white/95 hover:text-white border border-white/25 backdrop-blur-md font-mono text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all hover:scale-105 active:scale-95 shadow-lg cursor-pointer"
        >
          <span>SKIP INTRO</span>
          <span className="hidden sm:inline-block text-white/50 text-[10px] px-1 py-0.5 rounded bg-white/10 font-mono">
            ESC
          </span>
          <SkipForward className="w-3.5 h-3.5 text-gold-400" />
        </button>
      </div>

      {/* Bottom Bar: Sound Toggle */}
      <div className="absolute bottom-5 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 z-20 flex items-end justify-end pointer-events-auto">
        <button
          type="button"
          onClick={toggleMute}
          className="flex items-center gap-2 px-3.5 py-2 sm:px-4 rounded-full bg-[#060a0e]/65 hover:bg-[#060a0e]/85 text-white/95 hover:text-white border border-white/25 backdrop-blur-md font-mono text-[11px] sm:text-xs font-bold tracking-wider uppercase transition-all hover:scale-105 active:scale-95 shadow-lg cursor-pointer ml-auto"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-amber-300">Tap to Unmute</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span>Audio On</span>
            </>
          )}
        </button>
      </div>

      {/* Top Border Progress Indicator */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-white/15 z-30 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-gold-500 via-gold-500 to-gold-500 transition-all duration-150 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default IntroVideoModal;
