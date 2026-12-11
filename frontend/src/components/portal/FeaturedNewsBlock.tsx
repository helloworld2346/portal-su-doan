import React from 'react';
import { Link } from 'react-router-dom';
import { LuClock, LuEye } from 'react-icons/lu';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

interface FeaturedNewsBlockProps {
  articles: Article[];
}

export const FeaturedNewsBlock: React.FC<FeaturedNewsBlockProps> = ({ articles }) => {
  const sorted = articles
    .slice()
    .sort((a, b) => a.featured_rank - b.featured_rank);

  const mainArticle = sorted[0];
  const subArticles = sorted.slice(1, 3);

  if (!mainArticle) {
    return null;
  }

  return (
    <section className="bg-card-bg border border-border-subtle/90 rounded-lg shadow-sm p-5 h-full flex flex-col">
      {/* Main Spotlight Article */}
      <article className="pb-5 border-b border-border-subtle/80">
        <Link to={`/bai-viet/${mainArticle.slug}`} className="block group">
          <div className="ratio-16-9 rounded-md overflow-hidden">
            <img
              src={mainArticle.thumbnail_url}
              alt={mainArticle.title}
              className="ratio-inner transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          <div className="mt-3.5 flex items-center text-[11px] font-bold uppercase tracking-wider text-primary">
            <span>{mainArticle.category_name}</span>
          </div>

          <h2 className="mt-1.5 font-serif text-xl lg:text-[22px] font-bold text-ink group-hover:text-primary-dark leading-snug tracking-tight transition-colors">
            {mainArticle.title}
          </h2>
        </Link>

        {/* Meta */}
        <div className="mt-2.5 flex items-center text-xs text-ink-muted tabular-nums">
          <span className="inline-flex items-center mr-4">
            <LuClock className="w-3.5 h-3.5 text-ink-muted/80 mr-1.5" />
            {formatArticleDateTime(mainArticle.published_at)}
          </span>
          <span className="inline-flex items-center">
            <LuEye className="w-3.5 h-3.5 text-ink-muted/80 mr-1.5" />
            {mainArticle.view_count.toLocaleString('vi-VN')} lượt xem
          </span>
        </div>

        {/* Sapo max 3 lines */}
        <p className="mt-3 text-[14px] text-ink-muted leading-relaxed clamp-3">
          {mainArticle.sapo}
        </p>
      </article>

      {/* 2 Secondary Featured Articles */}
      {subArticles.length > 0 && (
        <div className="pt-5 -mx-2.5 flex flex-wrap flex-1">
          {subArticles.map((article) => (
            <article key={article.id} className="w-full sm:w-1/2 px-2.5 mb-4 sm:mb-0">
              <Link to={`/bai-viet/${article.slug}`} className="block group">
                <div className="ratio-16-9 rounded-md overflow-hidden">
                  <img
                    src={article.thumbnail_url}
                    alt={article.title}
                    className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 text-[11px] font-semibold uppercase tracking-wide text-primary">
                  {article.category_name}
                </div>
                <h3 className="mt-1 text-[14px] font-bold text-ink group-hover:text-primary-dark leading-snug clamp-3 transition-colors">
                  {article.title}
                </h3>
              </Link>
              <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                <LuClock className="w-3 h-3 text-ink-muted/80 mr-1" />
                <span>{formatArticleDateTime(article.published_at)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
