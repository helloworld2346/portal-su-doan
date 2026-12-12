export type UserRole = 'admin' | 'editor' | 'contributor';

export interface User {
  id: number;
  username: string;
  full_name: string;
  role: UserRole;
  unit: string;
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
}

export type ArticleStatus = 'draft' | 'pending' | 'published' | 'rejected';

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
}

export interface OrgUnitItem {
  id: number;
  code: string;
  name: string;
  specialty: string;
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
}

export interface DivisionOrgStructure {
  command_label: string;
  deputies: DeputyCommander[];
  agencies: OrgAgencyItem[];
  regiments: OrgRegimentItem[];
  battalions: OrgUnitItem[];
  companies: OrgUnitItem[];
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

export interface AuthSession {
  token: string;
  user: User;
}
