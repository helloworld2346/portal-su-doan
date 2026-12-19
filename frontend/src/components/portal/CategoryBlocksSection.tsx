import React from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight, LuClock } from 'react-icons/lu';
import { Article, Category, EventBannerPosition, SiteSettings } from '../../types';
import { formatArticleDateTime } from '../../utils/format';
import { NoticesBox } from './NoticesBox';
import { MostViewedBox } from './MostViewedBox';
import { EventBannersStrip } from './EventBannersStrip';
import { AnniversaryFullBanner } from './AnniversaryFullBanner';

/** Biểu tượng công nghệ (chip mạch điện) dùng chung cho mọi tiêu đề danh mục. */
const CategoryIcon: React.FC<{ name?: string; slug?: string }> = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="w-[1.05em] h-[1.05em] mr-2 flex-shrink-0 text-primary"
  >
    <rect x="7" y="7" width="10" height="10" rx="1.5" />
    <rect x="10" y="10" width="4" height="4" rx="0.5" fill="currentColor" stroke="none" />
    <path d="M9.5 7V3.5M14.5 7V3.5M9.5 20.5V17M14.5 20.5V17M7 9.5H3.5M7 14.5H3.5M20.5 9.5H17M20.5 14.5H17" />
    <circle cx="3.5" cy="3.5" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="20.5" cy="20.5" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

interface CategoryBlocksSectionProps {
  secondaryFeatured: Article[];
  homeCategories: Array<{
    category: Category;
    articles: Article[];
  }>;
  latestArticles: Article[];
  notices: Article[];
  mostViewed: Article[];
  settings: SiteSettings;
}

export const CategoryBlocksSection: React.FC<CategoryBlocksSectionProps> = ({
  secondaryFeatured,
  homeCategories,
  notices,
  mostViewed,
  settings,
}) => {
  const cat0 = homeCategories[0]; // Tin tức Quân khu & Sư đoàn (70% : 30% with Thông báo nội bộ)
  const cat1 = homeCategories[1]; // Tin tức Quân đội (Full-width 100% — 4-column editorial strip)
  const cat2 = homeCategories[2]; // Tin thế giới (3-column equal band: 1/3)
  const cat3 = homeCategories[3]; // Tin tức trong nước (3-column equal band: 1/3)
  const cat4 = homeCategories[4]; // Chuyển đổi số (Full width)
  const extraCategories = homeCategories.slice(5); // Chuyên mục mở rộng tự động hiển thị

  const allEventBanners = settings.banners?.event_banners;
  const getBannersAt = (pos: EventBannerPosition) => {
    if (allEventBanners === undefined) {
      return pos === 'band_1_right' ? undefined : [];
    }
    return allEventBanners.filter((b) => (b.position || 'band_1_right') === pos);
  };
  const band1Banners = getBannersAt('band_1_right');
  const hasBand1Right = band1Banners === undefined || band1Banners.length > 0;
  const beforeNoticesBanners = getBannersAt('before_notices') ?? [];
  const afterNoticesBanners = getBannersAt('after_notices') ?? [];
  const hasNoticesBanners =
    beforeNoticesBanners.length > 0 || afterNoticesBanners.length > 0;
  const beforeMostViewedBanners = getBannersAt('before_most_viewed') ?? [];
  const afterMostViewedBanners = getBannersAt('after_most_viewed') ?? [];
  const hasMostViewedBanners =
    beforeMostViewedBanners.length > 0 || afterMostViewedBanners.length > 0;

  const renderFeaturedSplitCard = (group: {
    category: Category;
    articles: Article[];
  }) => {
    const lead = group.articles[0];
    const rest = group.articles.slice(1, 5);
    return (
      <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-5 h-full flex flex-col">
        <div className="mb-4 border-b-2 border-border-subtle flex items-end justify-between">
          <Link
            to={`/chuyen-muc/${group.category.slug}`}
            className="inline-flex items-center font-serif text-[17px] sm:text-[18px] font-black uppercase tracking-wide text-primary-dark hover:text-primary pb-2.5 border-b-[3px] border-primary -mb-[2px] transition-colors"
          >
            <CategoryIcon name={group.category.name} slug={group.category.slug} />
{group.category.name}
          </Link>
          <Link
            to={`/chuyen-muc/${group.category.slug}`}
            className="inline-flex items-center pb-2.5 text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
          >
            <span>Xem tất cả</span>
            <LuArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {!lead ? (
          <div className="-mx-3 flex flex-wrap md:flex-nowrap flex-1 animate-pulse">
            <div className="w-full md:w-[52%] px-3 mb-5 md:mb-0 flex flex-col">
              <div className="ratio-16-9 rounded bg-slate-200/90" />
              <div className="mt-3 h-5 w-full rounded bg-slate-200" />
              <div className="mt-1.5 h-5 w-4/5 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-28 rounded bg-slate-200/80" />
              <div className="mt-3 h-3.5 w-full rounded bg-slate-200/80" />
              <div className="mt-1.5 h-3.5 w-11/12 rounded bg-slate-200/80" />
              <div className="mt-1.5 h-3.5 w-3/4 rounded bg-slate-200/80" />
            </div>
            <ul className="w-full md:w-[48%] px-3 divide-y divide-border-subtle/70 md:border-l md:border-border-subtle/60 flex flex-col justify-between">
              {Array.from({ length: 4 }).map((_, idx) => (
                <li key={idx} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start">
                    <div className="w-24 h-16 rounded bg-slate-200/90 mr-3 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="h-3.5 w-full rounded bg-slate-200 mb-1.5" />
                      <div className="h-3.5 w-4/5 rounded bg-slate-200 mb-1.5" />
                      <div className="h-2.5 w-24 rounded bg-slate-200/80" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="-mx-3 flex flex-wrap md:flex-nowrap flex-1">
            <article className="w-full md:w-[52%] px-3 mb-5 md:mb-0 flex flex-col">
              <Link to={`/bai-viet/${lead.slug}`} className="block group">
                <div className="ratio-16-9 rounded overflow-hidden">
                  <img
                    src={lead.thumbnail_url}
                    alt={lead.title}
                    className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-3 font-serif text-[16px] font-bold text-black group-hover:text-primary-dark leading-snug transition-colors">
                  {lead.title}
                </h3>
              </Link>
              <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                <span>{formatArticleDateTime(lead.published_at)}</span>
              </div>
              <p className="mt-2.5 text-[13px] text-ink-muted leading-relaxed clamp-4">
                {lead.sapo}
              </p>
              <div className="mt-3 pt-2.5 border-t border-border-subtle/50 flex items-center justify-between">
                <span />
                <Link
                  to={`/bai-viet/${lead.slug}`}
                  className="inline-flex items-center text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
                >
                  <span>Đọc tiếp</span>
                  <LuArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>
            </article>

            <ul className="w-full md:w-[48%] px-3 divide-y divide-border-subtle/70 md:border-l md:border-border-subtle/60 flex flex-col justify-between">
              {rest.map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    to={`/bai-viet/${item.slug}`}
                    className="group flex items-start"
                  >
                    {item.thumbnail_url && (
                      <img
                        src={item.thumbnail_url}
                        alt={item.title}
                        className="w-24 h-16 object-cover rounded mr-3 flex-shrink-0 border border-border-subtle/60 transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                        {item.title}
                      </span>
                      {item.sapo && (
                        <p className="mt-1 text-[12px] text-ink-muted leading-snug clamp-2">
                          {item.sapo}
                        </p>
                      )}
                      <div className="mt-1 flex items-center text-[11px] text-ink-muted/90 tabular-nums">
                        <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                        <span>{formatArticleDateTime(item.published_at)}</span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );
  };

  const renderColumnCategoryCard = (
    group: { category: Category; articles: Article[] },
    colClass: string
  ) => {
    const lead = group.articles[0];
    const rest = group.articles.slice(1, 5);
    return (
      <div key={group.category.id} className={`${colClass} px-2.5 mb-5 flex flex-col`}>
        <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-5 h-full flex flex-col">
          <div className="mb-4 border-b-2 border-border-subtle flex items-end justify-between">
            <Link
              to={`/chuyen-muc/${group.category.slug}`}
              className="inline-flex items-center font-serif text-[16px] font-black uppercase tracking-wide text-primary-dark hover:text-primary pb-2.5 border-b-[3px] border-primary -mb-[2px] transition-colors"
            >
              <CategoryIcon name={group.category.name} slug={group.category.slug} />
{group.category.name}
            </Link>
            <Link
              to={`/chuyen-muc/${group.category.slug}`}
              className="inline-flex items-center pb-2.5 text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
            >
              <span>Xem tất cả</span>
              <LuArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          {!lead ? (
            <div className="flex-1 flex flex-col animate-pulse">
              <div className="pb-3.5 mb-3 border-b border-border-subtle/80">
                <div className="ratio-16-9 rounded bg-slate-200/90" />
                <div className="mt-3 h-4 w-full rounded bg-slate-200 mb-1.5" />
                <div className="h-4 w-4/5 rounded bg-slate-200 mb-2" />
                <div className="h-3 w-full rounded bg-slate-200/80 mb-1" />
                <div className="h-3 w-3/4 rounded bg-slate-200/80 mb-2" />
                <div className="h-2.5 w-24 rounded bg-slate-200/80" />
              </div>
              <ul className="divide-y divide-border-subtle/60">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <li key={idx} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-start">
                      <div className="w-20 h-14 rounded bg-slate-200/90 mr-3 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="h-3.5 w-full rounded bg-slate-200 mb-1.5" />
                        <div className="h-3.5 w-3/4 rounded bg-slate-200 mb-1.5" />
                        <div className="h-2.5 w-20 rounded bg-slate-200/80" />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              {/* Lead article */}
              <article className="pb-3.5 mb-3 border-b border-border-subtle/80">
                <Link to={`/bai-viet/${lead.slug}`} className="block group">
                  <div className="ratio-16-9 rounded overflow-hidden">
                    <img
                      src={lead.thumbnail_url}
                      alt={lead.title}
                      className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="mt-3 font-serif text-[15.5px] font-bold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                    {lead.title}
                  </h3>
                </Link>
                {lead.sapo && (
                  <p className="mt-1.5 text-[12.5px] text-ink-muted leading-relaxed clamp-2">
                    {lead.sapo}
                  </p>
                )}
                <div className="mt-2 flex items-center text-[11px] text-ink-muted tabular-nums">
                  <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                  <span>{formatArticleDateTime(lead.published_at)}</span>
                </div>
              </article>

              {/* Compact thumbnail sub-list */}
              <ul className="divide-y divide-border-subtle/60">
                {rest.map((item) => (
                  <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      to={`/bai-viet/${item.slug}`}
                      className="group flex items-start"
                    >
                      {item.thumbnail_url && (
                        <img
                          src={item.thumbnail_url}
                          alt={item.title}
                          className="w-20 h-14 object-cover rounded mr-3 flex-shrink-0 border border-border-subtle/60 transition-transform duration-300 group-hover:scale-105"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                          {item.title}
                        </span>
                        <div className="mt-1 flex items-center text-[11px] text-ink-muted tabular-nums">
                          <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                          <span>{formatArticleDateTime(item.published_at)}</span>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    );
  };

  return (
    <div>
      {/* UPPER VARIED-RATIO BANDS (1180px centered) */}
      <div className="portal-container mx-auto px-4">
        {/* UNIFIED UPPER BAND (70% : 30%): [Tin nổi bật + Tin tức Quân khu & Sư đoàn] === [Banner cột phải + Thông báo] */}
        <div className="-mx-3 flex flex-wrap lg:flex-nowrap items-start">
          <div className="w-full lg:w-[70%] px-3 mb-5 lg:mb-0 flex flex-col">
            <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-5 flex flex-col mb-7">
              <div className="mb-4 border-b-2 border-border-subtle flex items-end justify-between">
                <h2 className="inline-flex items-center font-serif text-[17px] sm:text-[18px] font-black uppercase tracking-wide text-primary-dark pb-2.5 border-b-[3px] border-primary -mb-[2px]">
                  <CategoryIcon name="Tin nổi bật" />
                  Tin nổi bật
                </h2>
                <Link
                  to="/chuyen-muc/tin-tuc-quan-khu-su-doan"
                  className="inline-flex items-center pb-2.5 text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
                >
                  <span>Xem thêm</span>
                  <LuArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>

              <div className="-mx-2.5 flex flex-wrap flex-1">
                {secondaryFeatured.length === 0
                  ? Array.from({ length: 2 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="w-full sm:w-1/2 px-2.5 mb-4 sm:mb-0 flex flex-col animate-pulse"
                      >
                        <div className="ratio-16-9 rounded bg-slate-200/90" />
                        <div className="mt-3 h-3 w-24 rounded bg-slate-200" />
                        <div className="mt-2 h-4 w-full rounded bg-slate-200" />
                        <div className="mt-1.5 h-4 w-4/5 rounded bg-slate-200" />
                        <div className="mt-2.5 h-3 w-full rounded bg-slate-200/80" />
                        <div className="mt-1.5 h-3 w-5/6 rounded bg-slate-200/80" />
                        <div className="mt-auto pt-3 h-3 w-28 rounded bg-slate-200/80" />
                      </div>
                    ))
                  : secondaryFeatured.map((article) => (
                  <article
                    key={article.id}
                    className="w-full sm:w-1/2 px-2.5 mb-4 sm:mb-0 flex flex-col"
                  >
                    <Link to={`/bai-viet/${article.slug}`} className="block group">
                      <div className="ratio-16-9 rounded overflow-hidden">
                        <img
                          src={article.thumbnail_url}
                          alt={article.title}
                          className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <div className="mt-3 text-[11px] font-bold uppercase tracking-wide text-primary">
                        {article.category_name}
                      </div>
                      <h3 className="mt-1 font-serif text-[15.5px] font-bold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                        {article.title}
                      </h3>
                    </Link>
                    {article.sapo && (
                      <p className="mt-2 text-[13px] text-ink-muted leading-relaxed clamp-3">
                        {article.sapo}
                      </p>
                    )}
                    <div className="mt-auto pt-2.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                      <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                      <span>{formatArticleDateTime(article.published_at)}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <AnniversaryFullBanner
              banners={settings.banners}
              position="after_band_1"
              noContainer
            />

            <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-5 flex flex-col">
              <div className="mb-4 border-b-2 border-border-subtle flex items-end justify-between">
                {cat0 ? (
                  <>
                    <Link
                      to={`/chuyen-muc/${cat0.category.slug}`}
                      className="inline-flex items-center font-serif text-[17px] sm:text-[18px] font-black uppercase tracking-wide text-primary-dark hover:text-primary pb-2.5 border-b-[3px] border-primary -mb-[2px] transition-colors"
                    >
                      <CategoryIcon name={cat0.category.name} slug={cat0.category.slug} />
{cat0.category.name}
                    </Link>
                    <Link
                      to={`/chuyen-muc/${cat0.category.slug}`}
                      className="inline-flex items-center pb-2.5 text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
                    >
                      <span>Xem tất cả</span>
                      <LuArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Link>
                  </>
                ) : (
                  <div className="pb-2.5 h-5 w-52 rounded bg-slate-200 animate-pulse" />
                )}
              </div>

              {!cat0 || !cat0.articles[0] ? (
                <div className="-mx-3 flex flex-wrap md:flex-nowrap flex-1 animate-pulse">
                  <div className="w-full md:w-[52%] px-3 mb-5 md:mb-0 flex flex-col">
                    <div className="ratio-16-9 rounded bg-slate-200/90" />
                    <div className="mt-3 h-5 w-full rounded bg-slate-200" />
                    <div className="mt-1.5 h-5 w-4/5 rounded bg-slate-200" />
                    <div className="mt-2 h-3 w-28 rounded bg-slate-200/80" />
                    <div className="mt-3 h-3.5 w-full rounded bg-slate-200/80" />
                    <div className="mt-1.5 h-3.5 w-11/12 rounded bg-slate-200/80" />
                    <div className="mt-1.5 h-3.5 w-3/4 rounded bg-slate-200/80" />
                  </div>
                  <ul className="w-full md:w-[48%] px-3 divide-y divide-border-subtle/70 md:border-l md:border-border-subtle/60 flex flex-col justify-between">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <li key={idx} className="py-3 first:pt-0 last:pb-0">
                        <div className="flex items-start">
                          <div className="w-24 h-16 rounded bg-slate-200/90 mr-3 flex-shrink-0" />
                          <div className="min-w-0 flex-1">
                            <div className="h-3.5 w-full rounded bg-slate-200 mb-1.5" />
                            <div className="h-3.5 w-4/5 rounded bg-slate-200 mb-1.5" />
                            <div className="h-2.5 w-24 rounded bg-slate-200/80" />
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="-mx-3 flex flex-wrap md:flex-nowrap flex-1">
                  <article className="w-full md:w-[52%] px-3 mb-5 md:mb-0 flex flex-col">
                    <Link to={`/bai-viet/${cat0.articles[0].slug}`} className="block group">
                      <div className="ratio-16-9 rounded overflow-hidden">
                        <img
                          src={cat0.articles[0].thumbnail_url}
                          alt={cat0.articles[0].title}
                          className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <h3 className="mt-3 font-serif text-[16px] font-bold text-black group-hover:text-primary-dark leading-snug transition-colors">
                        {cat0.articles[0].title}
                      </h3>
                    </Link>
                    <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                      <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                      <span>{formatArticleDateTime(cat0.articles[0].published_at)}</span>
                    </div>
                    <p className="mt-2.5 text-[13px] text-ink-muted leading-relaxed clamp-4">
                      {cat0.articles[0].sapo}
                    </p>
                    <div className="mt-3 pt-2.5 border-t border-border-subtle/50 flex items-center justify-between">
                      <span />
                      <Link
                        to={`/bai-viet/${cat0.articles[0].slug}`}
                        className="inline-flex items-center text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
                      >
                        <span>Đọc tiếp</span>
                        <LuArrowRight className="w-3.5 h-3.5 ml-1" />
                      </Link>
                    </div>
                  </article>

                  <ul className="w-full md:w-[48%] px-3 divide-y divide-border-subtle/70 md:border-l md:border-border-subtle/60 flex flex-col justify-between">
                    {cat0.articles.slice(1, 5).map((item) => (
                      <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <Link
                          to={`/bai-viet/${item.slug}`}
                          className="group flex items-start"
                        >
                          {item.thumbnail_url && (
                            <img
                              src={item.thumbnail_url}
                              alt={item.title}
                              className="w-24 h-16 object-cover rounded mr-3 flex-shrink-0 border border-border-subtle/60 transition-transform duration-300 group-hover:scale-105"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <span className="block text-[13.5px] font-semibold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                              {item.title}
                            </span>
                            {item.sapo && (
                              <p className="mt-1 text-[12px] text-ink-muted leading-snug clamp-2">
                                {item.sapo}
                              </p>
                            )}
                            <div className="mt-1 flex items-center text-[11px] text-ink-muted/90 tabular-nums">
                              <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                              <span>{formatArticleDateTime(item.published_at)}</span>
                            </div>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              </section>
            </div>

            <div className="w-full lg:w-[30%] px-3 flex flex-col">
              {hasBand1Right && (
                <div className="-mt-5 mb-4 flex flex-col">
                  <EventBannersStrip banners={band1Banners} />
                </div>
              )}
              <EventBannersStrip banners={beforeNoticesBanners} className="mb-4" />
              <div className="flex-1 flex flex-col">
                <NoticesBox notices={notices} />
              </div>
              <EventBannersStrip banners={afterNoticesBanners} className="mt-4" />
            </div>
          </div>
      </div>

      {/* FULL-WIDTH TALL HORIZONTAL BANNER */}
      <AnniversaryFullBanner banners={settings.banners} position="after_band_2" />

      {/* LOWER DYNAMIC MAGAZINE BANDS (1180px centered — breaking out of repetitive 7/3 split) */}
      <div className="portal-container mx-auto px-4 pb-6">
        {/* BAND 3 (FULL-WIDTH 100% — 4-Column Horizontal Strip): Tin tức Quân đội */}
        {cat1 && (
          <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-5 mb-7">
            <div className="mb-5 border-b-2 border-border-subtle flex items-end justify-between">
              <Link
                to={`/chuyen-muc/${cat1.category.slug}`}
                className="inline-flex items-center font-serif text-[17px] sm:text-[18px] font-black uppercase tracking-wide text-primary-dark hover:text-primary pb-2.5 border-b-[3px] border-primary -mb-[2px] transition-colors"
              >
                <CategoryIcon name={cat1.category.name} slug={cat1.category.slug} />
{cat1.category.name}
              </Link>
              <Link
                to={`/chuyen-muc/${cat1.category.slug}`}
                className="inline-flex items-center pb-2.5 text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
              >
                <span>Xem tất cả</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            <div className="-mx-2.5 flex flex-wrap">
              {cat1.articles.length === 0
                ? Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="w-full sm:w-1/2 lg:w-1/4 px-2.5 mb-5 lg:mb-0 animate-pulse"
                    >
                      <div className="ratio-16-9 rounded bg-slate-200/90" />
                      <div className="mt-2.5 h-4 w-full rounded bg-slate-200 mb-1.5" />
                      <div className="h-4 w-4/5 rounded bg-slate-200 mb-2" />
                      <div className="h-3 w-24 rounded bg-slate-200/80" />
                    </div>
                  ))
                : cat1.articles.slice(0, 4).map((item) => (
                <article
                  key={item.id}
                  className="w-full sm:w-1/2 lg:w-1/4 px-2.5 mb-5 lg:mb-0"
                >
                  <Link to={`/bai-viet/${item.slug}`} className="block group">
                    <div className="ratio-16-9 rounded overflow-hidden">
                      <img
                        src={item.thumbnail_url}
                        alt={item.title}
                        className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="mt-2.5 font-serif text-[14.5px] font-bold text-black group-hover:text-primary-dark leading-snug clamp-3 transition-colors">
                      {item.title}
                    </h3>
                    {item.sapo && (
                      <p className="mt-1.5 text-[12.5px] text-ink-muted leading-relaxed clamp-2">
                        {item.sapo}
                      </p>
                    )}
                  </Link>
                  <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                    <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                    <span>{formatArticleDateTime(item.published_at)}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <AnniversaryFullBanner
          banners={settings.banners}
          position="after_band_3"
          noContainer
        />

        {/* BAND 4 (3 EQUAL COLUMNS 33.3% : 33.3% : 33.3%): Tin thế giới | Tin tức trong nước | Tin đọc nhiều */}
        <div
          className={`-mx-2.5 flex flex-wrap lg:flex-nowrap ${
            hasMostViewedBanners ? 'items-start' : 'items-stretch'
          } mb-7`}
        >
          {[cat2, cat3].map(
            (group) => group && renderColumnCategoryCard(group, 'w-full lg:w-1/3 lg:mb-0')
          )}

          {/* Column 3: Tin đọc nhiều */}
          <div className="w-full lg:w-1/3 px-2.5 flex flex-col">
            <EventBannersStrip banners={beforeMostViewedBanners} className="mb-4" />
            <div className="flex-1 flex flex-col">
              <MostViewedBox articles={mostViewed} />
            </div>
            <EventBannersStrip banners={afterMostViewedBanners} className="mt-4" />
          </div>
        </div>

        <AnniversaryFullBanner
          banners={settings.banners}
          position="after_band_4"
          noContainer
        />

        {/* BAND 5 (Full Width): Chuyển đổi số */}
        {cat4 && (
          <div className="-mx-2.5 flex flex-wrap mb-7">
            <div className="w-full px-2.5 flex flex-col">
              <section className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-5 h-full flex flex-col">
                <div className="mb-4 border-b-2 border-border-subtle flex items-end justify-between">
                  <Link
                    to={`/chuyen-muc/${cat4.category.slug}`}
                    className="inline-flex items-center font-serif text-[17px] sm:text-[18px] font-black uppercase tracking-wide text-primary-dark hover:text-primary pb-2.5 border-b-[3px] border-primary -mb-[2px] transition-colors"
                  >
                    <CategoryIcon name={cat4.category.name} slug={cat4.category.slug} />
{cat4.category.name}
                  </Link>
                  <Link
                    to={`/chuyen-muc/${cat4.category.slug}`}
                    className="inline-flex items-center pb-2.5 text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
                  >
                    <span>Xem tất cả</span>
                    <LuArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </div>

                {!cat4.articles[0] ? (
                  <div className="animate-pulse">
                    <div className="-mx-3 flex flex-wrap md:flex-nowrap pb-4 mb-4 border-b border-border-subtle/70">
                      <div className="w-full md:w-[46%] px-3 mb-3 md:mb-0">
                        <div className="ratio-16-9 rounded bg-slate-200/90" />
                      </div>
                      <div className="w-full md:w-[54%] px-3 flex flex-col justify-center">
                        <div className="h-5 w-11/12 rounded bg-slate-200 mb-2" />
                        <div className="h-5 w-3/4 rounded bg-slate-200 mb-3" />
                        <div className="h-3.5 w-full rounded bg-slate-200/80 mb-1.5" />
                        <div className="h-3.5 w-5/6 rounded bg-slate-200/80 mb-3" />
                        <div className="h-3 w-28 rounded bg-slate-200/80" />
                      </div>
                    </div>
                    <div className="-mx-2.5 flex flex-wrap">
                      {Array.from({ length: 3 }).map((_, idx) => (
                        <div key={idx} className="w-full sm:w-1/3 px-2.5 mb-3 sm:mb-0">
                          <div className="ratio-16-9 rounded bg-slate-200/90" />
                          <div className="mt-2 h-3.5 w-full rounded bg-slate-200 mb-1" />
                          <div className="h-3.5 w-4/5 rounded bg-slate-200" />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    <article className="-mx-3 flex flex-wrap md:flex-nowrap pb-4 mb-4 border-b border-border-subtle/70">
                      <div className="w-full md:w-[46%] px-3 mb-3 md:mb-0">
                        <Link to={`/bai-viet/${cat4.articles[0].slug}`} className="block group">
                          <div className="ratio-16-9 rounded overflow-hidden">
                            <img
                              src={cat4.articles[0].thumbnail_url}
                              alt={cat4.articles[0].title}
                              className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                        </Link>
                      </div>
                      <div className="w-full md:w-[54%] px-3 flex flex-col justify-center">
                        <Link
                          to={`/bai-viet/${cat4.articles[0].slug}`}
                          className="font-serif text-[17px] font-bold text-black hover:text-primary-dark leading-snug transition-colors"
                        >
                          {cat4.articles[0].title}
                        </Link>
                        <p className="mt-2 text-[13px] text-ink-muted leading-relaxed clamp-3">
                          {cat4.articles[0].sapo}
                        </p>
                        <div className="mt-2.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                          <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                          <span>{formatArticleDateTime(cat4.articles[0].published_at)}</span>
                        </div>
                      </div>
                    </article>

                    <div className="-mx-2.5 flex flex-wrap">
                      {cat4.articles.slice(1, 4).map((item) => (
                        <article
                          key={item.id}
                          className="w-full sm:w-1/3 px-2.5 mb-3 sm:mb-0"
                        >
                          <Link to={`/bai-viet/${item.slug}`} className="block group">
                            <div className="ratio-16-9 rounded overflow-hidden">
                              <img
                                src={item.thumbnail_url}
                                alt={item.title}
                                className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <h3 className="mt-2 text-[13px] font-semibold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                              {item.title}
                            </h3>
                          </Link>
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </section>
            </div>
          </div>
        )}

        <AnniversaryFullBanner
          banners={settings.banners}
          position="after_band_5"
          noContainer
        />

        {/* BAND 6 (Dynamic Extra Categories): Hỗ trợ cả 2 kiểu layout (Dạng cột & Dạng nổi bật 2 cột) */}
        {extraCategories.length > 0 &&
          (() => {
            const blocks: Array<
              | { type: 'featured_split'; group: { category: Category; articles: Article[] } }
              | { type: 'column_row'; groups: Array<{ category: Category; articles: Article[] }> }
            > = [];

            for (const group of extraCategories) {
              if (group.category.home_layout === 'featured_split') {
                blocks.push({ type: 'featured_split', group });
              } else {
                const last = blocks[blocks.length - 1];
                if (last && last.type === 'column_row') {
                  last.groups.push(group);
                } else {
                  blocks.push({ type: 'column_row', groups: [group] });
                }
              }
            }

            return blocks.map((block, idx) => {
              if (block.type === 'featured_split') {
                return (
                  <div key={`split-${block.group.category.id}`} className="mb-7">
                    {renderFeaturedSplitCard(block.group)}
                  </div>
                );
              }
              const colClass =
                block.groups.length === 1
                  ? 'w-full'
                  : block.groups.length === 2
                  ? 'w-full lg:w-1/2'
                  : 'w-full md:w-1/2 lg:w-1/3';
              return (
                <div
                  key={`row-${idx}`}
                  className="-mx-2.5 flex flex-wrap items-stretch mb-2"
                >
                  {block.groups.map((group) =>
                    renderColumnCategoryCard(group, colClass)
                  )}
                </div>
              );
            });
          })()}

        <AnniversaryFullBanner
          banners={settings.banners}
          position="after_extra"
          noContainer
        />
      </div>
    </div>
  );
};
