import React from 'react';
import {
  LuHeadphones,
  LuLoader,
  LuPause,
  LuPlay,
  LuRotateCcw,
  LuRotateCw,
  LuVolume2,
  LuVolumeX,
} from 'react-icons/lu';
import {
  AudioArticleInput,
  formatAudioTime,
  useArticleAudio,
} from '../../context/ArticleAudioContext';

interface ArticleAudioPlayerProps {
  article: AudioArticleInput;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export const ArticleAudioPlayer: React.FC<ArticleAudioPlayerProps> = ({ article }) => {
  const {
    currentArticle,
    isSupported,
    isLoading,
    isPlaying,
    error,
    rate,
    volume,
    isMuted,
    currentTimeSec,
    totalTimeSec,
    progressPercent,
    loadAndPlay,
    togglePlay,
    seekBy,
    seekToPercent,
    setRate,
    setVolume,
    toggleMute,
  } = useArticleAudio();

  if (!isSupported) return null;

  const isThisArticle =
    currentArticle !== null && String(currentArticle.id) === String(article.id);
  const activePlaying = isThisArticle && isPlaying;
  const activeLoading = isThisArticle && isLoading;

  const handlePlayClick = () => {
    if (isThisArticle) {
      togglePlay();
    } else {
      loadAndPlay(article);
    }
  };

  const handleCycleRate = () => {
    const idx = SPEED_OPTIONS.indexOf(rate);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setRate(next);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isThisArticle) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    seekToPercent(pct);
  };

  return (
    <div className="mt-4 mb-5 rounded-xl border border-border-subtle bg-gradient-to-r from-[#F3F8FB] via-white to-[#F7FAFC] px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between">
        {/* Left: Play/Pause + Label + Seek -10s / +10s */}
        <div className="flex items-center mr-3 mb-2 sm:mb-0">
          <button
            type="button"
            onClick={handlePlayClick}
            disabled={activeLoading}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-primary text-white hover:bg-primary-dark disabled:opacity-70 transition-colors shadow-sm mr-3 flex-shrink-0"
            title={activePlaying ? 'Tạm dừng' : 'Nghe nội dung bài viết'}
            aria-label={activePlaying ? 'Tạm dừng' : 'Nghe nội dung bài viết'}
          >
            {activeLoading ? (
              <LuLoader className="w-4 h-4 animate-spin" />
            ) : activePlaying ? (
              <LuPause className="w-4 h-4" />
            ) : (
              <LuPlay className="w-4 h-4 ml-0.5" />
            )}
          </button>

          <div className="mr-3">
            <div className="flex items-center text-[12.5px] font-bold text-ink">
              {activePlaying ? (
                <span className="inline-flex items-end h-3 mr-1.5" aria-hidden="true">
                  <span className="audio-eq-bar bg-primary mr-0.5" />
                  <span className="audio-eq-bar audio-eq-bar-2 bg-primary mr-0.5" />
                  <span className="audio-eq-bar audio-eq-bar-3 bg-primary" />
                </span>
              ) : (
                <LuHeadphones className="w-3.5 h-3.5 text-primary mr-1.5" />
              )}
              <span>Đọc bài viết</span>
            </div>
            <div className="text-[11px] text-ink-muted tabular-nums">
              {activeLoading
                ? 'Đang tạo giọng đọc tiếng Việt...'
                : isThisArticle
                  ? `${formatAudioTime(currentTimeSec)} / ${formatAudioTime(totalTimeSec)}`
                  : 'Giọng đọc tiếng Việt • Hỗ trợ nghe trong nền'}
            </div>
          </div>

          {isThisArticle && !activeLoading && (
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => seekBy(-10)}
                className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold text-ink-muted hover:text-primary hover:bg-white border border-transparent hover:border-border-subtle transition-colors mr-1"
                title="Lùi 10 giây"
              >
                <LuRotateCcw className="w-3.5 h-3.5 mr-0.5" />
                10s
              </button>
              <button
                type="button"
                onClick={() => seekBy(10)}
                className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold text-ink-muted hover:text-primary hover:bg-white border border-transparent hover:border-border-subtle transition-colors"
                title="Tiến 10 giây"
              >
                10s
                <LuRotateCw className="w-3.5 h-3.5 ml-0.5" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Speed + Volume */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={handleCycleRate}
            className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white border border-border-subtle text-ink hover:border-primary hover:text-primary transition-colors mr-3 tabular-nums shadow-xs"
            title="Thay đổi tốc độ đọc"
          >
            {rate}x
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 rounded-md text-ink-muted hover:text-primary hover:bg-white transition-colors mr-1.5"
            title={isMuted || volume === 0 ? 'Bật âm thanh' : 'Tắt âm thanh'}
            aria-label={isMuted || volume === 0 ? 'Bật âm thanh' : 'Tắt âm thanh'}
          >
            {isMuted || volume === 0 ? (
              <LuVolumeX className="w-4 h-4" />
            ) : (
              <LuVolume2 className="w-4 h-4" />
            )}
          </button>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-16 sm:w-20 audio-range audio-range-light cursor-pointer"
            aria-label="Âm lượng"
          />
        </div>
      </div>

      {/* Progress Bar when active */}
      {isThisArticle && (
        <div
          onClick={handleProgressClick}
          className="mt-3 relative h-1.5 w-full rounded-full bg-border-subtle/80 cursor-pointer"
          title="Nhấn để tua nhanh đến vị trí"
        >
          <div
            className="h-full rounded-full bg-primary transition-all duration-150 relative"
            style={{ width: `${progressPercent}%` }}
          >
            <span className="absolute right-0 top-1/2 -mt-1.5 -mr-1.5 w-3 h-3 rounded-full bg-white border-2 border-primary shadow-sm" />
          </div>
        </div>
      )}

      {isThisArticle && error && (
        <div className="mt-2.5 text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-1.5">
          {error}
        </div>
      )}
    </div>
  );
};
