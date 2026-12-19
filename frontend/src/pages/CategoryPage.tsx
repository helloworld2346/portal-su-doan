import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { LuChevronLeft, LuChevronRight, LuClock, LuEye } from 'react-icons/lu';
import { Article, HomeData } from '../types';
import { MOCK_ALL_ARTICLES } from '../data/mockData';
import { USE_MOCK_API, portalApi } from '../api';
import { formatArticleDateTime } from '../utils/format';
import { NoticesBox } from '../components/portal/NoticesBox';
import { MostViewedBox } from '../components/portal/MostViewedBox';

interface CategoryPageProps {
  homeData: HomeData;
  forcedTitle?: string;
}

const PAGE_SIZE = 6;

export const CategoryPage: React.FC<CategoryPageProps> = ({
  homeData,
  forcedTitle,
}) => {
  const { slug } = useParams();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [remoteItems, setRemoteItems] = useState<Article[] | null>(null);
  const [remoteTotal, setRemoteTotal] = useState<number>(0);

  const effectiveSlug =
    slug || location.pathname.replace(/^\//, '') || 'tin-tuc-su-kien';

  useEffect(() => {
    setPage(1);
  }, [slug, location.pathname]);

  useEffect(() => {
    if (USE_MOCK_API) {
      setRemoteItems(null);
      return;
    }
    let active = true;
    portalApi
      .getCategoryArticles(effectiveSlug, page, PAGE_SIZE)
      .then((res) => {
        if (!active) return;
        setRemoteItems(res.items || []);
        setRemoteTotal(res.total || 0);
      })
      .catch(() => {
        if (active) setRemoteItems(null);
      });
    return () => {
      active = false;
    };
  }, [effectiveSlug, page]);

  // Resolve category title from dynamic 2-level menus or home categories
  const categoryTitle = useMemo(() => {
    if (forcedTitle) return forcedTitle;
    for (const parent of homeData.menus) {
      if (parent.target_slug === effectiveSlug || parent.url === `/${effectiveSlug}`) return parent.title;
      if (parent.children) {
        const child = parent.children.find(
          (c) =>
            c.target_slug === effectiveSlug ||
            c.url?.endsWith(`/${effectiveSlug}`)
        );
        if (child) return child.title;
      }
    }
    const foundHome = homeData.home_categories.find(
      (g) => g.category.slug === effectiveSlug
    );
    if (foundHome) return foundHome.category.name;
    return 'Tin tức - Sự kiện';
  }, [forcedTitle, homeData.menus, homeData.home_categories, slug]);

  const articles = useMemo(() => {
    if (!slug) return MOCK_ALL_ARTICLES;
    const exact = MOCK_ALL_ARTICLES.filter((a) => a.category_slug === slug);
    return exact.length > 0 ? exact : MOCK_ALL_ARTICLES;
  }, [slug]);

  const useRemote = !USE_MOCK_API && remoteItems !== null;
  const totalCount = useRemote ? remoteTotal : articles.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useRemote
    ? remoteItems
    : articles.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-ink-muted">
        <Link to="/" className="hover:text-primary-dark transition-colors">
          Trang chủ
        </Link>
        <span className="mx-2 text-ink-muted/50">/</span>
        <span className="font-semibold text-ink">{categoryTitle}</span>
      </nav>

      <div className="-mx-2.5 flex flex-wrap lg:flex-nowrap items-start">
        {/* Category Feed (8/12) */}
        <div className="w-full lg:w-8/12 px-2.5 mb-6 lg:mb-0">
          <div className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-6">
            <div className="pb-4 mb-5 border-b border-border-subtle/80 flex items-center justify-between">
              <h1 className="font-serif text-xl sm:text-2xl font-bold text-primary-dark">
                {categoryTitle}
              </h1>
              <span className="text-xs font-medium text-ink-muted tabular-nums">
                {totalCount} bài viết
              </span>
            </div>

            {/* Horizontal Editorial Cards */}
            <div className="divide-y divide-border-subtle/70">
              {pageItems.map((article) => (
                <article
                  key={article.id}
                  className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row"
                >
                  <Link
                    to={`/bai-viet/${article.slug}`}
                    className="w-full sm:w-56 flex-shrink-0 sm:mr-5 mb-3 sm:mb-0 block group"
                  >
                    <div className="ratio-16-9 rounded overflow-hidden">
                      <img
                        src={article.thumbnail_url}
                        alt={article.title}
                        className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/bai-viet/${article.slug}`}
                      className="block font-serif text-[16px] font-bold text-ink hover:text-primary-dark leading-snug transition-colors"
                    >
                      {article.title}
                    </Link>

                    <div className="mt-1.5 flex items-center text-[11px] text-ink-muted tabular-nums">
                      <span className="inline-flex items-center mr-4">
                        <LuClock className="w-3 h-3 mr-1" />
                        {formatArticleDateTime(article.published_at)}
                      </span>
                      <span className="inline-flex items-center">
                        <LuEye className="w-3 h-3 mr-1" />
                        {article.view_count.toLocaleString('vi-VN')} lượt xem
                      </span>
                    </div>

                    <p className="mt-2 text-[13px] text-ink-muted leading-relaxed clamp-3">
                      {article.sapo}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 pt-5 border-t border-border-subtle/80 flex items-center justify-center">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 px-3 rounded border border-border-subtle text-xs font-semibold text-ink hover:bg-page-bg disabled:opacity-40 inline-flex items-center mr-2 transition-colors"
                >
                  <LuChevronLeft className="w-4 h-4 mr-1" />
                  <span>Trước</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setPage(num)}
                    className={`w-9 h-9 mx-1 rounded text-xs font-bold tabular-nums transition-colors ${
                      num === safePage
                        ? 'bg-primary text-white shadow-sm'
                        : 'border border-border-subtle text-ink hover:bg-page-bg'
                    }`}
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-9 px-3 rounded border border-border-subtle text-xs font-semibold text-ink hover:bg-page-bg disabled:opacity-40 inline-flex items-center ml-2 transition-colors"
                >
                  <span>Sau</span>
                  <LuChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar (4/12) */}
        <aside className="w-full lg:w-4/12 px-2.5">
          <div className="mb-5">
            <NoticesBox notices={homeData.notices} />
          </div>
          <MostViewedBox articles={homeData.most_viewed} />
        </aside>
      </div>
    </div>
  );
};
