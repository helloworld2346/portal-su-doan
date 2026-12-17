import React from 'react';
import { Link } from 'react-router-dom';
import { SiteSettings } from '../../types';

interface BannerProps {
  settings: SiteSettings;
}

/**
 * Top Hero Banner — clean modern blue canvas by default, or custom uploaded banner image from CMS.
 */
export const Banner: React.FC<BannerProps> = ({ settings }) => {
  const customHeroUrl = settings.banners?.hero_banner_url?.trim();

  return (
    <header
      aria-label={settings.site_title}
      className={`banner-official relative w-full overflow-hidden ${
        customHeroUrl ? '' : 'h-[180px] sm:h-[220px] lg:h-[260px]'
      }`}
    >
      {customHeroUrl ? (
        <Link
          to="/"
          aria-label={`Về trang chủ ${settings.site_title}`}
          className="block w-full"
        >
          <img
            src={customHeroUrl}
            alt={settings.site_title}
            className="block w-full h-auto select-none"
          />
        </Link>
      ) : (
        <Link
          to="/"
          aria-label={`Về trang chủ ${settings.site_title}`}
          className="relative z-10 block w-full h-full portal-container mx-auto px-4"
        />
      )}
    </header>
  );
};
