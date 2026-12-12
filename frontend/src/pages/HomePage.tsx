import React from 'react';
import { HomeData } from '../types';
import { InternalDirectoryCard } from '../components/portal/InternalDirectoryCard';
import { FeaturedNewsBlock } from '../components/portal/FeaturedNewsBlock';
import { CommanderBox } from '../components/portal/CommanderBox';
import { MultimediaSection } from '../components/portal/MultimediaSection';
import { CategoryBlocksSection } from '../components/portal/CategoryBlocksSection';

interface HomePageProps {
  data: HomeData;
}

export const HomePage: React.FC<HomePageProps> = ({ data }) => {
  const sortedFeatured = data.featured_articles
    .slice()
    .sort((a, b) => a.featured_rank - b.featured_rank);
  const secondaryFeatured = sortedFeatured.slice(1, 3);

  return (
    <div>
      {/* 1. Khối trên cùng (1180px centered): Trang liên kết (20%) | Tin tiêu điểm (58%) | 2 thẻ Thủ trưởng (22%) */}
      <div className="max-w-[1180px] mx-auto px-4 pt-6">
        <div className="-mx-2.5 flex flex-wrap lg:flex-nowrap items-stretch">
          <div className="w-full lg:w-[20%] px-2.5 mb-5 lg:mb-0 flex flex-col">
            <InternalDirectoryCard links={data.internal_links} />
          </div>

          <div className="w-full lg:w-[58%] px-2.5 mb-5 lg:mb-0 flex flex-col">
            <FeaturedNewsBlock articles={sortedFeatured} />
          </div>

          <div className="w-full lg:w-[22%] px-2.5 flex flex-col">
            <CommanderBox settings={data.settings} />
          </div>
        </div>
      </div>

      {/* 2. Khối Đa phương tiện (Full-width 100%, màu xanh quân đội + nền công nghệ, nhấn kéo xem nhanh) */}
      <MultimediaSection items={data.media_items} />

      {/* 3. Các khối 8:4 (hàng 1 & 2 bằng chiều cao) + Banner full-width Kỷ niệm 61 năm + Chuyên mục dưới */}
      <CategoryBlocksSection
        secondaryFeatured={secondaryFeatured}
        homeCategories={data.home_categories}
        latestArticles={data.latest_articles}
        notices={data.notices}
        mostViewed={data.most_viewed}
        settings={data.settings}
      />
    </div>
  );
};
