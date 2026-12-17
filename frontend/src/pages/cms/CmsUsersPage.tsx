import { Select } from '../../components/ui/Select';
import React, { useEffect, useState } from 'react';
import {
  LuCheck,
  LuKeyRound,
  LuLock,
  LuLockOpen,
  LuRefreshCw,
  LuTrash2,
  LuUserPlus,
  LuX,
} from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { CmsPagination } from '../../components/cms/CmsPagination';
import { USE_MOCK_API, cmsUsersApi } from '../../api';
import { User, UserRole } from '../../types';

const ROLE_META: Record<UserRole, { label: string; cls: string }> = {
  admin: { label: 'Admin', cls: 'bg-[#8B1A1A] text-white' },
  editor: { label: 'Biên tập viên', cls: 'bg-primary text-white' },
  contributor: { label: 'Cộng tác viên', cls: 'bg-[#1F5B37] text-white' },
  archive: { label: 'Lưu trữ đơn vị', cls: 'bg-[#B45309] text-white' },
  archive_uploader: { label: 'Tải lên chờ duyệt', cls: 'bg-[#0369A1] text-white' },
};

function generateTempPassword(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const c1 = chars[Math.floor(Math.random() * chars.length)];
  const c2 = chars[Math.floor(Math.random() * chars.length)];
  return `SD5@${c1}${c2}${num}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length <= 1) return (parts[0] || 'CB').slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const CmsUsersPage: React.FC = () => {
  const { users, setUsers, currentUser } = useAppStore();
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [rank, setRank] = useState('');
  const [position, setPosition] = useState('');
  const [unit, setUnit] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('contributor');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Reset Password Modal state
  const [resetTarget, setResetTarget] = useState<User | null>(null);
  const [tempPassword, setTempPassword] = useState('');
  const [resetError, setResetError] = useState('');

  // Confirm Lock / Delete Modal state
  const [confirmAction, setConfirmAction] = useState<{
    type: 'lock' | 'delete';
    user: User;
  } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3500);
  };

  useEffect(() => {
    if (USE_MOCK_API) return;
    let active = true;
    cmsUsersApi
      .list()
      .then((list) => {
        if (active) setUsers(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [setUsers]);

  const [confirmCreateOpen, setConfirmCreateOpen] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const uname = username.trim().toLowerCase();
    if (!uname || !fullName.trim()) return;
    setConfirmCreateOpen(true);
  };

  const executeCreate = async () => {
    setConfirmCreateOpen(false);
    setError('');
    const uname = username.trim().toLowerCase();
    if (!uname || !fullName.trim()) return;

    if (!USE_MOCK_API) {
      try {
        const created = await cmsUsersApi.create({
          username: uname,
          full_name: fullName.trim(),
          rank: rank.trim(),
          position: position.trim(),
          unit: unit.trim() || 'Cơ quan Sư đoàn 5',
          phone: phone.trim(),
          role,
        });
        setUsers((prev) => [...prev, created]);
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          'Không thể tạo tài khoản.';
        setError(msg);
        return;
      }
    } else {
      if (users.some((u) => u.username.toLowerCase() === uname)) {
        setError('Tên đăng nhập đã tồn tại.');
        return;
      }
      const next: User = {
        id: Date.now(),
        username: uname,
        full_name: fullName.trim(),
        rank: rank.trim(),
        position: position.trim(),
        unit: unit.trim() || 'Cơ quan Sư đoàn 5',
        phone: phone.trim(),
        avatar_url: '',
        role,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      setUsers((prev) => [...prev, next]);
    }

    setUsername('');
    setFullName('');
    setRank('');
    setPosition('');
    setUnit('');
    setPhone('');
    setRole('contributor');
    showToast(`Đã tạo tài khoản "${uname}" thành công.`);
  };

  const openResetModal = (u: User) => {
    setResetTarget(u);
    setTempPassword(generateTempPassword());
    setResetError('');
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (tempPassword.trim().length < 6) {
      setResetError('Mật khẩu cấp lại phải có tối thiểu 6 ký tự.');
      return;
    }
    if (!USE_MOCK_API) {
      try {
        await cmsUsersApi.resetPassword(resetTarget.id, tempPassword.trim());
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
          'Không thể cấp lại mật khẩu.';
        setResetError(msg);
        return;
      }
    }
    showToast(
      `Đã cấp lại mật khẩu mới (${tempPassword.trim()}) cho tài khoản "${resetTarget.username}".`
    );
    setResetTarget(null);
    setTempPassword('');
  };

  const changeRole = async (id: number, newRole: UserRole) => {
    if (!USE_MOCK_API) {
      try {
        const updated = await cmsUsersApi.update(id, { role: newRole });
        setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)));
        return;
      } catch {
        return;
      }
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
    );
  };

  const toggleLock = (id: number) => {
    if (currentUser && currentUser.id === id) return;
    const target = users.find((u) => u.id === id);
    if (!target) return;
    setConfirmAction({ type: 'lock', user: target });
  };

  const handleDelete = (id: number) => {
    if (currentUser && currentUser.id === id) return;
    const target = users.find((u) => u.id === id);
    if (!target) return;
    setConfirmAction({ type: 'delete', user: target });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, user: target } = confirmAction;
    setConfirmAction(null);

    if (type === 'lock') {
      if (!USE_MOCK_API) {
        try {
          const updated = await cmsUsersApi.update(target.id, {
            is_active: !target.is_active,
          });
          setUsers((prev) => prev.map((u) => (u.id === target.id ? updated : u)));
          showToast(
            updated.is_active
              ? `Đã mở khóa tài khoản @${target.username}.`
              : `Đã khóa tài khoản @${target.username}.`
          );
        } catch {}
        return;
      }
      setUsers((prev) =>
        prev.map((u) =>
          u.id === target.id ? { ...u, is_active: !u.is_active } : u
        )
      );
      return;
    }

    if (type === 'delete') {
      if (!USE_MOCK_API) {
        try {
          await cmsUsersApi.remove(target.id);
        } catch {
          return;
        }
      }
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      showToast(`Đã xóa tài khoản @${target.username}.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Quản lý Người dùng & Phân quyền
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Tạo tài khoản cán bộ, gán vai trò (Admin / Biên tập viên / Cộng tác viên), cấp lại mật khẩu và khóa/mở khóa quyền truy cập.
          </p>
        </div>
        {toast && (
          <div className="mt-2 sm:mt-0 inline-flex items-center px-3 py-1.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
            <LuCheck className="w-4 h-4 mr-1.5 flex-shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Add User Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm text-xs"
      >
        <div className="font-bold uppercase tracking-wider text-primary-dark mb-3">
          Tạo tài khoản mới
        </div>
        {error && (
          <div className="mb-3 px-3 py-2 rounded bg-red-50 border border-red-200 text-[#8B1A1A] font-semibold">
            {error}
          </div>
        )}
        <div className="-mx-2 flex flex-wrap">
          <div className="w-full sm:w-3/12 px-2 mb-3">
            <label className="block font-semibold mb-1">Tên đăng nhập *</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ctv_e5"
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded font-mono"
            />
          </div>
          <div className="w-full sm:w-2/12 px-2 mb-3">
            <label className="block font-semibold mb-1">Cấp bậc</label>
            <input
              type="text"
              value={rank}
              onChange={(e) => setRank(e.target.value)}
              placeholder="Đại úy"
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-4/12 px-2 mb-3">
            <label className="block font-semibold mb-1">Họ và tên *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn C"
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-3/12 px-2 mb-3">
            <label className="block font-semibold mb-1">Chức vụ</label>
            <input
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Trợ lý Chính trị"
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
            />
          </div>

          <div className="w-full sm:w-4/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Đơn vị công tác</label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="Trung đoàn Bộ binh 5"
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Số điện thoại</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09xx xxx xxx"
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded tabular-nums"
            />
          </div>
          <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Vai trò</label>
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full h-9 px-2 bg-page-bg border border-border-subtle rounded"
            >
              <option value="contributor">Cộng tác viên</option>
              <option value="archive">Lưu trữ đơn vị (Chỉ Kho lưu trữ)</option>
              <option value="archive_uploader">Tài khoản tải lên (Chờ admin duyệt)</option>
              <option value="editor">Biên tập viên</option>
              <option value="admin">Admin</option>
            </Select>
          </div>
          <div className="w-full sm:w-2/12 px-2 flex items-end">
            <button
              type="submit"
              className="w-full h-9 inline-flex items-center justify-center rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
            >
              <LuUserPlus className="w-4 h-4 mr-1" />
              Tạo mới
            </button>
          </div>
        </div>
      </form>

      {/* Users Table */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-page-bg border-b border-slate-200/80 text-ink-muted uppercase text-[11px] font-bold">
              <th className="py-3 px-4">Cán bộ / Tài khoản</th>
              <th className="py-3 px-4">Chức vụ & Đơn vị</th>
              <th className="py-3 px-4">Điện thoại</th>
              <th className="py-3 px-4">Phân quyền</th>
              <th className="py-3 px-4 text-center">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.slice((page - 1) * pageSize, page * pageSize).map((u) => {
              const isSelf = currentUser?.id === u.id;
              return (
                <tr key={u.id} className="hover:bg-page-bg/60">
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      {u.avatar_url ? (
                        <img
                          src={u.avatar_url}
                          alt={u.full_name}
                          className="w-8 h-8 rounded-full object-cover mr-2.5 flex-shrink-0 border border-slate-200"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#E6F4F9] text-primary-dark font-bold text-[11px] flex items-center justify-center mr-2.5 flex-shrink-0">
                          {getInitials(u.full_name)}
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-ink">
                          {u.rank ? `${u.rank} ` : ''}
                          {u.full_name}
                          {isSelf && (
                            <span className="ml-1.5 text-[10px] font-semibold text-primary">
                              (Bạn)
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[11px] text-ink-muted">
                          @{u.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-ink">
                      {u.position || '—'}
                    </div>
                    <div className="text-[11px] text-ink-muted">{u.unit}</div>
                  </td>
                  <td className="py-3 px-4 text-ink-muted tabular-nums whitespace-nowrap">
                    {u.phone || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <Select
                      value={u.role}
                      disabled={isSelf}
                      onChange={(e) => changeRole(u.id, e.target.value as UserRole)}
                      className={`h-7 px-2 rounded text-[11px] font-bold border-0 ${ROLE_META[u.role].cls} ${
                        isSelf ? 'opacity-80 cursor-not-allowed' : 'cursor-pointer'
                      }`}
                    >
                      <option value="admin" className="bg-white text-ink">
                        Admin
                      </option>
                      <option value="editor" className="bg-white text-ink">
                        Biên tập viên
                      </option>
                      <option value="contributor" className="bg-white text-ink">
                        Cộng tác viên
                      </option>
                      <option value="archive" className="bg-white text-ink">
                        Lưu trữ đơn vị
                      </option>
                      <option value="archive_uploader" className="bg-white text-ink">
                        Tải lên chờ duyệt
                      </option>
                    </Select>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                        u.is_active
                          ? 'bg-[#E6F4EA] text-[#1F5B37]'
                          : 'bg-red-100 text-[#8B1A1A]'
                      }`}
                    >
                      {u.is_active ? 'Hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openResetModal(u)}
                      className="inline-flex items-center px-2 py-1 rounded bg-[#FEF3C7] hover:bg-[#F59E0B] hover:text-white text-[#92400E] font-semibold mr-1.5 transition-colors"
                      title="Cấp lại mật khẩu"
                    >
                      <LuKeyRound className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => toggleLock(u.id)}
                      className={`inline-flex items-center px-2 py-1 rounded font-semibold mr-1.5 transition-colors ${
                        isSelf
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-page-bg hover:bg-primary hover:text-white text-ink'
                      }`}
                      title={u.is_active ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                    >
                      {u.is_active ? (
                        <LuLock className="w-3.5 h-3.5" />
                      ) : (
                        <LuLockOpen className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => handleDelete(u.id)}
                      className={`inline-flex items-center px-2 py-1 rounded font-semibold transition-colors ${
                        isSelf
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-page-bg hover:bg-[#8B1A1A] hover:text-white text-[#8B1A1A]'
                      }`}
                      title="Xóa tài khoản"
                    >
                      <LuTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
        <CmsPagination
          page={page}
          pageSize={pageSize}
          totalItems={users.length}
          onPageChange={setPage}
        />
      </div>

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmReset}
            className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden text-xs"
          >
            <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center">
                <LuKeyRound className="w-4 h-4 text-[#D97706] mr-2" />
                <h3 className="font-serif text-base font-bold text-ink">
                  Cấp lại mật khẩu tài khoản
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="text-ink-muted hover:text-ink"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div className="p-3 rounded bg-page-bg border border-slate-200/70">
                <div className="font-bold text-ink">
                  {resetTarget.rank ? `${resetTarget.rank} ` : ''}
                  {resetTarget.full_name}
                </div>
                <div className="text-[11px] text-ink-muted mt-0.5">
                  Tài khoản: <span className="font-mono font-semibold text-ink">@{resetTarget.username}</span> &bull; {resetTarget.unit}
                </div>
              </div>

              {resetError && (
                <div className="px-3 py-2 rounded bg-red-50 border border-red-200 text-[#991B1B] font-semibold">
                  {resetError}
                </div>
              )}

              <div>
                <label className="block font-bold text-ink mb-1.5">
                  Mật khẩu mới cấp lại *
                </label>
                <div className="flex items-center">
                  <input
                    type="text"
                    required
                    value={tempPassword}
                    onChange={(e) => setTempPassword(e.target.value)}
                    className="flex-1 h-9 px-3 bg-white border border-border-subtle rounded font-mono font-bold text-primary-dark mr-2"
                  />
                  <button
                    type="button"
                    onClick={() => setTempPassword(generateTempPassword())}
                    className="h-9 px-3 rounded bg-page-bg hover:bg-slate-200 text-ink font-semibold inline-flex items-center flex-shrink-0"
                    title="Tạo mật khẩu ngẫu nhiên"
                  >
                    <LuRefreshCw className="w-3.5 h-3.5 mr-1" />
                    Tạo mới
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-ink-muted">
                  Hãy gửi mật khẩu này cho cán bộ và yêu cầu đổi lại sau lần đăng nhập đầu tiên.
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200/80 bg-page-bg/60 flex justify-end">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-3.5 py-2 rounded border border-border-subtle bg-white font-semibold mr-2"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-primary hover:bg-primary-dark text-white font-bold"
              >
                Xác nhận cấp lại
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'delete'
            ? 'Xác nhận xóa tài khoản'
            : confirmAction?.user.is_active
            ? 'Xác nhận khóa tài khoản'
            : 'Xác nhận mở khóa tài khoản'
        }
        message={
          confirmAction?.type === 'delete'
            ? `Bạn có chắc chắn muốn xóa vĩnh viễn tài khoản @${confirmAction.user.username} (${confirmAction.user.full_name})?`
            : confirmAction?.user.is_active
            ? `Tài khoản @${confirmAction.user.username} sẽ bị chặn đăng nhập ngay lập tức. Bạn có chắc chắn muốn khóa?`
            : `Mở khóa để tài khoản @${confirmAction?.user.username} có thể đăng nhập lại?`
        }
        confirmLabel={
          confirmAction?.type === 'delete'
            ? 'Xóa tài khoản'
            : confirmAction?.user.is_active
            ? 'Khóa tài khoản'
            : 'Mở khóa'
        }
        variant={
          confirmAction?.type === 'delete' || confirmAction?.user.is_active
            ? 'danger'
            : 'primary'
        }
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />

      <ConfirmModal
        open={confirmCreateOpen}
        title="Xác nhận tạo tài khoản mới"
        message={`Bạn có chắc chắn muốn tạo tài khoản @${username.trim().toLowerCase()} (${fullName.trim()}) với vai trò "${role}"?`}
        confirmLabel="Tạo tài khoản"
        variant="primary"
        onConfirm={executeCreate}
        onCancel={() => setConfirmCreateOpen(false)}
      />
    </div>
  );
};
