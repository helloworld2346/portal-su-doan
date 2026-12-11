import React from 'react';
import { HomeData } from '../types';
import { InternalDirectoryCard } from '../components/portal/InternalDirectoryCard';
import { FeaturedNewsBlock } from '../components/portal/FeaturedNewsBlock';
import { CommanderBox } from '../components/portal/CommanderBox';
import { LatestNewsBox } from '../components/portal/LatestNewsBox';

interface HomePageProps {
  data: HomeData;
}

export const HomePage: React.FC<HomePageProps> = ({ data }) => {
  return (
    <div>
      {/* 5.2. Khối Tin nổi bật 3 cột (20% Trang liên kết | 58% Tin tiêu điểm | 22% Thủ trưởng & Tin mới — Chrome 78 safe flexbox) */}
      <div className="-mx-2.5 flex flex-wrap lg:flex-nowrap items-stretch">
        {/* Cột trái (20%): Trang liên kết */}
        <div className="w-full lg:w-[20%] px-2.5 mb-5 lg:mb-0 flex flex-col">
          <InternalDirectoryCard links={data.internal_links} />
        </div>

        {/* Cột giữa (58%): Tin tiêu điểm + 2 tin nổi bật phụ */}
        <div className="w-full lg:w-[58%] px-2.5 mb-5 lg:mb-0 flex flex-col">
          <FeaturedNewsBlock articles={data.featured_articles} />
        </div>

        {/* Cột phải (22%): 2 thẻ Thủ trưởng Sư đoàn + Tin mới nhất */}
        <div className="w-full lg:w-[22%] px-2.5 flex flex-col">
          <div className="mb-4">
            <CommanderBox settings={data.settings} />
          </div>
          <LatestNewsBox articles={data.latest_articles} />
        </div>
      </div>
    </div>
  );
};
