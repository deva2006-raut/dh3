import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ExternalLink,
  Music,
  Pause,
  Play,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SectionWrapper } from '../../components/SectionWrapper';
import { siteConfig } from '../../config/siteConfig';
import { useLanguage } from '../../hooks/useLanguage';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';

export const OurSongSection: React.FC = () => {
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
  const shouldReduceMotion = useReducedMotion();

  const isPlaying = status === 'playing';
  const isError = status === 'error';

  const statusLabel = (() => {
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
    <SectionWrapper
      id="our-song"
      className="bg-gradient-to-b from-cream via-soft-pink/35 to-cream"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1 text-xs font-medium text-deep-rose shadow-sm">
          <Music className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.sections.ourSong.eyebrow}</span>
        </span>
        <h2 className="mt-3 font-serif-display text-3xl font-semibold text-ink-rose sm:text-4xl">
          {t.sections.ourSong.heading} 🎵
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-soft-text sm:text-base">
          {t.sections.ourSong.description}
        </p>

        {/* Mini music card */}
        <div className="glass-card-warm relative mx-auto mt-8 max-w-md overflow-hidden rounded-3xl p-6 text-left shadow-rose-soft">
          {/* Animated music notes when playing */}
          {isPlaying && !shouldReduceMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute right-5 top-4 flex gap-2">
              {['♪', '♫'].map((note, idx) => (
                <motion.span
                  key={idx}
                  animate={{ y: [0, -14, -22], opacity: [0, 0.8, 0] }}
                  transition={{
                    duration: 2.2,
                    delay: idx * 0.7,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  className="text-base text-deep-rose"
                >
                  {note}
                </motion.span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-blush via-[#e58da8] to-deep-rose text-white shadow-md">
              <img
                src={siteConfig.music.thumbnailUrl}
                alt={siteConfig.music.songTitle}
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <Music
                className="pointer-events-none absolute inset-0 m-auto h-6 w-6 text-white/90 drop-shadow"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-serif-display text-xl font-semibold text-ink-rose">
                {t.music.title}
              </p>
              <p className="truncate text-xs font-medium text-soft-text">
                {siteConfig.music.songTitle}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-deep-rose">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isPlaying
                      ? 'bg-emerald-500'
                      : isError
                        ? 'bg-amber-500'
                        : 'bg-blush'
                  }`}
                />
                <span>{statusLabel}</span>
              </p>
            </div>
          </div>

          {/* Visualizer */}
          <div
            aria-hidden="true"
            className="mt-5 flex h-8 items-end justify-center gap-1.5 rounded-2xl bg-white/65 px-4 py-2"
          >
            {Array.from({ length: 14 }).map((_, i) => (
              <motion.span
                key={i}
                animate={
                  isPlaying && !shouldReduceMotion
                    ? {
                        height: [
                          '5px',
                          `${10 + ((i * 7) % 14)}px`,
                          '6px',
                          `${8 + ((i * 5) % 12)}px`,
                          '5px',
                        ],
                      }
                    : { height: '5px' }
                }
                transition={
                  isPlaying
                    ? {
                        duration: 0.9 + (i % 4) * 0.18,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                    : { duration: 0.2 }
                }
                className="w-1.5 rounded-full bg-gradient-to-t from-deep-rose to-blush"
              />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-deep-rose px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.98]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" />
                  <span>{t.music.pause}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  <span>{t.music.play}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? t.music.unmute : t.music.mute}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-blush bg-white/85 px-4 py-2.5 text-xs font-semibold text-ink-rose transition hover:bg-soft-pink"
            >
              {isMuted ? (
                <>
                  <VolumeX className="h-4 w-4 text-deep-rose" />
                  <span>{t.music.unmute}</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-deep-rose" />
                  <span>{t.music.mute}</span>
                </>
              )}
            </button>

            {!isLocalAudio && (
              <button
                type="button"
                onClick={toggleShowVideo}
                aria-pressed={showVideo}
                aria-label={siteConfig.music.songTitle}
                title={siteConfig.music.songTitle}
                className={`inline-flex min-h-[44px] w-[44px] items-center justify-center rounded-full border transition ${
                  showVideo
                    ? 'border-deep-rose bg-deep-rose text-white'
                    : 'border-blush bg-white/85 text-deep-rose hover:bg-soft-pink'
                }`}
              >
                <Video className="h-4 w-4" />
              </button>
            )}
          </div>

          {isError && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-2xl border border-blush bg-white/90 p-3 text-xs text-ink-rose"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-deep-rose" />
              <div>
                <p className="leading-relaxed text-soft-text">{t.music.errorHint}</p>
                <a
                  href={siteConfig.music.youtubeShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold text-deep-rose hover:underline"
                >
                  <span>{t.music.openYouTube}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          )}
        </div>

        <p className="mt-4 text-xs text-soft-text/75">{t.sections.ourSong.tapHint}</p>
      </div>
    </SectionWrapper>
  );
};
