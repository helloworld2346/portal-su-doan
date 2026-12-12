import { AxiosProgressEvent } from 'axios';
import { httpClient } from '../clients';
import {
  ArchiveItem,
  ArchiveListResponse,
  ArchiveTreeResponse,
} from '../../types';

const getApiBase = (): string => {
  const base = httpClient.defaults.baseURL || '/api';
  return base.replace(/\/+$/, '');
};

export const ARCHIVE_ENDPOINTS = {
  TREE: '/public/archive/tree',
  ITEMS: '/public/archive/items',
  DOWNLOAD: (id: number) => `${getApiBase()}/public/archive/items/${id}/download`,
  PREVIEW: (id: number) => `${getApiBase()}/public/archive/items/${id}/preview`,
  CREATE_FOLDER: '/cms/archive/folders',
  UPLOAD: '/cms/archive/upload',
  ITEM_BY_ID: (id: number) => `/cms/archive/items/${id}`,
} as const;

export const archiveApi = {
  getTree: async (): Promise<ArchiveTreeResponse> => {
    const res = await httpClient.get<ArchiveTreeResponse>(ARCHIVE_ENDPOINTS.TREE);
    return res.data;
  },

  listItems: async (params?: {
    parent_id?: number | null;
    q?: string;
    sort?: 'name' | 'updated_at' | 'file_size' | 'download_count';
    order?: 'ASC' | 'DESC';
  }): Promise<ArchiveListResponse> => {
    const query: Record<string, string | number> = {};
    if (params?.parent_id) query.parent_id = params.parent_id;
    if (params?.q) query.q = params.q;
    if (params?.sort) query.sort = params.sort;
    if (params?.order) query.order = params.order;
    const res = await httpClient.get<ArchiveListResponse>(
      ARCHIVE_ENDPOINTS.ITEMS,
      { params: query }
    );
    return res.data;
  },

  createFolder: async (payload: {
    parent_id: number | null;
    name: string;
  }): Promise<ArchiveItem> => {
    const res = await httpClient.post<ArchiveItem>(
      ARCHIVE_ENDPOINTS.CREATE_FOLDER,
      payload
    );
    return res.data;
  },

  uploadFiles: async (
    files: File[],
    parentId: number | null,
    onProgress?: (percent: number) => void
  ): Promise<ArchiveItem[]> => {
    const formData = new FormData();
    if (parentId !== null) {
      formData.append('parent_id', String(parentId));
    }
    // Send exact UTF-8 NFC filenames in a dedicated JSON field so Vietnamese diacritics never break across browsers/OS
    const normalizedNames = files.map((f) =>
      typeof f.name.normalize === 'function' ? f.name.normalize('NFC') : f.name
    );
    formData.append('file_names', JSON.stringify(normalizedNames));
    files.forEach((f) => {
      formData.append('files', f);
    });
    const res = await httpClient.post<{ items: ArchiveItem[] }>(
      ARCHIVE_ENDPOINTS.UPLOAD,
      formData,
      {
        params: parentId !== null ? { parent_id: parentId } : undefined,
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 0, // Allow large LAN uploads up to 2 GB
        onUploadProgress: (evt: AxiosProgressEvent) => {
          if (onProgress && evt.total && evt.total > 0) {
            onProgress(Math.min(100, Math.round((evt.loaded * 100) / evt.total)));
          }
        },
      }
    );
    return res.data.items || [];
  },

  renameItem: async (id: number, name: string): Promise<ArchiveItem> => {
    const res = await httpClient.put<ArchiveItem>(
      ARCHIVE_ENDPOINTS.ITEM_BY_ID(id),
      { name }
    );
    return res.data;
  },

  moveItem: async (
    id: number,
    targetParentId: number | null
  ): Promise<ArchiveItem> => {
    const res = await httpClient.post<ArchiveItem>(
      `${ARCHIVE_ENDPOINTS.ITEM_BY_ID(id)}/move`,
      { target_parent_id: targetParentId }
    );
    return res.data;
  },

  copyItem: async (
    id: number,
    targetParentId: number | null
  ): Promise<ArchiveItem> => {
    const res = await httpClient.post<ArchiveItem>(
      `${ARCHIVE_ENDPOINTS.ITEM_BY_ID(id)}/copy`,
      { target_parent_id: targetParentId }
    );
    return res.data;
  },

  deleteItem: async (id: number): Promise<void> => {
    await httpClient.delete(ARCHIVE_ENDPOINTS.ITEM_BY_ID(id));
  },

  getDownloadUrl: (id: number): string => ARCHIVE_ENDPOINTS.DOWNLOAD(id),
  getPreviewUrl: (id: number): string => ARCHIVE_ENDPOINTS.PREVIEW(id),
};
