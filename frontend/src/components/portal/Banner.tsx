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
      className="banner-official relative w-full h-[132px] md:h-[164px] overflow-hidden"
    >
      {customHeroUrl && (
        <img
          src={customHeroUrl}
          alt={settings.site_title}
          className="pointer-events-none select-none absolute top-0 right-0 bottom-0 left-0 w-full h-full object-cover"
        />
      )}
      <Link
        to="/"
        aria-label={`Về trang chủ ${settings.site_title}`}
        className="relative z-10 block w-full h-full max-w-[1300px] mx-auto px-4"
      />
    </header>
  );
};
