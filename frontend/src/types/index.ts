export type UserRole =
  | 'admin'
  | 'editor'
  | 'contributor'
  | 'archive'
  | 'archive_uploader';

export interface User {
  id: number;
  username: string;
  full_name: string;
  rank: string;
  position: string;
  unit: string;
  phone: string;
  avatar_url: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export type MenuTargetType = 'category' | 'page' | 'url';

export interface MenuItem {
  id: number;
  parent_id: number | null;
  title: string;
  target_type: MenuTargetType;
  target_slug: string;
  url: string;
  sort_order: number;
  is_active: boolean;
  children?: MenuItem[];
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  parent_id: number | null;
  sort_order: number;
  show_on_home: boolean;
  home_layout?: 'column' | 'featured_split';
}

export type ArticleStatus = 'draft' | 'pending' | 'published' | 'rejected' | 'hidden';

export type CommanderRoleKey = 'commander' | 'commissar';

export interface CommanderProfile {
  id: number;
  slug: string;
  role_key: CommanderRoleKey;
  title: string;
  full_name: string;
  rank: string;
  birth_year: string;
  hometown: string;
  ethnicity: string;
  positions: string[];
  awards: string[];
  avatar_url: string;
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  sapo: string;
  content: string;
  thumbnail_url: string;
  category_id: number;
  category_name: string;
  category_slug: string;
  author_id: number;
  author_name: string;
  status: ArticleStatus;
  reject_reason: string;
  is_featured: boolean;
  featured_rank: number;
  is_commander: boolean;
  is_notice: boolean;
  is_page: boolean;
  view_count: number;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export type MediaType = 'video' | 'photo' | 'infographic' | 'podcast';

export interface MediaItem {
  id: number;
  title: string;
  media_type: MediaType;
  thumbnail_url: string;
  gallery_urls?: string[];
  media_url: string;
  description: string;
  duration: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface InternalLink {
  id: number;
  title: string;
  ip_address: string;
  url: string;
  unit_group: string;
  sort_order: number;
  is_active: boolean;
}

export interface DeputyCommander {
  id: number;
  title: string;
  rank: string;
  full_name: string;
  unit_note: string;
  avatar_url?: string;
}

export interface OrgUnitItem {
  id: number;
  code: string;
  name: string;
  specialty: string;
  logo_url?: string;
}

export interface OrgAgencyItem {
  id: number;
  name: string;
  role: string;
}

export interface OrgRegimentItem {
  id: number;
  name: string;
  slug: string;
  note: string;
  logo_url?: string;
}

export interface DivisionOrgStructure {
  command_label: string;
  deputies: DeputyCommander[];
  agencies: OrgAgencyItem[];
  regiments: OrgRegimentItem[];
  battalions: OrgUnitItem[];
  companies: OrgUnitItem[];
}

export type HorizontalBannerPosition =
  | 'before_multimedia'
  | 'after_multimedia'
  | 'after_band_1'
  | 'after_band_2'
  | 'after_band_3'
  | 'after_band_4'
  | 'after_band_5'
  | 'after_extra'
  | 'hidden';

export type EventBannerPosition =
  | 'band_1_right'
  | 'before_notices'
  | 'after_notices'
  | 'before_most_viewed'
  | 'after_most_viewed';

export interface EventBannerItem {
  id: number;
  tag: string;
  title: string;
  description: string;
  link: string;
  image_url: string;
  theme: 'crimson' | 'tech';
  position?: EventBannerPosition;
}

export interface HorizontalBannerItem {
  id: number;
  dates: string;
  title: string;
  quote: string;
  link: string;
  image_url: string;
  bg_url?: string;
  logo_url?: string;
  badge_title?: string;
  badge_subtitle?: string;
  cta_label?: string;
  position?: HorizontalBannerPosition;
}

export interface BannerSettings {
  hero_banner_url: string;
  anniversary_bg_url: string;
  anniversary_logo_url: string;
  anniversary_dates: string;
  anniversary_title: string;
  anniversary_quote: string;
  anniversary_link: string;
  anniversary_position?: HorizontalBannerPosition;
  horizontal_banners?: HorizontalBannerItem[];
  event_banners: EventBannerItem[];
}

export interface BacTeachingItem {
  date_label: string;
  quote: string;
  source: string;
}

export interface SiteSettings {
  site_title: string;
  unit_name: string;
  unit_subname: string;
  slogan: string;
  commander_name: string;
  commander_title: string;
  commander_avatar: string;
  commanders: CommanderProfile[];
  org_structure: DivisionOrgStructure;
  banners: BannerSettings;
  bac_teachings?: BacTeachingItem[];
  footer_address: string;
  footer_phone: string;
  footer_editor: string;
}

export interface HomeData {
  settings: SiteSettings;
  menus: MenuItem[];
  internal_links: InternalLink[];
  featured_articles: Article[];
  commander_articles: Article[];
  latest_articles: Article[];
  media_items: MediaItem[];
  home_categories: Array<{
    category: Category;
    articles: Article[];
  }>;
  notices: Article[];
  most_viewed: Article[];
}

export interface HistoryMilestone {
  period: string;
  title: string;
  description: string;
  image_url: string;
  caption: string;
}

export interface UnitHistoryProfile {
  slug: string;
  short_label: string;
  name: string;
  founded_date: string;
  honor_badge: string;
  tradition: string;
  summary: string;
  hero_image: string;
  stats: Array<{ value: string; label: string }>;
  timeline: HistoryMilestone[];
  gallery: Array<{ image_url: string; caption: string }>;
  highlights: string[];
}

export interface AuditLogItem {
  id: number;
  user_id: number;
  username: string;
  user_name: string;
  user_role: string;
  action: string;
  resource: string;
  resource_id: string;
  detail: string;
  ip_address: string;
  created_at: string;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface ArchiveItem {
  id: number;
  parent_id: number | null;
  name: string;
  is_folder: boolean;
  file_url: string;
  mime_type: string;
  file_size: number;
  download_count: number;
  uploaded_by_id: number;
  uploaded_by_name: string;
  is_private?: boolean;
  owner_id?: number | null;
  approval_status?: 'approved' | 'pending' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface ArchiveBreadcrumb {
  id: number;
  name: string;
}

export interface ArchiveStats {
  total_folders: number;
  total_files: number;
  total_size: number;
  total_downloads: number;
}

export interface ArchiveTreeResponse {
  folders: ArchiveItem[];
  stats: ArchiveStats;
}

export interface ArchiveListResponse {
  items: ArchiveItem[];
  current_folder: ArchiveItem | null;
  breadcrumbs: ArchiveBreadcrumb[];
}
