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
    <section
      aria-label={title}
      className="relative w-full min-h-[340px] sm:min-h-[390px] flex items-center overflow-hidden my-8 text-white"
      style={{
        background:
          'linear-gradient(125deg, #0D2B38 0%, #16485D 42%, #1D5E47 78%, #102B22 100%)',
      }}
    >
      {/* Optional custom full-bleed background photo */}
      {!bgError && bgUrl && (
        <img
          src={bgUrl}
          alt=""
          aria-hidden="true"
          onError={() => setBgError(true)}
          className="pointer-events-none select-none absolute top-0 right-0 bottom-0 left-0 w-full h-full object-cover opacity-35"
        />
      )}

      {/* Subtle architectural diagonal light beams & dark readability overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 bottom-0 left-0"
        style={{
          background:
            'radial-gradient(circle at 22% 50%, rgba(246, 224, 94, 0.16) 0%, transparent 52%), linear-gradient(90deg, rgba(8, 25, 34, 0.72) 0%, rgba(12, 38, 48, 0.45) 55%, rgba(8, 25, 34, 0.78) 100%)',
        }}
      />

      {/* Crisp geometric gold corner frames */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute top-6 left-6 w-12 h-12 border-t-2 border-l-2 border-accent/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute bottom-6 right-6 w-12 h-12 border-b-2 border-r-2 border-accent/45"
      />

      <div className="relative z-10 w-full max-w-[1180px] mx-auto px-4 py-16 sm:py-20">
        <div className="-mx-4 flex flex-wrap lg:flex-nowrap items-center justify-between">
          {/* Left: Large Emblem + Official Commemorative Typography */}
          <div className="w-full lg:w-8/12 px-4 mb-8 lg:mb-0">
            <div className="flex flex-col sm:flex-row sm:items-center">
              <img
                src={logoUrl}
                onError={() => setLogoFallback(true)}
                alt="Sư đoàn 5"
                className="w-28 h-28 sm:w-36 sm:h-36 object-contain sm:mr-7 mb-5 sm:mb-0 flex-shrink-0 drop-shadow-2xl"
              />
              <div>
                <div className="inline-block px-3.5 py-1 rounded bg-white/10 border border-accent/50 text-xs font-bold uppercase tracking-[0.22em] text-accent mb-3.5">
                  {dates}
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl lg:text-[38px] font-black uppercase text-white leading-tight tracking-tight">
                  {title}
                </h2>
                <p className="mt-3.5 text-sm sm:text-base italic font-medium text-accent leading-relaxed">
                  &ldquo;{quote}&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Right: Honor Highlight + CTA */}
          <div className="w-full lg:w-4/12 px-4 flex flex-col lg:items-end">
            <div className="rounded-md bg-black/30 border border-accent/40 px-6 py-5 mb-5 w-full sm:w-auto lg:text-right">
              <div className="font-serif text-3xl sm:text-4xl font-black text-accent leading-none">
                61 NĂM
              </div>
              <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-white/95">
                2 lần Anh hùng Lực lượng vũ trang nhân dân
              </div>
            </div>

            <Link
              to={targetLink}
              className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-accent hover:bg-accent-dark text-[#102B22] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-lg transition-colors"
            >
              <span>Xem trang truyền thống lịch sử</span>
              <LuArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
