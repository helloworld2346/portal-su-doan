import { Select } from '../../components/ui/Select';
import React, { useState } from 'react';
import { LuPencil, LuPlus, LuTrash2, LuX } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { USE_MOCK_API, cmsApi } from '../../api';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { Category } from '../../types';

function toVietnameseSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const CmsCategoriesPage: React.FC = () => {
  const { categories, setCategories, articles } = useAppStore();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [showOnHome, setShowOnHome] = useState(true);
  const [homeLayout, setHomeLayout] = useState<'column' | 'featured_split'>('column');
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'save' }
    | { type: 'toggleHome'; cat: Category }
    | { type: 'delete'; cat: Category }
    | null
  >(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setShowOnHome(true);
    setHomeLayout('column');
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (editingId === null) {
      setSlug(toVietnameseSlug(val));
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description);
    setShowOnHome(cat.show_on_home);
    setHomeLayout(cat.home_layout === 'featured_split' ? 'featured_split' : 'column');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setConfirmAction({ type: 'save' });
  };

  const toggleShowOnHome = (id: number) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    setConfirmAction({ type: 'toggleHome', cat });
  };

  const handleDelete = (id: number) => {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return;
    setConfirmAction({ type: 'delete', cat });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.type === 'save') {
      const finalSlug = slug.trim() || toVietnameseSlug(name);
      if (!USE_MOCK_API) {
        const payload: Partial<Category> = {
          name: name.trim(),
          slug: finalSlug,
          description: description.trim(),
          show_on_home: showOnHome,
          home_layout: homeLayout,
          sort_order: categories.length + 1,
        };
        try {
          if (editingId !== null) {
            const updated = await cmsApi.categories.update(editingId, payload);
            setCategories((prev) =>
              prev.map((c) => (c.id === updated.id ? updated : c))
            );
          } else {
            const created = await cmsApi.categories.create(payload);
            setCategories((prev) => [...prev, created]);
          }
          resetForm();
        } catch {}
        return;
      }

      if (editingId !== null) {
        setCategories((prev) =>
          prev.map((c) =>
            c.id === editingId
              ? {
                  ...c,
                  name: name.trim(),
                  slug: finalSlug,
                  description: description.trim(),
                  show_on_home: showOnHome,
                  home_layout: homeLayout,
                }
              : c
          )
        );
      } else {
        const next: Category = {
          id: Date.now(),
          name: name.trim(),
          slug: finalSlug,
          description: description.trim(),
          parent_id: null,
          sort_order: categories.length + 1,
          show_on_home: showOnHome,
          home_layout: homeLayout,
        };
        setCategories((prev) => [...prev, next]);
      }
      resetForm();
      return;
    }

    if (action.type === 'toggleHome') {
      const id = action.cat.id;
      if (!USE_MOCK_API) {
        try {
          const updated = await cmsApi.categories.update(id, {
            ...action.cat,
            show_on_home: !action.cat.show_on_home,
          });
          setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
        } catch {}
        return;
      }
      setCategories((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, show_on_home: !c.show_on_home } : c
        )
      );
      return;
    }

    if (action.type === 'delete') {
      const id = action.cat.id;
      if (!USE_MOCK_API) {
        try {
          await cmsApi.categories.remove(id);
        } catch {
          return;
        }
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (editingId === id) resetForm();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-ink">
          Quản lý Chuyên mục bài viết
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Tổ chức danh mục tin tức của Cổng thông tin điện tử Sư đoàn. Danh sách chuyên mục dùng khi đăng bài và hiển thị trên Trang chủ.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-md border border-border-subtle p-5 shadow-sm text-xs"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="font-bold uppercase tracking-wider text-primary-dark">
            {editingId !== null ? 'Chỉnh sửa chuyên mục' : 'Tạo chuyên mục mới'}
          </div>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center text-ink-muted hover:text-ink font-semibold"
            >
              <LuX className="w-3.5 h-3.5 mr-1" />
              Hủy
            </button>
          )}
        </div>

        <div className="-mx-2 flex flex-wrap items-end">
          <div className="w-full sm:w-4/12 px-2 mb-3 sm:mb-0">
            <label className="block font-semibold mb-1">Tên chuyên mục *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="VD: Gương người tốt việc tốt"
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-3/12 px-2 mb-3 sm:mb-0">
            <label className="block font-semibold mb-1">Đường dẫn (Slug)</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="guong-nguoi-tot-viec-tot"
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded font-mono"
            />
          </div>
          <div className="w-full sm:w-3/12 px-2 mb-3 sm:mb-0">
            <label className="block font-semibold mb-1">Mô tả ngắn</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tin bài phản ánh..."
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full sm:w-2/12 px-2">
            <button
              type="submit"
              className="w-full h-9 inline-flex items-center justify-center rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
            >
              <LuPlus className="w-4 h-4 mr-1" />
              {editingId !== null ? 'Lưu' : 'Thêm'}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between">
          <label className="inline-flex items-center cursor-pointer select-none mb-2 sm:mb-0">
            <input
              type="checkbox"
              checked={showOnHome}
              onChange={(e) => setShowOnHome(e.target.checked)}
              className="mr-2"
            />
            <span className="font-semibold text-ink">
              Hiển thị khối chuyên mục này trên Trang chủ
            </span>
          </label>

          {showOnHome && (
            <div className="flex items-center">
              <label className="font-semibold text-ink mr-2">
                Kiểu bố cục Trang chủ:
              </label>
              <Select
                value={homeLayout}
                onChange={(e) =>
                  setHomeLayout(e.target.value as 'column' | 'featured_split')
                }
                className="h-8 px-2.5 bg-page-bg border border-border-subtle rounded text-xs font-medium text-ink"
              >
                <option value="column">Dạng cột (mặc định)</option>
                <option value="featured_split">
                  Dạng nổi bật (giống Tin tức Quân khu &amp; Sư đoàn)
                </option>
              </Select>
            </div>
          )}
        </div>
      </form>

      {/* Table */}
      <div className="bg-white rounded-md border border-border-subtle shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-page-bg border-b border-border-subtle text-ink-muted uppercase text-[11px] font-bold">
              <th className="py-3 px-4 w-12">#</th>
              <th className="py-3 px-4">Tên chuyên mục</th>
              <th className="py-3 px-4">Slug</th>
              <th className="py-3 px-4 text-center">Số bài viết</th>
              <th className="py-3 px-4 text-center">Hiện Trang chủ</th>
              <th className="py-3 px-4 text-center">Kiểu bố cục</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {categories.map((cat, idx) => {
              const count = articles.filter(
                (a) => a.category_slug === cat.slug || a.category_id === cat.id
              ).length;
              return (
                <tr key={cat.id} className="hover:bg-page-bg/60">
                  <td className="py-3 px-4 text-ink-muted font-bold">{idx + 1}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-ink">{cat.name}</div>
                    {cat.description && (
                      <div className="text-[11px] text-ink-muted mt-0.5">
                        {cat.description}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono text-ink-muted">/chuyen-muc/{cat.slug}</td>
                  <td className="py-3 px-4 text-center font-bold text-primary-dark">
                    {count}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => toggleShowOnHome(cat.id)}
                      className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                        cat.show_on_home
                          ? 'bg-[#E6F4EA] text-[#1F5B37]'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {cat.show_on_home ? 'Hiển thị' : 'Ẩn'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {cat.show_on_home ? (
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                          cat.home_layout === 'featured_split'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-sky-50 text-sky-800'
                        }`}
                      >
                        {cat.home_layout === 'featured_split'
                          ? 'Nổi bật (2 cột)'
                          : 'Dạng cột'}
                      </span>
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="inline-flex items-center px-2 py-1 rounded bg-page-bg hover:bg-primary hover:text-white text-ink font-semibold mr-1.5 transition-colors"
                      title="Chỉnh sửa"
                    >
                      <LuPencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      className="inline-flex items-center px-2 py-1 rounded bg-page-bg hover:bg-[#8B1A1A] hover:text-white text-[#8B1A1A] font-semibold transition-colors"
                      title="Xóa"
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

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'delete'
            ? 'Xác nhận xóa chuyên mục'
            : confirmAction?.type === 'toggleHome'
            ? 'Xác nhận thay đổi hiển thị Trang chủ'
            : editingId !== null
            ? 'Xác nhận cập nhật chuyên mục'
            : 'Xác nhận thêm chuyên mục'
        }
        message={
          confirmAction?.type === 'delete'
            ? `Bạn có chắc chắn muốn xóa chuyên mục "${confirmAction.cat.name}"?`
            : confirmAction?.type === 'toggleHome'
            ? `${confirmAction.cat.show_on_home ? 'Ẩn' : 'Hiển thị'} chuyên mục "${confirmAction.cat.name}" trên Trang chủ?`
            : editingId !== null
            ? `Lưu thay đổi cho chuyên mục "${name.trim()}"?`
            : `Thêm mới chuyên mục "${name.trim()}" vào hệ thống?`
        }
        confirmLabel={
          confirmAction?.type === 'delete'
            ? 'Xóa chuyên mục'
            : confirmAction?.type === 'toggleHome'
            ? 'Xác nhận'
            : editingId !== null
            ? 'Lưu thay đổi'
            : 'Thêm chuyên mục'
        }
        variant={confirmAction?.type === 'delete' ? 'danger' : 'primary'}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
