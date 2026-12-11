import React from 'react';
import { Link } from 'react-router-dom';
import { LuClock, LuNewspaper } from 'react-icons/lu';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

interface LatestNewsBoxProps {
  articles: Article[];
}

export const LatestNewsBox: React.FC<LatestNewsBoxProps> = ({ articles }) => {
  return (
    <section className="bg-card-bg border border-border-subtle/90 rounded-lg shadow-sm overflow-hidden flex-1 flex flex-col">
      {/* Clean Modern Header */}
      <div className="px-4 py-3.5 border-b border-border-subtle/80 flex items-center">
        <LuNewspaper className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
        <h2 className="text-[13px] font-bold uppercase tracking-wide text-ink">
          Tin mới nhất
        </h2>
      </div>

      {/* News List */}
      <ul className="divide-y divide-border-subtle/60 flex-1">
        {articles.map((article) => (
          <li
            key={article.id}
            className="px-4 py-2.5 hover:bg-page-bg/80 transition-colors"
          >
            <Link
              to={`/bai-viet/${article.slug}`}
              className="block text-[13px] font-medium text-ink hover:text-primary-dark leading-snug clamp-2 transition-colors"
            >
              {article.title}
            </Link>
            <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
              <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
              <span>{formatArticleDateTime(article.published_at)}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
