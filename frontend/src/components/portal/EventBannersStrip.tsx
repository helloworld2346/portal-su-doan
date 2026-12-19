import React from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { EventBannerItem } from '../../types';

interface EventBannersStripProps {
  banners?: EventBannerItem[];
  className?: string;
}

export const EventBannersStrip: React.FC<EventBannersStripProps> = ({
  banners,
  className = 'mt-5',
}) => {
  if (banners === undefined) {
    return (
      <section aria-label="Sự kiện và chuyên đề nổi bật" className={`${className} animate-pulse`}>
        {Array.from({ length: 2 }).map((_, idx) => (
          <div
            key={idx}
            className={`rounded-md bg-slate-200/85 border border-border-subtle/70 h-[136px] ${
              idx === 0 ? 'mb-3.5' : ''
            }`}
          />
        ))}
      </section>
    );
  }

  if (banners.length === 0) {
    return null;
  }

  const items = banners;

  return (
    <section aria-label="Sự kiện và chuyên đề nổi bật" className={className}>
      {items.map((item, idx) => {
        const isCrimson = item.theme === 'crimson';
        const isExternal = /^https?:\/\//i.test(item.link || '');
        // Có ảnh upload → hiển thị ảnh nguyên bản, không nền đỏ, không chữ đè lên.
        const hasStandaloneGraphic = Boolean(item.image_url);

        const inner = hasStandaloneGraphic ? (
          <img
            src={item.image_url}
            alt={item.title}
            className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        ) : (
          <>
            {item.image_url ? (
              <img
                src={item.image_url}
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute top-0 right-0 bottom-0 left-0 w-full h-full object-cover opacity-25 transition-transform duration-500 group-hover:scale-105"
              />
            ) : isCrimson ? (
              <img
                src="/login-bg-dongson.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute -right-12 -bottom-14 w-48 max-w-none opacity-[0.22] transition-transform duration-500 group-hover:scale-105"
              />
            ) : null}

            <div className="relative z-10 p-5">
              {item.tag && (
                <div className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#F6E05E]">
                  {item.tag}
                </div>
              )}
              <h3 className="mt-1.5 font-serif text-[17px] font-black text-white leading-snug">
                {item.title}
              </h3>
              {item.description && (
                <p className="mt-1.5 text-[12px] text-white/85 leading-relaxed">
                  {item.description}
                </p>
              )}
              <div className="mt-3 inline-flex items-center text-xs font-bold text-[#F6E05E] group-hover:underline">
                <span>Xem chi tiết</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </div>
          </>
        );

        const cardClass = `group relative block rounded-md overflow-hidden shadow-sm hover:shadow-md text-white transition-all hover:-translate-y-0.5 ${
          idx < items.length - 1 ? 'mb-4' : ''
        } ${
          hasStandaloneGraphic
            ? 'border border-[#F6E05E]/60'
            : isCrimson
            ? 'border border-[#C99A49]/40'
            : 'tech-circuit-bg border border-white/15'
        }`;

        const cardStyle =
          !hasStandaloneGraphic && isCrimson
            ? {
                background:
                  'linear-gradient(145deg, #8F1D1D 0%, #6D1212 58%, #4A0A0A 100%)',
              }
            : undefined;

        if (isExternal) {
          return (
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              style={cardStyle}
              className={cardClass}
            >
              {inner}
            </a>
          );
        }

        return (
          <Link
            key={item.id}
            to={item.link || '/'}
            style={cardStyle}
            className={cardClass}
          >
            {inner}
          </Link>
        );
      })}
    </section>
  );
};
