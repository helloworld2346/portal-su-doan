import { Select } from '../../components/ui/Select';
import React, { useState } from 'react';
import {
  LuArrowDown,
  LuArrowUp,
  LuCheck,
  LuPlus,
  LuSave,
  LuTrash2,
} from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { ImageUploadField } from '../../components/cms/ImageUploadField';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { USE_MOCK_API, cmsApi } from '../../api';
import {
  EventBannerItem,
  EventBannerPosition,
  HorizontalBannerItem,
  HorizontalBannerPosition,
} from '../../types';
import { resolveHorizontalBanners } from '../../components/portal/AnniversaryFullBanner';

const HORIZONTAL_POSITION_OPTIONS: Array<{
  value: HorizontalBannerPosition;
  label: string;
}> = [
  { value: 'before_multimedia', label: 'Trước khối Đa phương tiện (sau Tin tiêu điểm)' },
  { value: 'after_multimedia', label: 'Sau khối Đa phương tiện (trước Tin nổi bật)' },
  { value: 'after_band_1', label: 'Sau khối Tin nổi bật (trước Tin Quân khu & Sư đoàn)' },
  { value: 'after_band_2', label: 'Sau khối Tin Quân khu & Sư đoàn (Mặc định)' },
  { value: 'after_band_3', label: 'Sau khối Tin tức Quân đội' },
  { value: 'after_band_4', label: 'Sau khối Tin thế giới / Trong nước / Đọc nhiều' },
  { value: 'after_band_5', label: 'Sau khối Chuyển đổi số' },
  { value: 'after_extra', label: 'Cuối trang chủ (sau các chuyên mục mở rộng)' },
  { value: 'hidden', label: 'Ẩn banner ngang toàn trang' },
];

const EVENT_POSITION_OPTIONS: Array<{
  value: EventBannerPosition;
  label: string;
}> = [
  { value: 'band_1_right', label: 'Cột phải khối Tin nổi bật (Mặc định)' },
  { value: 'before_notices', label: 'Cột phải — Trước Lời Bác dạy ngày này năm xưa' },
  { value: 'after_notices', label: 'Cột phải — Sau Lời Bác dạy ngày này năm xưa' },
  { value: 'before_most_viewed', label: 'Cột phải — Trước Tin đọc nhiều' },
  { value: 'after_most_viewed', label: 'Cột phải — Sau Tin đọc nhiều' },
];

export const CmsBannersPage: React.FC = () => {
  const { settings, setSettings } = useAppStore();
  const [banners, setBanners] = useState(() => ({
    ...settings.banners,
    horizontal_banners: resolveHorizontalBanners(settings.banners),
  }));
  const [saved, setSaved] = useState(false);

  // Add new horizontal banner form
  const [hzDates, setHzDates] = useState('');
  const [hzTitle, setHzTitle] = useState('');
  const [hzQuote, setHzQuote] = useState('');
  const [hzLink, setHzLink] = useState('/');
  const [hzImage, setHzImage] = useState('');
  const [hzPosition, setHzPosition] =
    useState<HorizontalBannerPosition>('after_band_2');

  // Add new event banner form
  const [evTag, setEvTag] = useState('');
  const [evTitle, setEvTitle] = useState('');
  const [evDesc, setEvDesc] = useState('');
  const [evLink, setEvLink] = useState('/gioi-thieu/lich-su-su-doan-5');
  const [evImage, setEvImage] = useState('');
  const [evTheme, setEvTheme] = useState<'crimson' | 'tech'>('crimson');
  const [evPosition, setEvPosition] = useState<EventBannerPosition>('band_1_right');
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'saveAll' }
    | { type: 'addEvent' }
    | { type: 'removeEvent'; id: number; title: string }
    | { type: 'addHorizontal' }
    | { type: 'removeHorizontal'; id: number; title: string }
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

  const handleAddHorizontalBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hzTitle.trim() && !hzImage.trim()) return;
    setConfirmAction({ type: 'addHorizontal' });
  };

  const removeHorizontalBanner = (id: number) => {
    const list = banners.horizontal_banners || [];
    const target = list.find((b) => b.id === id);
    setConfirmAction({
      type: 'removeHorizontal',
      id,
      title: target?.title || `Banner ngang #${id}`,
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
        position: evPosition,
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
      return;
    }

    if (action.type === 'addHorizontal') {
      const item: HorizontalBannerItem = {
        id: Date.now(),
        dates: hzDates.trim(),
        title: hzTitle.trim(),
        quote: hzQuote.trim(),
        link: hzLink.trim() || '/',
        image_url: hzImage.trim(),
        position: hzPosition,
      };
      const updated = {
        ...banners,
        horizontal_banners: [...(banners.horizontal_banners || []), item],
      };
      await persistBanners(updated);
      setHzDates('');
      setHzTitle('');
      setHzQuote('');
      setHzLink('/');
      setHzImage('');
      return;
    }

    if (action.type === 'removeHorizontal') {
      const updated = {
        ...banners,
        horizontal_banners: (banners.horizontal_banners || []).filter(
          (b) => b.id !== action.id
        ),
      };
      await persistBanners(updated);
    }
  };

  const updateHorizontalBannerField = (
    id: number,
    field: keyof HorizontalBannerItem,
    value: string
  ) => {
    const updated = {
      ...banners,
      horizontal_banners: (banners.horizontal_banners || []).map((b) =>
        b.id === id ? { ...b, [field]: value } : b
      ),
    };
    setBanners(updated);
    setSettings((prev) => ({ ...prev, banners: updated }));
  };

  const moveHorizontalBanner = async (index: number, direction: -1 | 1) => {
    const list = banners.horizontal_banners || [];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const nextList = list.slice();
    const moved = nextList[index];
    nextList[index] = nextList[targetIndex];
    nextList[targetIndex] = moved;
    const updated = { ...banners, horizontal_banners: nextList };
    setSettings((prev) => ({ ...prev, banners: updated }));
    await persistBanners(updated);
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

  const moveEventBanner = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= banners.event_banners.length) return;
    const nextList = banners.event_banners.slice();
    const moved = nextList[index];
    nextList[index] = nextList[targetIndex];
    nextList[targetIndex] = moved;
    const updated = { ...banners, event_banners: nextList };
    setSettings((prev) => ({ ...prev, banners: updated }));
    await persistBanners(updated);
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

      <div className="space-y-6 text-xs">
        {/* 1. Top Hero Banner */}
        <form
          onSubmit={handleSaveAll}
          className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-3"
        >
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
          <div className="pt-1">
            <button
              type="submit"
              className="inline-flex items-center px-4 py-2 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors shadow-sm"
            >
              <LuSave className="w-4 h-4 mr-2" />
              Lưu Banner đầu trang
            </button>
          </div>
        </form>

        {/* 2. Horizontal Full-width Banners */}
        <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-5">
          <div>
            <div className="font-bold uppercase tracking-wider text-primary-dark">
              2. Các Banner ngang toàn trang
            </div>
            <p className="mt-1 text-[11px] text-ink-muted">
              Có thể chỉnh sửa, sắp xếp vị trí hoặc thêm nhiều banner ngang khác nhau. Khi tải ảnh lên, banner sẽ hiển thị nguyên bản ảnh mà không bị đè nền xanh hay đè chữ.
            </p>
          </div>

          <div className="-mx-2.5 flex flex-wrap">
            {(banners.horizontal_banners || []).map((hz, idx) => (
              <div key={hz.id} className="w-full lg:w-1/2 px-2.5 mb-4">
                <div className="rounded-md border border-border-subtle p-4 bg-page-bg/40 space-y-3 h-full">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary-dark uppercase text-[11px]">
                      Banner ngang #{idx + 1}
                    </span>
                    <div className="flex items-center">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveHorizontalBanner(idx, -1)}
                        title="Đưa lên trước"
                        className="inline-flex items-center justify-center w-7 h-7 mr-1 rounded bg-white border border-slate-200 hover:bg-slate-100 text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <LuArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === (banners.horizontal_banners || []).length - 1}
                        onClick={() => moveHorizontalBanner(idx, 1)}
                        title="Đưa xuống sau"
                        className="inline-flex items-center justify-center w-7 h-7 mr-1.5 rounded bg-white border border-slate-200 hover:bg-slate-100 text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <LuArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeHorizontalBanner(hz.id)}
                        className="inline-flex items-center px-2 py-1 rounded bg-white border border-slate-200 hover:bg-[#991B1B] hover:text-white text-[#991B1B] font-semibold transition-colors"
                      >
                        <LuTrash2 className="w-3.5 h-3.5 mr-1" />
                        Xóa
                      </button>
                    </div>
                  </div>

                  <div className="-mx-2 flex flex-wrap">
                    <div className="w-full sm:w-7/12 px-2 mb-2 sm:mb-0">
                      <label className="block font-semibold mb-1">
                        Vị trí hiển thị trên Trang chủ
                      </label>
                      <Select
                        value={hz.position || 'after_band_2'}
                        onChange={(e) =>
                          updateHorizontalBannerField(
                            hz.id,
                            'position',
                            e.target.value
                          )
                        }
                        className="w-full h-8 px-2 bg-white border border-border-subtle rounded"
                      >
                        {HORIZONTAL_POSITION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="w-full sm:w-5/12 px-2">
                      <label className="block font-semibold mb-1">
                        Đường dẫn khi bấm
                      </label>
                      <input
                        type="text"
                        value={hz.link}
                        onChange={(e) =>
                          updateHorizontalBannerField(
                            hz.id,
                            'link',
                            e.target.value
                          )
                        }
                        className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded font-mono"
                      />
                    </div>
                  </div>

                  <div className="-mx-2 flex flex-wrap">
                    <div className="w-full sm:w-7/12 px-2 mb-2 sm:mb-0">
                      <label className="block font-semibold mb-1">
                        Tiêu đề Banner
                      </label>
                      <input
                        type="text"
                        value={hz.title}
                        onChange={(e) =>
                          updateHorizontalBannerField(
                            hz.id,
                            'title',
                            e.target.value
                          )
                        }
                        className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded font-bold"
                      />
                    </div>
                    <div className="w-full sm:w-5/12 px-2">
                      <label className="block font-semibold mb-1">
                        Nhãn trên / Mốc thời gian
                      </label>
                      <input
                        type="text"
                        value={hz.dates}
                        onChange={(e) =>
                          updateHorizontalBannerField(
                            hz.id,
                            'dates',
                            e.target.value
                          )
                        }
                        className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">
                      Khẩu hiệu / Mô tả ngắn (hiển thị khi không dùng ảnh riêng)
                    </label>
                    <input
                      type="text"
                      value={hz.quote}
                      onChange={(e) =>
                        updateHorizontalBannerField(
                          hz.id,
                          'quote',
                          e.target.value
                        )
                      }
                      className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded"
                    />
                  </div>

                  <ImageUploadField
                    label="Ảnh Banner toàn trang (có ảnh sẽ hiển thị nguyên bản, không đè chữ)"
                    category="banners"
                    value={hz.image_url}
                    onChange={(url) =>
                      updateHorizontalBannerField(hz.id, 'image_url', url)
                    }
                    previewShape="landscape"
                    compact
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <button
              type="button"
              onClick={() => setConfirmAction({ type: 'saveAll' })}
              className="inline-flex items-center px-4 py-2 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors shadow-sm"
            >
              <LuSave className="w-4 h-4 mr-2" />
              Lưu thay đổi Banner ngang toàn trang
            </button>
          </div>

          {/* Add Horizontal Banner Form */}
          <form
            onSubmit={handleAddHorizontalBanner}
            className="pt-4 border-t border-slate-200/80 space-y-3"
          >
            <div className="font-bold text-ink">Thêm Banner ngang toàn trang mới</div>
            <div className="-mx-2 flex flex-wrap items-end">
              <div className="w-full sm:w-4/12 px-2 mb-2 sm:mb-0">
                <label className="block font-semibold mb-1">
                  Tiêu đề / Tên Banner *
                </label>
                <input
                  type="text"
                  value={hzTitle}
                  onChange={(e) => setHzTitle(e.target.value)}
                  placeholder="Tên chuyên đề / sự kiện..."
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
                <label className="block font-semibold mb-1">
                  Nhãn trên / Mốc thời gian
                </label>
                <input
                  type="text"
                  value={hzDates}
                  onChange={(e) => setHzDates(e.target.value)}
                  placeholder="VD: Chuyên đề 2026"
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div className="w-full sm:w-2/12 px-2 mb-2 sm:mb-0">
                <label className="block font-semibold mb-1">Đường dẫn</label>
                <input
                  type="text"
                  value={hzLink}
                  onChange={(e) => setHzLink(e.target.value)}
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded font-mono"
                />
              </div>
              <div className="w-full sm:w-3/12 px-2">
                <label className="block font-semibold mb-1">Vị trí hiển thị</label>
                <Select
                  value={hzPosition}
                  onChange={(e) =>
                    setHzPosition(e.target.value as HorizontalBannerPosition)
                  }
                  className="w-full h-9 px-2 bg-page-bg border border-border-subtle rounded"
                >
                  {HORIZONTAL_POSITION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="-mx-2 flex flex-wrap items-end">
              <div className="w-full sm:w-5/12 px-2 mb-2 sm:mb-0">
                <label className="block font-semibold mb-1">
                  Khẩu hiệu / Mô tả ngắn
                </label>
                <input
                  type="text"
                  value={hzQuote}
                  onChange={(e) => setHzQuote(e.target.value)}
                  placeholder="Nội dung hiển thị khi không tải ảnh..."
                  className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div className="w-full sm:w-5/12 px-2 mb-2 sm:mb-0">
                <ImageUploadField
                  label="Ảnh Banner ngang (tùy chọn — có ảnh sẽ không đè chữ)"
                  category="banners"
                  value={hzImage}
                  onChange={setHzImage}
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
      </div>

      {/* 3. Right-column Event Banners */}
      <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-5 text-xs">
        <div className="font-bold uppercase tracking-wider text-primary-dark">
          3. Các Banner sự kiện / chuyên đề (Cột phải Trang chủ)
        </div>

        {/* Existing Event Banners */}
        <div className="-mx-2.5 flex flex-wrap">
          {banners.event_banners.map((ev, idx) => (
            <div key={ev.id} className="w-full lg:w-1/2 px-2.5 mb-4">
              <div className="rounded-md border border-border-subtle p-4 bg-page-bg/40 space-y-3 h-full">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary-dark uppercase text-[11px]">
                    #{idx + 1} •{' '}
                    {ev.theme === 'crimson'
                      ? 'Giao diện Đỏ truyền thống'
                      : 'Giao diện Công nghệ xanh'}
                  </span>
                  <div className="flex items-center">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveEventBanner(idx, -1)}
                      title="Đưa lên trước"
                      className="inline-flex items-center justify-center w-7 h-7 mr-1 rounded bg-white border border-slate-200 hover:bg-slate-100 text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <LuArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === banners.event_banners.length - 1}
                      onClick={() => moveEventBanner(idx, 1)}
                      title="Đưa xuống sau"
                      className="inline-flex items-center justify-center w-7 h-7 mr-1.5 rounded bg-white border border-slate-200 hover:bg-slate-100 text-ink disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      <LuArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEventBanner(ev.id)}
                      className="inline-flex items-center px-2 py-1 rounded bg-white border border-slate-200 hover:bg-[#991B1B] hover:text-white text-[#991B1B] font-semibold transition-colors"
                    >
                      <LuTrash2 className="w-3.5 h-3.5 mr-1" />
                      Xóa
                    </button>
                  </div>
                </div>

                <div className="-mx-2 flex flex-wrap">
                  <div className="w-full sm:w-7/12 px-2 mb-2 sm:mb-0">
                    <label className="block font-semibold mb-1">Vị trí hiển thị</label>
                    <Select
                      value={ev.position || 'band_1_right'}
                      onChange={(e) =>
                        updateEventBannerField(ev.id, 'position', e.target.value)
                      }
                      className="w-full h-8 px-2 bg-white border border-border-subtle rounded"
                    >
                      {EVENT_POSITION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="w-full sm:w-5/12 px-2">
                    <label className="block font-semibold mb-1">Giao diện</label>
                    <Select
                      value={ev.theme}
                      onChange={(e) =>
                        updateEventBannerField(ev.id, 'theme', e.target.value)
                      }
                      className="w-full h-8 px-2 bg-white border border-border-subtle rounded"
                    >
                      <option value="crimson">Nền Đỏ</option>
                      <option value="tech">Nền Xanh</option>
                    </Select>
                  </div>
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

        <div>
          <button
            type="button"
            onClick={() => setConfirmAction({ type: 'saveAll' })}
            className="inline-flex items-center px-4 py-2 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors shadow-sm"
          >
            <LuSave className="w-4 h-4 mr-2" />
            Lưu thay đổi Banner cột phải
          </button>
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
            <div className="w-full sm:w-4/12 px-2 mb-2 sm:mb-0">
              <label className="block font-semibold mb-1">Mô tả ngắn</label>
              <input
                type="text"
                value={evDesc}
                onChange={(e) => setEvDesc(e.target.value)}
                placeholder="Nội dung tóm tắt..."
                className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
              />
            </div>
            <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
              <label className="block font-semibold mb-1">Vị trí hiển thị</label>
              <Select
                value={evPosition}
                onChange={(e) =>
                  setEvPosition(e.target.value as EventBannerPosition)
                }
                className="w-full h-9 px-2 bg-page-bg border border-border-subtle rounded"
              >
                {EVENT_POSITION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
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
          confirmAction?.type === 'removeEvent' ||
          confirmAction?.type === 'removeHorizontal'
            ? 'Xác nhận xóa Banner'
            : confirmAction?.type === 'addEvent' ||
              confirmAction?.type === 'addHorizontal'
            ? 'Xác nhận thêm Banner'
            : 'Xác nhận lưu cấu hình Banner'
        }
        message={
          confirmAction?.type === 'removeEvent' ||
          confirmAction?.type === 'removeHorizontal'
            ? `Bạn có chắc chắn muốn xóa banner "${confirmAction.title}" khỏi Cổng thông tin?`
            : confirmAction?.type === 'addEvent'
            ? `Thêm banner sự kiện "${evTitle.trim()}" vào Trang chủ?`
            : confirmAction?.type === 'addHorizontal'
            ? `Thêm banner ngang "${hzTitle.trim() || 'Banner ảnh mới'}" vào Trang chủ?`
            : 'Lưu toàn bộ thay đổi cấu hình Banner đầu trang, Banner ngang toàn trang và Banner cột phải?'
        }
        confirmLabel={
          confirmAction?.type === 'removeEvent' ||
          confirmAction?.type === 'removeHorizontal'
            ? 'Xóa Banner'
            : confirmAction?.type === 'addEvent' ||
              confirmAction?.type === 'addHorizontal'
            ? 'Thêm Banner'
            : 'Lưu cấu hình'
        }
        variant={
          confirmAction?.type === 'removeEvent' ||
          confirmAction?.type === 'removeHorizontal'
            ? 'danger'
            : 'primary'
        }
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
