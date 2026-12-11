import React from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight, LuClock } from 'react-icons/lu';
import { Article, Category } from '../../types';
import { formatArticleDateTime } from '../../utils/format';
import { LatestNewsBox } from './LatestNewsBox';
import { NoticesBox } from './NoticesBox';
import { MostViewedBox } from './MostViewedBox';
import { EventBannersStrip } from './EventBannersStrip';

interface CategoryBlocksSectionProps {
  secondaryFeatured: Article[];
  homeCategories: Array<{
    category: Category;
    articles: Article[];
  }>;
  latestArticles: Article[];
  notices: Article[];
  mostViewed: Article[];
}

export const CategoryBlocksSection: React.FC<CategoryBlocksSectionProps> = ({
  secondaryFeatured,
  homeCategories,
  latestArticles,
  notices,
  mostViewed,
}) => {
  const cat0 = homeCategories[0]; // Tin tức Quân khu & Sư đoàn -> Layout 1: Lead Left + 4 List Right
  const cat1 = homeCategories[1]; // Tin tức Quân đội -> Layout 2: 3-Column Photo Grid + 2 Compact Headlines
  const cat2 = homeCategories[2]; // Tin thế giới -> Layout 3A: Side-by-side 2-column pair
  const cat3 = homeCategories[3]; // Tin tức trong nước -> Layout 3B: Side-by-side 2-column pair
  const cat4 = homeCategories[4]; // Chuyển đổi số -> Layout 4: Horizontal Hero + 3 Mini Photo Cards

  return (
    <div className="-mx-2.5 flex flex-wrap lg:flex-nowrap items-start">
      {/* Left Column (8/12): Secondary Featured + Varied Editorial Category Blocks */}
      <div className="w-full lg:w-8/12 px-2.5 mb-6 lg:mb-0">
        {/* Separated Secondary Featured News */}
        {secondaryFeatured.length > 0 && (
          <section className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm p-5 mb-6">
            <div className="pb-3 mb-4 border-b border-border-subtle/80 flex items-center justify-between">
              <h2 className="text-[14px] font-bold uppercase tracking-wider text-primary-dark">
                Tin nổi bật
              </h2>
              <Link
                to="/chuyen-muc/tin-tuc-quan-khu-su-doan"
                className="inline-flex items-center text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
              >
                <span>Xem thêm</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            <div className="-mx-2.5 flex flex-wrap">
              {secondaryFeatured.map((article) => (
                <article
                  key={article.id}
                  className="w-full sm:w-1/2 px-2.5 mb-4 sm:mb-0"
                >
                  <Link to={`/bai-viet/${article.slug}`} className="block group">
                    <div className="ratio-16-9 rounded-lg overflow-hidden">
                      <img
                        src={article.thumbnail_url}
                        alt={article.title}
                        className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="mt-3 text-[11px] font-bold uppercase tracking-wide text-primary">
                      {article.category_name}
                    </div>
                    <h3 className="mt-1 font-serif text-[15px] font-bold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                      {article.title}
                    </h3>
                  </Link>
                  <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                    <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                    <span>{formatArticleDateTime(article.published_at)}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* LAYOUT 1: Tin tức Quân khu & Sư đoàn (Lead Left 52% + 4 Headlines Right 48%) */}
        {cat0 && cat0.articles[0] && (
          <section className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm p-5 mb-6">
            <div className="pb-3 mb-4 border-b border-border-subtle/80 flex items-center justify-between">
              <Link
                to={`/chuyen-muc/${cat0.category.slug}`}
                className="text-[14px] font-bold uppercase tracking-wider text-primary-dark hover:text-primary transition-colors"
              >
                {cat0.category.name}
              </Link>
              <Link
                to={`/chuyen-muc/${cat0.category.slug}`}
                className="inline-flex items-center text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
              >
                <span>Xem tất cả</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            <div className="-mx-3 flex flex-wrap md:flex-nowrap">
              <article className="w-full md:w-[52%] px-3 mb-5 md:mb-0">
                <Link to={`/bai-viet/${cat0.articles[0].slug}`} className="block group">
                  <div className="ratio-16-9 rounded-lg overflow-hidden">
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
                <p className="mt-2 text-[13px] text-ink-muted leading-relaxed clamp-3">
                  {cat0.articles[0].sapo}
                </p>
              </article>

              <ul className="w-full md:w-[48%] px-3 divide-y divide-border-subtle/70 md:border-l md:border-border-subtle/60">
                {cat0.articles.slice(1, 5).map((item) => (
                  <li key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      to={`/bai-viet/${item.slug}`}
                      className="block text-[13.5px] font-semibold text-black hover:text-primary-dark leading-snug clamp-2 transition-colors"
                    >
                      {item.title}
                    </Link>
                    <div className="mt-1 flex items-center text-[11px] text-ink-muted tabular-nums">
                      <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                      <span>{formatArticleDateTime(item.published_at)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* LAYOUT 2: Tin tức Quân đội (3-Column Photo Grid + 2 Compact Headlines Below) */}
        {cat1 && cat1.articles.length > 0 && (
          <section className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm p-5 mb-6">
            <div className="pb-3 mb-4 border-b border-border-subtle/80 flex items-center justify-between">
              <Link
                to={`/chuyen-muc/${cat1.category.slug}`}
                className="text-[14px] font-bold uppercase tracking-wider text-primary-dark hover:text-primary transition-colors"
              >
                {cat1.category.name}
              </Link>
              <Link
                to={`/chuyen-muc/${cat1.category.slug}`}
                className="inline-flex items-center text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
              >
                <span>Xem tất cả</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {/* Top 3 Photo Cards */}
            <div className="-mx-2.5 flex flex-wrap pb-4 border-b border-border-subtle/70">
              {cat1.articles.slice(0, 3).map((item) => (
                <article
                  key={item.id}
                  className="w-full sm:w-1/3 px-2.5 mb-4 sm:mb-0"
                >
                  <Link to={`/bai-viet/${item.slug}`} className="block group">
                    <div className="ratio-16-9 rounded-lg overflow-hidden">
                      <img
                        src={item.thumbnail_url}
                        alt={item.title}
                        className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <h3 className="mt-2.5 font-serif text-[14px] font-bold text-black group-hover:text-primary-dark leading-snug clamp-3 transition-colors">
                      {item.title}
                    </h3>
                  </Link>
                  <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                    <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                    <span>{formatArticleDateTime(item.published_at)}</span>
                  </div>
                </article>
              ))}
            </div>

            {/* Bottom 2 Compact Headlines */}
            {cat1.articles.length > 3 && (
              <div className="-mx-2.5 flex flex-wrap pt-3.5">
                {cat1.articles.slice(3, 5).map((item) => (
                  <div
                    key={item.id}
                    className="w-full sm:w-1/2 px-2.5 mb-2.5 sm:mb-0"
                  >
                    <Link
                      to={`/bai-viet/${item.slug}`}
                      className="flex items-start text-[13px] font-semibold text-black hover:text-primary-dark leading-snug transition-colors"
                    >
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-1.5 mr-2 flex-shrink-0" />
                      <span className="clamp-2">{item.title}</span>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* LAYOUT 3: Side-by-side 2-Column Pair (Tin thế giới | Tin tức trong nước) */}
        {(cat2 || cat3) && (
          <div className="-mx-2.5 flex flex-wrap mb-6">
            {[cat2, cat3].map(
              (group) =>
                group &&
                group.articles[0] && (
                  <div
                    key={group.category.id}
                    className="w-full md:w-1/2 px-2.5 mb-5 md:mb-0 flex flex-col"
                  >
                    <section className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm p-5 h-full flex flex-col">
                      <div className="pb-3 mb-4 border-b border-border-subtle/80 flex items-center justify-between">
                        <Link
                          to={`/chuyen-muc/${group.category.slug}`}
                          className="text-[14px] font-bold uppercase tracking-wider text-primary-dark hover:text-primary transition-colors"
                        >
                          {group.category.name}
                        </Link>
                        <Link
                          to={`/chuyen-muc/${group.category.slug}`}
                          className="text-xs font-semibold text-primary-dark hover:text-primary"
                        >
                          Xem &rarr;
                        </Link>
                      </div>

                      {/* Lead Photo Card */}
                      <article className="pb-3.5 mb-3.5 border-b border-border-subtle/70">
                        <Link
                          to={`/bai-viet/${group.articles[0].slug}`}
                          className="block group"
                        >
                          <div className="ratio-16-9 rounded-lg overflow-hidden">
                            <img
                              src={group.articles[0].thumbnail_url}
                              alt={group.articles[0].title}
                              className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                          <h3 className="mt-3 font-serif text-[15px] font-bold text-black group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                            {group.articles[0].title}
                          </h3>
                        </Link>
                        <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                          <LuClock className="w-3 h-3 text-ink-muted/75 mr-1" />
                          <span>
                            {formatArticleDateTime(group.articles[0].published_at)}
                          </span>
                        </div>
                      </article>

                      {/* 3 Compact Headlines */}
                      <ul className="divide-y divide-border-subtle/60 flex-1">
                        {group.articles.slice(1, 4).map((item) => (
                          <li
                            key={item.id}
                            className="py-2.5 first:pt-0 last:pb-0"
                          >
                            <Link
                              to={`/bai-viet/${item.slug}`}
                              className="block text-[13px] font-semibold text-black hover:text-primary-dark leading-snug clamp-2 transition-colors"
                            >
                              {item.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>
                )
            )}
          </div>
        )}

        {/* LAYOUT 4: Chuyển đổi số & Bình dân học vụ số (Horizontal Feature + 3 Small Photo Cards) */}
        {cat4 && cat4.articles[0] && (
          <section className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm p-5">
            <div className="pb-3 mb-4 border-b border-border-subtle/80 flex items-center justify-between">
              <Link
                to={`/chuyen-muc/${cat4.category.slug}`}
                className="text-[14px] font-bold uppercase tracking-wider text-primary-dark hover:text-primary transition-colors"
              >
                {cat4.category.name}
              </Link>
              <Link
                to={`/chuyen-muc/${cat4.category.slug}`}
                className="inline-flex items-center text-xs font-semibold text-primary-dark hover:text-primary transition-colors"
              >
                <span>Xem tất cả</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1" />
              </Link>
            </div>

            {/* Horizontal Spotlight Row */}
            <article className="-mx-3 flex flex-wrap md:flex-nowrap pb-4 mb-4 border-b border-border-subtle/70">
              <div className="w-full md:w-[46%] px-3 mb-3 md:mb-0">
                <Link to={`/bai-viet/${cat4.articles[0].slug}`} className="block group">
                  <div className="ratio-16-9 rounded-lg overflow-hidden">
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

            {/* Bottom 3 Small Photo Cards */}
            <div className="-mx-2.5 flex flex-wrap">
              {cat4.articles.slice(1, 4).map((item) => (
                <article
                  key={item.id}
                  className="w-full sm:w-1/3 px-2.5 mb-3 sm:mb-0"
                >
                  <Link to={`/bai-viet/${item.slug}`} className="block group">
                    <div className="ratio-16-9 rounded-lg overflow-hidden">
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
          </section>
        )}
      </div>

      {/* Right Column (4/12): Latest News + Internal Notices + Most Viewed + Event Banners */}
      <aside className="w-full lg:w-4/12 px-2.5">
        <div className="mb-5">
          <LatestNewsBox articles={latestArticles} />
        </div>
        <NoticesBox notices={notices} />
        <MostViewedBox articles={mostViewed} />
        <EventBannersStrip />
      </aside>
    </div>
  );
};
