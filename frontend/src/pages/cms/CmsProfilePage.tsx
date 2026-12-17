import React, { useState } from 'react';
import {
  LuCamera,
  LuCheck,
  LuKeyRound,
  LuPhone,
  LuSave,
  LuShield,
  LuUser,
} from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { USE_MOCK_API, authApi } from '../../api';
import { uploadImageFile } from '../../utils/upload';
import { UserRole } from '../../types';

const ROLE_TEXT: Record<UserRole, string> = {
  admin: 'Quản trị viên (Admin)',
  editor: 'Biên tập viên',
  contributor: 'Cộng tác viên',
  archive: 'Lưu trữ đơn vị',
  archive_uploader: 'Tài khoản tải lên chờ duyệt',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'CB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const CmsProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUserProfile } = useAppStore();

  const [fullName, setFullName] = useState(currentUser?.full_name || '');
  const [rank, setRank] = useState(currentUser?.rank || '');
  const [position, setPosition] = useState(currentUser?.position || '');
  const [unit, setUnit] = useState(currentUser?.unit || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatar_url || '');
  const [profileSaved, setProfileSaved] = useState(false);

  // Change password state
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSaved, setPwdSaved] = useState(false);
  const [confirmPwdOpen, setConfirmPwdOpen] = useState(false);

  if (!currentUser) return null;

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageFile(file, 'avatars');
      setAvatarUrl(url);
    } catch {
      // Ignore upload error silently
    }
    e.target.value = '';
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    await updateCurrentUserProfile({
      full_name: fullName.trim(),
      rank: rank.trim(),
      position: position.trim(),
      unit: unit.trim(),
      phone: phone.trim(),
      avatar_url: avatarUrl.trim(),
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSaved(false);
    if (newPwd.length < 6) {
      setPwdError('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError('Mật khẩu xác nhận không khớp.');
      return;
    }
    setConfirmPwdOpen(true);
  };

  const executeChangePassword = async () => {
    setConfirmPwdOpen(false);
    if (!USE_MOCK_API) {
      try {
        await authApi.changePassword({
          current_password: oldPwd,
          new_password: newPwd,
        });
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          'Không thể đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu hiện tại.';
        setPwdError(msg);
        return;
      }
    }
    setOldPwd('');
    setNewPwd('');
    setConfirmPwd('');
    setPwdSaved(true);
    window.setTimeout(() => setPwdSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Hồ sơ tài khoản cá nhân
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Cập nhật ảnh đại diện, cấp bậc, chức vụ, đơn vị công tác, số điện thoại liên hệ và bảo mật mật khẩu.
          </p>
        </div>
        {profileSaved && (
          <div className="mt-2 sm:mt-0 inline-flex items-center px-3 py-1.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
            <LuCheck className="w-4 h-4 mr-1.5" />
            Đã lưu hồ sơ tài khoản thành công!
          </div>
        )}
      </div>

      <div className="-mx-3 flex flex-wrap">
        {/* Left 8 cols: Profile Info Form */}
        <div className="w-full lg:w-8/12 px-3 mb-5 lg:mb-0">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-md border border-slate-200/80 shadow-sm p-6 text-xs space-y-5"
          >
            {/* Avatar + Summary Header */}
            <div className="flex flex-wrap items-center pb-5 border-b border-slate-100">
              <div className="relative mr-5 mb-3 sm:mb-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={fullName}
                    className="w-20 h-20 rounded-full object-cover border-2 border-primary/30 shadow-sm"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-[#E6F4F9] border-2 border-primary/30 flex items-center justify-center font-serif text-xl font-black text-primary-dark">
                    {getInitials(fullName || currentUser.full_name)}
                  </div>
                )}
                <label
                  htmlFor="profile-avatar-upload"
                  className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary hover:bg-primary-dark text-white flex items-center justify-center cursor-pointer shadow"
                  title="Chọn ảnh đại diện từ máy"
                >
                  <LuCamera className="w-3.5 h-3.5" />
                </label>
                <input
                  id="profile-avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFile}
                  className="hidden"
                />
              </div>

              <div className="flex-1 min-w-[220px]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                  {ROLE_TEXT[currentUser.role]}
                </div>
                <div className="font-serif text-lg font-bold text-ink mt-0.5">
                  {rank ? `${rank} ` : ''}
                  {fullName || currentUser.full_name}
                </div>
                <div className="text-ink-muted mt-0.5">
                  Tên đăng nhập:{' '}
                  <span className="font-mono font-semibold text-ink">
                    {currentUser.username}
                  </span>
                </div>
              </div>
            </div>

            {/* Fields */}
            <div className="-mx-2.5 flex flex-wrap">
              <div className="w-full sm:w-6/12 px-2.5 mb-4">
                <label className="block font-bold text-ink mb-1.5">
                  Họ và tên *
                </label>
                <div className="relative">
                  <LuUser className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn An"
                    className="w-full h-9 pl-9 pr-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none font-semibold"
                  />
                </div>
              </div>

              <div className="w-full sm:w-6/12 px-2.5 mb-4">
                <label className="block font-bold text-ink mb-1.5">
                  Cấp bậc (Quân hàm)
                </label>
                <div className="relative">
                  <LuShield className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={rank}
                    onChange={(e) => setRank(e.target.value)}
                    placeholder="VD: Thượng tá, Thiếu tá, Đại úy..."
                    className="w-full h-9 pl-9 pr-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="w-full sm:w-6/12 px-2.5 mb-4">
                <label className="block font-bold text-ink mb-1.5">Chức vụ</label>
                <input
                  type="text"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="VD: Trợ lý Tuyên huấn, Trưởng ban..."
                  className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
                />
              </div>

              <div className="w-full sm:w-6/12 px-2.5 mb-4">
                <label className="block font-bold text-ink mb-1.5">
                  Đơn vị công tác
                </label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="VD: Phòng Chính trị — Sư đoàn 5"
                  className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
                />
              </div>

              <div className="w-full sm:w-6/12 px-2.5 mb-4 sm:mb-0">
                <label className="block font-bold text-ink mb-1.5">
                  Số điện thoại
                </label>
                <div className="relative">
                  <LuPhone className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0982 115 204"
                    className="w-full h-9 pl-9 pr-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="w-full sm:w-6/12 px-2.5">
                <label className="block font-bold text-ink mb-1.5">
                  Đường dẫn ảnh đại diện (URL)
                </label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="/uploads/avatar.jpg hoặc tải ảnh bên trên"
                  className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center px-5 py-2.5 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
              >
                <LuSave className="w-4 h-4 mr-1.5" />
                Lưu hồ sơ cá nhân
              </button>
            </div>
          </form>
        </div>

        {/* Right 4 cols: Change Password Card */}
        <div className="w-full lg:w-4/12 px-3">
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-md border border-slate-200/80 shadow-sm p-6 text-xs space-y-4"
          >
            <div className="flex items-center pb-3 border-b border-slate-100">
              <div className="w-8 h-8 rounded bg-[#EFF6F9] text-primary-dark flex items-center justify-center mr-2.5">
                <LuKeyRound className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-ink text-sm">Đổi mật khẩu</div>
                <div className="text-[11px] text-ink-muted">
                  Bảo mật tài khoản đăng nhập CMS
                </div>
              </div>
            </div>

            {pwdError && (
              <div className="px-3 py-2 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] font-semibold">
                {pwdError}
              </div>
            )}
            {pwdSaved && (
              <div className="px-3 py-2 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-semibold">
                Đã đổi mật khẩu thành công!
              </div>
            )}

            <div>
              <label className="block font-bold text-ink mb-1">
                Mật khẩu hiện tại *
              </label>
              <input
                type="password"
                required
                value={oldPwd}
                onChange={(e) => setOldPwd(e.target.value)}
                placeholder="••••••••"
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-ink mb-1">
                Mật khẩu mới *
              </label>
              <input
                type="password"
                required
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-ink mb-1">
                Xác nhận mật khẩu mới *
              </label>
              <input
                type="password"
                required
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full h-9 rounded bg-ink hover:bg-primary-dark text-white font-bold transition-colors"
            >
              Cập nhật mật khẩu
            </button>
          </form>
        </div>
      </div>

      <ConfirmModal
        open={confirmPwdOpen}
        title="Xác nhận đổi mật khẩu"
        message="Bạn có chắc chắn muốn cập nhật mật khẩu mới cho tài khoản cá nhân không?"
        confirmLabel="Xác nhận đổi mật khẩu"
        variant="warning"
        onConfirm={executeChangePassword}
        onCancel={() => setConfirmPwdOpen(false)}
      />
    </div>
  );
};
