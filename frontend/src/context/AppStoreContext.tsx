import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Article,
  Category,
  HomeData,
  InternalLink,
  MediaItem,
  MenuItem,
  SiteSettings,
  UnitHistoryProfile,
  User,
  UserRole,
} from '../types';
import {
  MOCK_ALL_ARTICLES,
  MOCK_CATEGORIES,
  MOCK_HOME_DATA,
} from '../data/mockData';
import { UNIT_HISTORY_PROFILES } from '../data/mockUnitIntroData';
import {
  AUTH_TOKEN_STORAGE_KEY,
  USE_MOCK_API,
  VisitorStatsSummary,
  authApi,
  portalApi,
} from '../api';

const SESSION_STORAGE_KEY = 'portal_su_doan_cms_user';

export const MOCK_CMS_USERS: User[] = [
  {
    id: 1,
    username: 'admin',
    full_name: 'Nguyễn Văn An',
    rank: 'Thượng tá',
    position: 'Trưởng ban Công nghệ thông tin',
    unit: 'Phòng Tham mưu — Sư đoàn 5',
    phone: '0982 115 204',
    avatar_url: '',
    role: 'admin',
    is_active: true,
    created_at: '2026-01-05T08:00:00+07:00',
  },
  {
    id: 2,
    username: 'bientap',
    full_name: 'Lê Minh Tuấn',
    rank: 'Thiếu tá',
    position: 'Trợ lý Tuyên huấn — Biên tập viên',
    unit: 'Phòng Chính trị — Sư đoàn 5',
    phone: '0976 340 812',
    avatar_url: '',
    role: 'editor',
    is_active: true,
    created_at: '2026-01-10T08:30:00+07:00',
  },
  {
    id: 3,
    username: 'congtacvien',
    full_name: 'Trần Hoàng Nam',
    rank: 'Thượng úy',
    position: 'Trợ lý Chính trị — Cộng tác viên',
    unit: 'Trung đoàn Bộ binh 4',
    phone: '0964 512 908',
    avatar_url: '',
    role: 'contributor',
    is_active: true,
    created_at: '2026-02-01T09:00:00+07:00',
  },
  {
    id: 4,
    username: 'ctv_e271',
    full_name: 'Phạm Quốc Khánh',
    rank: 'Đại úy',
    position: 'Chính trị viên Tiểu đoàn',
    unit: 'Trung đoàn Bộ binh 271',
    phone: '0918 722 431',
    avatar_url: '',
    role: 'contributor',
    is_active: true,
    created_at: '2026-02-15T10:00:00+07:00',
  },
];

// Add a few realistic draft / pending / rejected articles so the 3-role workflow is immediately testable
const INITIAL_WORKFLOW_ARTICLES: Article[] = [
  {
    id: 901,
    title: 'Trung đoàn 4 tổ chức Hội thao sáng kiến cải tiến mô hình học cụ huấn luyện năm 2027',
    slug: 'trung-doan-4-hoi-thao-sang-kien-mo-hinh-hoc-cu-2027',
    sapo: 'Hội thao quy tụ 24 sáng kiến kỹ thuật có tính ứng dụng cao trên thao trường, góp phần nâng cao chất lượng huấn luyện chiến đấu.',
    content: '<p><strong>Hội thao quy tụ 24 sáng kiến kỹ thuật có tính ứng dụng cao trên thao trường.</strong></p><p>Các mô hình học cụ đều được nghiên cứu, chế tạo từ vật liệu sẵn có tại đơn vị, dễ thao tác và bảo đảm an toàn tuyệt đối trong huấn luyện.</p>',
    thumbnail_url: 'https://baoquankhu7.vn/Upload/tin-tuc/2026/11/27/thumb/IMG_7709_20261127154207670_8fc37584.jpg.webp',
    category_id: 1,
    category_name: 'Tin tức Quân khu & Sư đoàn',
    category_slug: 'tin-tuc-quan-khu-su-doan',
    author_id: 3,
    author_name: 'Thượng úy Trần Hoàng Nam',
    status: 'pending',
    reject_reason: '',
    is_featured: false,
    featured_rank: 0,
    is_commander: false,
    is_notice: false,
    is_page: false,
    view_count: 0,
    published_at: '2026-12-12T08:00:00+07:00',
    created_at: '2026-12-12T07:45:00+07:00',
    updated_at: '2026-12-12T08:00:00+07:00',
  },
  {
    id: 902,
    title: 'Bản nháp: Kế hoạch giao lưu thể thao chào mừng kỷ niệm 61 năm Ngày truyền thống',
    slug: 'ban-nhap-ke-hoach-giao-luu-the-thao-61-nam',
    sapo: 'Dự kiến tổ chức giải bóng chuyền, cầu lông và kéo co giữa các cơ quan, đơn vị trong toàn Sư đoàn.',
    content: '<p>Nội dung đang được tổng hợp và hoàn thiện lịch thi đấu chi tiết.</p>',
    thumbnail_url: 'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/IMG_7211_20261210081448092_ca13a253.JPG.webp',
    category_id: 1,
    category_name: 'Tin tức Quân khu & Sư đoàn',
    category_slug: 'tin-tuc-quan-khu-su-doan',
    author_id: 3,
    author_name: 'Thượng úy Trần Hoàng Nam',
    status: 'draft',
    reject_reason: '',
    is_featured: false,
    featured_rank: 0,
    is_commander: false,
    is_notice: false,
    is_page: false,
    view_count: 0,
    published_at: '2026-12-12T07:20:00+07:00',
    created_at: '2026-12-12T07:20:00+07:00',
    updated_at: '2026-12-12T07:20:00+07:00',
  },
  {
    id: 903,
    title: 'Ghi nhận không khí tăng gia sản xuất vụ Đông Xuân tại Tiểu đoàn 17',
    slug: 'ghi-nhan-tang-gia-san-xuat-tieu-doan-17',
    sapo: 'Cán bộ, chiến sĩ Tiểu đoàn 17 tích cực chăm sóc vườn rau sạch bảo đảm nguồn thực phẩm tại chỗ.',
    content: '<p>Vườn tăng gia của Tiểu đoàn 17 đạt năng suất cao, góp phần cải thiện đời sống bộ đội.</p>',
    thumbnail_url: 'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/6/thumb/IMG_6606_20261206143756537_162af7f4.JPG.webp',
    category_id: 1,
    category_name: 'Tin tức Quân khu & Sư đoàn',
    category_slug: 'tin-tuc-quan-khu-su-doan',
    author_id: 3,
    author_name: 'Thượng úy Trần Hoàng Nam',
    status: 'rejected',
    reject_reason: 'Đề nghị bổ sung thêm số liệu cụ thể về sản lượng rau xanh và chú thích ảnh rõ ràng hơn.',
    is_featured: false,
    featured_rank: 0,
    is_commander: false,
    is_notice: false,
    is_page: false,
    view_count: 0,
    published_at: '2026-12-11T16:30:00+07:00',
    created_at: '2026-12-11T15:00:00+07:00',
    updated_at: '2026-12-11T16:30:00+07:00',
  },
];

interface AppStoreValue {
  // Auth
  currentUser: User | null;
  loginDemo: (username: string) => User | null;
  loginWithCredentials: (username: string, password: string) => Promise<User>;
  loginAsRole: (role: UserRole) => User;
  updateCurrentUserProfile: (
    patch: Pick<User, 'full_name' | 'rank' | 'position' | 'unit' | 'phone' | 'avatar_url'>
  ) => Promise<void>;
  logout: () => void;

  // Live Portal + CMS Data
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  menus: MenuItem[];
  setMenus: React.Dispatch<React.SetStateAction<MenuItem[]>>;
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  articles: Article[];
  setArticles: React.Dispatch<React.SetStateAction<Article[]>>;
  mediaItems: MediaItem[];
  setMediaItems: React.Dispatch<React.SetStateAction<MediaItem[]>>;
  internalLinks: InternalLink[];
  setInternalLinks: React.Dispatch<React.SetStateAction<InternalLink[]>>;
  unitHistories: UnitHistoryProfile[];
  setUnitHistories: React.Dispatch<React.SetStateAction<UnitHistoryProfile[]>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;

  // Computed HomeData & VisitorStats for Portal
  homeData: HomeData;
  visitorStats: VisitorStatsSummary;
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = window.localStorage.getItem(SESSION_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as User) : null;
    } catch {
      return null;
    }
  });

  const [settings, setSettings] = useState<SiteSettings>(MOCK_HOME_DATA.settings);
  const [menus, setMenus] = useState<MenuItem[]>(MOCK_HOME_DATA.menus);
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [articles, setArticles] = useState<Article[]>(() => [
    ...INITIAL_WORKFLOW_ARTICLES,
    ...MOCK_ALL_ARTICLES,
  ]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(
    MOCK_HOME_DATA.media_items
  );
  const [internalLinks, setInternalLinks] = useState<InternalLink[]>(
    MOCK_HOME_DATA.internal_links
  );
  const [unitHistories, setUnitHistories] = useState<UnitHistoryProfile[]>(
    UNIT_HISTORY_PROFILES
  );
  const [users, setUsers] = useState<User[]>(MOCK_CMS_USERS);
  const [remoteHomeData, setRemoteHomeData] = useState<HomeData | null>(null);
  const [visitorStats, setVisitorStats] = useState<VisitorStatsSummary>({
    total: 1284560,
    last30Days: 34920,
    last7Days: 8640,
    today: 1286,
  });

  // When running against real Go backend (VITE_USE_MOCK_API=false), hydrate Auth session & Public API
  useEffect(() => {
    if (USE_MOCK_API) return;
    let active = true;

    const existingToken = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (existingToken) {
      authApi
        .getMe()
        .then((me) => {
          if (!active) return;
          setCurrentUser(me);
          window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(me));
        })
        .catch(() => {
          if (!active) return;
          setCurrentUser(null);
          window.localStorage.removeItem(SESSION_STORAGE_KEY);
          window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        });
    }

    portalApi
      .getHomeData()
      .then((data) => {
        if (!active) return;
        setRemoteHomeData(data);
        setSettings(data.settings);
        setMenus(data.menus);
        setInternalLinks(data.internal_links);
        setMediaItems(data.media_items);
      })
      .catch(() => {
        // Keep fallback state if backend is offline
      });

    portalApi
      .getCategories()
      .then((cats) => {
        if (active && cats.length > 0) setCategories(cats);
      })
      .catch(() => {});

    portalApi
      .getUnitHistories()
      .then((histories) => {
        if (active && histories.length > 0) setUnitHistories(histories);
      })
      .catch(() => {});

    const hitKey = 'portal_su_doan_visit_hit_recorded';
    const recordAndLoadStats = async () => {
      try {
        if (!window.sessionStorage.getItem(hitKey)) {
          await portalApi.recordVisitHit();
          window.sessionStorage.setItem(hitKey, '1');
        }
        const summary = await portalApi.getStatsSummary();
        if (active) setVisitorStats(summary);
      } catch {
        // Ignore if backend is offline
      }
    };
    recordAndLoadStats();

    return () => {
      active = false;
    };
  }, []);

  const persistUser = (user: User | null, token?: string) => {
    setCurrentUser(user);
    if (user) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      if (token) {
        window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
      } else if (USE_MOCK_API) {
        window.localStorage.setItem(
          AUTH_TOKEN_STORAGE_KEY,
          `demo-jwt-${user.role}-${user.id}`
        );
      }
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    }
  };

  const loginDemo = (username: string): User | null => {
    const found = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.is_active
    );
    if (!found) return null;
    persistUser(found);
    return found;
  };

  const loginWithCredentials = async (
    username: string,
    password: string
  ): Promise<User> => {
    const session = await authApi.login({
      username: username.trim(),
      password,
    });
    persistUser(session.user, session.token);
    return session.user;
  };

  const loginAsRole = (role: UserRole): User => {
    const found = users.find((u) => u.role === role && u.is_active) || users[0];
    persistUser(found);
    return found;
  };

  const logout = () => {
    persistUser(null);
  };

  const updateCurrentUserProfile = async (
    patch: Pick<User, 'full_name' | 'rank' | 'position' | 'unit' | 'phone' | 'avatar_url'>
  ) => {
    if (!currentUser) return;
    if (!USE_MOCK_API) {
      const updated = await authApi.updateProfile(patch);
      setCurrentUser(updated);
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated));
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      return;
    }
    const updated: User = { ...currentUser, ...patch };
    persistUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  // Build live HomeData from current store state (only published articles appear on Portal!)
  const publishedArticles = articles.filter((a) => a.status === 'published');
  const featuredArticles = publishedArticles
    .filter((a) => a.is_featured)
    .sort((a, b) => a.featured_rank - b.featured_rank);
  const latestArticles = publishedArticles
    .filter((a) => !a.is_notice && !a.is_commander)
    .slice()
    .sort((a, b) => b.published_at.localeCompare(a.published_at))
    .slice(0, 5);
  const notices = publishedArticles.filter((a) => a.is_notice).slice(0, 4);
  const mostViewed = publishedArticles
    .slice()
    .sort((a, b) => b.view_count - a.view_count)
    .slice(0, 5);

  const homeData: HomeData =
    !USE_MOCK_API && remoteHomeData
      ? {
          ...remoteHomeData,
          settings,
          menus,
          internal_links: internalLinks,
          media_items: mediaItems,
        }
      : {
          settings,
          menus,
          internal_links: internalLinks,
          featured_articles:
            featuredArticles.length > 0
              ? featuredArticles
              : MOCK_HOME_DATA.featured_articles,
          commander_articles: MOCK_HOME_DATA.commander_articles,
          latest_articles:
            latestArticles.length > 0
              ? latestArticles
              : MOCK_HOME_DATA.latest_articles,
          media_items: mediaItems,
          home_categories: MOCK_HOME_DATA.home_categories.map((group) => {
            const dynamicInCat = publishedArticles.filter(
              (a) => a.category_slug === group.category.slug && !a.is_notice
            );
            return {
              category: group.category,
              articles: dynamicInCat.length > 0 ? dynamicInCat : group.articles,
            };
          }),
          notices: notices.length > 0 ? notices : MOCK_HOME_DATA.notices,
          most_viewed:
            mostViewed.length > 0 ? mostViewed : MOCK_HOME_DATA.most_viewed,
        };

  return (
    <AppStoreContext.Provider
      value={{
        currentUser,
        loginDemo,
        loginWithCredentials,
        loginAsRole,
        updateCurrentUserProfile,
        logout,
        settings,
        setSettings,
        menus,
        setMenus,
        categories,
        setCategories,
        articles,
        setArticles,
        mediaItems,
        setMediaItems,
        internalLinks,
        setInternalLinks,
        unitHistories,
        setUnitHistories,
        users,
        setUsers,
        homeData,
        visitorStats,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export function useAppStore(): AppStoreValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }
  return ctx;
}
