import React, { useState } from 'react';
import { LuPlus, LuTrash2 } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { MenuItem } from '../../types';

export const CmsMenusPage: React.FC = () => {
  const { menus, setMenus } = useAppStore();
  const [parentId, setParentId] = useState<string>('root');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    const newId = Date.now();
    const newItem: MenuItem = {
      id: newId,
      parent_id: parentId === 'root' ? null : Number(parentId),
      title: title.trim(),
      target_type: url.startsWith('/gioi-thieu') ? 'page' : 'category',
      target_slug: url.replace(/^\/(chuyen-muc|gioi-thieu)\//, '').replace(/^\//, ''),
      url: url.trim(),
      sort_order: 99,
      is_active: true,
      children: parentId === 'root' ? [] : undefined,
    };

    if (parentId === 'root') {
      setMenus((prev) => [...prev, newItem]);
    } else {
      const pid = Number(parentId);
      setMenus((prev) =>
        prev.map((m) =>
          m.id === pid ? { ...m, children: [...(m.children || []), newItem] } : m
        )
      );
    }
    setTitle('');
    setUrl('');
  };

  const toggleMenu = (id: number, isChild: boolean, pid?: number) => {
    if (!isChild) {
      setMenus((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_active: !m.is_active } : m))
      );
    } else if (pid) {
      setMenus((prev) =>
        prev.map((m) =>
          m.id === pid
            ? {
                ...m,
                children: (m.children || []).map((c) =>
                  c.id === id ? { ...c, is_active: !c.is_active } : c
                ),
              }
            : m
        )
      );
    }
  };

  const deleteMenu = (id: number, isChild: boolean, pid?: number) => {
    if (!isChild) {
      setMenus((prev) => prev.filter((m) => m.id !== id));
    } else if (pid) {
      setMenus((prev) =>
        prev.map((m) =>
          m.id === pid
            ? { ...m, children: (m.children || []).filter((c) => c.id !== id) }
            : m
        )
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-ink">
          Quản lý Menu / Navbar 2 cấp
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Thay đổi tại đây sẽ cập nhật trực tiếp thanh điều hướng Sticky Navbar và Mega Menu ngoài Cổng thông tin.
        </p>
      </div>

      {/* Add Menu Item */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-md border border-border-subtle p-5 shadow-sm text-xs"
      >
        <div className="font-bold uppercase tracking-wider text-primary-dark mb-3">
          Thêm mục Menu mới
        </div>
        <div className="-mx-2 flex flex-wrap items-end">
          <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Cấp menu</label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
            >
              <option value="root">Menu cha (Cấp 1)</option>
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  Con của: {m.title}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-4/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Tên hiển thị *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Gương điển hình tiên tiến"
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-3/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Đường dẫn (URL) *</label>
            <input
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="/chuyen-muc/..."
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded font-mono"
            />
          </div>
          <div className="w-full sm:w-2/12 px-2">
            <button
              type="submit"
              className="w-full h-9 rounded bg-primary hover:bg-primary-dark text-white font-bold inline-flex items-center justify-center"
            >
              <LuPlus className="w-4 h-4 mr-1" />
              Thêm
            </button>
          </div>
        </div>
      </form>

      {/* 2-Level Menu Tree */}
      <div className="space-y-4">
        {menus.map((parent) => (
          <div
            key={parent.id}
            className="bg-white rounded-md border border-border-subtle shadow-sm overflow-hidden"
          >
            <div className="px-5 py-3.5 bg-page-bg border-b border-border-subtle flex items-center justify-between">
              <div>
                <span className="font-bold text-sm text-primary-dark uppercase">
                  {parent.title}
                </span>
                <span className="ml-3 text-xs font-mono text-ink-muted">
                  {parent.url}
                </span>
              </div>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => toggleMenu(parent.id, false)}
                  className={`mr-2 px-2.5 py-1 rounded text-[11px] font-bold ${
                    parent.is_active
                      ? 'bg-[#DCFCE7] text-[#166534]'
                      : 'bg-white border border-border-subtle text-ink-muted'
                  }`}
                >
                  {parent.is_active ? 'Hiển thị' : 'Đang ẩn'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteMenu(parent.id, false)}
                  className="p-1.5 rounded text-[#B91C1C] hover:bg-[#FEE2E2]"
                >
                  <LuTrash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <ul className="divide-y divide-border-subtle/60">
              {(parent.children || []).map((child) => (
                <li
                  key={child.id}
                  className="px-6 py-2.5 flex items-center justify-between text-xs hover:bg-page-bg/50"
                >
                  <div>
                    <span className="font-semibold text-black">{child.title}</span>
                    <span className="ml-3 font-mono text-[11px] text-ink-muted">
                      {child.url}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => toggleMenu(child.id, true, parent.id)}
                      className={`mr-2 px-2 py-0.5 rounded text-[11px] font-bold ${
                        child.is_active
                          ? 'bg-[#DCFCE7] text-[#166534]'
                          : 'bg-page-bg text-ink-muted'
                      }`}
                    >
                      {child.is_active ? 'Hiển thị' : 'Ẩn'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMenu(child.id, true, parent.id)}
                      className="p-1 rounded text-[#B91C1C] hover:bg-[#FEE2E2]"
                    >
                      <LuTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
