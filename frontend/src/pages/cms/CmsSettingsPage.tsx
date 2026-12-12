import React, { useState } from 'react';
import { LuCheck, LuSave } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { USE_MOCK_API, cmsApi } from '../../api';
import { ConfirmModal } from '../../components/cms/ConfirmModal';

export const CmsSettingsPage: React.FC = () => {
  const { settings, setSettings, currentUser } = useAppStore();
  const [siteTitle, setSiteTitle] = useState(settings.site_title);
  const [unitName, setUnitName] = useState(settings.unit_name);
  const [unitSubname, setUnitSubname] = useState(settings.unit_subname);
  const [slogan, setSlogan] = useState(settings.slogan);
  const [footerEditor, setFooterEditor] = useState(settings.footer_editor);
  const [footerAddress, setFooterAddress] = useState(settings.footer_address);
  const [footerPhone, setFooterPhone] = useState(settings.footer_phone);
  const [saved, setSaved] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setConfirmSaveOpen(true);
  };

  const executeSave = async () => {
    setConfirmSaveOpen(false);
    const patch = {
      site_title: isAdmin ? siteTitle.trim() : settings.site_title,
      unit_name: isAdmin ? unitName.trim() : settings.unit_name,
      unit_subname: isAdmin ? unitSubname.trim() : settings.unit_subname,
      slogan: slogan.trim(),
      footer_editor: isAdmin ? footerEditor.trim() : settings.footer_editor,
      footer_address: isAdmin ? footerAddress.trim() : settings.footer_address,
      footer_phone: isAdmin ? footerPhone.trim() : settings.footer_phone,
    };
    if (!USE_MOCK_API) {
      try {
        const updated = await cmsApi.settings.update(patch);
        setSettings(updated);
      } catch {
        return;
      }
    } else {
      setSettings((prev) => ({ ...prev, ...patch }));
    }
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Cấu hình Hệ thống & Khẩu hiệu chạy chữ (Marquee)
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Quản trị thông tin định danh Cổng thông tin điện tử Sư đoàn và dải chữ tuyên truyền chạy ngang dưới thanh điều hướng.
          </p>
        </div>
        {saved && (
          <div className="mt-2 sm:mt-0 inline-flex items-center px-3 py-1.5 rounded bg-[#E6F4EA] border border-[#1F5B37]/20 text-[#1F5B37] text-xs font-bold">
            <LuCheck className="w-4 h-4 mr-1.5" />
            Đã lưu cấu hình! Cập nhật ngay ngoài Cổng thông tin.
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-5 text-xs">
        {/* Marquee Slogan (Editable by both Admin & Editor) */}
        <div className="bg-white rounded-md border border-border-subtle p-5 shadow-sm">
          <div className="font-bold uppercase tracking-wider text-[#8B1A1A] mb-1">
            Nội dung chạy chữ (Marquee) dưới thanh Navbar
          </div>
          <p className="text-[11px] text-ink-muted mb-3">
            Ngăn cách nhiều khẩu hiệu bằng dấu <code className="px-1 py-0.5 bg-page-bg rounded">|</code> — hệ thống sẽ tự động hiển thị ngăn cách bằng ngôi sao vàng ★.
          </p>
          <textarea
            rows={3}
            value={slogan}
            onChange={(e) => setSlogan(e.target.value)}
            className="w-full p-3 bg-page-bg border border-border-subtle rounded font-semibold text-[#B91C1C]"
          />
        </div>

        {/* Unit & Footer Settings (Admin editable; Editor read-only) */}
        <div className="bg-white rounded-md border border-border-subtle p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="font-bold uppercase tracking-wider text-primary-dark">
              Thông tin đơn vị & Chân trang (Footer)
            </div>
            {!isAdmin && (
              <span className="text-[11px] text-ink-muted">
                (Chỉ Quản trị viên Admin mới được chỉnh sửa mục này)
              </span>
            )}
          </div>

          <div className="-mx-2 flex flex-wrap">
            <div className="w-full sm:w-6/12 px-2 mb-3">
              <label className="block font-semibold mb-1">Tên Cổng thông tin</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded disabled:opacity-60"
              />
            </div>
            <div className="w-full sm:w-3/12 px-2 mb-3">
              <label className="block font-semibold mb-1">Tên đơn vị</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={unitName}
                onChange={(e) => setUnitName(e.target.value)}
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded disabled:opacity-60"
              />
            </div>
            <div className="w-full sm:w-3/12 px-2 mb-3">
              <label className="block font-semibold mb-1">Đơn vị cấp trên</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={unitSubname}
                onChange={(e) => setUnitSubname(e.target.value)}
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded disabled:opacity-60"
              />
            </div>
            <div className="w-full sm:w-4/12 px-2 mb-3 sm:mb-0">
              <label className="block font-semibold mb-1">Cơ quan chủ quản / Ban biên tập</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={footerEditor}
                onChange={(e) => setFooterEditor(e.target.value)}
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded disabled:opacity-60"
              />
            </div>
            <div className="w-full sm:w-5/12 px-2 mb-3 sm:mb-0">
              <label className="block font-semibold mb-1">Địa chỉ đơn vị</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={footerAddress}
                onChange={(e) => setFooterAddress(e.target.value)}
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded disabled:opacity-60"
              />
            </div>
            <div className="w-full sm:w-3/12 px-2">
              <label className="block font-semibold mb-1">Điện thoại quân sự</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={footerPhone}
                onChange={(e) => setFooterPhone(e.target.value)}
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        <div>
          <button
            type="submit"
            className="inline-flex items-center px-5 py-2.5 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
          >
            <LuSave className="w-4 h-4 mr-2" />
            Lưu cấu hình hệ thống
          </button>
        </div>
      </form>

      <ConfirmModal
        open={confirmSaveOpen}
        title="Xác nhận lưu cấu hình hệ thống"
        message="Bạn có chắc chắn muốn lưu các thay đổi cấu hình định danh Sư đoàn và khẩu hiệu chạy chữ?"
        confirmLabel="Lưu cấu hình"
        variant="primary"
        onConfirm={executeSave}
        onCancel={() => setConfirmSaveOpen(false)}
      />
    </div>
  );
};
