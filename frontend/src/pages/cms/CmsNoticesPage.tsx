import React, { useState } from 'react';
import {
  LuBookOpen,
  LuCheck,
  LuPencil,
  LuPlus,
  LuTrash2,
  LuX,
} from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { DEFAULT_BAC_TEACHINGS } from '../../components/portal/NoticesBox';
import { USE_MOCK_API, cmsApi } from '../../api';
import { BacTeachingItem } from '../../types';

export const CmsNoticesPage: React.FC = () => {
  const { settings, setSettings } = useAppStore();
  const currentList: BacTeachingItem[] =
    settings.bac_teachings && settings.bac_teachings.length > 0
      ? settings.bac_teachings
      : DEFAULT_BAC_TEACHINGS;

  const [items, setItems] = useState<BacTeachingItem[]>(currentList);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [dateLabel, setDateLabel] = useState('');
  const [quote, setQuote] = useState('');
  const [source, setSource] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const persistList = async (nextList: BacTeachingItem[]) => {
    setItems(nextList);
    setSaving(true);
    setSavedMsg('');
    try {
      const nextSettings = { ...settings, bac_teachings: nextList };
      if (!USE_MOCK_API) {
        await cmsApi.settings.update(nextSettings);
      }
      setSettings(nextSettings);
      setSavedMsg('Đã lưu danh sách Lời Bác dạy.');
      setTimeout(() => setSavedMsg(''), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quote.trim()) return;
    const entry: BacTeachingItem = {
      date_label: dateLabel.trim() || 'Hằng ngày',
      quote: quote.trim(),
      source: source.trim() || 'Hồ Chí Minh toàn tập',
    };
    const next =
      editingIdx !== null
        ? items.map((it, i) => (i === editingIdx ? entry : it))
        : [entry, ...items];
    await persistList(next);
    setEditingIdx(null);
    setDateLabel('');
    setQuote('');
    setSource('');
  };

  const handleEdit = (idx: number) => {
    const it = items[idx];
    setEditingIdx(idx);
    setDateLabel(it.date_label);
    setQuote(it.quote);
    setSource(it.source);
  };

  const handleDelete = async (idx: number) => {
    const next = items.filter((_, i) => i !== idx);
    await persistList(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between">
        <div className="mb-2 sm:mb-0">
          <h1 className="text-xl font-bold text-primary-dark flex items-center">
            <LuBookOpen className="w-5 h-5 text-primary mr-2" />
            Quản lý Lời Bác dạy ngày này năm xưa
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Hệ thống tự động chọn lời dạy khớp với ngày/tháng hiện tại (VD: 18/12) hoặc xoay vòng các câu &ldquo;Hằng ngày&rdquo;.
          </p>
        </div>
        {savedMsg && (
          <span className="inline-flex items-center px-3 py-1.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            <LuCheck className="w-3.5 h-3.5 mr-1.5" />
            {savedMsg}
          </span>
        )}
      </div>

      {/* Form Thêm / Sửa */}
      <form
        onSubmit={handleSaveItem}
        className="bg-white border border-border-subtle rounded-md p-4 shadow-sm space-y-3"
      >
        <div className="text-sm font-bold text-primary-dark">
          {editingIdx !== null ? 'Chỉnh sửa lời dạy' : 'Thêm lời dạy mới'}
        </div>
        <div className="-mx-1.5 flex flex-wrap">
          <div className="w-full md:w-1/4 px-1.5 mb-3 md:mb-0">
            <label className="block text-xs font-semibold text-ink mb-1">
              Ngày/Tháng (VD: 18/12 hoặc Hằng ngày)
            </label>
            <input
              type="text"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              placeholder="18/12 hoặc Hằng ngày"
              className="w-full h-9 px-3 text-sm border border-border-subtle rounded focus:outline-none focus:border-primary"
            />
          </div>
          <div className="w-full md:w-3/4 px-1.5">
            <label className="block text-xs font-semibold text-ink mb-1">
              Nguồn trích dẫn
            </label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="VD: Thư chúc mừng nhân kỷ niệm 20 năm thành lập QĐND Việt Nam (1964)"
              className="w-full h-9 px-3 text-sm border border-border-subtle rounded focus:outline-none focus:border-primary"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink mb-1">
            Nội dung lời Bác dạy *
          </label>
          <textarea
            rows={3}
            required
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            placeholder="Nhập nội dung trích dẫn lời Bác dạy..."
            className="w-full p-3 text-sm border border-border-subtle rounded focus:outline-none focus:border-primary"
          />
        </div>
        <div className="flex items-center">
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-4 rounded bg-primary hover:bg-primary-dark text-white text-xs font-bold inline-flex items-center mr-2 disabled:opacity-60"
          >
            <LuPlus className="w-4 h-4 mr-1.5" />
            {editingIdx !== null ? 'Cập nhật' : 'Thêm lời dạy'}
          </button>
          {editingIdx !== null && (
            <button
              type="button"
              onClick={() => {
                setEditingIdx(null);
                setDateLabel('');
                setQuote('');
                setSource('');
              }}
              className="h-9 px-3 rounded border border-border-subtle text-xs font-semibold text-ink-muted hover:text-ink inline-flex items-center"
            >
              <LuX className="w-3.5 h-3.5 mr-1" />
              Hủy
            </button>
          )}
        </div>
      </form>

      {/* Danh sách */}
      <div className="bg-white border border-border-subtle rounded-md shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-border-subtle bg-page-bg/60 text-xs font-bold text-primary-dark uppercase tracking-wider">
          Danh sách lời dạy ({items.length})
        </div>
        <div className="divide-y divide-border-subtle/70">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-4 flex items-start justify-between hover:bg-page-bg/30"
            >
              <div className="min-w-0 flex-1 mr-4">
                <div className="flex items-center mb-1">
                  <span className="px-2 py-0.5 rounded bg-primary/10 text-primary-dark text-[11px] font-bold mr-2">
                    {item.date_label}
                  </span>
                  <span className="text-xs text-ink-muted font-medium">
                    — {item.source}
                  </span>
                </div>
                <p className="text-sm text-ink font-serif italic">
                  “{item.quote}”
                </p>
              </div>
              <div className="flex items-center flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(idx)}
                  className="p-1.5 rounded border border-border-subtle text-ink-muted hover:text-primary hover:border-primary mr-1.5"
                  title="Sửa"
                >
                  <LuPencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(idx)}
                  className="p-1.5 rounded border border-border-subtle text-ink-muted hover:text-red-600 hover:border-red-300"
                  title="Xóa"
                >
                  <LuTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
