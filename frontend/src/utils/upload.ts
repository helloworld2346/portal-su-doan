import { CMS_ENDPOINTS, USE_MOCK_API, httpClient } from '../api';

/**
 * Upload an image file.
 * - In mock mode (VITE_USE_MOCK_API=true), converts to local Data URL so preview works offline.
 * - In production mode (Go backend), posts multipart/form-data to /api/cms/upload
 *   which saves the file directly to disk (/uploads/...) and returns its served path.
 */
export async function uploadImageFile(file: File): Promise<string> {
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
  formData.append('file', file);
  const res = await httpClient.post<{ url: string }>(
    CMS_ENDPOINTS.upload,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
  return res.data.url;
}
