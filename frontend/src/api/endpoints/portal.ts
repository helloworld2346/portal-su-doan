import { httpClient, USE_MOCK_API } from '../clients';
import { Article, HomeData } from '../../types';
import { MOCK_HOME_DATA } from '../../data/mockData';

export const PORTAL_ENDPOINTS = {
  home: '/public/home',
  menus: '/public/menus',
  settings: '/public/settings',
  internalLinks: '/public/internal-links',
  articleBySlug: (slug: string) => `/public/articles/${encodeURIComponent(slug)}`,
  categoryBySlug: (slug: string) => `/public/categories/${encodeURIComponent(slug)}`,
  pageBySlug: (slug: string) => `/public/pages/${encodeURIComponent(slug)}`,
  search: '/public/search',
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

export const portalApi = {
  async getHomeData(): Promise<HomeData> {
    if (USE_MOCK_API) {
      return Promise.resolve(MOCK_HOME_DATA);
    }
    const { data } = await httpClient.get<HomeData>(PORTAL_ENDPOINTS.home);
    return data;
  },

  async getArticleBySlug(slug: string): Promise<Article> {
    const { data } = await httpClient.get<Article>(PORTAL_ENDPOINTS.articleBySlug(slug));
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
};
