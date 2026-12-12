import { httpClient } from '../clients';
import {
  Article,
  AuditLogItem,
  Category,
  InternalLink,
  MediaItem,
  MenuItem,
  SiteSettings,
  UnitHistoryProfile,
} from '../../types';

export const CMS_ENDPOINTS = {
  articles: '/cms/articles',
  articleById: (id: number) => `/cms/articles/${id}`,
  articleSubmit: (id: number) => `/cms/articles/${id}/submit`,
  articlePublish: (id: number) => `/cms/articles/${id}/publish`,
  articleReject: (id: number) => `/cms/articles/${id}/reject`,
  articleHide: (id: number) => `/cms/articles/${id}/hide`,
  categories: '/cms/categories',
  categoryById: (id: number) => `/cms/categories/${id}`,
  menus: '/cms/menus',
  menuById: (id: number) => `/cms/menus/${id}`,
  internalLinks: '/cms/internal-links',
  internalLinkById: (id: number) => `/cms/internal-links/${id}`,
  media: '/cms/media',
  mediaById: (id: number) => `/cms/media/${id}`,
  users: '/cms/users',
  userById: (id: number) => `/cms/users/${id}`,
  settings: '/cms/settings',
  unitHistories: '/cms/unit-histories',
  unitHistoryBySlug: (slug: string) => `/cms/unit-histories/${encodeURIComponent(slug)}`,
  auditLogs: '/cms/audit-logs',
  upload: '/cms/upload',
} as const;

export const cmsApi = {
  articles: {
    async list(): Promise<Article[]> {
      const { data } = await httpClient.get<Article[]>(CMS_ENDPOINTS.articles);
      return data;
    },
    async create(payload: Partial<Article>): Promise<Article> {
      const { data } = await httpClient.post<Article>(CMS_ENDPOINTS.articles, payload);
      return data;
    },
    async update(id: number, payload: Partial<Article>): Promise<Article> {
      const { data } = await httpClient.put<Article>(CMS_ENDPOINTS.articleById(id), payload);
      return data;
    },
    async remove(id: number): Promise<void> {
      await httpClient.delete(CMS_ENDPOINTS.articleById(id));
    },
    async submit(id: number): Promise<Article> {
      const { data } = await httpClient.post<Article>(CMS_ENDPOINTS.articleSubmit(id));
      return data;
    },
    async publish(id: number): Promise<Article> {
      const { data } = await httpClient.post<Article>(CMS_ENDPOINTS.articlePublish(id));
      return data;
    },
    async reject(id: number, rejectReason: string): Promise<Article> {
      const { data } = await httpClient.post<Article>(CMS_ENDPOINTS.articleReject(id), {
        reject_reason: rejectReason,
      });
      return data;
    },
    async hide(id: number): Promise<Article> {
      const { data } = await httpClient.post<Article>(CMS_ENDPOINTS.articleHide(id));
      return data;
    },
  },

  media: {
    async list(): Promise<MediaItem[]> {
      const { data } = await httpClient.get<MediaItem[]>(CMS_ENDPOINTS.media);
      return data;
    },
    async create(payload: Partial<MediaItem>): Promise<MediaItem> {
      const { data } = await httpClient.post<MediaItem>(CMS_ENDPOINTS.media, payload);
      return data;
    },
    async update(id: number, payload: Partial<MediaItem>): Promise<MediaItem> {
      const { data } = await httpClient.put<MediaItem>(CMS_ENDPOINTS.mediaById(id), payload);
      return data;
    },
    async remove(id: number): Promise<void> {
      await httpClient.delete(CMS_ENDPOINTS.mediaById(id));
    },
  },

  menus: {
    async list(): Promise<MenuItem[]> {
      const { data } = await httpClient.get<MenuItem[]>(CMS_ENDPOINTS.menus);
      return data;
    },
    async create(payload: Partial<MenuItem>): Promise<MenuItem> {
      const { data } = await httpClient.post<MenuItem>(CMS_ENDPOINTS.menus, payload);
      return data;
    },
    async update(id: number, payload: Partial<MenuItem>): Promise<MenuItem> {
      const { data } = await httpClient.put<MenuItem>(CMS_ENDPOINTS.menuById(id), payload);
      return data;
    },
    async remove(id: number): Promise<void> {
      await httpClient.delete(CMS_ENDPOINTS.menuById(id));
    },
  },

  internalLinks: {
    async list(): Promise<InternalLink[]> {
      const { data } = await httpClient.get<InternalLink[]>(CMS_ENDPOINTS.internalLinks);
      return data;
    },
    async create(payload: Partial<InternalLink>): Promise<InternalLink> {
      const { data } = await httpClient.post<InternalLink>(CMS_ENDPOINTS.internalLinks, payload);
      return data;
    },
    async update(id: number, payload: Partial<InternalLink>): Promise<InternalLink> {
      const { data } = await httpClient.put<InternalLink>(
        CMS_ENDPOINTS.internalLinkById(id),
        payload
      );
      return data;
    },
    async remove(id: number): Promise<void> {
      await httpClient.delete(CMS_ENDPOINTS.internalLinkById(id));
    },
  },

  categories: {
    async list(): Promise<Category[]> {
      const { data } = await httpClient.get<Category[]>(CMS_ENDPOINTS.categories);
      return data;
    },
    async create(payload: Partial<Category>): Promise<Category> {
      const { data } = await httpClient.post<Category>(CMS_ENDPOINTS.categories, payload);
      return data;
    },
    async update(id: number, payload: Partial<Category>): Promise<Category> {
      const { data } = await httpClient.put<Category>(
        CMS_ENDPOINTS.categoryById(id),
        payload
      );
      return data;
    },
    async remove(id: number): Promise<void> {
      await httpClient.delete(CMS_ENDPOINTS.categoryById(id));
    },
  },

  settings: {
    async get(): Promise<SiteSettings> {
      const { data } = await httpClient.get<SiteSettings>(CMS_ENDPOINTS.settings);
      return data;
    },
    async update(payload: Partial<SiteSettings>): Promise<SiteSettings> {
      const { data } = await httpClient.put<SiteSettings>(CMS_ENDPOINTS.settings, payload);
      return data;
    },
  },

  unitHistories: {
    async list(): Promise<UnitHistoryProfile[]> {
      const { data } = await httpClient.get<UnitHistoryProfile[]>(
        CMS_ENDPOINTS.unitHistories
      );
      return data;
    },
    async update(
      slug: string,
      payload: Partial<UnitHistoryProfile>
    ): Promise<UnitHistoryProfile> {
      const { data } = await httpClient.put<UnitHistoryProfile>(
        CMS_ENDPOINTS.unitHistoryBySlug(slug),
        payload
      );
      return data;
    },
  },

  auditLogs: {
    async list(params?: {
      page?: number;
      pageSize?: number;
      action?: string;
      resource?: string;
      q?: string;
    }): Promise<{ items: AuditLogItem[]; total: number; page: number; page_size: number }> {
      const { data } = await httpClient.get<{
        items: AuditLogItem[];
        total: number;
        page: number;
        page_size: number;
      }>(CMS_ENDPOINTS.auditLogs, {
        params: {
          page: params?.page || 1,
          page_size: params?.pageSize || 20,
          action: params?.action && params.action !== 'all' ? params.action : undefined,
          resource: params?.resource && params.resource !== 'all' ? params.resource : undefined,
          q: params?.q || undefined,
        },
      });
      return data;
    },
  },
};
