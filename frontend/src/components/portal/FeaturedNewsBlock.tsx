import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LuChevronLeft, LuChevronRight, LuClock, LuEye } from 'react-icons/lu';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

interface FeaturedNewsBlockProps {
  articles: Article[];
}

/**
 * Center Hero Spotlight Carousel — borderless full-height layout aligned with left & right columns,
 * auto-rotating up to 5 latest featured articles with smooth fade/slide animation.
 */
export const FeaturedNewsBlock: React.FC<FeaturedNewsBlockProps> = ({ articles }) => {
  const slides = useMemo(
    () =>
      articles
        .slice()
        .sort((a, b) => a.featured_rank - b.featured_rank)
        .slice(0, 5),
    [articles]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [slides.length, activeIndex]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [slides.length, isPaused]);

  const mainArticle = slides[activeIndex];

  if (!mainArticle) {
    return (
      <section className="h-full flex flex-col animate-pulse" aria-label="Đang tải tin nổi bật">
        <div className="flex-1 min-h-[280px] rounded bg-slate-200/90" />
        <div className="mt-3 h-3 w-28 rounded bg-slate-200 flex-shrink-0" />
        <div className="mt-2 h-6 w-11/12 rounded bg-slate-200 flex-shrink-0" />
        <div className="mt-1.5 h-6 w-3/4 rounded bg-slate-200 flex-shrink-0" />
        <div className="mt-2.5 h-3.5 w-full rounded bg-slate-200/80 flex-shrink-0" />
        <div className="mt-1.5 h-3.5 w-5/6 rounded bg-slate-200/80 flex-shrink-0" />
        <div className="mt-3 flex items-center flex-shrink-0">
          <div className="h-3 w-28 rounded bg-slate-200/80 mr-4" />
          <div className="h-3 w-24 rounded bg-slate-200/80" />
        </div>
      </section>
    );
  }

  return (
    <section
      className="h-full flex flex-col text-black"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <article className="h-full flex flex-col">
        <div className="relative flex-1 min-h-[280px] rounded overflow-hidden shadow-sm bg-slate-200">
          {slides.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <Link
                key={item.id}
                to={`/bai-viet/${item.slug}`}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                className={`group absolute inset-0 block transition-all duration-700 ease-out ${
                  isActive
                    ? 'opacity-100 scale-100 z-10'
                    : 'opacity-0 scale-105 z-0 pointer-events-none'
                }`}
              >
                <img
                  src={item.thumbnail_url}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            );
          })}

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
                }
                aria-label="Tin nổi bật trước"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center transition-colors"
              >
                <LuChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % slides.length)}
                aria-label="Tin nổi bật tiếp theo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center transition-colors"
              >
                <LuChevronRight className="w-4 h-4" />
              </button>

              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center px-2.5 py-1 rounded-full bg-black/40">
                {slides.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Chuyển tới tin ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx < slides.length - 1 ? 'mr-1.5' : ''
                    } ${
                      idx === activeIndex
                        ? 'w-5 bg-accent'
                        : 'w-2 bg-white/60 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <Link
          key={mainArticle.id}
          to={`/bai-viet/${mainArticle.slug}`}
          className="group block flex-shrink-0 animate-fade-in"
        >
          <div className="mt-3 text-[11px] font-bold uppercase tracking-wider text-primary">
            {mainArticle.category_name}
          </div>

          <h2 className="mt-1 font-serif text-xl lg:text-[23px] font-bold text-black group-hover:text-primary-dark leading-snug tracking-tight transition-colors">
            {mainArticle.title}
          </h2>
        </Link>

        {mainArticle.sapo && (
          <p className="mt-2 text-[13.5px] text-ink-muted leading-relaxed clamp-2 flex-shrink-0">
            {mainArticle.sapo}
          </p>
        )}

        {/* Meta */}
        <div className="mt-2.5 flex items-center text-xs text-black/80 tabular-nums flex-shrink-0">
          <span className="inline-flex items-center mr-4">
            <LuClock className="w-3.5 h-3.5 text-black/75 mr-1.5" />
            {formatArticleDateTime(mainArticle.published_at)}
          </span>
          <span className="inline-flex items-center">
            <LuEye className="w-3.5 h-3.5 text-black/75 mr-1.5" />
            {mainArticle.view_count.toLocaleString('vi-VN')} lượt xem
          </span>
        </div>
      </article>
    </section>
  );
};
