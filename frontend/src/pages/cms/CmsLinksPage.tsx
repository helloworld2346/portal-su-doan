import { Select } from '../../components/ui/Select';
import React, { useState } from 'react';
import { LuExternalLink, LuPencil, LuPlus, LuTrash2, LuX } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { USE_MOCK_API, cmsApi } from '../../api';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { InternalLink } from '../../types';

const UNIT_GROUPS = [
  'Phần mềm điều hành',
  'Hệ thống nội bộ',
  'Tài nguyên & Học liệu',
  'Cổng thông tin đơn vị',
];

export const CmsLinksPage: React.FC = () => {
  const { internalLinks, setInternalLinks } = useAppStore();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [ipAddress, setIpAddress] = useState('');
  const [unitGroup, setUnitGroup] = useState(UNIT_GROUPS[0]);
  const [sortOrder, setSortOrder] = useState<number>(internalLinks.length + 1);
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'save' }
    | { type: 'toggle'; item: InternalLink }
    | { type: 'delete'; item: InternalLink }
    | null
  >(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setUrl('');
    setIpAddress('');
    setUnitGroup(UNIT_GROUPS[0]);
    setSortOrder(internalLinks.length + 1);
  };

  const startEdit = (item: InternalLink) => {
    setEditingId(item.id);
    setTitle(item.title);
    setUrl(item.url);
    setIpAddress(item.ip_address);
    setUnitGroup(item.unit_group || UNIT_GROUPS[0]);
    setSortOrder(item.sort_order);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    setConfirmAction({ type: 'save' });
  };

  const toggleActive = (id: number) => {
    const target = internalLinks.find((i) => i.id === id);
    if (!target) return;
    setConfirmAction({ type: 'toggle', item: target });
  };

  const handleDelete = (id: number) => {
    const target = internalLinks.find((i) => i.id === id);
    if (!target) return;
    setConfirmAction({ type: 'delete', item: target });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.type === 'save') {
      if (!USE_MOCK_API) {
        const payload: Partial<InternalLink> = {
          title: title.trim(),
          url: url.trim(),
          ip_address: ipAddress.trim(),
          unit_group: unitGroup,
          sort_order: Number(sortOrder) || internalLinks.length + 1,
          is_active: true,
        };
        try {
          if (editingId !== null) {
            const updated = await cmsApi.internalLinks.update(editingId, payload);
            setInternalLinks((prev) =>
              prev
                .map((i) => (i.id === updated.id ? updated : i))
                .sort((a, b) => a.sort_order - b.sort_order)
            );
          } else {
            const created = await cmsApi.internalLinks.create(payload);
            setInternalLinks((prev) =>
              [...prev, created].sort((a, b) => a.sort_order - b.sort_order)
            );
          }
          resetForm();
        } catch {}
        return;
      }

      if (editingId !== null) {
        setInternalLinks((prev) =>
          prev
            .map((item) =>
              item.id === editingId
                ? {
                    ...item,
                    title: title.trim(),
                    url: url.trim(),
                    ip_address: ipAddress.trim(),
                    unit_group: unitGroup,
                    sort_order: Number(sortOrder) || 1,
                  }
                : item
            )
            .sort((a, b) => a.sort_order - b.sort_order)
        );
      } else {
        const next: InternalLink = {
          id: Date.now(),
          title: title.trim(),
          url: url.trim(),
          ip_address: ipAddress.trim(),
          unit_group: unitGroup,
          sort_order: Number(sortOrder) || internalLinks.length + 1,
          is_active: true,
        };
        setInternalLinks((prev) =>
          [...prev, next].sort((a, b) => a.sort_order - b.sort_order)
        );
      }
      resetForm();
      return;
    }

    if (action.type === 'toggle') {
      const id = action.item.id;
      if (!USE_MOCK_API) {
        try {
          const updated = await cmsApi.internalLinks.update(id, {
            ...action.item,
            is_active: !action.item.is_active,
          });
          setInternalLinks((prev) => prev.map((i) => (i.id === id ? updated : i)));
        } catch {}
        return;
      }
      setInternalLinks((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, is_active: !item.is_active } : item
        )
      );
      return;
    }

    if (action.type === 'delete') {
      const id = action.item.id;
      if (!USE_MOCK_API) {
        try {
          await cmsApi.internalLinks.remove(id);
        } catch {
          return;
        }
      }
      setInternalLinks((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-ink">
          Quản lý Trang liên kết / Danh bạ nội bộ
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Cấu hình danh sách các phần mềm, hệ thống nội bộ hiển thị ở cột trái Trang chủ. Thay đổi sẽ đồng bộ ngay ra Cổng thông tin.
        </p>
      </div>

      {/* Create / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-md border border-border-subtle p-5 shadow-sm text-xs"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="font-bold uppercase tracking-wider text-primary-dark">
            {editingId !== null ? 'Chỉnh sửa liên kết nội bộ' : 'Thêm trang liên kết mới'}
          </div>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center text-ink-muted hover:text-ink font-semibold"
            >
              <LuX className="w-3.5 h-3.5 mr-1" />
              Hủy chỉnh sửa
            </button>
          )}
        </div>

        <div className="-mx-2 flex flex-wrap items-end">
          <div className="w-full sm:w-4/12 px-2 mb-3 sm:mb-0">
            <label className="block font-semibold mb-1">Tên trang liên kết *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Quản lý văn bản"
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-4/12 px-2 mb-3 sm:mb-0">
            <label className="block font-semibold mb-1">Đường dẫn (URL) *</label>
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://quanlyvanban.bqp"
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-2/12 px-2 mb-3 sm:mb-0">
            <label className="block font-semibold mb-1">Địa chỉ IP / Host</label>
            <input
              type="text"
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              placeholder="10.10.1.5"
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-2/12 px-2">
            <button
              type="submit"
              className="w-full h-9 inline-flex items-center justify-center rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
            >
              <LuPlus className="w-4 h-4 mr-1" />
              {editingId !== null ? 'Cập nhật' : 'Thêm mới'}
            </button>
          </div>
        </div>

        <div className="-mx-2 flex flex-wrap mt-3">
          <div className="w-full sm:w-4/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Nhóm hệ thống</label>
            <Select
              value={unitGroup}
              onChange={(e) => setUnitGroup(e.target.value)}
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
            >
              {UNIT_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-full sm:w-2/12 px-2">
            <label className="block font-semibold mb-1">Thứ tự hiển thị</label>
            <input
              type="number"
              min={1}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
            />
          </div>
        </div>
      </form>

      {/* Links Table */}
      <div className="bg-white rounded-md border border-border-subtle shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-page-bg border-b border-border-subtle text-ink-muted uppercase text-[11px] font-bold">
              <th className="py-3 px-4 w-12">STT</th>
              <th className="py-3 px-4">Tên liên kết</th>
              <th className="py-3 px-4">Đường dẫn (URL)</th>
              <th className="py-3 px-4">IP / Host</th>
              <th className="py-3 px-4">Nhóm</th>
              <th className="py-3 px-4 text-center">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {internalLinks.map((item) => (
              <tr key={item.id} className="hover:bg-page-bg/60">
                <td className="py-3 px-4 font-bold text-ink-muted">{item.sort_order}</td>
                <td className="py-3 px-4 font-bold text-ink">{item.title}</td>
                <td className="py-3 px-4">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-primary hover:underline font-medium"
                  >
                    <span className="truncate max-w-[240px]">{item.url}</span>
                    <LuExternalLink className="w-3 h-3 ml-1 flex-shrink-0" />
                  </a>
                </td>
                <td className="py-3 px-4 font-mono text-ink-muted">
                  {item.ip_address || '—'}
                </td>
                <td className="py-3 px-4 text-ink-muted">{item.unit_group}</td>
                <td className="py-3 px-4 text-center">
                  <button
                    type="button"
                    onClick={() => toggleActive(item.id)}
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                      item.is_active
                        ? 'bg-[#E6F4EA] text-[#1F5B37]'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {item.is_active ? 'Đang hiện' : 'Đang ẩn'}
                  </button>
                </td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="inline-flex items-center px-2 py-1 rounded bg-page-bg hover:bg-primary hover:text-white text-ink font-semibold mr-1.5 transition-colors"
                    title="Chỉnh sửa"
                  >
                    <LuPencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center px-2 py-1 rounded bg-page-bg hover:bg-[#8B1A1A] hover:text-white text-[#8B1A1A] font-semibold transition-colors"
                    title="Xóa"
                  >
                    <LuTrash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {internalLinks.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-ink-muted">
                  Chưa có trang liên kết nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'delete'
            ? 'Xác nhận xóa trang liên kết'
            : confirmAction?.type === 'toggle'
            ? 'Xác nhận thay đổi trạng thái'
            : editingId !== null
            ? 'Xác nhận cập nhật liên kết'
            : 'Xác nhận thêm trang liên kết'
        }
        message={
          confirmAction?.type === 'delete'
            ? `Bạn có chắc chắn muốn xóa liên kết "${confirmAction.item.title}"?`
            : confirmAction?.type === 'toggle'
            ? `${confirmAction.item.is_active ? 'Ẩn' : 'Hiển thị'} liên kết "${confirmAction.item.title}" trên Trang chủ?`
            : editingId !== null
            ? `Lưu thay đổi cho liên kết "${title.trim()}"?`
            : `Thêm mới trang liên kết "${title.trim()}"?`
        }
        confirmLabel={
          confirmAction?.type === 'delete'
            ? 'Xóa liên kết'
            : confirmAction?.type === 'toggle'
            ? 'Xác nhận'
            : editingId !== null
            ? 'Lưu thay đổi'
            : 'Thêm mới'
        }
        variant={confirmAction?.type === 'delete' ? 'danger' : 'primary'}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
