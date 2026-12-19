import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LuArrowLeft, LuClock, LuEye, LuUser } from 'react-icons/lu';
import { Article, HomeData } from '../types';
import { MOCK_ALL_ARTICLES } from '../data/mockData';
import { USE_MOCK_API, portalApi } from '../api';
import { formatArticleDateTime } from '../utils/format';
import { NoticesBox } from '../components/portal/NoticesBox';
import { MostViewedBox } from '../components/portal/MostViewedBox';
import { ArticleAudioPlayer } from '../components/portal/ArticleAudioPlayer';

interface ArticleDetailPageProps {
  homeData: HomeData;
}

export const ArticleDetailPage: React.FC<ArticleDetailPageProps> = ({ homeData }) => {
  const { slug } = useParams();
  const [remoteArticle, setRemoteArticle] = useState<Article | null>(null);

  useEffect(() => {
    if (USE_MOCK_API || !slug) {
      setRemoteArticle(null);
      return;
    }
    let active = true;
    portalApi
      .getArticleBySlug(slug)
      .then((data) => {
        if (active) setRemoteArticle(data);
      })
      .catch(() => {
        if (active) setRemoteArticle(null);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const article = useMemo(() => {
    if (!USE_MOCK_API && remoteArticle) return remoteArticle;
    return (
      MOCK_ALL_ARTICLES.find((a) => a.slug === slug) ||
      homeData.latest_articles.find((a) => a.slug === slug) ||
      homeData.featured_articles[0] ||
      MOCK_ALL_ARTICLES[0]
    );
  }, [slug, remoteArticle, homeData.latest_articles, homeData.featured_articles]);

  const relatedArticles = useMemo(() => {
    if (!article) return [];
    const pool = !USE_MOCK_API ? homeData.latest_articles : MOCK_ALL_ARTICLES;
    const sameCat = pool.filter(
      (a) => a.id !== article.id && a.category_slug === article.category_slug
    );
    const others = pool.filter(
      (a) => a.id !== article.id && a.category_slug !== article.category_slug
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [article, homeData.latest_articles]);

  if (!article) return null;

  return (
    <div>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-ink-muted">
        <Link to="/" className="hover:text-primary-dark transition-colors">
          Trang chủ
        </Link>
        <span className="mx-2 text-ink-muted/50">/</span>
        <Link
          to={`/chuyen-muc/${article.category_slug}`}
          className="hover:text-primary-dark transition-colors"
        >
          {article.category_name}
        </Link>
      </nav>

      <div className="-mx-2.5 flex flex-wrap lg:flex-nowrap items-start">
        {/* Main Article Content (8/12) */}
        <div className="w-full lg:w-8/12 px-2.5 mb-6 lg:mb-0">
          <article className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-6 sm:p-8">
            <Link
              to={`/chuyen-muc/${article.category_slug}`}
              className="inline-block text-[11px] font-bold uppercase tracking-wider text-primary hover:text-primary-dark"
            >
              {article.category_name}
            </Link>

            <h1 className="mt-2 font-serif text-2xl sm:text-[28px] font-black text-ink leading-snug tracking-tight">
              {article.title}
            </h1>

            {/* Meta Bar */}
            <div className="mt-4 pb-4 border-b border-border-subtle/80 flex flex-wrap items-center text-xs text-ink-muted tabular-nums">
              <span className="inline-flex items-center mr-5 mb-1">
                <LuUser className="w-3.5 h-3.5 text-primary mr-1.5" />
                <strong className="font-semibold text-ink">{article.author_name}</strong>
              </span>
              <span className="inline-flex items-center mr-5 mb-1">
                <LuClock className="w-3.5 h-3.5 text-primary mr-1.5" />
                {formatArticleDateTime(article.published_at)}
              </span>
              <span className="inline-flex items-center mb-1">
                <LuEye className="w-3.5 h-3.5 text-primary mr-1.5" />
                {article.view_count.toLocaleString('vi-VN')} lượt xem
              </span>
            </div>

            {/* Voice Reader Player (Dân Trí-style) */}
            <ArticleAudioPlayer
              article={{
                id: article.id,
                title: article.title,
                slug: article.slug,
                content: article.content,
                thumbnail_url: article.thumbnail_url,
                category_name: article.category_name,
              }}
            />

            {/* Lead Image */}
            <div className="mt-6 mb-6 rounded overflow-hidden border border-border-subtle/60">
              <div className="ratio-16-9">
                <img
                  src={article.thumbnail_url}
                  alt={article.title}
                  className="ratio-inner"
                />
              </div>
              <div className="px-3.5 py-2 bg-page-bg text-[11.5px] italic text-ink-muted">
                Ảnh minh họa — {article.title}
              </div>
            </div>

            {/* Body Prose */}
            <div
              className="article-prose [&_video]:max-w-full [&_video]:w-full [&_video]:h-auto [&_video]:max-h-[480px] [&_video]:rounded-lg [&_video]:my-4 [&_video]:bg-black [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-md"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />

            {/* Back to Home */}
            <div className="mt-8 pt-5 border-t border-border-subtle/80 flex items-center justify-between">
              <Link
                to="/"
                className="inline-flex items-center px-4 py-2 rounded text-xs font-semibold bg-page-bg text-primary-dark hover:bg-primary hover:text-white transition-colors"
              >
                <LuArrowLeft className="w-3.5 h-3.5 mr-1.5" />
                <span>Quay lại Trang chủ</span>
              </Link>
              <span className="text-xs font-semibold text-ink-muted">
                Nguồn: {homeData.settings.site_title}
              </span>
            </div>
          </article>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <section className="mt-6 bg-card-bg border border-border-subtle/90 rounded-md shadow-sm p-6">
              <div className="pb-3 mb-4 border-b border-border-subtle/80">
                <h2 className="text-[14px] font-bold uppercase tracking-wider text-primary-dark">
                  Bài viết liên quan
                </h2>
              </div>

              <div className="-mx-2.5 flex flex-wrap">
                {relatedArticles.map((item) => (
                  <article key={item.id} className="w-full sm:w-1/2 px-2.5 mb-4">
                    <Link to={`/bai-viet/${item.slug}`} className="block group">
                      <div className="ratio-16-9 rounded overflow-hidden">
                        <img
                          src={item.thumbnail_url}
                          alt={item.title}
                          className="ratio-inner transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <h3 className="mt-2.5 text-[14px] font-bold text-ink group-hover:text-primary-dark leading-snug clamp-2 transition-colors">
                        {item.title}
                      </h3>
                    </Link>
                    <div className="mt-1 flex items-center text-[11px] text-ink-muted tabular-nums">
                      <LuClock className="w-3 h-3 mr-1" />
                      <span>{formatArticleDateTime(item.published_at)}</span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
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
