import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LuLayoutDashboard, LuLock, LuLogOut, LuMapPin, LuPhone } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { MenuItem, SiteSettings, UserRole } from '../../types';
import { QUAN_HIEU_DATA_URI } from '../../assets/placeholders';
import { Banner } from './Banner';
import { StickyNavbar } from './StickyNavbar';
import { SloganMarquee } from './SloganMarquee';
import { VisitorStatsBar } from './VisitorStatsBar';
import { FloatingAudioPlayer } from './FloatingAudioPlayer';
import { BackToTopButton } from './BackToTopButton';

interface PortalLayoutProps {
  settings: SiteSettings;
  menus: MenuItem[];
  children: React.ReactNode;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Quản trị viên',
  editor: 'Biên tập viên',
  contributor: 'Cộng tác viên',
  archive: 'Lưu trữ đơn vị',
  archive_uploader: 'Tài khoản tải lên kho dùng chung',
};

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  settings,
  menus,
  children,
}) => {
  const { currentUser, logout } = useAppStore();
  const [logoSrc, setLogoSrc] = useState('/logo-su-doan-5.png');

  return (
    <div className="min-h-screen flex flex-col bg-page-bg text-ink">
      {/* 1. Top Hero Banner (clean blue canvas) */}
      <Banner settings={settings} />

      {/* 2. Centered Sticky Navbar (expands with Emblem + Unit Name on scroll) */}
      <StickyNavbar settings={settings} menus={menus} />

      {/* 3. Marquee (Left) + Live Date & Time (Right) */}
      <SloganMarquee slogan={settings.slogan} />

      {/* Main Content */}
      <main className="flex-1 w-full">
        {children}
      </main>

      {/* 4. Editorial Visitor Statistics */}
      <VisitorStatsBar />

      {/* Persistent Background Article Audio Player */}
      <FloatingAudioPlayer />

      {/* 5. Official Executive Footer (deep gradient + subtle Dong Son watermark, no top color strip) */}
      <footer
        className="relative overflow-hidden text-white/85"
        style={{
          background:
            'linear-gradient(155deg, #0B2D3D 0%, #12485E 52%, #186885 100%)',
        }}
      >
        {/* Subtle Dong Son Drum Background Watermark */}
        <img
          src="/login-bg-dongson.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-24 -bottom-32 w-[480px] max-w-none opacity-[0.11]"
        />

        <div className="relative z-10 portal-container mx-auto px-4 pt-12 pb-10">
          <div className="-mx-4 flex flex-wrap">
            {/* Left (5/12): Unit Emblem & Official Contact */}
            <div className="w-full lg:w-5/12 px-4 mb-8 lg:mb-0">
              <div className="flex items-start">
                <img
                  src={logoSrc}
                  onError={() => setLogoSrc(QUAN_HIEU_DATA_URI)}
                  alt={settings.unit_name}
                  className="w-16 h-16 object-contain mr-4 flex-shrink-0 drop-shadow-md"
                />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                    {settings.unit_subname}
                  </div>
                  <div className="font-serif text-lg sm:text-xl font-black uppercase text-white mt-1 leading-snug">
                    {settings.site_title}
                  </div>
                  <p className="mt-2.5 text-xs text-white/80 leading-relaxed">
                    {settings.footer_editor}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 space-y-2 text-xs text-white/80">
                <div className="flex items-start">
                  <LuMapPin className="w-3.5 h-3.5 text-accent mt-0.5 mr-2 flex-shrink-0" />
                  <span>{settings.footer_address}</span>
                </div>
                <div className="flex items-start tabular-nums">
                  <LuPhone className="w-3.5 h-3.5 text-accent mt-0.5 mr-2 flex-shrink-0" />
                  <span>{settings.footer_phone}</span>
                </div>
              </div>
            </div>

            {/* Middle (4/12): Quick Directory Links */}
            <div className="w-full sm:w-6/12 lg:w-4/12 px-4 mb-7 sm:mb-0">
              <h3 className="text-xs font-bold uppercase tracking-widest text-accent mb-4">
                Chuyên mục &amp; Tra cứu
              </h3>
              <div className="-mx-2 flex flex-wrap text-xs">
                <ul className="w-1/2 px-2 space-y-2.5">
                  {menus
                    .filter((m) => m.is_active)
                    .map((m) => (
                      <li key={m.id}>
                        <Link
                          to={m.url}
                          className="text-white/85 hover:text-accent transition-colors"
                        >
                          {m.title}
                        </Link>
                      </li>
                    ))}
                </ul>
                <ul className="w-1/2 px-2 space-y-2.5">
                  <li>
                    <Link
                      to="/gioi-thieu/lich-su-su-doan-5"
                      className="text-white/85 hover:text-accent transition-colors"
                    >
                      Lịch sử Sư đoàn 5
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/thu-truong/huynh-viet-le-kha"
                      className="text-white/85 hover:text-accent transition-colors"
                    >
                      Thủ trưởng Sư đoàn
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/tim-kiem"
                      className="text-white/85 hover:text-accent transition-colors"
                    >
                      Tìm kiếm bài viết
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right (3/12): Logged-in User Info Card OR Guest CMS Login Card */}
            <div className="w-full sm:w-6/12 lg:w-3/12 px-4">
              {currentUser ? (
                <div className="rounded-md bg-white/10 border border-white/15 p-4">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-accent">
                    Đang đăng nhập
                  </div>
                  <div className="mt-2.5 flex items-center">
                    {currentUser.avatar_url ? (
                      <img
                        src={currentUser.avatar_url}
                        alt={currentUser.full_name}
                        className="w-10 h-10 rounded-full object-cover border border-accent/60 mr-3 flex-shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-accent text-ink font-serif text-sm font-black flex items-center justify-center mr-3 flex-shrink-0">
                        {currentUser.full_name.trim().charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-bold text-white leading-snug truncate">
                        {currentUser.rank ? `${currentUser.rank} ` : ''}
                        {currentUser.full_name}
                      </div>
                      <div className="text-[11px] text-white/75 truncate">
                        @{currentUser.username} • {ROLE_LABELS[currentUser.role]}
                      </div>
                    </div>
                  </div>
                  {currentUser.unit && (
                    <div className="mt-2 text-[11px] text-white/70 truncate">
                      {currentUser.position ? `${currentUser.position} — ` : ''}
                      {currentUser.unit}
                    </div>
                  )}
                  <div className="mt-3.5 flex items-center">
                    <Link
                      to={
                        currentUser.role === 'archive' ||
                        currentUser.role === 'archive_uploader'
                          ? '/kho-luu-tru'
                          : '/cms'
                      }
                      className="flex-1 inline-flex items-center justify-center h-8 px-3 rounded bg-accent hover:bg-accent-dark text-ink text-xs font-bold transition-colors shadow-sm mr-2"
                    >
                      <LuLayoutDashboard className="w-3.5 h-3.5 mr-1.5" />
                      <span>
                        {currentUser.role === 'archive' ||
                        currentUser.role === 'archive_uploader'
                          ? 'Kho lưu trữ'
                          : 'Vào CMS'}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="inline-flex items-center justify-center h-8 px-3 rounded bg-white/15 hover:bg-[#B91C1C] text-white text-xs font-semibold transition-colors"
                      title="Đăng xuất"
                    >
                      <LuLogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-md bg-white/10 border border-white/15 p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-white">
                    Đăng nhập hệ thống
                  </div>
                  <p className="mt-1.5 text-[11.5px] text-white/75 leading-relaxed">
                    Dành cho Ban Biên tập, Cộng tác viên, Quản trị viên và Tài khoản lưu trữ đơn vị trên mạng nội bộ.
                  </p>
                  <Link
                    to="/cms/login"
                    className="mt-4 w-full inline-flex items-center justify-center h-9 px-4 rounded bg-accent hover:bg-accent-dark text-ink text-xs font-bold transition-colors shadow-sm"
                  >
                    <LuLock className="w-3.5 h-3.5 mr-1.5" />
                    <span>Đăng nhập nội bộ</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="relative z-10 bg-black/25 border-t border-white/10">
          <div className="portal-container mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-white/70">
            <span>
              &copy; {new Date().getFullYear()} {settings.site_title}. Lưu hành nội bộ trên mạng truyền số liệu quân sự.
            </span>
            <span className="mt-1 sm:mt-0">
              {settings.unit_name} - {settings.unit_subname}
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Back-to-Top Button */}
      <BackToTopButton />
    </div>
  );
};
