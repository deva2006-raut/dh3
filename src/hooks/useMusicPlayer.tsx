import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { siteConfig } from '../config/siteConfig';
import type { MusicPlayerStatus } from '../types';

interface MusicPlayerContextValue {
  status: MusicPlayerStatus;
  isMuted: boolean;
  hasStarted: boolean;
  showVideo: boolean;
  isLocalAudio: boolean;
  errorCode: number | null;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  toggleShowVideo: () => void;
  startFromWelcome: () => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextValue | undefined>(undefined);

export const MusicPlayerProvider: React.FC<{
  enabled: boolean;
  autoStartOnUnlock?: boolean;
  children: React.ReactNode;
}> = ({ enabled, autoStartOnUnlock = false, children }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const autoStartAttemptedRef = useRef(false);

  const [status, setStatus] = useState<MusicPlayerStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [errorCode, setErrorCode] = useState<number | null>(null);

  const isLocalAudio = Boolean(siteConfig.music.localAudioSrc);

  useEffect(() => {
    if (!enabled) {
      autoStartAttemptedRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setStatus('idle');
      setHasStarted(false);
      setErrorCode(null);
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    const handleCanPlay = () => {
      setErrorCode(null);
      setStatus((prev) => (prev === 'playing' ? 'playing' : 'ready'));
    };
    const handlePlaying = () => {
      setErrorCode(null);
      setStatus('playing');
      setHasStarted(true);
    };
    const handlePause = () => {
      setStatus((prev) => (prev === 'error' ? 'error' : 'paused'));
    };
    const handleWaiting = () => {
      setStatus('loading');
    };
    const handleError = () => {
      setErrorCode(audio.error?.code ?? -1);
      setStatus('error');
    };

    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('error', handleError);

    if (audio.readyState >= 2) {
      setStatus('ready');
    } else {
      setStatus('loading');
    }

    if (autoStartOnUnlock && !autoStartAttemptedRef.current) {
      autoStartAttemptedRef.current = true;
      setHasStarted(true);
      audio
        .play()
        .then(() => {
          setStatus('playing');
          setErrorCode(null);
        })
        .catch(() => {
          // Browser blocked autoplay after async password fetch; visitor can start via Open My Heart or Play button
          setStatus('ready');
        });
    }

    return () => {
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('error', handleError);
    };
  }, [autoStartOnUnlock, enabled]);

  const play = useCallback(() => {
    if (!enabled || !audioRef.current) return;
    setErrorCode(null);
    const audio = audioRef.current;
    audio
      .play()
      .then(() => {
        setStatus('playing');
        setHasStarted(true);
      })
      .catch(() => {
        if (audio.error) {
          setErrorCode(audio.error.code);
          setStatus('error');
        } else {
          setStatus('paused');
        }
      });
  }, [enabled]);

  const pause = useCallback(() => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    setStatus('paused');
  }, []);

  const togglePlay = useCallback(() => {
    if (status === 'playing') {
      pause();
    } else {
      play();
    }
  }, [status, pause, play]);

  const toggleMute = useCallback(() => {
    if (!audioRef.current) return;
    const nextMuted = !audioRef.current.muted;
    audioRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  const toggleShowVideo = useCallback(() => {
    // Local .m4a file is audio-only
  }, []);

  const startFromWelcome = useCallback(() => {
    setHasStarted(true);
    play();
  }, [play]);

  return (
    <MusicPlayerContext.Provider
      value={{
        status,
        isMuted,
        hasStarted,
        showVideo: false,
        isLocalAudio,
        errorCode,
        play,
        pause,
        togglePlay,
        toggleMute,
        toggleShowVideo,
        startFromWelcome,
      }}
    >
      {children}
      <audio
        ref={audioRef}
        src={siteConfig.music.localAudioSrc}
        loop
        preload="auto"
        playsInline
        className="hidden"
      />
    </MusicPlayerContext.Provider>
  );
};

export function useMusicPlayer(): MusicPlayerContextValue {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) {
    throw new Error('useMusicPlayer must be used within MusicPlayerProvider');
  }
  return ctx;
}
