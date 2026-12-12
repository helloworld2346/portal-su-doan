import React, { useId, useState } from 'react';
import { LuTrash2, LuUpload } from 'react-icons/lu';
import { UploadCategory, uploadImageFile } from '../../utils/upload';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  category?: UploadCategory;
  placeholder?: string;
  previewShape?: 'landscape' | 'portrait' | 'square';
  compact?: boolean;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  category = 'general',
  placeholder = '/uploads/... hoặc tải ảnh từ máy',
  previewShape = 'landscape',
  compact = false,
}) => {
  const inputId = useId();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const url = await uploadImageFile(file, category);
      onChange(url);
    } catch {
      setError('Tải ảnh thất bại. Vui lòng thử lại.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="text-xs">
      {label && (
        <label className="block font-bold text-ink mb-1.5">{label}</label>
      )}

      <div className="flex items-center">
        <label
          htmlFor={inputId}
          className={`inline-flex items-center justify-center rounded border border-primary/40 bg-[#EFF6F9] hover:bg-primary hover:text-white text-primary-dark font-bold cursor-pointer transition-colors flex-shrink-0 mr-2 ${
            compact ? 'h-8 px-2.5 text-[11px]' : 'h-9 px-3 text-xs'
          }`}
        >
          <LuUpload className="w-3.5 h-3.5 mr-1.5" />
          <span>{uploading ? 'Đang tải...' : 'Tải ảnh'}</span>
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`flex-1 min-w-0 px-2.5 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none font-mono text-[11px] ${
            compact ? 'h-8' : 'h-9'
          }`}
        />

        {value.trim() && (
          <button
            type="button"
            onClick={() => onChange('')}
            title="Xóa ảnh"
            className={`ml-1.5 inline-flex items-center justify-center rounded border border-slate-200 bg-white hover:bg-[#FEF2F2] text-[#991B1B] flex-shrink-0 ${
              compact ? 'w-8 h-8' : 'w-9 h-9'
            }`}
          >
            <LuTrash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {error && (
        <div className="mt-1 text-[11px] text-[#991B1B] font-semibold">
          {error}
        </div>
      )}

      {value.trim() && !compact && (
        <div className="mt-2">
          {previewShape === 'landscape' ? (
            <div className="rounded overflow-hidden border border-border-subtle bg-page-bg">
              <div className="ratio-16-9">
                <img
                  src={value}
                  alt={label || 'Xem trước'}
                  className="ratio-inner object-cover"
                />
              </div>
            </div>
          ) : previewShape === 'portrait' ? (
            <img
              src={value}
              alt={label || 'Xem trước'}
              className="w-20 h-24 object-cover rounded border border-border-subtle bg-page-bg"
            />
          ) : (
            <img
              src={value}
              alt={label || 'Xem trước'}
              className="w-14 h-14 object-contain rounded border border-border-subtle bg-page-bg p-1"
            />
          )}
        </div>
      )}
    </div>
  );
};
