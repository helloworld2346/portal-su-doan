import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LuCamera,
  LuChartPie,
  LuChevronLeft,
  LuChevronRight,
  LuHeadphones,
  LuLayoutGrid,
  LuPlay,
  LuVideo,
  LuX,
} from 'react-icons/lu';
import { MediaItem, MediaType } from '../../types';
import { formatShortDate } from '../../utils/format';

interface MultimediaSectionProps {
  items: MediaItem[];
}

type MediaFilter = 'all' | MediaType;

const FILTER_OPTIONS: Array<{
  key: MediaFilter;
  label: string;
  icon: React.ReactNode;
}> = [
  { key: 'all', label: 'Tất cả', icon: <LuLayoutGrid className="w-4 h-4" /> },
  { key: 'video', label: 'Video', icon: <LuVideo className="w-4 h-4" /> },
  { key: 'photo', label: 'Ảnh', icon: <LuCamera className="w-4 h-4" /> },
  { key: 'infographic', label: 'Infographic', icon: <LuChartPie className="w-4 h-4" /> },
  { key: 'podcast', label: 'Podcast', icon: <LuHeadphones className="w-4 h-4" /> },
];

function getTypeLabel(type: MediaType): string {
  switch (type) {
    case 'video':
      return 'Video';
    case 'photo':
      return 'Phóng sự ảnh';
    case 'infographic':
      return 'Infographic';
    case 'podcast':
      return 'Podcast';
  }
}

export const MultimediaSection: React.FC<MultimediaSectionProps> = ({ items }) => {
  const [filter, setFilter] = useState<MediaFilter>('all');
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const railRef = useRef<HTMLDivElement | null>(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollLeftRef = useRef(0);
  const movedDistanceRef = useRef(0);

  const filteredItems = useMemo(() => {
    const active = items
      .filter((i) => i.is_active)
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order);
    if (filter === 'all') return active;
    const byType = active.filter((i) => i.media_type === filter);
    return byType.length > 0 ? byType : active;
  }, [items, filter]);

  // Only duplicate list for seamless infinite loop when there are enough items (>= 4)
  const loopedItems = useMemo(
    () => (filteredItems.length >= 4 ? [...filteredItems, ...filteredItems] : filteredItems),
    [filteredItems]
  );

  // Smooth right-to-left auto-scroll via requestAnimationFrame (pauses on hover, drag, or modal)
  useEffect(() => {
    const container = railRef.current;
    if (!container || filteredItems.length < 4) return;

    container.scrollLeft = 0;
    let rafId = 0;

    const step = () => {
      if (!isHoveredRef.current && !isDraggingRef.current && !previewItem) {
        const halfWidth = container.scrollWidth / 2;
        if (halfWidth > 0) {
          container.scrollLeft += 0.75;
          if (container.scrollLeft >= halfWidth) {
            container.scrollLeft -= halfWidth;
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [filteredItems.length, filter, previewItem]);

  if (items.length === 0) {
    return (
      <section
        aria-label="Đang tải đa phương tiện"
        className="media-section-bg w-full py-12 my-7 text-white border-t border-b border-white/10"
      >
        <div className="portal-container mx-auto px-4 animate-pulse">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between pb-6 mb-8 border-b border-white/15">
            <div className="mb-5 lg:mb-0">
              <div className="h-3 w-44 rounded bg-white/15 mb-3" />
              <div className="h-8 w-64 rounded bg-white/20" />
            </div>
            <div className="h-11 w-80 max-w-full rounded-md bg-black/35 border border-white/15" />
          </div>
          <div className="flex overflow-hidden -mx-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="w-[350px] sm:w-[410px] flex-shrink-0 px-3">
                <div className="rounded-md overflow-hidden bg-black/25 border border-white/15 shadow-xl">
                  <div className="ratio-3-2 bg-white/10" />
                  <div className="p-5">
                    <div className="h-4 w-11/12 rounded bg-white/15 mb-2" />
                    <div className="h-4 w-3/4 rounded bg-white/15 mb-3" />
                    <div className="h-3 w-full rounded bg-white/10 mb-1.5" />
                    <div className="h-3 w-5/6 rounded bg-white/10" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (filteredItems.length === 0) return null;

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = railRef.current;
    if (!container) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    startXRef.current = e.pageX;
    startScrollLeftRef.current = container.scrollLeft;
    movedDistanceRef.current = 0;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const container = railRef.current;
    if (!container) return;
    e.preventDefault();
    const dx = e.pageX - startXRef.current;
    movedDistanceRef.current = Math.max(movedDistanceRef.current, Math.abs(dx));

    const halfWidth = container.scrollWidth / 2;
    let nextScroll = startScrollLeftRef.current - dx * 1.35;
    if (halfWidth > 0) {
      if (nextScroll < 0) nextScroll += halfWidth;
      if (nextScroll >= halfWidth) nextScroll -= halfWidth;
    }
    container.scrollLeft = nextScroll;
  };

  const stopDragging = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsDragging(false);
    }
  };

  const handleCardClick = (item: MediaItem) => {
    // Ignore click if user was dragging the rail
    if (movedDistanceRef.current > 6) return;
    setPreviewItem(item);
  };

  return (
    <>
      <section
        aria-label="Đa phương tiện"
        className="media-section-bg w-full py-12 my-7 text-white border-t border-b border-white/10"
      >
        <div className="portal-container mx-auto px-4">
          {/* Top Header Bar: Bold Modern Sans Heading + Segmented Glass Filter Tray */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between pb-6 mb-8 border-b border-white/15">
            <div className="mb-5 lg:mb-0">
              <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/65 mb-1">
                Kênh truyền thông nội bộ
              </div>
              <h2 className="font-sans text-2xl sm:text-3xl lg:text-[34px] font-black uppercase tracking-[0.06em] text-accent leading-none drop-shadow-sm">
                Đa phương tiện
              </h2>
            </div>

            {/* Segmented Glass Filter Bar */}
            <div className="inline-flex flex-wrap items-center p-1 rounded-md bg-black/35 border border-white/15">
              {FILTER_OPTIONS.map((opt) => {
                const isSelected = filter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFilter(opt.key)}
                    title={opt.label}
                    className={`mr-1 last:mr-0 inline-flex items-center h-9 px-4 rounded text-xs sm:text-[13px] font-bold tracking-wide transition-all ${
                      isSelected
                        ? 'bg-accent text-[#0F2918] shadow-md'
                        : 'text-white/85 hover:bg-white/10 hover:text-accent'
                    }`}
                  >
                    <span className="mr-1.5">{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Continuous Right-to-Left + Click-and-Drag Media Rail */}
        <div
          ref={railRef}
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            stopDragging();
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={stopDragging}
          className={`w-full overflow-hidden py-2 select-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div className="flex" style={{ width: 'max-content' }}>
            {loopedItems.length === 0
              ? Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="w-[350px] sm:w-[410px] flex-shrink-0 px-3 animate-pulse"
                  >
                    <div className="rounded-md overflow-hidden bg-black/25 border border-white/15 shadow-xl">
                      <div className="ratio-3-2 bg-white/10" />
                      <div className="p-5">
                        <div className="h-4 w-11/12 rounded bg-white/15 mb-2" />
                        <div className="h-4 w-3/4 rounded bg-white/15 mb-3" />
                        <div className="h-3 w-full rounded bg-white/10 mb-1.5" />
                        <div className="h-3 w-5/6 rounded bg-white/10" />
                      </div>
                    </div>
                  </div>
                ))
              : loopedItems.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="w-[350px] sm:w-[410px] flex-shrink-0 px-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setPreviewIndex(0);
                    handleCardClick(item);
                  }}
                  onDragStart={(e) => e.preventDefault()}
                  className="group block w-full text-left rounded-md overflow-hidden bg-black/25 border border-white/15 hover:border-accent/80 shadow-xl transition-all"
                >
                  <div className="ratio-3-2">
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
                      draggable={false}
                      className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                    />
                    {(item.media_type === 'video' || item.media_type === 'podcast') && (
                      <div className="absolute top-0 right-0 bottom-0 left-0 flex items-center justify-center bg-black/15 group-hover:bg-black/25 transition-colors">
                        <span className="w-14 h-14 rounded-full bg-accent/95 text-[#1A3A22] flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                          <LuPlay className="w-6 h-6 ml-0.5" />
                        </span>
                      </div>
                    )}

                    <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded bg-[#1A3A22]/90 text-[11px] font-bold uppercase tracking-wider text-accent">
                      {getTypeLabel(item.media_type)}
                    </span>

                    {item.duration && (
                      <span className="absolute bottom-3.5 right-3.5 px-2.5 py-0.5 rounded bg-black/75 text-[11px] font-semibold text-white tabular-nums">
                        {item.duration}
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <h3 className="font-serif text-[16px] font-bold text-white group-hover:text-accent leading-snug clamp-2 transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs text-white/75 leading-relaxed clamp-2">
                      {item.description}
                    </p>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Media Quick Preview Modal (Chrome 78 safe positioning) */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewItem(null)}
          className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="dropdown-panel bg-[#1A3A22] text-white rounded-md shadow-2xl border border-white/15 w-full max-w-[760px] overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-white/15 flex items-center justify-between">
              <div className="flex items-center">
                <span className="px-2.5 py-0.5 rounded bg-accent text-[#1A3A22] text-[11px] font-bold uppercase mr-2.5">
                  {getTypeLabel(previewItem.media_type)}
                </span>
                <span className="text-xs text-white/75 tabular-nums">
                  {formatShortDate(previewItem.created_at)}
                  {previewItem.duration ? ` • ${previewItem.duration}` : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Đóng cửa sổ xem đa phương tiện"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const hasMediaUrl =
                Boolean(previewItem.media_url) && previewItem.media_url !== '#';

              if (previewItem.media_type === 'video' && hasMediaUrl) {
                const ytMatch = previewItem.media_url.match(
                  /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/
                );
                if (ytMatch) {
                  return (
                    <div className="ratio-16-9 relative bg-black">
                      <iframe
                        src={`https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`}
                        title={previewItem.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="ratio-inner border-0"
                      />
                    </div>
                  );
                }
                return (
                  <div className="bg-black">
                    <video
                      src={previewItem.media_url}
                      poster={previewItem.thumbnail_url || undefined}
                      controls
                      autoPlay
                      className="w-full max-h-[65vh] mx-auto block bg-black"
                    />
                  </div>
                );
              }

              if (previewItem.media_type === 'podcast' && hasMediaUrl) {
                return (
                  <div className="bg-black/95 p-4">
                    {previewItem.thumbnail_url && (
                      <div className="ratio-16-9 relative bg-black rounded overflow-hidden mb-3">
                        <img
                          src={previewItem.thumbnail_url}
                          alt={previewItem.title}
                          className="ratio-inner object-contain"
                        />
                      </div>
                    )}
                    <audio
                      src={previewItem.media_url}
                      controls
                      autoPlay
                      className="w-full"
                    />
                  </div>
                );
              }

              const gallery =
                previewItem.gallery_urls && previewItem.gallery_urls.length > 0
                  ? previewItem.gallery_urls
                  : previewItem.thumbnail_url
                  ? [previewItem.thumbnail_url]
                  : [];
              const safeIdx = gallery.length > 0 ? previewIndex % gallery.length : 0;
              const currentSrc = gallery[safeIdx] || previewItem.thumbnail_url;
              return (
                <>
                  <div className="bg-black/95 max-h-[70vh] overflow-y-auto p-3 sm:p-4">
                    {gallery.length <= 1 ? (
                      <div className="ratio-16-9 relative bg-black rounded overflow-hidden">
                        <img
                          src={gallery[0] || previewItem.thumbnail_url}
                          alt={previewItem.title}
                          className="ratio-inner object-contain"
                        />
                      </div>
                    ) : (
                      <div>
                        {gallery.map((gUrl, idx) => (
                          <div
                            key={`${gUrl}-${idx}`}
                            className={idx < gallery.length - 1 ? 'mb-3' : ''}
                          >
                            <div className="relative bg-black rounded overflow-hidden border border-white/10">
                              <img
                                src={gUrl}
                                alt={`${previewItem.title} - Ảnh ${idx + 1}`}
                                className="w-full max-h-[58vh] object-contain mx-auto block"
                              />
                              <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/70 text-white text-[11px] font-bold tabular-nums">
                                {idx + 1} / {gallery.length}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              );
            })()}

            <div className="p-5">
              <h3 className="font-serif text-lg font-bold text-accent leading-snug">
                {previewItem.title}
              </h3>
              <p className="mt-2 text-sm text-white/85 leading-relaxed">
                {previewItem.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
