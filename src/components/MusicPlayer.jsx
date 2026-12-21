import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { SITE_CONTENT } from '../data/memories';

export default function MusicPlayer({ motionPaused, onToggleMotion }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioState, setAudioState] = useState('idle');

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;
    audio.volume = 0.48;

    const handleEnded = () => setIsPlaying(false);
    const handlePause = () => setIsPlaying(false);
    const handlePlay = () => {
      setIsPlaying(true);
      setAudioState('ready');
    };
    const handleError = () => {
      setIsPlaying(false);
      setAudioState('error');
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      return;
    }

    try {
      setAudioState('loading');
      await audio.play();
      setAudioState('ready');
    } catch {
      setIsPlaying(false);
      setAudioState('error');
    }
  };

  return (
    <aside
      aria-label="Audio and motion controls"
      className="fixed right-4 z-40 sm:right-6"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <audio ref={audioRef} src={SITE_CONTENT.audio.src} loop preload="none" />

      {/* Glassmorphism surface #1 (R-10 dose cap) */}
      <div className="glass-accent flex items-center gap-2 rounded-sm border border-[#6B7394]/60 p-1.5 shadow-lg">
        <button
          type="button"
          onClick={togglePlayback}
          aria-pressed={isPlaying}
          aria-label={
            isPlaying
              ? `Pause ${SITE_CONTENT.audio.trackLabel}`
              : `Play ${SITE_CONTENT.audio.trackLabel}`
          }
          title={SITE_CONTENT.audio.trackLabel}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-sm px-3.5 text-xs font-medium tracking-[0.06em] transition-colors active:scale-[0.98] ${
            isPlaying
              ? 'bg-[#E8B4C4] text-[#05070E]'
              : 'bg-[#0C1120] text-[#F4F2EE] hover:text-[#E8B4C4]'
          }`}
        >
          {isPlaying ? (
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : audioState === 'error' ? (
            <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {audioState === 'error'
              ? 'Add audio file'
              : audioState === 'loading'
                ? 'Loading'
                : isPlaying
                  ? 'About You'
                  : 'Play music'}
          </span>
        </button>

        {/* Visible motion pause control for animations running over 5 seconds (R-39). */}
        <button
          type="button"
          onClick={onToggleMotion}
          aria-pressed={motionPaused}
          aria-label={motionPaused ? 'Resume orbital motion' : 'Pause orbital motion'}
          title={motionPaused ? 'Resume orbital motion' : 'Pause orbital motion'}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#6B7394]/65 bg-[#0C1120] px-3 text-xs font-medium text-[#B5B9CC] transition-colors hover:border-[#C8C2E8] hover:text-[#F4F2EE] active:scale-[0.98]"
        >
          {motionPaused ? (
            <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {motionPaused ? 'Resume orbit' : 'Pause orbit'}
          </span>
        </button>
      </div>
    </aside>
  );
}
