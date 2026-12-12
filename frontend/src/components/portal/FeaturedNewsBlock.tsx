import React from 'react';
import { Link } from 'react-router-dom';
import { LuClock, LuEye } from 'react-icons/lu';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

interface FeaturedNewsBlockProps {
  articles: Article[];
}

/**
 * Center Hero Spotlight — borderless full-height layout aligned with left & right columns,
 * displaying crisp cover image, category, bold headline, short sapo, and metadata.
 */
export const FeaturedNewsBlock: React.FC<FeaturedNewsBlockProps> = ({ articles }) => {
  const sorted = articles
    .slice()
    .sort((a, b) => a.featured_rank - b.featured_rank);

  const mainArticle = sorted[0];

  if (!mainArticle) {
    return null;
  }

  return (
    <section className="h-full flex flex-col text-black">
      <article className="h-full flex flex-col">
        <Link
          to={`/bai-viet/${mainArticle.slug}`}
          className="group flex-1 flex flex-col min-h-0"
        >
          <div className="relative flex-1 min-h-[280px] rounded overflow-hidden shadow-sm bg-slate-200">
            <img
              src={mainArticle.thumbnail_url}
              alt={mainArticle.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div className="mt-3 text-[11px] font-bold uppercase tracking-wider text-primary flex-shrink-0">
            {mainArticle.category_name}
          </div>

          <h2 className="mt-1 font-serif text-xl lg:text-[23px] font-bold text-black group-hover:text-primary-dark leading-snug tracking-tight transition-colors flex-shrink-0">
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
