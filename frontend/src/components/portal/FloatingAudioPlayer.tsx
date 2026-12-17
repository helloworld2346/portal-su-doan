import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LuChevronDown,
  LuChevronUp,
  LuHeadphones,
  LuLoader,
  LuPause,
  LuPlay,
  LuRotateCcw,
  LuRotateCw,
  LuVolume2,
  LuVolumeX,
  LuX,
} from 'react-icons/lu';
import {
  formatAudioTime,
  useArticleAudio,
} from '../../context/ArticleAudioContext';

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export const FloatingAudioPlayer: React.FC = () => {
  const {
    currentArticle,
    isSupported,
    isLoading,
    isPlaying,
    rate,
    volume,
    isMuted,
    currentTimeSec,
    totalTimeSec,
    progressPercent,
    togglePlay,
    stop,
    seekBy,
    seekToPercent,
    setRate,
    setVolume,
    toggleMute,
  } = useArticleAudio();

  const [isMinimized, setIsMinimized] = useState(false);

  if (!isSupported || !currentArticle) return null;

  const handleCycleRate = () => {
    const idx = SPEED_OPTIONS.indexOf(rate);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setRate(next);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    seekToPercent(pct);
  };

  const statusLabel = isLoading
    ? 'Đang tạo giọng đọc...'
    : isPlaying
      ? 'Đang phát trong nền'
      : 'Đã tạm dừng';

  // Compact minimized pill anchored bottom-left (zero overlap with BackToTopButton on bottom-right)
  if (isMinimized) {
    return (
      <div
        className="fixed bottom-5 left-4 sm:left-5 z-50 max-w-[calc(100vw-5.5rem)] rounded-full border border-white/20 text-white overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #0C3142 0%, #134E63 58%, #186885 100%)',
          boxShadow: '0 14px 32px -6px rgba(11, 45, 61, 0.45)',
        }}
        role="region"
        aria-label="Trình phát giọng đọc thu gọn"
      >
        <div className="flex items-center px-2.5 py-2">
          <button
            type="button"
            onClick={togglePlay}
            disabled={isLoading}
            className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-accent hover:bg-accent-dark text-ink transition-colors flex-shrink-0 mr-2.5 shadow-sm"
            title={isPlaying ? 'Tạm dừng' : 'Tiếp tục'}
            aria-label={isPlaying ? 'Tạm dừng' : 'Tiếp tục'}
          >
            {isLoading ? (
              <LuLoader className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <LuPause className="w-4 h-4" />
            ) : (
              <LuPlay className="w-4 h-4 ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="flex items-center min-w-0 text-left mr-2.5"
            title="Mở rộng trình phát"
          >
            <div className="min-w-0 max-w-[160px] sm:max-w-[210px]">
              <div className="flex items-center text-[10px] font-bold uppercase tracking-wider text-accent">
                {isPlaying && (
                  <span className="inline-flex items-end h-3 mr-1.5" aria-hidden="true">
                    <span className="audio-eq-bar bg-accent mr-0.5" />
                    <span className="audio-eq-bar audio-eq-bar-2 bg-accent mr-0.5" />
                    <span className="audio-eq-bar audio-eq-bar-3 bg-accent" />
                  </span>
                )}
                <span className="truncate">{statusLabel}</span>
              </div>
              <div className="text-xs font-semibold text-white truncate">
                {currentArticle.title}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full text-white/75 hover:text-white hover:bg-white/15 transition-colors mr-1 flex-shrink-0"
            title="Mở rộng"
            aria-label="Mở rộng trình phát"
          >
            <LuChevronUp className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full text-white/75 hover:text-white hover:bg-white/15 transition-colors flex-shrink-0"
            title="Đóng trình phát"
            aria-label="Đóng trình phát"
          >
            <LuX className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed bottom-4 left-3 right-20 sm:right-auto sm:left-5 sm:bottom-5 sm:w-[400px] z-50 rounded-xl border border-white/15 text-white overflow-hidden"
      style={{
        background: 'linear-gradient(145deg, #0C3142 0%, #134E63 58%, #186885 100%)',
        boxShadow: '0 20px 44px -10px rgba(11, 45, 61, 0.52), 0 4px 14px -2px rgba(11, 45, 61, 0.25)',
      }}
      role="region"
      aria-label="Trình phát giọng đọc trong nền"
    >
      <div className="px-4 pt-3.5 pb-3">
        {/* Header: Thumbnail/Badge + Status & Title + Minimize/Close */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center min-w-0 flex-1 pr-2">
            {currentArticle.thumbnail_url ? (
              <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-white/20 flex-shrink-0 mr-3 bg-white/10">
                <img
                  src={currentArticle.thumbnail_url}
                  alt=""
                  className="w-full h-full object-cover"
                />
                {isPlaying && (
                  <div className="absolute bottom-0 right-0 left-0 bg-black/55 py-0.5 flex items-end justify-center">
                    <span className="audio-eq-bar bg-accent mr-0.5" style={{ height: '8px' }} />
                    <span className="audio-eq-bar audio-eq-bar-2 bg-accent mr-0.5" style={{ height: '8px' }} />
                    <span className="audio-eq-bar audio-eq-bar-3 bg-accent" style={{ height: '8px' }} />
                  </div>
                )}
              </div>
            ) : (
              <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 mr-3 text-accent">
                {isPlaying ? (
                  <span className="inline-flex items-end h-3.5" aria-hidden="true">
                    <span className="audio-eq-bar bg-accent mr-0.5" />
                    <span className="audio-eq-bar audio-eq-bar-2 bg-accent mr-0.5" />
                    <span className="audio-eq-bar audio-eq-bar-3 bg-accent" />
                  </span>
                ) : (
                  <LuHeadphones className="w-5 h-5" />
                )}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center text-[10px] font-bold uppercase tracking-wider text-accent mb-0.5">
                <span className="truncate">{statusLabel}</span>
              </div>
              <Link
                to={`/bai-viet/${currentArticle.slug}`}
                className="block text-[13px] font-semibold text-white hover:text-accent transition-colors truncate leading-snug"
                title={currentArticle.title}
              >
                {currentArticle.title}
              </Link>
            </div>
          </div>

          <div className="flex items-center flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="inline-flex items-center justify-center w-7 h-7 rounded-full text-white/70 hover:text-white hover:bg-white/15 transition-colors mr-0.5"
              title="Thu gọn"
              aria-label="Thu gọn trình phát"
            >
              <LuChevronDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={stop}
              className="inline-flex items-center justify-center w-7 h-7 rounded-full text-white/70 hover:text-white hover:bg-white/15 transition-colors"
              title="Đóng trình phát"
              aria-label="Đóng trình phát"
            >
              <LuX className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrubber Bar + Timestamps */}
        <div className="mb-3">
          <div
            onClick={handleProgressClick}
            className="relative h-1.5 w-full rounded-full bg-white/20 cursor-pointer"
            title="Nhấn để tua đến vị trí"
          >
            <div
              className="h-full rounded-full bg-accent transition-all duration-150 relative"
              style={{ width: `${progressPercent}%` }}
            >
              <span className="absolute right-0 top-1/2 -mt-1.5 -mr-1.5 w-3 h-3 rounded-full bg-white border-2 border-accent shadow-sm" />
            </div>
          </div>
          <div className="flex items-center justify-between mt-1.5 text-[11px] text-white/75 tabular-nums">
            <span>{formatAudioTime(currentTimeSec)}</span>
            <span>{formatAudioTime(totalTimeSec)}</span>
          </div>
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between pt-0.5">
          {/* Left: Transport Controls */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => seekBy(-10)}
              className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold text-white/80 hover:text-white hover:bg-white/15 transition-colors mr-1.5"
              title="Lùi 10 giây"
              aria-label="Lùi 10 giây"
            >
              <LuRotateCcw className="w-3.5 h-3.5 mr-0.5" />
              <span>10s</span>
            </button>

            <button
              type="button"
              onClick={togglePlay}
              disabled={isLoading}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-accent hover:bg-accent-dark text-ink transition-colors shadow-md mr-1.5 flex-shrink-0"
              title={isPlaying ? 'Tạm dừng' : 'Tiếp tục'}
              aria-label={isPlaying ? 'Tạm dừng' : 'Tiếp tục'}
            >
              {isLoading ? (
                <LuLoader className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <LuPause className="w-4 h-4" />
              ) : (
                <LuPlay className="w-4 h-4 ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => seekBy(10)}
              className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold text-white/80 hover:text-white hover:bg-white/15 transition-colors"
              title="Tiến 10 giây"
              aria-label="Tiến 10 giây"
            >
              <span>10s</span>
              <LuRotateCw className="w-3.5 h-3.5 ml-0.5" />
            </button>
          </div>

          {/* Right: Speed + Volume */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={handleCycleRate}
              className="px-2 py-1 rounded-md text-[11px] font-bold bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-colors mr-2.5 tabular-nums"
              title="Thay đổi tốc độ đọc"
            >
              {rate}x
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="p-1.5 rounded-md text-white/80 hover:text-white hover:bg-white/15 transition-colors mr-1.5"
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
              className="w-16 audio-range audio-range-dark cursor-pointer"
              aria-label="Âm lượng"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
