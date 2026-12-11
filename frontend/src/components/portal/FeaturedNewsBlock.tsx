import React from 'react';
import { Link } from 'react-router-dom';
import { LuClock, LuEye } from 'react-icons/lu';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

interface FeaturedNewsBlockProps {
  articles: Article[];
}

/**
 * Center Hero Spotlight Card — crisp 16:9 image + bold black headline & meta (no carousel, no sapo).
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
    <section className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm p-5 h-full flex flex-col justify-between text-black">
      <article>
        <Link to={`/bai-viet/${mainArticle.slug}`} className="block group">
          <div className="ratio-16-9 rounded-lg overflow-hidden">
            <img
              src={mainArticle.thumbnail_url}
              alt={mainArticle.title}
              className="ratio-inner transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div className="mt-4 text-[11px] font-bold uppercase tracking-wider text-primary">
            {mainArticle.category_name}
          </div>

          <h2 className="mt-1.5 font-serif text-xl lg:text-[24px] font-bold text-black group-hover:text-primary-dark leading-snug tracking-tight transition-colors">
            {mainArticle.title}
          </h2>
        </Link>

        {/* Meta */}
        <div className="mt-3 flex items-center text-xs text-black/80 tabular-nums">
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
