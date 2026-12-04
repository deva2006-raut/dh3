import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ExternalLink,
  Music2,
  Pause,
  Play,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { useLanguage } from '../hooks/useLanguage';
import { useMusicPlayer } from '../hooks/useMusicPlayer';

export const FloatingMusicBar: React.FC = () => {
  const { t } = useLanguage();
  const {
    status,
    isMuted,
    showVideo,
    isLocalAudio,
    togglePlay,
    toggleMute,
    toggleShowVideo,
  } = useMusicPlayer();
  const [dismissedErrorBanner, setDismissedErrorBanner] = useState(false);

  const isPlaying = status === 'playing';
  const isError = status === 'error';

  const statusText = (() => {
    switch (status) {
      case 'playing':
        return t.music.playingState;
      case 'paused':
        return t.music.pausedState;
      case 'loading':
        return t.music.loadingState;
      case 'error':
        return t.music.errorState;
      default:
        return t.music.readyState;
    }
  })();

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {isError && !dismissedErrorBanner && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            role="status"
            className="glass-card pointer-events-auto max-w-xs rounded-2xl border border-blush p-3.5 text-xs text-ink-rose shadow-rose-soft"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-deep-rose" />
                <div>
                  <p className="font-semibold text-ink-rose">{t.music.errorState}</p>
                  <p className="mt-1 leading-relaxed text-soft-text">{t.music.errorHint}</p>
                  <a
                    href={siteConfig.music.youtubeShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 font-semibold text-deep-rose underline-offset-2 hover:underline"
                  >
                    {t.music.openYouTube}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDismissedErrorBanner(true)}
                aria-label={t.common.close}
                className="rounded-full p-1 text-soft-text hover:bg-soft-pink/70"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="glass-card pointer-events-auto flex items-center gap-2.5 rounded-full px-3 py-2 shadow-rose-soft sm:px-3.5"
      >
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blush to-deep-rose text-white">
          <Music2 className="h-4 w-4" aria-hidden="true" />
          {isPlaying && (
            <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blush opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-deep-rose" />
            </span>
          )}
        </div>

        <div className="hidden min-w-[108px] max-w-[140px] flex-col sm:flex">
          <span className="truncate text-xs font-semibold text-ink-rose">
            {siteConfig.music.songTitle}
          </span>
          <span className="text-[11px] text-soft-text">{statusText}</span>
        </div>

        {/* Subtle visualizer bars */}
        <div aria-hidden="true" className="flex h-4 items-end gap-0.5 px-1">
          {[0, 1, 2].map((bar) => (
            <motion.span
              key={bar}
              animate={
                isPlaying
                  ? { height: ['4px', '14px', '6px', '12px', '4px'] }
                  : { height: '4px' }
              }
              transition={
                isPlaying
                  ? {
                      duration: 0.9 + bar * 0.15,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }
                  : { duration: 0.2 }
              }
              className="w-1 rounded-full bg-deep-rose/75"
            />
          ))}
        </div>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? t.music.pause : t.music.play}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-soft-pink text-deep-rose transition hover:bg-blush/70 active:scale-95"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 pl-0.5" />}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? t.music.unmute : t.music.mute}
          className="flex h-9 w-9 items-center justify-center rounded-full text-soft-text transition hover:bg-soft-pink/70 hover:text-deep-rose active:scale-95"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        {!isLocalAudio && (
          <button
            type="button"
            onClick={toggleShowVideo}
            aria-pressed={showVideo}
            title={siteConfig.music.songTitle}
            aria-label={siteConfig.music.songTitle}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 ${
              showVideo
                ? 'bg-deep-rose text-white'
                : 'text-soft-text hover:bg-soft-pink/70 hover:text-deep-rose'
            }`}
          >
            <Video className="h-4 w-4" />
          </button>
        )}
      </motion.div>
    </div>
  );
};
