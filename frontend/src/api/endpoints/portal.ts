import { httpClient, USE_MOCK_API } from '../clients';
import { Article, Category, HomeData, UnitHistoryProfile } from '../../types';
import { MOCK_CATEGORIES, MOCK_HOME_DATA } from '../../data/mockData';
import { UNIT_HISTORY_PROFILES } from '../../data/mockUnitIntroData';

export const PORTAL_ENDPOINTS = {
  home: '/public/home',
  menus: '/public/menus',
  settings: '/public/settings',
  internalLinks: '/public/internal-links',
  categories: '/public/categories',
  articleBySlug: (slug: string) => `/public/articles/${encodeURIComponent(slug)}`,
  categoryBySlug: (slug: string) => `/public/categories/${encodeURIComponent(slug)}`,
  unitHistories: '/public/unit-histories',
  unitHistoryBySlug: (slug: string) => `/public/unit-histories/${encodeURIComponent(slug)}`,
  search: '/public/search',
  statsHit: '/public/stats/hit',
  statsSummary: '/public/stats/summary',
} as const;

export interface PaginatedArticlesResponse {
  items: Article[];
  total: number;
  page: number;
  page_size: number;
}

export interface SearchArticlesParams {
  q?: string;
  category?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
}

export interface VisitorStatsSummary {
  total: number;
  last30Days: number;
  last7Days: number;
  today: number;
  daily?: Array<{
    stat_date: string;
    visits: number;
    page_views: number;
  }>;
}

export const portalApi = {
  async getHomeData(): Promise<HomeData> {
    if (USE_MOCK_API) {
      return Promise.resolve(MOCK_HOME_DATA);
    }
    const { data } = await httpClient.get<HomeData>(PORTAL_ENDPOINTS.home);
    return data;
  },

  async getCategories(): Promise<Category[]> {
    if (USE_MOCK_API) {
      return Promise.resolve(MOCK_CATEGORIES);
    }
    const { data } = await httpClient.get<Category[]>(PORTAL_ENDPOINTS.categories);
    return data;
  },

  async getUnitHistories(): Promise<UnitHistoryProfile[]> {
    if (USE_MOCK_API) {
      return Promise.resolve(UNIT_HISTORY_PROFILES);
    }
    const { data } = await httpClient.get<UnitHistoryProfile[]>(
      PORTAL_ENDPOINTS.unitHistories
    );
    return data;
  },

  async getArticleBySlug(slug: string): Promise<Article> {
    const { data } = await httpClient.get<Article>(
      PORTAL_ENDPOINTS.articleBySlug(slug)
    );
    return data;
  },

  async getCategoryArticles(
    slug: string,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedArticlesResponse> {
    const { data } = await httpClient.get<PaginatedArticlesResponse>(
      PORTAL_ENDPOINTS.categoryBySlug(slug),
      { params: { page, page_size: pageSize } }
    );
    return data;
  },

  async searchArticles(
    params: SearchArticlesParams
  ): Promise<PaginatedArticlesResponse> {
    const { data } = await httpClient.get<PaginatedArticlesResponse>(
      PORTAL_ENDPOINTS.search,
      {
        params: {
          q: params.q || undefined,
          category: params.category || undefined,
          from: params.from || undefined,
          to: params.to || undefined,
          page: params.page || 1,
          page_size: params.pageSize || 10,
        },
      }
    );
    return data;
  },

  async recordVisitHit(): Promise<void> {
    if (USE_MOCK_API) return;
    await httpClient.post(PORTAL_ENDPOINTS.statsHit);
  },

  async getStatsSummary(): Promise<VisitorStatsSummary> {
    if (USE_MOCK_API) {
      return Promise.resolve({
        total: 1284560,
        last30Days: 34920,
        last7Days: 8640,
        today: 1286,
      });
    }
    const { data } = await httpClient.get<VisitorStatsSummary>(
      PORTAL_ENDPOINTS.statsSummary
    );
    return data;
  },
};
