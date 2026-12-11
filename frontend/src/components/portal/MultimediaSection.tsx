import React, { useMemo, useState } from 'react';
import {
  LuCamera,
  LuChartPie,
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

  const filteredItems = useMemo(() => {
    const active = items
      .filter((i) => i.is_active)
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order);
    if (filter === 'all') return active;
    const byType = active.filter((i) => i.media_type === filter);
    return byType.length > 0 ? byType : active;
  }, [items, filter]);

  if (filteredItems.length === 0) return null;

  // Duplicate list to create seamless infinite right-to-left scroll loop
  const loopedItems = [...filteredItems, ...filteredItems];

  return (
    <>
      <section
        aria-label="Đa phương tiện"
        className="media-section-bg w-full py-12 my-7 text-white border-t border-b border-white/10"
      >
        <div className="max-w-[1180px] mx-auto px-4">
          {/* Top Header Bar: Title (Left) + Round Filter Buttons (Right) */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 mb-8 border-b border-white/15">
            <div className="mb-4 md:mb-0">
              <h2 className="font-serif text-xl sm:text-2xl font-black uppercase tracking-wider text-accent">
                Đa phương tiện
              </h2>
            </div>

            {/* Round Icon Filters */}
            <div className="flex flex-wrap items-center">
              {FILTER_OPTIONS.map((opt) => {
                const isSelected = filter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFilter(opt.key)}
                    title={opt.label}
                    className={`mr-2 last:mr-0 mb-1.5 sm:mb-0 inline-flex items-center h-9 px-3 rounded-full text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-accent text-[#1A3A22] shadow-sm'
                        : 'bg-white/10 text-white/90 hover:bg-white/20 hover:text-accent'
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

        {/* Continuous Right-to-Left Scrolling Media Rail (taller cinematic cards, pauses on hover) */}
        <div className="media-rail-wrapper py-2">
          <div className="media-rail-track">
            {loopedItems.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="w-[350px] sm:w-[410px] flex-shrink-0 px-3"
              >
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="group block w-full text-left rounded-xl overflow-hidden bg-black/25 border border-white/15 hover:border-accent/80 shadow-xl transition-all"
                >
                  <div className="ratio-3-2">
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
                      className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                    />
                    {/* Play / Preview overlay */}
                    <div className="absolute top-0 right-0 bottom-0 left-0 flex items-center justify-center bg-black/15 group-hover:bg-black/25 transition-colors">
                      <span className="w-14 h-14 rounded-full bg-accent/95 text-[#1A3A22] flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <LuPlay className="w-6 h-6 ml-0.5" />
                      </span>
                    </div>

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
            className="dropdown-panel bg-[#1A3A22] text-white rounded-xl shadow-2xl border border-white/15 w-full max-w-[760px] overflow-hidden"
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

            <div className="ratio-16-9">
              <img
                src={previewItem.thumbnail_url}
                alt={previewItem.title}
                className="ratio-inner"
              />
            </div>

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
