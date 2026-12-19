import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import {
  BannerSettings,
  HorizontalBannerItem,
  HorizontalBannerPosition,
} from '../../types';
import { QUAN_HIEU_DATA_URI } from '../../assets/placeholders';

export function resolveHorizontalBanners(
  banners?: BannerSettings
): HorizontalBannerItem[] {
  if (!banners) return [];
  if (Array.isArray(banners.horizontal_banners)) {
    return banners.horizontal_banners;
  }
  // Tương thích ngược với dữ liệu cũ chỉ có các trường anniversary_*
  if (banners.anniversary_position === 'hidden') {
    return [];
  }
  return [
    {
      id: 1,
      dates: banners.anniversary_dates?.trim() || '23/11/1965 – 23/11/2026',
      title:
        banners.anniversary_title?.trim() ||
        'Kỷ niệm 61 năm Ngày truyền thống Sư đoàn Bộ binh 5',
      quote:
        banners.anniversary_quote?.trim() ||
        'Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù',
      link: banners.anniversary_link?.trim() || '/gioi-thieu/lich-su-su-doan-5',
      image_url: '',
      bg_url: banners.anniversary_bg_url?.trim() || '/banner-ky-niem-61-nam.jpg',
      logo_url: banners.anniversary_logo_url?.trim() || '/logo-su-doan-5.png',
      badge_title: '61 NĂM',
      badge_subtitle: '2 lần Anh hùng LLVT nhân dân',
      cta_label: 'Xem trang truyền thống lịch sử',
      position: banners.anniversary_position || 'after_band_2',
    },
  ];
}

export function getHorizontalBannersAt(
  banners: BannerSettings | undefined,
  position: HorizontalBannerPosition
): HorizontalBannerItem[] {
  return resolveHorizontalBanners(banners).filter(
    (item) => (item.position || 'after_band_2') === position
  );
}

interface HorizontalBannerCardProps {
  item: HorizontalBannerItem;
}

const HorizontalBannerCard: React.FC<HorizontalBannerCardProps> = ({ item }) => {
  const [logoFallback, setLogoFallback] = useState(false);
  const [bgError, setBgError] = useState(false);

  const targetLink = item.link?.trim() || '/';
  const isExternal = /^https?:\/\//i.test(targetLink);
  const hasStandaloneGraphic = Boolean(item.image_url?.trim());

  // Có ảnh upload → hiển thị ảnh nguyên bản, không nền xanh, không chữ đè lên.
  if (hasStandaloneGraphic) {
    const imgEl = (
      <img
        src={item.image_url}
        alt={item.title || 'Banner ngang toàn trang'}
        className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.01]"
      />
    );

    if (isExternal) {
      return (
        <a
          href={targetLink}
          target="_blank"
          rel="noopener noreferrer"
          className="group block w-full rounded-md overflow-hidden shadow-sm hover:shadow-md transition-all"
        >
          {imgEl}
        </a>
      );
    }

    return (
      <Link
        to={targetLink}
        className="group block w-full rounded-md overflow-hidden shadow-sm hover:shadow-md transition-all"
      >
        {imgEl}
      </Link>
    );
  }

  const bgUrl = item.bg_url?.trim() || '';
  const logoUrl = logoFallback ? QUAN_HIEU_DATA_URI : item.logo_url?.trim() || '';
  const dates = item.dates?.trim() || '';
  const title = item.title?.trim() || '';
  const quote = item.quote?.trim() || '';
  const badgeTitle = item.badge_title?.trim() || '';
  const badgeSubtitle = item.badge_subtitle?.trim() || '';
  const ctaLabel = item.cta_label?.trim() || 'Xem chi tiết';

  return (
    <section
      aria-label={title || 'Banner chuyên đề'}
      className="relative w-full min-h-[180px] sm:min-h-[210px] rounded-md flex items-center overflow-hidden text-white shadow-sm"
      style={{
        background:
          'linear-gradient(125deg, #0D2B38 0%, #16485D 42%, #1D5E47 78%, #102B22 100%)',
      }}
    >
      {!bgError && bgUrl && (
        <img
          src={bgUrl}
          alt=""
          aria-hidden="true"
          onError={() => setBgError(true)}
          className="pointer-events-none select-none absolute top-0 right-0 bottom-0 left-0 w-full h-full object-cover opacity-35"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 bottom-0 left-0"
        style={{
          background:
            'radial-gradient(circle at 22% 50%, rgba(246, 224, 94, 0.16) 0%, transparent 52%), linear-gradient(90deg, rgba(8, 25, 34, 0.72) 0%, rgba(12, 38, 48, 0.45) 55%, rgba(8, 25, 34, 0.78) 100%)',
        }}
      />

      <div className="relative z-10 w-full px-6 sm:px-8 py-7 sm:py-8">
        <div className="-mx-3 flex flex-wrap lg:flex-nowrap items-center justify-between">
          <div className="w-full lg:w-8/12 px-3 mb-5 lg:mb-0">
            <div className="flex flex-col sm:flex-row sm:items-center">
              {logoUrl && (
                <img
                  src={logoUrl}
                  onError={() => setLogoFallback(true)}
                  alt={title || 'Logo'}
                  className="w-20 h-20 sm:w-24 sm:h-24 object-contain sm:mr-5 mb-3 sm:mb-0 flex-shrink-0 drop-shadow-xl"
                />
              )}
              <div>
                {dates && (
                  <div className="inline-block px-3 py-0.5 rounded bg-white/10 border border-accent/50 text-[11px] font-bold uppercase tracking-[0.2em] text-accent mb-2">
                    {dates}
                  </div>
                )}
                {title && (
                  <h2 className="font-serif text-xl sm:text-2xl lg:text-[28px] font-black uppercase text-white leading-tight tracking-tight">
                    {title}
                  </h2>
                )}
                {quote && (
                  <p className="mt-2 text-xs sm:text-sm italic font-medium text-accent leading-relaxed">
                    &ldquo;{quote}&rdquo;
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="w-full lg:w-4/12 px-3 flex flex-col lg:items-end">
            {(badgeTitle || badgeSubtitle) && (
              <div className="rounded-md bg-black/30 border border-accent/40 px-4 py-3 mb-3 w-full sm:w-auto lg:text-right">
                {badgeTitle && (
                  <div className="font-serif text-2xl sm:text-3xl font-black text-accent leading-none">
                    {badgeTitle}
                  </div>
                )}
                {badgeSubtitle && (
                  <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/95">
                    {badgeSubtitle}
                  </div>
                )}
              </div>
            )}

            {isExternal ? (
              <a
                href={targetLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-accent hover:bg-accent-dark text-[#102B22] text-xs font-extrabold uppercase tracking-wider shadow-md transition-colors"
              >
                <span>{ctaLabel}</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </a>
            ) : (
              <Link
                to={targetLink}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-accent hover:bg-accent-dark text-[#102B22] text-xs font-extrabold uppercase tracking-wider shadow-md transition-colors"
              >
                <span>{ctaLabel}</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

interface AnniversaryFullBannerProps {
  banners?: BannerSettings;
  position?: HorizontalBannerPosition;
  noContainer?: boolean;
}

export const AnniversaryFullBanner: React.FC<AnniversaryFullBannerProps> = ({
  banners,
  position,
  noContainer = false,
}) => {
  const items = position
    ? getHorizontalBannersAt(banners, position)
    : resolveHorizontalBanners(banners).filter(
        (item) => item.position !== 'hidden'
      );

  if (items.length === 0) {
    return null;
  }

  return (
    <div className={noContainer ? 'my-7' : 'portal-container mx-auto px-4 my-7'}>
      {items.map((item, idx) => (
        <div key={item.id} className={idx < items.length - 1 ? 'mb-5' : ''}>
          <HorizontalBannerCard item={item} />
        </div>
      ))}
    </div>
  );
};
