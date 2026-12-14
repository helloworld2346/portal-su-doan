import React from 'react';
import { Link } from 'react-router-dom';
import { LuBell } from 'react-icons/lu';
import { Article } from '../../types';

interface NoticesBoxProps {
  notices: Article[];
}

function getDayMonth(isoString: string): { day: string; month: string } {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return { day: '--', month: '--' };
  }
  const day = date.getDate() < 10 ? `0${date.getDate()}` : `${date.getDate()}`;
  const month = `T${date.getMonth() + 1}`;
  return { day, month };
}

/**
 * Official Dispatch-style Internal Notices Card (crimson header + calendar date badges).
 */
export const NoticesBox: React.FC<NoticesBoxProps> = ({ notices }) => {
  return (
    <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm overflow-hidden h-full flex flex-col">
      {/* Official Crimson Header */}
      <div
        className="px-4 py-3 flex items-center justify-between text-white"
        style={{
          background: 'linear-gradient(135deg, #8B1A1A 0%, #6D1212 100%)',
        }}
      >
        <div className="flex items-center">
          <LuBell className="w-4 h-4 text-accent mr-2 flex-shrink-0" />
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-white">
            Thông báo nội bộ
          </h2>
        </div>
        <span className="px-2 py-0.5 rounded bg-accent text-[#4E0B0B] text-[10px] font-extrabold uppercase tracking-wider">
          Mới
        </span>
      </div>

      {/* Notices with Compact Date Tiles (max 5 newest) */}
      {notices.length === 0 ? (
        <ul className="divide-y divide-border-subtle/60 animate-pulse flex-1">
          {Array.from({ length: 5 }).map((_, idx) => (
            <li key={idx} className="px-4 py-3">
              <div className="flex items-start">
                <div className="w-11 h-11 flex-shrink-0 mr-3 rounded bg-slate-200/90" />
                <div className="flex-1 min-w-0">
                  <div className="h-3.5 w-full rounded bg-slate-200 mb-1.5" />
                  <div className="h-3.5 w-4/5 rounded bg-slate-200 mb-2" />
                  <div className="h-2.5 w-24 rounded bg-slate-200/80" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-border-subtle/60">
        {notices.slice(0, 5).map((notice, idx) => {
          const { day, month } = getDayMonth(notice.published_at);
          return (
            <li
              key={notice.id}
              className="px-4 py-3 hover:bg-page-bg/80 transition-colors"
            >
              <Link to={`/bai-viet/${notice.slug}`} className="group flex items-start">
                {/* Date Calendar Tile */}
                <div className="w-11 flex-shrink-0 mr-3 rounded overflow-hidden border border-[#E8C5C5] text-center bg-white">
                  <div className="bg-[#FDF2F2] text-[#8B1A1A] text-[10px] font-bold uppercase py-0.5">
                    {month}
                  </div>
                  <div className="text-[14px] font-extrabold text-[#1A242F] py-0.5 tabular-nums leading-tight">
                    {day}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold text-black group-hover:text-[#8B1A1A] leading-snug transition-colors">
                    {idx < 2 && (
                      <span className="inline-block mr-1.5 px-1.5 py-0.5 rounded bg-[#FDF2F2] text-[#9E1C1C] border border-[#F2CACA] text-[10px] font-bold uppercase align-middle">
                        Mới
                      </span>
                    )}
                    <span className="align-middle">{notice.title}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-ink-muted">
                    {notice.author_name}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
        </ul>
      )}
    </section>
  );
};
