import React, { useMemo, useState } from 'react';
import {
  LuBell,
  LuCheck,
  LuEye,
  LuEyeOff,
  LuPencil,
  LuPlus,
  LuTrash2,
  LuX,
} from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { RichTextEditor } from '../../components/cms/RichTextEditor';
import { CmsPagination } from '../../components/cms/CmsPagination';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { USE_MOCK_API, cmsApi } from '../../api';
import { Article } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export const CmsNoticesPage: React.FC = () => {
  const { currentUser, articles, setArticles } = useAppStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Article | null>(null);
  const [title, setTitle] = useState('');
  const [sapo, setSapo] = useState('');
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'save' }
    | { type: 'togglePublish'; item: Article }
    | { type: 'delete'; item: Article }
    | null
  >(null);
  const [content, setContent] = useState('');
  const [publishNow, setPublishNow] = useState(true);
  const [toast, setToast] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const notices = useMemo(
    () =>
      articles
        .filter((a) => a.is_notice)
        .sort((a, b) => b.published_at.localeCompare(a.published_at)),
    [articles]
  );

  const paginatedNotices = useMemo(() => {
    const start = (page - 1) * pageSize;
    return notices.slice(start, start + pageSize);
  }, [notices, page]);

  if (!currentUser) return null;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2500);
  };

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setSapo('');
    setContent('');
    setPublishNow(true);
    setModalOpen(true);
  };

  const openEdit = (item: Article) => {
    setEditing(item);
    setTitle(item.title);
    setSapo(item.sapo);
    setContent(item.content);
    setPublishNow(item.status === 'published');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setConfirmAction({ type: 'save' });
  };

  const togglePublish = (item: Article) => {
    setConfirmAction({ type: 'togglePublish', item });
  };

  const handleDelete = (id: number) => {
    const item = articles.find((a) => a.id === id);
    if (!item) return;
    setConfirmAction({ type: 'delete', item });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.type === 'save') {
      const nowIso = new Date().toISOString();
      const targetStatus = publishNow ? 'published' : 'draft';

      if (!USE_MOCK_API) {
        const payload: Partial<Article> = {
          title: title.trim(),
          slug: toSlug(title.trim()),
          sapo: sapo.trim() || title.trim(),
          content: content.trim() || `<p>${sapo.trim() || title.trim()}</p>`,
          category_slug: 'thong-bao-noi-bo',
          status: targetStatus,
          is_notice: true,
        };
        try {
          if (editing) {
            const updated = await cmsApi.articles.update(editing.id, payload);
            setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
            notify('Đã cập nhật thông báo nội bộ.');
          } else {
            const created = await cmsApi.articles.create(payload);
            setArticles((prev) => [created, ...prev]);
            notify('Đã đăng thông báo nội bộ mới.');
          }
          setModalOpen(false);
        } catch {}
        return;
      }

      if (editing) {
        setArticles((prev) =>
          prev.map((a) =>
            a.id === editing.id
              ? {
                  ...a,
                  title: title.trim(),
                  slug: toSlug(title.trim()) || a.slug,
                  sapo: sapo.trim(),
                  content: content.trim() || `<p>${sapo.trim()}</p>`,
                  status: targetStatus,
                  is_notice: true,
                  published_at: publishNow ? nowIso : a.published_at,
                  updated_at: nowIso,
                }
              : a
          )
        );
        notify('Đã cập nhật thông báo nội bộ.');
      } else {
        const nextId =
          articles.reduce((max, item) => Math.max(max, item.id), 2000) + 1;
        const newNotice: Article = {
          id: nextId,
          title: title.trim(),
          slug: toSlug(title.trim()) || `thong-bao-${nextId}`,
          sapo: sapo.trim() || title.trim(),
          content: content.trim() || `<p>${sapo.trim() || title.trim()}</p>`,
          thumbnail_url: '',
          category_id: 1,
          category_name: 'Thông báo nội bộ',
          category_slug: 'thong-bao-noi-bo',
          author_id: currentUser.id,
          author_name: `${currentUser.rank ? `${currentUser.rank} ` : ''}${currentUser.full_name}`,
          status: targetStatus,
          reject_reason: '',
          is_featured: false,
          featured_rank: 0,
          is_commander: false,
          is_notice: true,
          is_page: false,
          view_count: 1,
          published_at: nowIso,
          created_at: nowIso,
          updated_at: nowIso,
        };
        setArticles((prev) => [newNotice, ...prev]);
        notify('Đã đăng thông báo nội bộ mới.');
      }

      setModalOpen(false);
      return;
    }

    if (action.type === 'togglePublish') {
      const item = action.item;
      const nextStatus = item.status === 'published' ? 'draft' : 'published';
      if (!USE_MOCK_API) {
        try {
          const updated = await cmsApi.articles.update(item.id, {
            ...item,
            status: nextStatus,
          });
          setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
        } catch {}
        return;
      }
      setArticles((prev) =>
        prev.map((a) =>
          a.id === item.id
            ? { ...a, status: nextStatus, updated_at: new Date().toISOString() }
            : a
        )
      );
      return;
    }

    if (action.type === 'delete') {
      const id = action.item.id;
      if (!USE_MOCK_API) {
        try {
          await cmsApi.articles.remove(id);
        } catch {
          return;
        }
      }
      setArticles((prev) => prev.filter((a) => a.id !== id));
      notify('Đã xóa thông báo nội bộ.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Quản lý Thông báo nội bộ
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Đăng tải và quản lý các thông báo hành chính, lịch công tác, kế hoạch hội nghị hiển thị tại khối <strong>Thông báo nội bộ</strong> ngoài Trang chủ.
          </p>
        </div>

        <div className="mt-3 sm:mt-0 flex items-center">
          {toast && (
            <span className="mr-3 inline-flex items-center px-3 py-1.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold">
              <LuCheck className="w-3.5 h-3.5 mr-1.5" />
              {toast}
            </span>
          )}
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center px-4 py-2.5 rounded bg-[#9E1C1C] hover:bg-[#7F1515] text-white text-xs font-bold transition-colors shadow-sm"
          >
            <LuPlus className="w-4 h-4 mr-1.5" />
            <span>Thêm thông báo mới</span>
          </button>
        </div>
      </div>

      {/* Notices Table */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-page-bg border-b border-slate-200/80 text-ink-muted uppercase text-[11px] font-bold">
              <th className="py-3 px-4 w-10">#</th>
              <th className="py-3 px-4">Nội dung thông báo</th>
              <th className="py-3 px-4">Người đăng</th>
              <th className="py-3 px-4">Thời gian</th>
              <th className="py-3 px-4 text-center">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginatedNotices.map((item, idx) => (
              <tr key={item.id} className="hover:bg-page-bg/60">
                <td className="py-3.5 px-4 text-ink-muted font-bold tabular-nums">
                  {(page - 1) * pageSize + idx + 1}
                </td>
                <td className="py-3.5 px-4 max-w-md">
                  <div className="flex items-start">
                    <LuBell className="w-3.5 h-3.5 text-[#9E1C1C] mr-2 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-bold text-ink leading-snug">
                        {item.title}
                      </div>
                      {item.sapo && item.sapo !== item.title && (
                        <div className="text-[11px] text-ink-muted mt-0.5 line-clamp-1">
                          {item.sapo}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-ink font-medium whitespace-nowrap">
                  {item.author_name}
                </td>
                <td className="py-3.5 px-4 text-ink-muted tabular-nums whitespace-nowrap">
                  {formatArticleDateTime(item.published_at)}
                </td>
                <td className="py-3.5 px-4 text-center">
                  <button
                    type="button"
                    onClick={() => togglePublish(item)}
                    className={`inline-flex items-center px-2.5 py-0.5 rounded text-[11px] font-bold ${
                      item.status === 'published'
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.status === 'published' ? (
                      <>
                        <LuEye className="w-3 h-3 mr-1" />
                        Đang hiển thị
                      </>
                    ) : (
                      <>
                        <LuEyeOff className="w-3 h-3 mr-1" />
                        Đang ẩn
                      </>
                    )}
                  </button>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center px-2 py-1 rounded bg-page-bg hover:bg-primary hover:text-white text-ink font-semibold mr-1.5 transition-colors"
                    title="Chỉnh sửa"
                  >
                    <LuPencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex items-center px-2 py-1 rounded bg-page-bg hover:bg-[#9E1C1C] hover:text-white text-[#9E1C1C] font-semibold transition-colors"
                    title="Xóa"
                  >
                    <LuTrash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
            {notices.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-ink-muted">
                  Chưa có thông báo nội bộ nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
        <CmsPagination
          page={page}
          pageSize={pageSize}
          totalItems={notices.length}
          onPageChange={setPage}
        />
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-ink">
                {editing ? 'Chỉnh sửa thông báo nội bộ' : 'Thêm thông báo nội bộ mới'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded hover:bg-page-bg text-ink-muted"
              >
                <LuX className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs bg-[#F8FAFC]">
              <div>
                <label className="block font-bold text-ink mb-1.5">
                  Tiêu đề thông báo *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Thông báo lịch giao ban tuần và kiểm tra sẵn sàng chiến đấu..."
                  className="w-full h-10 px-3.5 bg-white border border-border-subtle rounded font-semibold text-ink focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-ink mb-1.5">
                  Tóm tắt ngắn
                </label>
                <input
                  type="text"
                  value={sapo}
                  onChange={(e) => setSapo(e.target.value)}
                  placeholder="Tóm tắt nội dung chính hoặc cơ quan ban hành..."
                  className="w-full h-9 px-3 bg-white border border-border-subtle rounded focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-ink mb-1.5">
                  Nội dung chi tiết thông báo
                </label>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Nhập nội dung chi tiết thông báo nội bộ..."
                />
              </div>

              <label className="inline-flex items-center font-semibold text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={publishNow}
                  onChange={(e) => setPublishNow(e.target.checked)}
                  className="mr-2"
                />
                Hiển thị ngay trên khối Thông báo nội bộ tại Trang chủ
              </label>
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200/80 bg-white flex items-center justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3.5 py-2 rounded border border-border-subtle bg-white text-xs font-semibold text-ink mr-2"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-[#9E1C1C] hover:bg-[#7F1515] text-white text-xs font-bold"
              >
                {editing ? 'Lưu thay đổi' : 'Đăng thông báo'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'delete'
            ? 'Xác nhận xóa thông báo'
            : confirmAction?.type === 'togglePublish'
            ? 'Xác nhận thay đổi trạng thái thông báo'
            : editing
            ? 'Xác nhận lưu thông báo'
            : 'Xác nhận đăng thông báo mới'
        }
        message={
          confirmAction?.type === 'delete'
            ? `Bạn có chắc chắn muốn xóa thông báo "${confirmAction.item.title}"?`
            : confirmAction?.type === 'togglePublish'
            ? `${confirmAction.item.status === 'published' ? 'Ẩn' : 'Hiển thị'} thông báo "${confirmAction.item.title}" trên Trang chủ?`
            : editing
            ? `Lưu thay đổi cho thông báo "${title.trim()}"?`
            : `Đăng thông báo nội bộ "${title.trim()}"?`
        }
        confirmLabel={
          confirmAction?.type === 'delete'
            ? 'Xóa thông báo'
            : confirmAction?.type === 'togglePublish'
            ? 'Xác nhận'
            : editing
            ? 'Lưu thay đổi'
            : 'Đăng thông báo'
        }
        variant={
          confirmAction?.type === 'delete'
            ? 'danger'
            : confirmAction?.type === 'togglePublish'
            ? 'warning'
            : 'primary'
        }
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
