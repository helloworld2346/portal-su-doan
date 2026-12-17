import { Select } from '../components/ui/Select';
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LuClock, LuEye, LuRotateCcw, LuSearch } from 'react-icons/lu';
import { Article, HomeData } from '../types';
import { USE_MOCK_API, portalApi } from '../api';
import { formatArticleDateTime } from '../utils/format';

interface SearchPageProps {
  homeData: HomeData;
}

export const SearchPage: React.FC<SearchPageProps> = ({ homeData }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [fromDate, setFromDate] = useState(searchParams.get('from') || '');
  const [toDate, setToDate] = useState(searchParams.get('to') || '');
  const [remoteResults, setRemoteResults] = useState<Article[] | null>(null);

  useEffect(() => {
    setKeyword(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || '');
    setFromDate(searchParams.get('from') || '');
    setToDate(searchParams.get('to') || '');

    if (USE_MOCK_API) {
      setRemoteResults(null);
      return;
    }
    let active = true;
    portalApi
      .searchArticles({
        q: searchParams.get('q') || undefined,
        category: searchParams.get('category') || undefined,
        from: searchParams.get('from') || undefined,
        to: searchParams.get('to') || undefined,
        page: 1,
        pageSize: 30,
      })
      .then((res) => {
        if (active) setRemoteResults(res.items || []);
      })
      .catch(() => {
        if (active) setRemoteResults([]);
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  const categoryOptions = useMemo(() => {
    const opts: Array<{ slug: string; label: string }> = [];
    homeData.menus
      .filter((m) => m.is_active)
      .forEach((p) => {
        (p.children || [])
          .filter((c) => c.is_active && c.target_type === 'category')
          .forEach((c) => opts.push({ slug: c.target_slug, label: c.title }));
      });
    return opts;
  }, [homeData.menus]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (category) params.set('category', category);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    setSearchParams(params);
  };

  const handleReset = () => {
    setKeyword('');
    setCategory('');
    setFromDate('');
    setToDate('');
    setSearchParams({});
  };

  const results = useMemo(() => {
    if (!USE_MOCK_API) return remoteResults || [];
    const q = (searchParams.get('q') || '').trim().toLowerCase();
    const cat = searchParams.get('category') || '';
    const from = searchParams.get('from') || '';
    const to = searchParams.get('to') || '';

    const pool = [
      ...homeData.featured_articles,
      ...homeData.latest_articles,
      ...homeData.home_categories.flatMap((g) => g.articles),
    ];
    const unique = Array.from(new Map(pool.map((a) => [a.id, a])).values());

    return unique.filter((article) => {
      if (q) {
        const hay = `${article.title} ${article.sapo} ${article.category_name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (cat && article.category_slug !== cat) {
        return false;
      }
      if (from) {
        const pubDate = article.published_at.slice(0, 10);
        if (pubDate < from) return false;
      }
      if (to) {
        const pubDate = article.published_at.slice(0, 10);
        if (pubDate > to) return false;
      }
      return true;
    });
  }, [searchParams, remoteResults, homeData]);

  return (
    <div className="max-w-[960px] mx-auto">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-ink-muted">
        <Link to="/" className="hover:text-primary-dark transition-colors">
          Trang chủ
        </Link>
        <span className="mx-2 text-ink-muted/50">/</span>
        <span className="font-semibold text-ink">Tìm kiếm bài viết</span>
      </nav>

      {/* Search & Filter Panel */}
      <form
        onSubmit={handleFilterSubmit}
        className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-5 mb-6"
      >
        <div className="-mx-2 flex flex-wrap items-end">
          <div className="w-full md:w-4/12 px-2 mb-3 md:mb-0">
            <label
              htmlFor="search-page-q"
              className="block text-[11px] font-bold uppercase tracking-wide text-ink-muted mb-1.5"
            >
              Từ khóa
            </label>
            <input
              id="search-page-q"
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Nhập từ khóa cần tìm..."
              className="w-full h-9 px-3 text-xs text-ink bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
            />
          </div>

          <div className="w-full sm:w-4/12 md:w-3/12 px-2 mb-3 md:mb-0">
            <label
              htmlFor="search-page-cat"
              className="block text-[11px] font-bold uppercase tracking-wide text-ink-muted mb-1.5"
            >
              Chuyên mục
            </label>
            <Select
              id="search-page-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-9 px-2.5 text-xs text-ink bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
            >
              <option value="">Tất cả chuyên mục</option>
              {categoryOptions.map((opt) => (
                <option key={opt.slug} value={opt.slug}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-1/2 sm:w-4/12 md:w-2/12 px-2 mb-3 md:mb-0">
            <label
              htmlFor="search-page-from"
              className="block text-[11px] font-bold uppercase tracking-wide text-ink-muted mb-1.5"
            >
              Từ ngày
            </label>
            <input
              id="search-page-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full h-9 px-2 text-xs text-ink bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none tabular-nums"
            />
          </div>

          <div className="w-1/2 sm:w-4/12 md:w-2/12 px-2 mb-3 md:mb-0">
            <label
              htmlFor="search-page-to"
              className="block text-[11px] font-bold uppercase tracking-wide text-ink-muted mb-1.5"
            >
              Đến ngày
            </label>
            <input
              id="search-page-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full h-9 px-2 text-xs text-ink bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none tabular-nums"
            />
          </div>

          <div className="w-full md:w-1/12 px-2 flex items-center justify-end">
            <button
              type="submit"
              aria-label="Tìm kiếm"
              className="w-full md:w-9 h-9 rounded bg-primary hover:bg-primary-dark text-white flex items-center justify-center transition-colors shadow-sm"
            >
              <LuSearch className="w-4 h-4" />
            </button>
          </div>
        </div>

        {(keyword || category || fromDate || toDate) && (
          <div className="mt-3 pt-3 border-t border-border-subtle/70 flex justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center text-xs font-medium text-ink-muted hover:text-primary-dark"
            >
              <LuRotateCcw className="w-3.5 h-3.5 mr-1" />
              <span>Xóa toàn bộ bộ lọc</span>
            </button>
          </div>
        )}
      </form>

      {/* Results List */}
      <div className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-6">
        <div className="pb-4 mb-5 border-b border-border-subtle/80 flex items-center justify-between">
          <h1 className="font-serif text-lg font-bold text-ink">
            Kết quả tìm kiếm
          </h1>
          <span className="text-xs font-semibold text-primary-dark tabular-nums">
            Tìm thấy {results.length} bài viết
          </span>
        </div>

        {results.length === 0 ? (
          <div className="py-10 text-center text-sm text-ink-muted">
            Không tìm thấy bài viết nào phù hợp với điều kiện tìm kiếm.
          </div>
        ) : (
          <div className="divide-y divide-border-subtle/70">
            {results.map((article) => (
              <article
                key={article.id}
                className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row"
              >
                <Link
                  to={`/bai-viet/${article.slug}`}
                  className="w-full sm:w-52 flex-shrink-0 sm:mr-5 mb-3 sm:mb-0 block group"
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
                  <div className="text-[11px] font-bold uppercase tracking-wide text-primary mb-1">
                    {article.category_name}
                  </div>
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
                  <p className="mt-2 text-[13px] text-ink-muted leading-relaxed clamp-2">
                    {article.sapo}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
