import { Select } from '../../components/ui/Select';
import React, { useState } from 'react';
import { LuCheck, LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { ImageUploadField } from '../../components/cms/ImageUploadField';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { USE_MOCK_API, cmsApi } from '../../api';
import { EventBannerItem } from '../../types';

export const CmsBannersPage: React.FC = () => {
  const { settings, setSettings } = useAppStore();
  const [banners, setBanners] = useState(settings.banners);
  const [saved, setSaved] = useState(false);

  // Add new event banner form
  const [evTag, setEvTag] = useState('');
  const [evTitle, setEvTitle] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evLink, setEvLink] = useState('/gioi-thieu/lich-su-su-doan-5');
  const [evImage, setEvImage] = useState('');
  const [evTheme, setEvTheme] = useState<'crimson' | 'tech'>('crimson');
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'saveAll' }
    | { type: 'addEvent' }
    | { type: 'removeEvent'; id: number; title: string }
    | null
  >(null);

  const notifySaved = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const persistBanners = async (nextBanners: typeof banners) => {
    setBanners(nextBanners);
    if (!USE_MOCK_API) {
      try {
        const updated = await cmsApi.settings.update({ banners: nextBanners });
        setSettings(updated);
        notifySaved();
      } catch {
        // Keep local state
      }
      return;
    }
    setSettings((prev) => ({ ...prev, banners: nextBanners }));
    notifySaved();
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmAction({ type: 'saveAll' });
  };

  const handleAddEventBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    setConfirmAction({ type: 'addEvent' });
  };

  const removeEventBanner = (id: number) => {
    const target = banners.event_banners.find((b) => b.id === id);
    setConfirmAction({
      type: 'removeEvent',
      id,
      title: target?.title || `Banner #${id}`,
    });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.type === 'saveAll') {
      await persistBanners(banners);
      return;
    }

    if (action.type === 'addEvent') {
      const item: EventBannerItem = {
        id: Date.now(),
        tag: evTag.trim(),
        title: evTitle.trim(),
        description: evDesc.trim(),
        link: evLink.trim() || '/',
        image_url: evImage.trim(),
        theme: evTheme,
      };
      const updated = {
        ...banners,
        event_banners: [...banners.event_banners, item],
      };
      await persistBanners(updated);
      setEvTag('');
      setEvTitle('');
      setEvDesc('');
      setEvImage('');
      return;
    }

    if (action.type === 'removeEvent') {
      const updated = {
        ...banners,
        event_banners: banners.event_banners.filter((b) => b.id !== action.id),
      };
      await persistBanners(updated);
    }
  };

  const updateEventBannerField = (
    id: number,
    field: keyof EventBannerItem,
    value: string
  ) => {
    const updated = {
      ...banners,
      event_banners: banners.event_banners.map((b) =>
        b.id === id ? { ...b, [field]: value } : b
      ),
    };
    setBanners(updated);
    setSettings((prev) => ({ ...prev, banners: updated }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Quản lý Banner Cổng thông tin
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Tải ảnh trực tiếp từ máy tính để thay đổi Banner đầu trang, Banner Kỷ niệm truyền thống 61 năm và các Banner sự kiện cột phải.
          </p>
        </div>
        {saved && (
          <div className="mt-2 sm:mt-0 inline-flex items-center px-3 py-1.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
            <LuCheck className="w-4 h-4 mr-1.5" />
            Đã cập nhật Banner! Hiển thị ngay ngoài Cổng thông tin.
          </div>
        )}
      </div>

      <form onSubmit={handleSaveAll} className="space-y-6 text-xs">
        {/* 1. Top Hero Banner */}
        <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-3">
          <div className="font-bold uppercase tracking-wider text-primary-dark">
            1. Banner chính đầu trang (Hero Banner)
          </div>
          <p className="text-[11px] text-ink-muted">
            Để trống nếu dùng nền xanh quân đội mặc định; tải ảnh ngang khổ rộng (1920×220px) nếu muốn thay ảnh nền riêng.
          </p>
          <div className="max-w-xl">
            <ImageUploadField
              label="Ảnh nền Hero Banner"
              category="banners"
              value={banners.hero_banner_url}
              onChange={(url) =>
                setBanners((prev) => ({ ...prev, hero_banner_url: url }))
              }
              previewShape="landscape"
            />
          </div>
        </div>

        {/* 2. Anniversary Full-width Banner */}
        <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-4">
          <div className="font-bold uppercase tracking-wider text-primary-dark">
            2. Banner ngang toàn trang — Kỷ niệm truyền thống Sư đoàn
          </div>

          <div className="-mx-2.5 flex flex-wrap">
            <div className="w-full md:w-6/12 px-2.5 mb-4">
              <ImageUploadField
                label="Ảnh nền Banner kỷ niệm"
                category="banners"
                value={banners.anniversary_bg_url}
                onChange={(url) =>
                  setBanners((prev) => ({ ...prev, anniversary_bg_url: url }))
                }
                previewShape="landscape"
              />
            </div>

            <div className="w-full md:w-6/12 px-2.5 mb-4 space-y-3">
              <ImageUploadField
                label="Logo / Quân hiệu trên Banner"
                category="logos"
                value={banners.anniversary_logo_url}
                onChange={(url) =>
                  setBanners((prev) => ({ ...prev, anniversary_logo_url: url }))
                }
                previewShape="square"
              />
              <div>
                <label className="block font-bold text-ink mb-1">
                  Mốc thời gian
                </label>
                <input
                  type="text"
                  value={banners.anniversary_dates}
                  onChange={(e) =>
                    setBanners((prev) => ({
                      ...prev,
                      anniversary_dates: e.target.value,
                    }))
                  }
                  className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div>
                <label className="block font-bold text-ink mb-1">
                  Đường dẫn khi bấm nút
                </label>
                <input
                  type="text"
                  value={banners.anniversary_link}
                  onChange={(e) =>
                    setBanners((prev) => ({
                      ...prev,
                      anniversary_link: e.target.value,
                    }))
                  }
                  className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded font-mono"
                />
              </div>
            </div>

            <div className="w-full md:w-6/12 px-2.5 mb-3 md:mb-0">
              <label className="block font-bold text-ink mb-1">
                Tiêu đề lớn trên Banner
              </label>
              <input
                type="text"
                value={banners.anniversary_title}
                onChange={(e) =>
                  setBanners((prev) => ({
                    ...prev,
                    anniversary_title: e.target.value,
                  }))
                }
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded font-semibold"
              />
            </div>

            <div className="w-full md:w-6/12 px-2.5">
              <label className="block font-bold text-ink mb-1">
                Khẩu hiệu truyền thống
              </label>
              <input
                type="text"
                value={banners.anniversary_quote}
                onChange={(e) =>
                  setBanners((prev) => ({
                    ...prev,
                    anniversary_quote: e.target.value,
                  }))
                }
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
              />
            </div>
          </div>
        </div>

        <div>
          <button
            type="submit"
            className="inline-flex items-center px-5 py-2.5 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors shadow-sm"
          >
            <LuSave className="w-4 h-4 mr-2" />
            Lưu thay đổi Banner chính &amp; Kỷ niệm
          </button>
        </div>
      </form>

      {/* 3. Right-column Event Banners */}
      <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-5 text-xs">
        <div className="font-bold uppercase tracking-wider text-primary-dark">
          3. Các Banner sự kiện / chuyên đề (Cột phải Trang chủ)
        </div>

        {/* Existing Event Banners */}
        <div className="-mx-2.5 flex flex-wrap">
          {banners.event_banners.map((ev) => (
            <div key={ev.id} className="w-full lg:w-1/2 px-2.5 mb-4">
              <div className="rounded-md border border-border-subtle p-4 bg-page-bg/40 space-y-3 h-full">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary-dark uppercase text-[11px]">
                    {ev.theme === 'crimson' ? 'Giao diện Đỏ truyền thống' : 'Giao diện Công nghệ xanh'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeEventBanner(ev.id)}
                    className="inline-flex items-center px-2 py-1 rounded bg-white border border-slate-200 hover:bg-[#991B1B] hover:text-white text-[#991B1B] font-semibold transition-colors"
                  >
                    <LuTrash2 className="w-3.5 h-3.5 mr-1" />
                    Xóa
                  </button>
                </div>

                <div className="-mx-2 flex flex-wrap">
                  <div className="w-1/2 px-2 mb-2">
                    <label className="block font-semibold mb-1">Nhãn trên</label>
                    <input
                      type="text"
                      value={ev.tag}
                      onChange={(e) =>
                        updateEventBannerField(ev.id, 'tag', e.target.value)
                      }
                      className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded"
                    />
                  </div>
                  <div className="w-1/2 px-2 mb-2">
                    <label className="block font-semibold mb-1">Liên kết đích</label>
                    <input
                      type="text"
                      value={ev.link}
                      onChange={(e) =>
                        updateEventBannerField(ev.id, 'link', e.target.value)
                      }
                      className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Tiêu đề Banner</label>
                  <input
                    type="text"
                    value={ev.title}
                    onChange={(e) =>
                      updateEventBannerField(ev.id, 'title', e.target.value)
                    }
                    className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Mô tả ngắn</label>
                  <textarea
                    rows={2}
                    value={ev.description}
                    onChange={(e) =>
                      updateEventBannerField(ev.id, 'description', e.target.value)
                    }
                    className="w-full p-2 bg-white border border-border-subtle rounded"
                  />
                </div>

                <ImageUploadField
                  label="Ảnh nền tùy chọn"
                  category="banners"
                  value={ev.image_url}
                  onChange={(url) =>
                    updateEventBannerField(ev.id, 'image_url', url)
                  }
                  compact
                />
              </div>
            </div>
          ))}
        </div>

        {/* Add Event Banner Form */}
        <form
          onSubmit={handleAddEventBanner}
          className="pt-4 border-t border-slate-200/80 space-y-3"
        >
          <div className="font-bold text-ink">Thêm Banner sự kiện mới</div>
          <div className="-mx-2 flex flex-wrap items-end">
            <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
              <label className="block font-semibold mb-1">Nhãn ngắn</label>
              <input
                type="text"
                value={evTag}
                onChange={(e) => setEvTag(e.target.value)}
                placeholder="VD: Chuyên đề 2026"
                className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
              />
            </div>
            <div className="w-full sm:w-4/12 px-2 mb-2 sm:mb-0">
              <label className="block font-semibold mb-1">Tiêu đề Banner *</label>
              <input
                type="text"
                required
                value={evTitle}
                onChange={(e) => setEvTitle(e.target.value)}
                placeholder="Tên phong trào / sự kiện..."
                className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
              />
            </div>
            <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
              <label className="block font-semibold mb-1">Đường dẫn khi bấm</label>
              <input
                type="text"
                value={evLink}
                onChange={(e) => setEvLink(e.target.value)}
                className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded font-mono"
              />
            </div>
            <div className="w-full sm:w-2/12 px-2">
              <Select
                value={evTheme}
                onChange={(e) =>
                  setEvTheme(e.target.value as 'crimson' | 'tech')
                }
                className="w-full h-9 px-2 bg-page-bg border border-border-subtle rounded"
              >
                <option value="crimson">Nền Đỏ</option>
                <option value="tech">Nền Xanh</option>
              </Select>
            </div>
          </div>

          <div className="-mx-2 flex flex-wrap items-end">
            <div className="w-full sm:w-5/12 px-2 mb-2 sm:mb-0">
              <label className="block font-semibold mb-1">Mô tả ngắn</label>
              <input
                type="text"
                value={evDesc}
                onChange={(e) => setEvDesc(e.target.value)}
                placeholder="Nội dung tóm tắt..."
                className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
              />
            </div>
            <div className="w-full sm:w-5/12 px-2 mb-2 sm:mb-0">
              <ImageUploadField
                label="Ảnh nền (tùy chọn)"
                category="banners"
                value={evImage}
                onChange={setEvImage}
                compact
              />
            </div>
            <div className="w-full sm:w-2/12 px-2">
              <button
                type="submit"
                className="w-full h-9 inline-flex items-center justify-center rounded bg-primary hover:bg-primary-dark text-white font-bold"
              >
                <LuPlus className="w-4 h-4 mr-1" />
                Thêm
              </button>
            </div>
          </div>
        </form>
      </div>

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'removeEvent'
            ? 'Xác nhận xóa Banner'
            : confirmAction?.type === 'addEvent'
            ? 'Xác nhận thêm Banner sự kiện'
            : 'Xác nhận lưu cấu hình Banner'
        }
        message={
          confirmAction?.type === 'removeEvent'
            ? `Bạn có chắc chắn muốn xóa banner "${confirmAction.title}" khỏi Cổng thông tin?`
            : confirmAction?.type === 'addEvent'
            ? `Thêm banner sự kiện "${evTitle.trim()}" vào cột phải Trang chủ?`
            : 'Lưu toàn bộ thay đổi cấu hình Banner đầu trang, Banner kỷ niệm và danh sách Banner sự kiện?'
        }
        confirmLabel={
          confirmAction?.type === 'removeEvent'
            ? 'Xóa Banner'
            : confirmAction?.type === 'addEvent'
            ? 'Thêm Banner'
            : 'Lưu cấu hình'
        }
        variant={confirmAction?.type === 'removeEvent' ? 'danger' : 'primary'}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
