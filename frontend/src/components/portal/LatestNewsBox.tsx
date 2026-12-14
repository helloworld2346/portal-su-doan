import React from 'react';
import { Link } from 'react-router-dom';
import { LuClock } from 'react-icons/lu';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

interface LatestNewsBoxProps {
  articles: Article[];
}

/**
 * Modern Editorial Latest News Card: #1 Featured Lead + Compact Thumbnail List.
 */
export const LatestNewsBox: React.FC<LatestNewsBoxProps> = ({ articles }) => {
  const lead = articles[0];
  const rest = articles.slice(1, 5);

  return (
    <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="px-4 pt-3 border-b-2 border-border-subtle flex items-end justify-between bg-white">
        <h2 className="font-serif text-[16px] font-black uppercase tracking-wide text-primary-dark pb-2.5 border-b-[3px] border-primary -mb-[2px]">
          Tin mới nhất
        </h2>
        <span className="pb-2.5 inline-flex items-center text-[10.5px] font-bold uppercase tracking-wider text-primary">
          <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] mr-1.5" />
          Cập nhật
        </span>
      </div>

      {!lead ? (
        <div className="flex-1 flex flex-col animate-pulse">
          <div className="p-3.5 border-b border-border-subtle/70">
            <div className="ratio-16-9 rounded bg-slate-200/90 mb-2.5" />
            <div className="h-3.5 w-full rounded bg-slate-200 mb-1.5" />
            <div className="h-3.5 w-4/5 rounded bg-slate-200 mb-2" />
            <div className="h-2.5 w-24 rounded bg-slate-200/80" />
          </div>
          <ul className="divide-y divide-border-subtle/60 flex-1 flex flex-col justify-between">
            {Array.from({ length: 4 }).map((_, idx) => (
              <li key={idx} className="px-3.5 py-2.5">
                <div className="flex items-start">
                  <div className="w-[70px] h-[50px] rounded bg-slate-200/90 mr-2.5 flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="h-3 w-full rounded bg-slate-200 mb-1.5" />
                    <div className="h-3 w-3/4 rounded bg-slate-200 mb-1.5" />
                    <div className="h-2.5 w-20 rounded bg-slate-200/80" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>

      {/* #1 Lead Visual Item */}
      <div className="p-3.5 border-b border-border-subtle/70">
        <Link to={`/bai-viet/${lead.slug}`} className="block group">
          {lead.thumbnail_url && (
            <div className="ratio-16-9 rounded overflow-hidden mb-2.5">
              <img
                src={lead.thumbnail_url}
                alt={lead.title}
                className="ratio-inner transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#B91C1C] text-white text-[10px] font-extrabold uppercase tracking-wider shadow">
                Mới nhất
              </span>
            </div>
          )}
          <h3 className="font-serif text-[14px] font-bold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
            {lead.title}
          </h3>
        </Link>
        <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
          <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
          <span>{formatArticleDateTime(lead.published_at)}</span>
        </div>
      </div>

      {/* #2 - #5 Compact Thumbnail Rows */}
      <ul className="divide-y divide-border-subtle/60 flex-1 flex flex-col justify-between">
        {rest.map((article) => (
          <li
            key={article.id}
            className="px-3.5 py-2.5 hover:bg-page-bg/80 transition-colors"
          >
            <Link to={`/bai-viet/${article.slug}`} className="group flex items-start">
              {article.thumbnail_url && (
                <img
                  src={article.thumbnail_url}
                  alt={article.title}
                  className="w-[70px] h-[50px] object-cover rounded mr-2.5 flex-shrink-0 border border-border-subtle/60 transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="min-w-0 flex-1">
                <span className="block text-[12.5px] font-semibold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                  {article.title}
                </span>
                <div className="mt-1 flex items-center text-[10.5px] text-ink-muted tabular-nums">
                  <LuClock className="w-2.5 h-2.5 text-ink-muted/75 mr-1" />
                  <span>{formatArticleDateTime(article.published_at)}</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
        </>
      )}
    </section>
  );
};
