import React, { useState } from 'react';
import { LuCheck, LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { ImageUploadField } from '../../components/cms/ImageUploadField';
import { USE_MOCK_API, cmsApi } from '../../api';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { HistoryMilestone, UnitHistoryProfile } from '../../types';

export const CmsHistoryPage: React.FC = () => {
  const { unitHistories, setUnitHistories } = useAppStore();
  const [selectedSlug, setSelectedSlug] = useState<string>(
    unitHistories[0]?.slug || 'lich-su-su-doan-5'
  );
  const [savedToast, setSavedToast] = useState('');

  // New milestone form
  const [msPeriod, setMsPeriod] = useState('');
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msImage, setMsImage] = useState('');
  const [msCaption, setMsCaption] = useState('');

  // New gallery photo form
  const [galImage, setGalImage] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'saveUnit' }
    | { type: 'addMilestone' }
    | { type: 'removeMilestone'; idx: number; title: string }
    | { type: 'addGallery' }
    | { type: 'removeGallery'; idx: number }
    | null
  >(null);

  const currentUnit =
    unitHistories.find((u) => u.slug === selectedSlug) || unitHistories[0];

  if (!currentUnit) return null;

  const persistCurrentUnit = async (unitToSave: UnitHistoryProfile, msg?: string) => {
    if (!USE_MOCK_API) {
      try {
        const updated = await cmsApi.unitHistories.update(
          unitToSave.slug,
          unitToSave
        );
        setUnitHistories((prev) =>
          prev.map((u) => (u.slug === updated.slug ? updated : u))
        );
      } catch {
        return;
      }
    }
    showSaved(msg);
  };

  const showSaved = (msg = 'Đã lưu lịch sử đơn vị!') => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(''), 2500);
  };

  const updateCurrentUnit = (
    updater: (prev: UnitHistoryProfile) => UnitHistoryProfile
  ) => {
    setUnitHistories((prev) =>
      prev.map((u) => (u.slug === currentUnit.slug ? updater(u) : u))
    );
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msPeriod.trim() || !msTitle.trim()) return;
    setConfirmAction({ type: 'addMilestone' });
  };

  const updateMilestone = (
    idx: number,
    field: keyof HistoryMilestone,
    val: string
  ) => {
    updateCurrentUnit((u) => ({
      ...u,
      timeline: u.timeline.map((m, i) =>
        i === idx ? { ...m, [field]: val } : m
      ),
    }));
  };

  const removeMilestone = (idx: number) => {
    const target = currentUnit.timeline[idx];
    setConfirmAction({
      type: 'removeMilestone',
      idx,
      title: target?.title || `Mốc #${idx + 1}`,
    });
  };

  const handleAddGallery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!galImage.trim()) return;
    setConfirmAction({ type: 'addGallery' });
  };

  const removeGallery = (idx: number) => {
    setConfirmAction({ type: 'removeGallery', idx });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.type === 'saveUnit') {
      await persistCurrentUnit(currentUnit);
      return;
    }

    if (action.type === 'addMilestone') {
      const item: HistoryMilestone = {
        period: msPeriod.trim(),
        title: msTitle.trim(),
        description: msDesc.trim(),
        image_url: msImage.trim() || currentUnit.hero_image,
        caption: msCaption.trim() || msTitle.trim(),
      };
      updateCurrentUnit((u) => ({
        ...u,
        timeline: [...u.timeline, item],
      }));
      setMsPeriod('');
      setMsTitle('');
      setMsDesc('');
      setMsImage('');
      setMsCaption('');
      showSaved('Đã thêm mốc son lịch sử mới!');
      return;
    }

    if (action.type === 'removeMilestone') {
      updateCurrentUnit((u) => ({
        ...u,
        timeline: u.timeline.filter((_, i) => i !== action.idx),
      }));
      return;
    }

    if (action.type === 'addGallery') {
      updateCurrentUnit((u) => ({
        ...u,
        gallery: [
          ...u.gallery,
          { image_url: galImage.trim(), caption: galCaption.trim() },
        ],
      }));
      setGalImage('');
      setGalCaption('');
      showSaved('Đã thêm ảnh tư liệu!');
      return;
    }

    if (action.type === 'removeGallery') {
      updateCurrentUnit((u) => ({
        ...u,
        gallery: u.gallery.filter((_, i) => i !== action.idx),
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Quản lý Lịch sử &amp; Truyền thống đơn vị
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Chỉnh sửa nội dung giới thiệu, câu truyền thống, các mốc son lịch sử, ảnh tư liệu và phần thưởng của Sư đoàn 5 &amp; các Trung đoàn.
          </p>
        </div>
        {savedToast && (
          <div className="mt-2 sm:mt-0 inline-flex items-center px-3 py-1.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
            <LuCheck className="w-4 h-4 mr-1.5" />
            {savedToast}
          </div>
        )}
      </div>

      {/* Unit Selector Tabs */}
      <div className="flex flex-wrap border-b border-border-subtle">
        {unitHistories.map((u) => (
          <button
            key={u.slug}
            type="button"
            onClick={() => setSelectedSlug(u.slug)}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors mr-1 ${
              u.slug === currentUnit.slug
                ? 'border-primary text-primary-dark bg-white'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {u.short_label}
          </button>
        ))}
      </div>

      {/* Section 1: Core Info & Hero Image */}
      <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <div className="font-bold uppercase tracking-wider text-primary-dark">
            1. Thông tin chung &amp; Ảnh đại diện ({currentUnit.short_label})
          </div>
          <button
            type="button"
            onClick={() => setConfirmAction({ type: 'saveUnit' })}
            className="inline-flex items-center px-3.5 py-1.5 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
          >
            <LuSave className="w-3.5 h-3.5 mr-1.5" />
            Lưu thay đổi
          </button>
        </div>

        <div className="-mx-2.5 flex flex-wrap">
          <div className="w-full md:w-7/12 px-2.5 space-y-3">
            <div>
              <label className="block font-bold text-ink mb-1">
                Tên trang lịch sử đơn vị
              </label>
              <input
                type="text"
                value={currentUnit.name}
                onChange={(e) =>
                  updateCurrentUnit((u) => ({ ...u, name: e.target.value }))
                }
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded font-semibold"
              />
            </div>

            <div className="-mx-2 flex flex-wrap">
              <div className="w-1/2 px-2">
                <label className="block font-bold text-ink mb-1">
                  Ngày truyền thống
                </label>
                <input
                  type="text"
                  value={currentUnit.founded_date}
                  onChange={(e) =>
                    updateCurrentUnit((u) => ({
                      ...u,
                      founded_date: e.target.value,
                    }))
                  }
                  className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
                />
              </div>
              <div className="w-1/2 px-2">
                <label className="block font-bold text-ink mb-1">
                  Danh hiệu cao quý
                </label>
                <input
                  type="text"
                  value={currentUnit.honor_badge}
                  onChange={(e) =>
                    updateCurrentUnit((u) => ({
                      ...u,
                      honor_badge: e.target.value,
                    }))
                  }
                  className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-ink mb-1">
                Truyền thống đơn vị
              </label>
              <input
                type="text"
                value={currentUnit.tradition}
                onChange={(e) =>
                  updateCurrentUnit((u) => ({ ...u, tradition: e.target.value }))
                }
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded italic font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-ink mb-1">
                Giới thiệu khái quát
              </label>
              <textarea
                rows={3}
                value={currentUnit.summary}
                onChange={(e) =>
                  updateCurrentUnit((u) => ({ ...u, summary: e.target.value }))
                }
                className="w-full p-3 bg-page-bg border border-border-subtle rounded leading-relaxed"
              />
            </div>
          </div>

          <div className="w-full md:w-5/12 px-2.5 mt-4 md:mt-0 space-y-3">
            <ImageUploadField
              label="Ảnh đại diện trang Lịch sử"
              category="history"
              value={currentUnit.hero_image}
              onChange={(url) =>
                updateCurrentUnit((u) => ({ ...u, hero_image: url }))
              }
              previewShape="landscape"
            />

            <div>
              <label className="block font-bold text-ink mb-1">
                Phần thưởng &amp; Dấu ấn tiêu biểu (mỗi dòng 1 mục)
              </label>
              <textarea
                rows={4}
                value={currentUnit.highlights.join('\n')}
                onChange={(e) =>
                  updateCurrentUnit((u) => ({
                    ...u,
                    highlights: e.target.value
                      .split('\n')
                      .filter((s) => s.trim() !== ''),
                  }))
                }
                className="w-full p-2.5 bg-page-bg border border-border-subtle rounded"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Historical Timeline Milestones */}
      <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-4 text-xs">
        <div className="font-bold uppercase tracking-wider text-primary-dark">
          2. Các mốc son lịch sử ({currentUnit.timeline.length} mốc)
        </div>

        <div className="space-y-4">
          {currentUnit.timeline.map((ms, idx) => (
            <div
              key={`${currentUnit.slug}-ms-${idx}`}
              className="rounded-md border border-border-subtle bg-page-bg/40 p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="px-2.5 py-0.5 rounded bg-primary text-white font-bold">
                  Mốc #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeMilestone(idx)}
                  className="inline-flex items-center px-2 py-1 rounded bg-white border border-slate-200 hover:bg-[#991B1B] hover:text-white text-[#991B1B] font-semibold transition-colors"
                >
                  <LuTrash2 className="w-3.5 h-3.5 mr-1" />
                  Xóa mốc
                </button>
              </div>

              <div className="-mx-2 flex flex-wrap">
                <div className="w-full md:w-3/12 px-2 mb-2">
                  <label className="block font-semibold mb-1">Giai đoạn / Năm</label>
                  <input
                    type="text"
                    value={ms.period}
                    onChange={(e) =>
                      updateMilestone(idx, 'period', e.target.value)
                    }
                    className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded font-bold"
                  />
                </div>
                <div className="w-full md:w-9/12 px-2 mb-2">
                  <label className="block font-semibold mb-1">Tiêu đề mốc son</label>
                  <input
                    type="text"
                    value={ms.title}
                    onChange={(e) =>
                      updateMilestone(idx, 'title', e.target.value)
                    }
                    className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded font-bold"
                  />
                </div>
                <div className="w-full md:w-7/12 px-2 mb-2 md:mb-0">
                  <label className="block font-semibold mb-1">Mô tả chi tiết</label>
                  <textarea
                    rows={2}
                    value={ms.description}
                    onChange={(e) =>
                      updateMilestone(idx, 'description', e.target.value)
                    }
                    className="w-full p-2 bg-white border border-border-subtle rounded"
                  />
                </div>
                <div className="w-full md:w-5/12 px-2 space-y-2">
                  <ImageUploadField
                    label="Ảnh tư liệu mốc son"
                    category="history"
                    value={ms.image_url}
                    onChange={(url) => updateMilestone(idx, 'image_url', url)}
                    compact
                  />
                  <input
                    type="text"
                    value={ms.caption}
                    onChange={(e) =>
                      updateMilestone(idx, 'caption', e.target.value)
                    }
                    placeholder="Chú thích ảnh..."
                    className="w-full h-8 px-2.5 bg-white border border-border-subtle rounded italic"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add New Milestone */}
        <form
          onSubmit={handleAddMilestone}
          className="pt-4 border-t border-slate-200/80 space-y-3"
        >
          <div className="font-bold text-ink">Thêm mốc son lịch sử mới</div>
          <div className="-mx-2 flex flex-wrap">
            <div className="w-full sm:w-3/12 px-2 mb-2">
              <label className="block font-semibold mb-1">Giai đoạn *</label>
              <input
                type="text"
                required
                value={msPeriod}
                onChange={(e) => setMsPeriod(e.target.value)}
                placeholder="VD: 2026"
                className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
              />
            </div>
            <div className="w-full sm:w-9/12 px-2 mb-2">
              <label className="block font-semibold mb-1">Tiêu đề sự kiện *</label>
              <input
                type="text"
                required
                value={msTitle}
                onChange={(e) => setMsTitle(e.target.value)}
                placeholder="VD: Đón nhận Huân chương Bảo vệ Tổ quốc..."
                className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
              />
            </div>
            <div className="w-full sm:w-6/12 px-2 mb-2 sm:mb-0">
              <label className="block font-semibold mb-1">Nội dung mô tả</label>
              <input
                type="text"
                value={msDesc}
                onChange={(e) => setMsDesc(e.target.value)}
                placeholder="Tóm tắt ý nghĩa sự kiện..."
                className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
              />
            </div>
            <div className="w-full sm:w-4/12 px-2 mb-2 sm:mb-0">
              <ImageUploadField
                label="Ảnh tư liệu"
                category="history"
                value={msImage}
                onChange={setMsImage}
                compact
              />
            </div>
            <div className="w-full sm:w-2/12 px-2 flex items-end">
              <button
                type="submit"
                className="w-full h-9 inline-flex items-center justify-center rounded bg-primary hover:bg-primary-dark text-white font-bold"
              >
                <LuPlus className="w-4 h-4 mr-1" />
                Thêm mốc
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Section 3: Historical Gallery */}
      <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm space-y-4 text-xs">
        <div className="font-bold uppercase tracking-wider text-primary-dark">
          3. Hình ảnh tư liệu tiêu biểu ({currentUnit.gallery.length} ảnh)
        </div>

        <div className="-mx-2.5 flex flex-wrap">
          {currentUnit.gallery.map((g, idx) => (
            <div key={idx} className="w-full sm:w-1/3 px-2.5 mb-4">
              <div className="rounded border border-border-subtle overflow-hidden bg-page-bg/40 h-full flex flex-col">
                <div className="ratio-16-9">
                  <img
                    src={g.image_url}
                    alt={g.caption}
                    className="ratio-inner object-cover"
                  />
                </div>
                <div className="p-2.5 flex items-center justify-between flex-1">
                  <span className="text-[11px] text-ink-muted line-clamp-2 pr-2">
                    {g.caption || 'Ảnh tư liệu'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeGallery(idx)}
                    className="p-1 rounded hover:bg-[#991B1B] hover:text-white text-[#991B1B] flex-shrink-0"
                    title="Xóa ảnh"
                  >
                    <LuTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddGallery}
          className="pt-3 border-t border-slate-200/80 -mx-2 flex flex-wrap items-end"
        >
          <div className="w-full sm:w-5/12 px-2 mb-2 sm:mb-0">
            <ImageUploadField
              label="Tải ảnh tư liệu mới"
              category="history"
              value={galImage}
              onChange={setGalImage}
              compact
            />
          </div>
          <div className="w-full sm:w-5/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Chú thích ảnh</label>
            <input
              type="text"
              value={galCaption}
              onChange={(e) => setGalCaption(e.target.value)}
              placeholder="VD: Cán bộ, chiến sĩ Sư đoàn 5 trên thao trường..."
              className="w-full h-8 px-2.5 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-2/12 px-2">
            <button
              type="submit"
              className="w-full h-8 inline-flex items-center justify-center rounded bg-primary hover:bg-primary-dark text-white font-bold"
            >
              <LuPlus className="w-4 h-4 mr-1" />
              Thêm ảnh
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'removeMilestone'
            ? 'Xác nhận xóa mốc son lịch sử'
            : confirmAction?.type === 'removeGallery'
            ? 'Xác nhận xóa ảnh tư liệu'
            : confirmAction?.type === 'addMilestone'
            ? 'Xác nhận thêm mốc son lịch sử'
            : confirmAction?.type === 'addGallery'
            ? 'Xác nhận thêm ảnh tư liệu'
            : 'Xác nhận lưu lịch sử đơn vị'
        }
        message={
          confirmAction?.type === 'removeMilestone'
            ? `Bạn có chắc chắn muốn xóa mốc lịch sử "${confirmAction.title}"?`
            : confirmAction?.type === 'removeGallery'
            ? 'Bạn có chắc chắn muốn xóa ảnh tư liệu này?'
            : confirmAction?.type === 'addMilestone'
            ? `Thêm mốc son lịch sử "${msTitle.trim()}" (${msPeriod.trim()})?`
            : confirmAction?.type === 'addGallery'
            ? 'Thêm ảnh tư liệu mới vào trang lịch sử đơn vị?'
            : `Lưu toàn bộ nội dung lịch sử truyền thống cho "${currentUnit.name}"?`
        }
        confirmLabel={
          confirmAction?.type === 'removeMilestone' || confirmAction?.type === 'removeGallery'
            ? 'Xóa'
            : 'Xác nhận'
        }
        variant={
          confirmAction?.type === 'removeMilestone' || confirmAction?.type === 'removeGallery'
            ? 'danger'
            : 'primary'
        }
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
