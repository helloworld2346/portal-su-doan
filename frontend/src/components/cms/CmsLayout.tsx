import React, { useState } from "react";
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LuArchive,
  LuBell,
  LuBookOpen,
  LuChevronRight,
  LuExternalLink,
  LuFileText,
  LuFolder,
  LuHistory,
  LuImage,
  LuLayoutDashboard,
  LuLink2,
  LuLogOut,
  LuMenu,
  LuSettings,
  LuShield,
  LuUser,
  LuUsers,
  LuVideo,
} from "react-icons/lu";
import { useAppStore } from "../../context/AppStoreContext";
import { USE_MOCK_API } from "../../api";
import { UserRole } from "../../types";
import { QUAN_HIEU_DATA_URI } from "../../assets/placeholders";

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
  exact?: boolean;
  group: "editorial" | "portal" | "system";
}

const ROLE_LABELS: Record<
  UserRole,
  { name: string; short: string; badgeClass: string }
> = {
  admin: {
    name: "Quản trị viên",
    short: "Admin",
    badgeClass: "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]",
  },
  editor: {
    name: "Biên tập viên",
    short: "Biên tập",
    badgeClass: "bg-[#E6F4F9] text-[#186885] border border-[#BAE0EE]",
  },
  contributor: {
    name: "Cộng tác viên",
    short: "CTV",
    badgeClass: "bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]",
  },
  archive: {
    name: "Lưu trữ đơn vị",
    short: "Lưu trữ",
    badgeClass: "bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]",
  },
  archive_uploader: {
    name: "Tải lên chờ duyệt",
    short: "Tải lên",
    badgeClass: "bg-[#E0F2FE] text-[#075985] border border-[#BAE6FD]",
  },
};

const GROUP_TITLES: Record<"editorial" | "portal" | "system", string> = {
  editorial: "Tòa soạn & Xuất bản",
  portal: "Cấu trúc Cổng thông tin",
  system: "Hệ thống & Cá nhân",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return (parts[0] || "CB").slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const CmsLayout: React.FC = () => {
  const { currentUser, settings, articles, logout, loginAsRole } =
    useAppStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [logoSrc, setLogoSrc] = useState("/logo-su-doan-5.png");

  if (!currentUser) {
    return <Navigate to="/cms/login" replace />;
  }
  if (
    currentUser.role === "archive" ||
    currentUser.role === "archive_uploader"
  ) {
    return <Navigate to="/kho-luu-tru" replace />;
  }

  const pendingCount = articles.filter((a) => a.status === "pending").length;

  const navItems: NavItem[] = [
    {
      to: "/cms",
      label: "Tổng quan & Thống kê",
      icon: <LuLayoutDashboard className="w-4 h-4" />,
      roles: ["admin", "editor", "contributor"],
      exact: true,
      group: "editorial",
    },
    {
      to: "/cms/articles",
      label: "Quản lý Bài viết",
      icon: <LuFileText className="w-4 h-4" />,
      roles: ["admin", "editor", "contributor"],
      group: "editorial",
    },
    {
      to: "/cms/notices",
      label: "Thông báo nội bộ",
      icon: <LuBell className="w-4 h-4" />,
      roles: ["admin", "editor"],
      group: "editorial",
    },
    {
      to: "/cms/media",
      label: "Đa phương tiện",
      icon: <LuVideo className="w-4 h-4" />,
      roles: ["admin", "editor"],
      group: "editorial",
    },
    {
      to: "/kho-luu-tru",
      label: "Kho lưu trữ trực tuyến",
      icon: <LuArchive className="w-4 h-4" />,
      roles: ["admin", "editor"],
      group: "editorial",
    },
    {
      to: "/cms/menus",
      label: "Menu / Navbar 2 cấp",
      icon: <LuMenu className="w-4 h-4" />,
      roles: ["admin"],
      group: "portal",
    },
    {
      to: "/cms/links",
      label: "Trang liên kết nội bộ",
      icon: <LuLink2 className="w-4 h-4" />,
      roles: ["admin"],
      group: "portal",
    },
    {
      to: "/cms/categories",
      label: "Chuyên mục tin tức",
      icon: <LuFolder className="w-4 h-4" />,
      roles: ["admin"],
      group: "portal",
    },
    {
      to: "/cms/leadership",
      label: "Thủ trưởng & Cơ cấu",
      icon: <LuShield className="w-4 h-4" />,
      roles: ["admin", "editor"],
      group: "portal",
    },
    {
      to: "/cms/history",
      label: "Lịch sử đơn vị",
      icon: <LuBookOpen className="w-4 h-4" />,
      roles: ["admin", "editor"],
      group: "portal",
    },
    {
      to: "/cms/banners",
      label: "Quản lý Banner",
      icon: <LuImage className="w-4 h-4" />,
      roles: ["admin", "editor"],
      group: "portal",
    },
    {
      to: "/cms/users",
      label: "Người dùng & Phân quyền",
      icon: <LuUsers className="w-4 h-4" />,
      roles: ["admin"],
      group: "system",
    },
    {
      to: "/cms/audit-logs",
      label: "Nhật ký hệ thống",
      icon: <LuHistory className="w-4 h-4" />,
      roles: ["admin"],
      group: "system",
    },
    {
      to: "/cms/settings",
      label: "Cấu hình & Khẩu hiệu",
      icon: <LuSettings className="w-4 h-4" />,
      roles: ["admin", "editor"],
      group: "system",
    },
    {
      to: "/cms/profile",
      label: "Hồ sơ tài khoản",
      icon: <LuUser className="w-4 h-4" />,
      roles: ["admin", "editor", "contributor"],
      group: "system",
    },
  ];

  const allowedNav = navItems.filter((item) =>
    item.roles.includes(currentUser.role),
  );
  const currentNav =
    allowedNav.find((item) =>
      item.exact
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to),
    ) || allowedNav[0];
  const roleInfo = ROLE_LABELS[currentUser.role];

  const handleLogout = () => {
    logout();
    navigate("/cms/login");
  };

  const groups: Array<"editorial" | "portal" | "system"> = [
    "editorial",
    "portal",
    "system",
  ];

  return (
    <div className="h-screen overflow-hidden flex bg-[#F4F7F9] text-ink">
      {/* Locked-Height Modern Sidebar with Authoritative Subtle Backdrop */}
      <aside
        className="relative w-64 h-full flex-shrink-0 border-r border-slate-200/80 flex flex-col overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, #F8FBFD 0%, #EEF6FA 52%, #E6F1F7 100%)",
        }}
      >
        <img
          src="/login-bg-dongson.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -left-24 bottom-12 w-80 max-w-none opacity-[0.06]"
        />
        {/* Brand Header */}
        <div className="relative z-10 h-16 px-4 border-b border-slate-200/70 bg-white/70 flex items-center flex-shrink-0">
          <div className="w-9 h-9 rounded-md bg-[#F0F7FA] border border-primary/20 flex items-center justify-center mr-3 flex-shrink-0">
            <img
              src={logoSrc}
              onError={() => setLogoSrc(QUAN_HIEU_DATA_URI)}
              alt={settings.unit_name}
              className="w-7 h-7 object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center">
              <span className="font-serif text-[14px] font-bold text-ink truncate">
                {settings.unit_name}
              </span>
              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-primary/10 text-primary-dark text-[9.5px] font-extrabold uppercase tracking-wider flex-shrink-0">
                CMS
              </span>
            </div>
            <div className="text-[11px] text-ink-muted truncate">
              Cổng thông tin điện tử
            </div>
          </div>
        </div>

        {/* Independent Scrollable Nav */}
        <nav
          aria-label="Menu quản trị CMS"
          className="relative z-10 flex-1 min-h-0 px-3 py-4 overflow-y-auto space-y-5"
        >
          {groups.map((grp) => {
            const items = allowedNav.filter((i) => i.group === grp);
            if (items.length === 0) return null;
            return (
              <div key={grp}>
                <div className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  {GROUP_TITLES[grp]}
                </div>
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const active = item.exact
                      ? location.pathname === item.to
                      : location.pathname.startsWith(item.to);
                    const showPendingBadge =
                      item.to === "/cms/articles" &&
                      currentUser.role !== "contributor" &&
                      pendingCount > 0;
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          className={`flex items-center justify-between px-3 py-2 rounded-md text-[13px] transition-colors ${
                            active
                              ? "bg-[#EBF6FA] text-primary-dark font-bold"
                              : "text-slate-600 font-medium hover:bg-slate-50 hover:text-ink"
                          }`}
                        >
                          <span className="flex items-center min-w-0">
                            <span
                              className={`mr-2.5 flex-shrink-0 ${
                                active ? "text-primary" : "text-slate-400"
                              }`}
                            >
                              {item.icon}
                            </span>
                            <span className="truncate">{item.label}</span>
                          </span>
                          {showPendingBadge && (
                            <span className="ml-2 px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] text-[10px] font-extrabold tabular-nums">
                              {pendingCount}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Pinned Bottom User Profile Card + Quick Actions */}
        <div className="relative z-10 p-3 border-t border-slate-200/70 bg-white/80 flex-shrink-0">
          <Link
            to="/cms/profile"
            className="flex items-center p-2 mb-2 rounded-md hover:bg-white border border-transparent hover:border-slate-200/80 transition-colors"
            title="Xem & chỉnh sửa hồ sơ cá nhân"
          >
            {currentUser.avatar_url ? (
              <img
                src={currentUser.avatar_url}
                alt={currentUser.full_name}
                className="w-9 h-9 rounded-full object-cover mr-2.5 flex-shrink-0 border border-primary/20"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-[#E6F4F9] text-primary-dark font-bold text-xs flex items-center justify-center mr-2.5 flex-shrink-0">
                {getInitials(currentUser.full_name)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-ink truncate">
                {currentUser.rank ? `${currentUser.rank} ` : ""}
                {currentUser.full_name}
              </div>
              <div className="text-[10.5px] text-ink-muted truncate">
                {currentUser.position || currentUser.unit}
              </div>
            </div>
          </Link>

          <div className="-mx-1 flex">
            <div className="w-7/12 px-1">
              <Link
                to="/"
                className="flex items-center justify-center w-full py-1.5 px-2 rounded border border-slate-200 bg-white hover:border-primary hover:text-primary-dark text-[11.5px] font-semibold text-slate-700 transition-colors"
              >
                <LuExternalLink className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" />
                <span className="truncate">Xem Portal</span>
              </Link>
            </div>
            <div className="w-5/12 px-1">
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center w-full py-1.5 px-2 rounded border border-slate-200 bg-white hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#991B1B] text-[11.5px] font-semibold text-slate-600 transition-colors"
                title="Đăng xuất"
              >
                <LuLogOut className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
                <span>Thoát</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Main Area (Locked Height, Independent Scrollable Body) */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        {/* Clean Topbar */}
        <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center min-w-0">
            <span className="text-xs font-semibold text-ink-muted hidden sm:inline">
              CMS
            </span>
            <LuChevronRight className="w-3.5 h-3.5 text-ink-muted mx-1.5 hidden sm:inline" />
            <span className="text-sm font-bold text-ink truncate mr-3">
              {currentNav?.label || "Tổng quan"}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold flex-shrink-0 ${roleInfo.badgeClass}`}
            >
              {roleInfo.name}
            </span>
          </div>

          <div className="flex items-center text-xs flex-shrink-0">
            {USE_MOCK_API && (
              <>
                <span className="text-[11px] font-semibold text-ink-muted mr-2 hidden lg:inline">
                  Vai trò thử nghiệm:
                </span>
                <div className="inline-flex bg-[#F1F5F9] p-0.5 rounded border border-slate-200/80 mr-3">
                  {(["admin", "editor", "contributor"] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        loginAsRole(r);
                        navigate("/cms");
                      }}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors ${
                        currentUser.role === r
                          ? "bg-white text-primary-dark shadow-sm"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {ROLE_LABELS[r].short}
                    </button>
                  ))}
                </div>
              </>
            )}

            <Link
              to="/cms/profile"
              className="inline-flex items-center text-xs font-semibold text-ink hover:text-primary-dark transition-colors"
              title="Hồ sơ tài khoản"
            >
              {currentUser.avatar_url ? (
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.full_name}
                  className="w-8 h-8 rounded-full object-cover border border-primary/25"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#E6F4F9] text-primary-dark font-bold text-[11px] flex items-center justify-center border border-primary/20">
                  {getInitials(currentUser.full_name)}
                </div>
              )}
            </Link>
          </div>
        </header>

        {/* Independent Scrollable Workspace */}
        <main className="flex-1 min-h-0 p-6 overflow-y-auto">
          <div className="max-w-[1360px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
