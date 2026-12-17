import { AxiosProgressEvent } from 'axios';
import { AUTH_TOKEN_STORAGE_KEY, httpClient } from '../clients';
import {
  ArchiveItem,
  ArchiveListResponse,
  ArchiveTreeResponse,
} from '../../types';

const CHUNK_THRESHOLD_BYTES = 32 * 1024 * 1024; // >= 32 MB uses 3-parallel chunked upload
const CHUNK_SIZE_BYTES = 16 * 1024 * 1024; // 16 MB per chunk
const PARALLEL_CHUNKS = 3;

const getApiBase = (): string => {
  const base = httpClient.defaults.baseURL || '/api';
  return base.replace(/\/+$/, '');
};

const withAuthQuery = (url: string): string => {
  try {
    const token = window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (token) {
      return `${url}?token=${encodeURIComponent(token)}`;
    }
  } catch {
    // ignore storage errors
  }
  return url;
};

export const ARCHIVE_ENDPOINTS = {
  TREE: '/public/archive/tree',
  ITEMS: '/public/archive/items',
  DOWNLOAD: (id: number) =>
    withAuthQuery(`${getApiBase()}/public/archive/items/${id}/download`),
  PREVIEW: (id: number) =>
    withAuthQuery(`${getApiBase()}/public/archive/items/${id}/preview`),
  PENDING: '/cms/archive/pending',
  REVIEW_ITEM: (id: number) => `/cms/archive/items/${id}/review`,
  CREATE_FOLDER: '/cms/archive/folders',
  UPLOAD: '/cms/archive/upload',
  UPLOAD_INIT: '/cms/archive/upload/init',
  UPLOAD_CHUNK: '/cms/archive/upload/chunk',
  UPLOAD_COMPLETE: '/cms/archive/upload/complete',
  UPLOAD_CANCEL: (uploadId: string) => `/cms/archive/upload/${uploadId}`,
  ITEM_BY_ID: (id: number) => `/cms/archive/items/${id}`,
} as const;

export interface UploadOptions {
  onProgress?: (percent: number, speedMBps?: number) => void;
  signal?: AbortSignal;
  waitWhilePaused?: () => Promise<void>;
}

async function uploadSingleFileChunked(
  file: File,
  parentId: number | null,
  options?: UploadOptions
): Promise<ArchiveItem> {
  const normalizedName =
    typeof file.name.normalize === 'function' ? file.name.normalize('NFC') : file.name;

  const initRes = await httpClient.post<{ upload_id: string }>(
    ARCHIVE_ENDPOINTS.UPLOAD_INIT,
    {
      parent_id: parentId,
      name: normalizedName,
      file_size: file.size,
      mime_type: file.type || 'application/octet-stream',
    },
    { signal: options?.signal }
  );
  const uploadId = initRes.data.upload_id;

  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE_BYTES));
  const chunkOffsets: number[] = [];
  for (let i = 0; i < totalChunks; i += 1) {
    chunkOffsets.push(i * CHUNK_SIZE_BYTES);
  }

  let nextIdx = 0;
  let uploadedBytes = 0;
  const startedAt = Date.now();
  const inFlightBytes = new Map<number, number>();

  const emitProgress = () => {
    if (!options?.onProgress) return;
    let activeLoaded = 0;
    inFlightBytes.forEach((v) => {
      activeLoaded += v;
    });
    const totalLoaded = Math.min(file.size, uploadedBytes + activeLoaded);
    const pct = file.size > 0 ? Math.min(99, Math.round((totalLoaded * 100) / file.size)) : 100;
    const elapsedSec = Math.max(0.2, (Date.now() - startedAt) / 1000);
    const speedMBps = totalLoaded / (1024 * 1024) / elapsedSec;
    options.onProgress(pct, speedMBps);
  };

  try {
    const worker = async () => {
      while (true) {
        if (options?.signal?.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }
        if (options?.waitWhilePaused) {
          await options.waitWhilePaused();
        }
        if (options?.signal?.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }
        const idx = nextIdx;
        if (idx >= chunkOffsets.length) return;
        nextIdx += 1;

        const offset = chunkOffsets[idx];
        const slice = file.slice(offset, Math.min(file.size, offset + CHUNK_SIZE_BYTES));

        await httpClient.post(ARCHIVE_ENDPOINTS.UPLOAD_CHUNK, slice, {
          params: { upload_id: uploadId, offset },
          headers: { 'Content-Type': 'application/octet-stream' },
          timeout: 0,
          signal: options?.signal,
          onUploadProgress: (evt: AxiosProgressEvent) => {
            inFlightBytes.set(idx, evt.loaded || 0);
            emitProgress();
          },
        });

        inFlightBytes.delete(idx);
        uploadedBytes += slice.size;
        emitProgress();
      }
    };

    const workers: Promise<void>[] = [];
    const concurrency = Math.min(PARALLEL_CHUNKS, totalChunks);
    for (let w = 0; w < concurrency; w += 1) {
      workers.push(worker());
    }
    await Promise.all(workers);

    const completeRes = await httpClient.post<ArchiveItem>(
      ARCHIVE_ENDPOINTS.UPLOAD_COMPLETE,
      { upload_id: uploadId },
      { signal: options?.signal }
    );
    if (options?.onProgress) {
      const elapsedSec = Math.max(0.2, (Date.now() - startedAt) / 1000);
      options.onProgress(100, file.size / (1024 * 1024) / elapsedSec);
    }
    return completeRes.data;
  } catch (err) {
    // Clean up partial .part file on server immediately on cancel or error
    httpClient.delete(ARCHIVE_ENDPOINTS.UPLOAD_CANCEL(uploadId)).catch(() => {});
    throw err;
  }
}

export const archiveApi = {
  getTree: async (): Promise<ArchiveTreeResponse> => {
    const res = await httpClient.get<ArchiveTreeResponse>(ARCHIVE_ENDPOINTS.TREE);
    return res.data;
  },

  getPendingUploads: async (): Promise<ArchiveItem[]> => {
    const res = await httpClient.get<ArchiveItem[]>(ARCHIVE_ENDPOINTS.PENDING);
    return res.data;
  },

  reviewUpload: async (id: number, approved: boolean): Promise<ArchiveItem> => {
    const res = await httpClient.post<ArchiveItem>(
      ARCHIVE_ENDPOINTS.REVIEW_ITEM(id),
      { approved },
    );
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
    onProgress?: (percent: number, speedMBps?: number) => void,
    signal?: AbortSignal,
    waitWhilePaused?: () => Promise<void>
  ): Promise<ArchiveItem[]> => {
    const smallFiles = files.filter((f) => f.size < CHUNK_THRESHOLD_BYTES);
    const largeFiles = files.filter((f) => f.size >= CHUNK_THRESHOLD_BYTES);
    const results: ArchiveItem[] = [];

    if (smallFiles.length > 0) {
      const startedAt = Date.now();
      const formData = new FormData();
      if (parentId !== null) {
        formData.append('parent_id', String(parentId));
      }
      const normalizedNames = smallFiles.map((f) =>
        typeof f.name.normalize === 'function' ? f.name.normalize('NFC') : f.name
      );
      formData.append('file_names', JSON.stringify(normalizedNames));
      smallFiles.forEach((f) => {
        formData.append('files', f);
      });
      const res = await httpClient.post<{ items: ArchiveItem[] }>(
        ARCHIVE_ENDPOINTS.UPLOAD,
        formData,
        {
          params: parentId !== null ? { parent_id: parentId } : undefined,
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 0,
          signal,
          onUploadProgress: (evt: AxiosProgressEvent) => {
            if (onProgress && evt.total && evt.total > 0) {
              const pct = Math.min(100, Math.round((evt.loaded * 100) / evt.total));
              const elapsed = Math.max(0.2, (Date.now() - startedAt) / 1000);
              const speed = evt.loaded / (1024 * 1024) / elapsed;
              onProgress(largeFiles.length > 0 ? Math.round(pct * 0.2) : pct, speed);
            }
          },
        }
      );
      results.push(...(res.data.items || []));
    }

    for (let i = 0; i < largeFiles.length; i += 1) {
      const f = largeFiles[i];
      const item = await uploadSingleFileChunked(f, parentId, {
        signal,
        waitWhilePaused,
        onProgress: (pct, speed) => {
          if (!onProgress) return;
          const overall = Math.round(((i + pct / 100) / largeFiles.length) * 100);
          onProgress(overall, speed);
        },
      });
      results.push(item);
    }

    return results;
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
