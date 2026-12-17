import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface AudioArticleInput {
  id: number | string;
  title: string;
  slug: string;
  summary?: string;
  content: string;
  thumbnail_url?: string;
  category_name?: string;
}

interface ArticleAudioContextValue {
  currentArticle: AudioArticleInput | null;
  isSupported: boolean;
  isLoading: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  error: string | null;
  rate: number;
  volume: number;
  isMuted: boolean;
  currentTimeSec: number;
  totalTimeSec: number;
  progressPercent: number;
  loadAndPlay: (article: AudioArticleInput) => void;
  togglePlay: () => void;
  pause: () => void;
  stop: () => void;
  seekBy: (deltaSeconds: number) => void;
  seekToPercent: (percent: number) => void;
  setRate: (rate: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
}

const ArticleAudioContext = createContext<ArticleAudioContextValue | null>(null);

function buildArticleAudioUrl(slug: string): string {
  const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
  return `${apiBase}/public/articles/${encodeURIComponent(slug)}/audio?v=body1`;
}

export const ArticleAudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isSupported = typeof window !== 'undefined' && typeof Audio !== 'undefined';

  const [currentArticle, setCurrentArticle] = useState<AudioArticleInput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rate, setRateState] = useState(1);
  const [volume, setVolumeState] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [totalTimeSec, setTotalTimeSec] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rateRef = useRef(1);
  const volumeRef = useRef(1);
  const isMutedRef = useRef(false);

  rateRef.current = rate;
  volumeRef.current = volume;
  isMutedRef.current = isMuted;

  useEffect(() => {
    if (!isSupported) return;

    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setTotalTimeSec(audio.duration);
      }
      audio.playbackRate = rateRef.current;
      audio.volume = volumeRef.current;
      audio.muted = isMutedRef.current;
    };

    const handleDurationChange = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setTotalTimeSec(audio.duration);
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTimeSec(audio.currentTime || 0);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setTotalTimeSec(audio.duration);
      }
    };

    const handlePlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
      setIsPaused(false);
      setError(null);
    };

    const handleWaiting = () => {
      setIsLoading(true);
    };

    const handleCanPlay = () => {
      setIsLoading(false);
    };

    const handlePause = () => {
      setIsPlaying(false);
      if (!audio.ended && audio.src) {
        setIsPaused(true);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setIsLoading(false);
      setCurrentTimeSec(0);
    };

    const handleError = () => {
      // Ignore errors triggered when clearing src on stop()
      if (!audio.getAttribute('src')) return;
      setIsLoading(false);
      setIsPlaying(false);
      setIsPaused(false);
      setError('Không thể tải âm thanh đọc bài viết từ máy chủ. Vui lòng thử lại sau.');
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audioRef.current = null;
    };
  }, [isSupported]);

  const loadAndPlay = useCallback(
    (article: AudioArticleInput) => {
      const audio = audioRef.current;
      if (!isSupported || !audio) return;

      setCurrentArticle(article);
      setError(null);
      setIsLoading(true);
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentTimeSec(0);
      setTotalTimeSec(0);

      audio.pause();
      audio.src = buildArticleAudioUrl(article.slug);
      audio.playbackRate = rateRef.current;
      audio.volume = volumeRef.current;
      audio.muted = isMutedRef.current;
      audio.load();

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          // Ignore AbortError when user quickly switches articles
          if (err && err.name === 'AbortError') return;
          setIsLoading(false);
          setIsPlaying(false);
          setError('Không thể phát âm thanh từ máy chủ. Hãy kiểm tra backend đã khởi động và có bộ giọng tiếng Việt.');
        });
      }
    },
    [isSupported]
  );

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
    setIsPaused(true);
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.getAttribute('src')) return;
    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
      setIsPaused(true);
    } else {
      setError(null);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err) => {
          if (err && err.name === 'AbortError') return;
          setIsLoading(false);
          setIsPlaying(false);
          setError('Không thể tiếp tục phát âm thanh.');
        });
      }
    }
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setIsLoading(false);
    setIsPlaying(false);
    setIsPaused(false);
    setError(null);
    setCurrentArticle(null);
    setCurrentTimeSec(0);
    setTotalTimeSec(0);
  }, []);

  const seekBy = useCallback((deltaSeconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const nextTime = Math.max(0, Math.min(audio.duration, (audio.currentTime || 0) + deltaSeconds));
    audio.currentTime = nextTime;
    setCurrentTimeSec(nextTime);
  }, []);

  const seekToPercent = useCallback((percent: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const clamped = Math.max(0, Math.min(100, percent));
    const nextTime = (clamped / 100) * audio.duration;
    audio.currentTime = nextTime;
    setCurrentTimeSec(nextTime);
  }, []);

  const setRate = useCallback((nextRate: number) => {
    setRateState(nextRate);
    rateRef.current = nextRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  }, []);

  const setVolume = useCallback((nextVol: number) => {
    const clamped = Math.max(0, Math.min(1, nextVol));
    setVolumeState(clamped);
    volumeRef.current = clamped;
    if (audioRef.current) {
      audioRef.current.volume = clamped;
      if (clamped > 0 && audioRef.current.muted) {
        audioRef.current.muted = false;
        setIsMuted(false);
        isMutedRef.current = false;
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  }, []);

  const progressPercent = useMemo(() => {
    if (totalTimeSec <= 0) return 0;
    return Math.min(100, Math.max(0, (currentTimeSec / totalTimeSec) * 100));
  }, [currentTimeSec, totalTimeSec]);

  const value = useMemo<ArticleAudioContextValue>(
    () => ({
      currentArticle,
      isSupported,
      isLoading,
      isPlaying,
      isPaused,
      error,
      rate,
      volume,
      isMuted,
      currentTimeSec,
      totalTimeSec,
      progressPercent,
      loadAndPlay,
      togglePlay,
      pause,
      stop,
      seekBy,
      seekToPercent,
      setRate,
      setVolume,
      toggleMute,
    }),
    [
      currentArticle,
      isSupported,
      isLoading,
      isPlaying,
      isPaused,
      error,
      rate,
      volume,
      isMuted,
      currentTimeSec,
      totalTimeSec,
      progressPercent,
      loadAndPlay,
      togglePlay,
      pause,
      stop,
      seekBy,
      seekToPercent,
      setRate,
      setVolume,
      toggleMute,
    ]
  );

  return (
    <ArticleAudioContext.Provider value={value}>
      {children}
    </ArticleAudioContext.Provider>
  );
};

export function useArticleAudio(): ArticleAudioContextValue {
  const ctx = useContext(ArticleAudioContext);
  if (!ctx) {
    throw new Error('useArticleAudio must be used within ArticleAudioProvider');
  }
  return ctx;
}

export function formatAudioTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}
