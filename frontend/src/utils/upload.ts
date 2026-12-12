import { CMS_ENDPOINTS, USE_MOCK_API, httpClient } from '../api';

export type UploadCategory =
  | 'articles'
  | 'banners'
  | 'portraits'
  | 'logos'
  | 'history'
  | 'media'
  | 'avatars'
  | 'general';

/**
 * Upload an image file to disk (categorized under ./uploads/<category>/YYYY/MM/<uuid>.<ext>).
 * - In mock mode (VITE_USE_MOCK_API=true), converts to local Data URL so preview works offline.
 * - In production mode (Go backend), posts multipart/form-data to /api/cms/upload?category=<category>
 *   which saves the file directly to disk and returns its served path.
 */
export async function uploadImageFile(
  file: File,
  category: UploadCategory = 'general'
): Promise<string> {
  if (USE_MOCK_API) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Không thể đọc tệp ảnh.'));
        }
      };
      reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
      reader.readAsDataURL(file);
    });
  }

  const formData = new FormData();
  formData.append('category', category);
  formData.append('file', file);
  const res = await httpClient.post<{ url: string }>(
    `${CMS_ENDPOINTS.upload}?category=${encodeURIComponent(category)}`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return res.data.url;
}
