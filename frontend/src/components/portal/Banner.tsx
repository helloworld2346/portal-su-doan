import React from 'react';
import { Link } from 'react-router-dom';
import { SiteSettings } from '../../types';

interface BannerProps {
  settings: SiteSettings;
}

/**
 * Top Hero Banner — clean modern blue canvas ready for custom division banner artwork.
 */
export const Banner: React.FC<BannerProps> = ({ settings }) => {
  return (
    <header
      aria-label={settings.site_title}
      className="banner-official w-full h-[132px] md:h-[164px]"
    >
      <Link
        to="/"
        aria-label={`Về trang chủ ${settings.site_title}`}
        className="block w-full h-full max-w-[1180px] mx-auto px-4"
      />
    </header>
  );
};
