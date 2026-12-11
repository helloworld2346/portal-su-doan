import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LuCalendar,
  LuChevronDown,
  LuFolder,
  LuMenu,
  LuRotateCcw,
  LuSearch,
  LuX,
} from 'react-icons/lu';
import { MenuItem, SiteSettings } from '../../types';
import { QUAN_HIEU_DATA_URI } from '../../assets/placeholders';

interface StickyNavbarProps {
  settings: SiteSettings;
  menus: MenuItem[];
}

export const StickyNavbar: React.FC<StickyNavbarProps> = ({ settings, menus }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [isSticky, setIsSticky] = useState(false);
  const [logoSrc, setLogoSrc] = useState('/logo-su-doan-5.png');
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [megaOpen, setMegaOpen] = useState(false);

  // Integrated search & advanced filter popover state
  const [searchOpen, setSearchOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const navRef = useRef<HTMLElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  // Detect when user scrolls past Hero Banner so Navbar enters sticky mode
  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 140);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Extract selectable categories from active 2-level menus
  const categoryOptions = useMemo(() => {
    const options: Array<{ slug: string; label: string }> = [];
    menus
      .filter((m) => m.is_active)
      .forEach((parent) => {
        if (parent.children && parent.children.length > 0) {
          parent.children
            .filter((c) => c.is_active && c.target_type === 'category')
            .forEach((child) => {
              options.push({
                slug: child.target_slug,
                label: child.title,
              });
            });
        }
      });
    return options;
  }, [menus]);

  const hasActiveFilters = Boolean(selectedCategory || fromDate || toDate);

  // Close menus/popovers on route change
  useEffect(() => {
    setOpenMenuId(null);
    setMegaOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  // Close on outside click or Escape key
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (navRef.current && !navRef.current.contains(target)) {
        setOpenMenuId(null);
        setMegaOpen(false);
        setSearchOpen(false);
      } else if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
        setMegaOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const trimmed = keyword.trim();
    if (trimmed) params.set('q', trimmed);
    if (selectedCategory) params.set('category', selectedCategory);
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);

    if (!trimmed && !selectedCategory && !fromDate && !toDate) {
      setSearchOpen(true);
      return;
    }

    setSearchOpen(false);
    setMegaOpen(false);
    navigate(`/tim-kiem?${params.toString()}`);
  };

  const handleResetFilters = () => {
    setKeyword('');
    setSelectedCategory('');
    setFromDate('');
    setToDate('');
  };

  const isMenuActive = (item: MenuItem): boolean => {
    if (location.pathname === item.url) return true;
    if (item.children && item.children.some((child) => location.pathname === child.url)) {
      return true;
    }
    return false;
  };

  const activeMenus = menus
    .filter((m) => m.is_active)
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order);

  const isHomeActive = location.pathname === '/';

  return (
    <nav
      ref={navRef}
      aria-label="Điều hướng chính"
      className={`sticky top-0 z-40 bg-primary transition-shadow duration-200 ${
        isSticky ? 'shadow-md' : 'shadow-sm'
      }`}
    >
      <div className="max-w-[1180px] mx-auto px-4">
        <div className="h-[52px] flex items-center justify-center">
          <div className="flex items-center h-[52px]">
            {/* Hamburger button */}
            <button
              type="button"
              onClick={() => {
                setMegaOpen((prev) => !prev);
                setOpenMenuId(null);
                setSearchOpen(false);
              }}
              aria-label={megaOpen ? 'Đóng danh mục chuyên mục' : 'Mở toàn bộ chuyên mục'}
              aria-expanded={megaOpen}
              className={`h-9 w-9 rounded-md flex items-center justify-center transition-colors mr-1.5 flex-shrink-0 ${
                megaOpen
                  ? 'bg-primary-dark text-accent'
                  : 'text-white hover:text-accent hover:bg-white/10'
              }`}
            >
              {megaOpen ? <LuX className="w-5 h-5" /> : <LuMenu className="w-5 h-5" />}
            </button>

            {/* Sticky Brand (Logo + Sư đoàn 5) — scales from small to full & slides left-to-right out of Hamburger */}
            <Link
              to="/"
              tabIndex={isSticky ? 0 : -1}
              aria-hidden={!isSticky}
              className={`sticky-brand-reveal flex items-center flex-shrink-0 group ${
                isSticky ? 'is-visible' : ''
              }`}
            >
              <img
                src={logoSrc}
                onError={() => setLogoSrc(QUAN_HIEU_DATA_URI)}
                alt={settings.unit_name}
                className="w-9 h-9 object-contain mr-2.5 flex-shrink-0"
              />
              <span className="font-serif text-[16px] font-black tracking-tight text-white group-hover:text-accent transition-colors whitespace-nowrap">
                {settings.unit_name}
              </span>
            </Link>

            {/* Centered Navigation Tabs */}
            <ul className="hidden lg:flex items-stretch h-[52px]">
              {/* Trang chủ tab */}
              <li className="flex items-stretch flex-shrink-0">
                <Link
                  to="/"
                  className={`nav-tab-item h-[52px] px-3.5 flex items-center text-[13px] font-bold uppercase tracking-wide whitespace-nowrap ${
                    isHomeActive ? 'is-active' : ''
                  }`}
                >
                  <span>Trang chủ</span>
                </Link>
              </li>

              {/* Dynamic 2-level Parent Tabs */}
              {activeMenus.map((menu) => {
                const children = (menu.children || [])
                  .filter((c) => c.is_active)
                  .slice()
                  .sort((a, b) => a.sort_order - b.sort_order);
                const hasChildren = children.length > 0;
                const isOpen = openMenuId === menu.id && !megaOpen;
                const active = isMenuActive(menu);

                return (
                  <li
                    key={menu.id}
                    className="relative flex items-stretch flex-shrink-0"
                    onMouseEnter={() => {
                      if (hasChildren && !megaOpen) {
                        setOpenMenuId(menu.id);
                        setSearchOpen(false);
                      }
                    }}
                    onMouseLeave={() => {
                      if (hasChildren) setOpenMenuId(null);
                    }}
                  >
                    <div
                      className={`nav-tab-item flex items-center h-[52px] ${
                        active || isOpen ? 'is-active' : ''
                      }`}
                    >
                      <Link
                        to={menu.url}
                        className={`h-[52px] pl-3.5 flex items-center text-[13px] font-bold uppercase tracking-wide whitespace-nowrap ${
                          hasChildren ? 'pr-1' : 'pr-3.5'
                        }`}
                      >
                        <span>{menu.title}</span>
                      </Link>
                      {hasChildren && (
                        <button
                          type="button"
                          aria-label={`Mở menu con ${menu.title}`}
                          aria-expanded={isOpen}
                          onClick={() => {
                            setMegaOpen(false);
                            setSearchOpen(false);
                            setOpenMenuId(isOpen ? null : menu.id);
                          }}
                          className="h-[52px] pr-3 pl-0.5 flex items-center"
                        >
                          <LuChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isOpen ? 'transform rotate-180' : ''
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    {/* Clean Modern Floating Dropdown (no colored top/left bars) */}
                    {hasChildren && isOpen && (
                      <div className="dropdown-panel absolute left-0 top-full pt-1.5 min-w-[280px] z-50">
                        <div className="bg-white rounded-xl dropdown-shadow border border-border-subtle/75 p-2">
                          <ul>
                            {children.map((child) => {
                              const childActive = location.pathname === child.url;
                              return (
                                <li key={child.id} className="mb-0.5 last:mb-0">
                                  <Link
                                    to={child.url}
                                    onClick={() => setOpenMenuId(null)}
                                    className={`block px-3.5 py-2.5 rounded-lg text-[13.5px] leading-snug transition-colors ${
                                      childActive
                                        ? 'bg-primary/10 text-primary-dark font-semibold'
                                        : 'text-ink font-medium hover:bg-page-bg hover:text-primary-dark'
                                    }`}
                                  >
                                    {child.title}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Search Control: Input when at top, collapses to single Search Icon when sticky */}
            <div ref={searchBoxRef} className="relative ml-3.5 flex-shrink-0">
              {isSticky ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchOpen((prev) => !prev);
                    setOpenMenuId(null);
                    setMegaOpen(false);
                  }}
                  aria-label="Mở tìm kiếm bài viết"
                  aria-expanded={searchOpen}
                  className={`h-9 w-9 rounded-md flex items-center justify-center transition-colors ${
                    searchOpen || hasActiveFilters
                      ? 'bg-primary-dark text-accent'
                      : 'text-white hover:text-accent hover:bg-white/10'
                  }`}
                >
                  <LuSearch className="w-[18px] h-[18px]" />
                </button>
              ) : (
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <button
                    type="submit"
                    aria-label="Tìm kiếm bài viết"
                    className="absolute left-0 top-0 h-8 w-8 flex items-center justify-center text-ink-muted hover:text-primary-dark transition-colors"
                  >
                    <LuSearch className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    value={keyword}
                    onFocus={() => {
                      setSearchOpen(true);
                      setOpenMenuId(null);
                      setMegaOpen(false);
                    }}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Tìm kiếm bài viết..."
                    aria-label="Tìm kiếm bài viết"
                    className="w-48 xl:w-56 h-8 pl-8 pr-3 text-xs text-ink placeholder-ink-muted/75 bg-white rounded-md border border-white/50 focus:border-accent focus:outline-none shadow-sm transition-colors"
                  />
                </form>
              )}

              {/* Clean Floating Advanced Search Popover (kept mounted for instant 60fps open/close) */}
              <div
                aria-hidden={!searchOpen}
                className={`search-popover absolute right-0 top-full pt-2 w-[348px] z-50 ${
                  searchOpen ? 'is-open' : ''
                }`}
              >
                <form
                  onSubmit={handleSearchSubmit}
                  className="bg-white rounded-xl dropdown-shadow border border-border-subtle/75 p-4 text-ink"
                >
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-border-subtle/70">
                    <span className="text-[13px] font-bold text-ink">
                      Tìm kiếm nâng cao
                    </span>
                    <button
                      type="button"
                      onClick={() => setSearchOpen(false)}
                      aria-label="Đóng tìm kiếm"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-ink-muted hover:bg-page-bg hover:text-ink transition-colors"
                    >
                      <LuX className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Show keyword input inside popover when sticky (navbar input is collapsed) */}
                  {isSticky && (
                    <div className="mb-3">
                      <div className="relative">
                        <LuSearch className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-2.5 pointer-events-none" />
                        <input
                          type="text"
                          value={keyword}
                          onChange={(e) => setKeyword(e.target.value)}
                          placeholder="Nhập từ khóa tìm kiếm..."
                          className="w-full h-9 pl-8 pr-3 text-xs text-ink bg-page-bg border border-border-subtle rounded-lg focus:bg-white focus:border-primary focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Category Filter */}
                  <div className="mb-3">
                    <label
                      htmlFor="nav-search-category"
                      className="flex items-center text-[11px] font-semibold text-ink-muted mb-1.5"
                    >
                      <LuFolder className="w-3.5 h-3.5 text-primary mr-1.5" />
                      <span>Chuyên mục</span>
                    </label>
                    <select
                      id="nav-search-category"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs text-ink bg-page-bg border border-border-subtle rounded-lg focus:bg-white focus:border-primary focus:outline-none"
                    >
                      <option value="">Tất cả chuyên mục</option>
                      {categoryOptions.map((opt) => (
                        <option key={opt.slug} value={opt.slug}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date Range (From - To) */}
                  <div className="-mx-1.5 flex mb-4">
                    <div className="w-1/2 px-1.5">
                      <label
                        htmlFor="nav-search-from"
                        className="flex items-center text-[11px] font-semibold text-ink-muted mb-1.5"
                      >
                        <LuCalendar className="w-3.5 h-3.5 text-primary mr-1.5" />
                        <span>Từ ngày</span>
                      </label>
                      <input
                        id="nav-search-from"
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className="w-full h-9 px-2 text-xs text-ink bg-page-bg border border-border-subtle rounded-lg focus:bg-white focus:border-primary focus:outline-none tabular-nums"
                      />
                    </div>

                    <div className="w-1/2 px-1.5">
                      <label
                        htmlFor="nav-search-to"
                        className="flex items-center text-[11px] font-semibold text-ink-muted mb-1.5"
                      >
                        <LuCalendar className="w-3.5 h-3.5 text-primary mr-1.5" />
                        <span>Đến ngày</span>
                      </label>
                      <input
                        id="nav-search-to"
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className="w-full h-9 px-2 text-xs text-ink bg-page-bg border border-border-subtle rounded-lg focus:bg-white focus:border-primary focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between pt-3 border-t border-border-subtle/70">
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      disabled={!hasActiveFilters && !keyword}
                      className="inline-flex items-center text-xs font-medium text-ink-muted hover:text-primary-dark disabled:opacity-40 transition-colors"
                    >
                      <LuRotateCcw className="w-3.5 h-3.5 mr-1" />
                      <span>Đặt lại</span>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center h-8 px-4 text-xs font-semibold bg-primary text-white hover:bg-primary-dark rounded-lg transition-colors"
                    >
                      <LuSearch className="w-3.5 h-3.5 mr-1.5" />
                      <span>Tìm kiếm</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modern Clean Hamburger Mega-Drawer (minimalist editorial directory, zero tacky color bars) */}
      {megaOpen && (
        <div className="dropdown-panel absolute left-0 right-0 top-full bg-white dropdown-shadow border-b border-border-subtle/80 z-50">
          <div className="max-w-[1180px] mx-auto px-6 py-7">
            {/* Top header bar */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-border-subtle/70">
              <div className="flex items-center">
                <img
                  src={logoSrc}
                  onError={() => setLogoSrc(QUAN_HIEU_DATA_URI)}
                  alt={settings.unit_name}
                  className="w-12 h-12 object-contain mr-3.5"
                />
                <div>
                  <div className="text-sm font-bold text-ink leading-tight">
                    {settings.site_title}
                  </div>
                  <div className="text-[11px] text-ink-muted mt-0.5">
                    {settings.unit_subname}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setMegaOpen(false)}
                aria-label="Đóng danh mục"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-page-bg text-ink-muted hover:bg-primary/10 hover:text-primary-dark transition-colors"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>

            {/* 4-Column Clean Directory Grid */}
            <div className="-mx-4 flex flex-wrap">
              {activeMenus.map((menu) => {
                const children = (menu.children || [])
                  .filter((c) => c.is_active)
                  .slice()
                  .sort((a, b) => a.sort_order - b.sort_order);

                return (
                  <div
                    key={menu.id}
                    className="w-full sm:w-1/2 lg:w-1/4 px-4 mb-6 lg:mb-0"
                  >
                    <Link
                      to={menu.url}
                      onClick={() => setMegaOpen(false)}
                      className="inline-block mb-3 text-[13px] font-bold uppercase tracking-wider text-primary-dark hover:text-primary transition-colors"
                    >
                      {menu.title}
                    </Link>
                    <ul className="space-y-1">
                      {children.map((child) => {
                        const childActive = location.pathname === child.url;
                        return (
                          <li key={child.id}>
                            <Link
                              to={child.url}
                              onClick={() => setMegaOpen(false)}
                              className={`block px-2.5 py-2 -mx-2.5 rounded-lg text-[13.5px] leading-snug transition-colors ${
                                childActive
                                  ? 'bg-primary/10 text-primary-dark font-semibold'
                                  : 'text-ink-muted hover:bg-page-bg hover:text-ink'
                              }`}
                            >
                              {child.title}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
