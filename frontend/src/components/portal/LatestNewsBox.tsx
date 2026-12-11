import React from 'react';
import { Link } from 'react-router-dom';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

interface LatestNewsBoxProps {
  articles: Article[];
}

/**
 * Modern Timeline-style Latest News Feed (pure black headlines, chronological markers).
 */
export const LatestNewsBox: React.FC<LatestNewsBoxProps> = ({ articles }) => {
  return (
    <section className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-border-subtle/80 flex items-center justify-between bg-page-bg/60">
        <div className="flex items-center">
          <span className="inline-block w-2 h-2 rounded-full bg-primary mr-2.5 flex-shrink-0" />
          <h2 className="text-[13.5px] font-bold uppercase tracking-wider text-black">
            Tin mới nhất
          </h2>
        </div>
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-primary-dark">
          Cập nhật
        </span>
      </div>

      {/* Vertical Timeline List */}
      <div className="p-4">
        <ul className="relative border-l-2 border-primary/25 pl-4">
          {articles.map((article) => (
            <li
              key={article.id}
              className="relative pb-4 last:pb-0"
            >
              {/* Timeline dot */}
              <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-white border-2 border-primary" />

              <div className="text-[11px] font-semibold text-primary-dark tabular-nums mb-1">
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
