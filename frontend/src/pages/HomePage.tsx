import React from 'react';
import { Article, HomeData } from '../types';
import { InternalDirectoryCard } from '../components/portal/InternalDirectoryCard';
import { FeaturedNewsBlock } from '../components/portal/FeaturedNewsBlock';
import { LatestNewsBox } from '../components/portal/LatestNewsBox';
import { MultimediaSection } from '../components/portal/MultimediaSection';
import { CategoryBlocksSection } from '../components/portal/CategoryBlocksSection';
import { AnniversaryFullBanner } from '../components/portal/AnniversaryFullBanner';

interface HomePageProps {
  data: HomeData;
}

export const HomePage: React.FC<HomePageProps> = ({ data }) => {
  const sortedFeatured = data.featured_articles
    .slice()
    .sort((a, b) => a.featured_rank - b.featured_rank);

  // Deduplicate across sections so an article shown in Tiêu điểm #1 never repeats in Tin nổi bật / Tin mới / Chuyên mục
  const usedIds = new Set<number>();
  const heroArticle = sortedFeatured[0];
  if (heroArticle) {
    usedIds.add(heroArticle.id);
  }

  const secondaryFeatured: Article[] = [];
  for (const item of sortedFeatured.slice(1)) {
    if (!usedIds.has(item.id)) {
      secondaryFeatured.push(item);
      usedIds.add(item.id);
      if (secondaryFeatured.length >= 2) break;
    }
  }
  if (secondaryFeatured.length < 2) {
    for (const item of data.latest_articles) {
      if (!usedIds.has(item.id)) {
        secondaryFeatured.push(item);
        usedIds.add(item.id);
        if (secondaryFeatured.length >= 2) break;
      }
    }
  }

  // Prioritize unshown articles first; push already-shown articles to the back instead of hiding them
  const dedupedLatest: Article[] = [];
  const latestUsedFallback: Article[] = [];
  for (const item of data.latest_articles) {
    if (!usedIds.has(item.id)) {
      dedupedLatest.push(item);
      usedIds.add(item.id);
      if (dedupedLatest.length >= 6) break;
    } else {
      latestUsedFallback.push(item);
    }
  }
  for (const item of latestUsedFallback) {
    if (dedupedLatest.length >= 6) break;
    dedupedLatest.push(item);
  }

  const dedupedHomeCategories = data.home_categories.map((group) => {
    const fresh: Article[] = [];
    const usedFallback: Article[] = [];
    for (const art of group.articles) {
      if (!usedIds.has(art.id)) {
        fresh.push(art);
        usedIds.add(art.id);
      } else {
        usedFallback.push(art);
      }
    }
    return {
      category: group.category,
      articles: fresh.concat(usedFallback),
    };
  });

  return (
    <div>
      {/* 1. Khối trên cùng (1180px centered): Trang liên kết (20%) | Tin tiêu điểm (58%) | 2 thẻ Thủ trưởng (22%) */}
      <div className="portal-container mx-auto px-4 pt-6">
        <div className="-mx-2.5 flex flex-wrap lg:flex-nowrap items-stretch">
          <div className="w-full lg:w-[20%] px-2.5 mb-5 lg:mb-0 flex flex-col">
            <InternalDirectoryCard links={data.internal_links} />
          </div>

          <div className="w-full lg:w-[54%] px-2.5 mb-5 lg:mb-0 flex flex-col">
            <FeaturedNewsBlock articles={sortedFeatured} />
          </div>

          <div className="w-full lg:w-[26%] px-2.5 flex flex-col">
            <LatestNewsBox articles={dedupedLatest} />
          </div>
        </div>
      </div>

      <AnniversaryFullBanner
        banners={data.settings.banners}
        position="before_multimedia"
      />

      {/* 2. Khối Đa phương tiện */}
      <MultimediaSection items={data.media_items} />

      <AnniversaryFullBanner
        banners={data.settings.banners}
        position="after_multimedia"
      />

      {/* 3. Các khối chuyên mục & thông báo */}
      <CategoryBlocksSection
        secondaryFeatured={secondaryFeatured}
        homeCategories={dedupedHomeCategories}
        latestArticles={dedupedLatest}
        notices={data.notices}
        mostViewed={data.most_viewed}
        settings={data.settings}
      />
    </div>
  );
};
