import React from 'react';
import { MenuItem, SiteSettings } from '../../types';
import { Banner } from './Banner';
import { StickyNavbar } from './StickyNavbar';
import { SloganMarquee } from './SloganMarquee';

interface PortalLayoutProps {
  settings: SiteSettings;
  menus: MenuItem[];
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  settings,
  menus,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-page-bg text-ink">
      {/* 1. Top Hero Banner (clean blue canvas) */}
      <Banner settings={settings} />

      {/* 2. Centered Sticky Navbar (expands with Emblem + Unit Name on scroll) */}
      <StickyNavbar settings={settings} menus={menus} />

      {/* 3. Marquee (Left) + Live Date & Time (Right) */}
      <SloganMarquee slogan={settings.slogan} />

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1180px] mx-auto px-4 py-6">
        {children}
      </main>

      {/* Minimal official footer bar (expanded full footer in FE Phase 2) */}
      <footer className="bg-primary-dark text-white/85 border-t border-white/10 mt-10">
        <div className="max-w-[1180px] mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between text-xs">
          <div>
            <span className="font-semibold text-white">{settings.site_title}</span>
            <span className="mx-2 text-white/30">•</span>
            <span>{settings.footer_editor}</span>
          </div>
          <div className="mt-1 md:mt-0 text-white/70 tabular-nums">
            {settings.footer_phone}
          </div>
        </div>
      </footer>
    </div>
  );
};
