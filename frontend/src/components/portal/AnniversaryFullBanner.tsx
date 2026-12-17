import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { BannerSettings } from '../../types';
import { QUAN_HIEU_DATA_URI } from '../../assets/placeholders';

interface AnniversaryFullBannerProps {
  banners?: BannerSettings;
}

export const AnniversaryFullBanner: React.FC<AnniversaryFullBannerProps> = ({
  banners,
}) => {
  const [logoFallback, setLogoFallback] = useState(false);
  const [bgError, setBgError] = useState(false);

  const bgUrl = banners?.anniversary_bg_url?.trim() || '/banner-ky-niem-61-nam.jpg';
  const logoUrl = logoFallback
    ? QUAN_HIEU_DATA_URI
    : banners?.anniversary_logo_url?.trim() || '/logo-su-doan-5.png';
  const dates = banners?.anniversary_dates?.trim() || '23/11/1965 – 23/11/2026';
  const title =
    banners?.anniversary_title?.trim() ||
    'Kỷ niệm 61 năm Ngày truyền thống Sư đoàn Bộ binh 5';
  const quote =
    banners?.anniversary_quote?.trim() ||
    'Đoàn kết - Trung dũng - Cơ động - Linh hoạt - Tự lực - Tự cường - Đánh thắng mọi kẻ thù';
  const targetLink =
    banners?.anniversary_link?.trim() || '/gioi-thieu/lich-su-su-doan-5';

  return (
    <div className="portal-container mx-auto px-4 my-7">
      <section
        aria-label={title}
        className="relative w-full min-h-[200px] sm:min-h-[220px] rounded-md flex items-center overflow-hidden text-white shadow-sm"
        style={{
          background:
            'linear-gradient(125deg, #0D2B38 0%, #16485D 42%, #1D5E47 78%, #102B22 100%)',
        }}
      >
        {/* Optional custom background photo */}
        {!bgError && bgUrl && (
          <img
            src={bgUrl}
            alt=""
            aria-hidden="true"
            onError={() => setBgError(true)}
            className="pointer-events-none select-none absolute top-0 right-0 bottom-0 left-0 w-full h-full object-cover opacity-35"
          />
        )}

        {/* Subtle readability overlay */}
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
            {/* Left: Emblem + Commemorative Typography */}
            <div className="w-full lg:w-8/12 px-3 mb-5 lg:mb-0">
              <div className="flex flex-col sm:flex-row sm:items-center">
                <img
                  src={logoUrl}
                  onError={() => setLogoFallback(true)}
                  alt="Sư đoàn 5"
                  className="w-20 h-20 sm:w-24 sm:h-24 object-contain sm:mr-5 mb-3 sm:mb-0 flex-shrink-0 drop-shadow-xl"
                />
                <div>
                  <div className="inline-block px-3 py-0.5 rounded bg-white/10 border border-accent/50 text-[11px] font-bold uppercase tracking-[0.2em] text-accent mb-2">
                    {dates}
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl lg:text-[28px] font-black uppercase text-white leading-tight tracking-tight">
                    {title}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm italic font-medium text-accent leading-relaxed">
                    &ldquo;{quote}&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Honor Highlight + CTA */}
            <div className="w-full lg:w-4/12 px-3 flex flex-col lg:items-end">
              <div className="rounded-md bg-black/30 border border-accent/40 px-4 py-3 mb-3 w-full sm:w-auto lg:text-right">
                <div className="font-serif text-2xl sm:text-3xl font-black text-accent leading-none">
                  61 NĂM
                </div>
                <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/95">
                  2 lần Anh hùng LLVT nhân dân
                </div>
              </div>

              <Link
                to={targetLink}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-accent hover:bg-accent-dark text-[#102B22] text-xs font-extrabold uppercase tracking-wider shadow-md transition-colors"
              >
                <span>Xem trang truyền thống lịch sử</span>
                <LuArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
