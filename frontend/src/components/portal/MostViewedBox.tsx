import React from 'react';
import { Link } from 'react-router-dom';
import { LuEye } from 'react-icons/lu';
import { Article } from '../../types';

interface MostViewedBoxProps {
  articles: Article[];
}

/**
 * Editorial Top-5 Ranked Card: #1 Featured Thumbnail + #2-#5 Serif Numbered List.
 */
export const MostViewedBox: React.FC<MostViewedBoxProps> = ({ articles }) => {
  if (articles.length === 0) return null;

  const topOne = articles[0];
  const rest = articles.slice(1, 5);

  return (
    <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="px-4 pt-3.5 border-b-2 border-border-subtle flex items-end justify-between">
        <h2 className="font-serif text-[16px] font-black uppercase tracking-wide text-primary-dark pb-2.5 border-b-[3px] border-primary -mb-[2px]">
          Tin đọc nhiều
        </h2>
        <span className="pb-2.5 text-[11px] font-bold text-ink-muted uppercase tracking-wider">
          Top 5
        </span>
      </div>

      {/* #1 Featured Visual Card */}
      <div className="p-4 border-b border-border-subtle/70">
        <Link to={`/bai-viet/${topOne.slug}`} className="block group">
          <div className="ratio-16-9 rounded overflow-hidden mb-3">
            <img
              src={topOne.thumbnail_url}
              alt={topOne.title}
              className="ratio-inner transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded bg-accent text-ink font-serif text-sm font-black shadow">
              01
            </span>
          </div>
          <h3 className="font-serif text-[14.5px] font-bold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
            {topOne.title}
          </h3>
        </Link>
        <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
          <LuEye className="w-3.5 h-3.5 text-primary mr-1" />
          <span>{topOne.view_count.toLocaleString('vi-VN')} lượt xem</span>
        </div>
      </div>

      {/* #2 - #5 Ranked List with Oversized Serif Ranks */}
      <ul className="divide-y divide-border-subtle/60">
        {rest.map((article, idx) => (
          <li
            key={article.id}
            className="px-4 py-3 hover:bg-page-bg/80 transition-colors"
          >
            <Link to={`/bai-viet/${article.slug}`} className="group flex items-start">
              <span className="font-serif text-2xl font-black text-primary/30 group-hover:text-primary leading-none mr-3 mt-0.5 flex-shrink-0 tabular-nums transition-colors">
                0{idx + 2}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                  {article.title}
                </div>
                <div className="mt-1 flex items-center text-[11px] text-ink-muted tabular-nums">
                  <LuEye className="w-3 h-3 text-ink-muted/75 mr-1" />
                  <span>{article.view_count.toLocaleString('vi-VN')} lượt xem</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};
