import React from 'react';
import { Link } from 'react-router-dom';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

interface LatestNewsBoxProps {
  articles: Article[];
}

/**
 * Borderless Editorial Timeline Latest News Feed (no outer box border or shadow).
 */
export const LatestNewsBox: React.FC<LatestNewsBoxProps> = ({ articles }) => {
  return (
    <section className="h-full flex flex-col pt-1">
      {/* Bold Press Header */}
      <div className="mb-4 border-b-2 border-border-subtle flex items-end justify-between">
        <h2 className="font-serif text-[17px] sm:text-[18px] font-black uppercase tracking-wide text-primary-dark pb-2.5 border-b-[3px] border-primary -mb-[2px]">
          Tin mới nhất
        </h2>
        <span className="pb-2.5 text-[10.5px] font-bold uppercase tracking-wider text-ink-muted">
          Cập nhật
        </span>
      </div>

      {/* Vertical Timeline List directly on page canvas */}
      <div className="flex-1 pl-1">
        <ul className="relative border-l-2 border-primary/30 pl-4 h-full flex flex-col justify-between">
          {articles.map((article) => (
            <li key={article.id} className="relative pb-3.5 last:pb-0">
              <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-page-bg border-2 border-primary" />

              <div className="text-[11px] font-bold text-primary-dark tabular-nums mb-0.5">
                {formatArticleDateTime(article.published_at)}
              </div>
              <Link
                to={`/bai-viet/${article.slug}`}
                className="block text-[13.5px] font-semibold text-black hover:text-primary-dark leading-snug clamp-2 transition-colors"
              >
                {article.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
