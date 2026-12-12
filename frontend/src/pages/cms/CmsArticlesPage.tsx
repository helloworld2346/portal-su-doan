import React, { useMemo, useState } from 'react';
import {
  LuCheck,
  LuPencil,
  LuPlus,
  LuSearch,
  LuSend,
  LuTrash2,
  LuX,
} from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { RichTextEditor } from '../../components/cms/RichTextEditor';
import { ImageUploadField } from '../../components/cms/ImageUploadField';
import { Article, ArticleStatus } from '../../types';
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

const STATUS_META: Record<ArticleStatus, { label: string; cls: string }> = {
  draft: { label: 'Bản nháp', cls: 'bg-page-bg text-ink-muted border border-border-subtle' },
  pending: { label: 'Chờ duyệt', cls: 'bg-[#FEF3C7] text-[#92400E]' },
  published: { label: 'Đã xuất bản', cls: 'bg-[#DCFCE7] text-[#166534]' },
  rejected: { label: 'Trả lại', cls: 'bg-[#FEE2E2] text-[#991B1B]' },
};

export const CmsArticlesPage: React.FC = () => {
  const { currentUser, articles, setArticles, categories } = useAppStore();

  const [statusFilter, setStatusFilter] = useState<'all' | ArticleStatus>('all');
  const [search, setSearch] = useState('');

  // Editor / Create Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [title, setTitle] = useState('');
  const [sapo, setSapo] = useState('');
  const [content, setContent] = useState('');
  const [categorySlug, setCategorySlug] = useState('tin-tuc-quan-khu-su-doan');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNotice, setIsNotice] = useState(false);

  // Reject Modal state
  const [rejectTarget, setRejectTarget] = useState<Article | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  if (!currentUser) return null;
  const isContributor = currentUser.role === 'contributor';
  const canModerate = currentUser.role === 'admin' || currentUser.role === 'editor';

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      if (isContributor && a.author_id !== currentUser.id) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !a.title.toLowerCase().includes(q) &&
          !a.author_name.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [articles, isContributor, currentUser.id, statusFilter, search]);

  const openCreateModal = () => {
    setEditingArticle(null);
    setTitle('');
    setSapo('');
    setContent('');
    setCategorySlug(categories[0]?.slug || 'tin-tuc-quan-khu-su-doan');
    setThumbnailUrl(
      'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/5_20261209150401952_5de1becd.jpg.webp'
    );
    setIsFeatured(false);
    setIsNotice(false);
    setModalOpen(true);
  };

  const openEditModal = (article: Article) => {
    setEditingArticle(article);
    setTitle(article.title);
    setSapo(article.sapo);
    setContent(article.content);
    setCategorySlug(article.category_slug);
    setThumbnailUrl(article.thumbnail_url);
    setIsFeatured(article.is_featured);
    setIsNotice(article.is_notice);
    setModalOpen(true);
  };

  const handleSaveArticle = (targetStatus: ArticleStatus) => {
    if (!title.trim()) return;
    const cat = categories.find((c) => c.slug === categorySlug) || categories[0];
    const nowIso = new Date().toISOString();

    // Enforce strict RBAC: Contributor can never directly publish
    const safeStatus: ArticleStatus =
      isContributor && targetStatus === 'published' ? 'pending' : targetStatus;

    if (editingArticle) {
      setArticles((prev) =>
        prev.map((a) =>
          a.id === editingArticle.id
            ? {
                ...a,
                title: title.trim(),
                slug: toSlug(title.trim()) || a.slug,
                sapo: sapo.trim(),
                content: content.trim() || `<p>${sapo.trim()}</p>`,
                category_id: cat?.id || a.category_id,
                category_name: cat?.name || a.category_name,
                category_slug: cat?.slug || a.category_slug,
                thumbnail_url: thumbnailUrl.trim() || a.thumbnail_url,
                is_featured: canModerate ? isFeatured : a.is_featured,
                is_notice: canModerate ? isNotice : a.is_notice,
                status: safeStatus,
                reject_reason: safeStatus === 'rejected' ? a.reject_reason : '',
                published_at: safeStatus === 'published' ? nowIso : a.published_at,
                updated_at: nowIso,
              }
            : a
        )
      );
    } else {
      const nextId =
        articles.reduce((max, item) => Math.max(max, item.id), 1000) + 1;
      const newArticle: Article = {
        id: nextId,
        title: title.trim(),
        slug: toSlug(title.trim()) || `bai-viet-${nextId}`,
        sapo: sapo.trim(),
        content: content.trim() || `<p>${sapo.trim()}</p>`,
        thumbnail_url:
          thumbnailUrl.trim() ||
          'https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/5_20261209150401952_5de1becd.jpg.webp',
        category_id: cat?.id || 1,
        category_name: cat?.name || 'Tin tức Quân khu & Sư đoàn',
        category_slug: cat?.slug || 'tin-tuc-quan-khu-su-doan',
        author_id: currentUser.id,
        author_name: currentUser.full_name,
        status: safeStatus,
        reject_reason: '',
        is_featured: canModerate ? isFeatured : false,
        featured_rank: isFeatured ? 1 : 0,
        is_commander: false,
        is_notice: canModerate ? isNotice : false,
        is_page: false,
        view_count: 1,
        published_at: nowIso,
        created_at: nowIso,
        updated_at: nowIso,
      };
      setArticles((prev) => [newArticle, ...prev]);
    }
    setModalOpen(false);
  };

  const handleSubmitForReview = (article: Article) => {
    setArticles((prev) =>
      prev.map((a) =>
        a.id === article.id
          ? { ...a, status: 'pending', reject_reason: '', updated_at: new Date().toISOString() }
          : a
      )
    );
  };

  const handlePublish = (article: Article) => {
    if (!canModerate) return;
    const nowIso = new Date().toISOString();
    setArticles((prev) =>
      prev.map((a) =>
        a.id === article.id
          ? {
              ...a,
              status: 'published',
              reject_reason: '',
              published_at: nowIso,
              updated_at: nowIso,
            }
          : a
      )
    );
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget || !canModerate) return;
    setArticles((prev) =>
      prev.map((a) =>
        a.id === rejectTarget.id
          ? {
              ...a,
              status: 'rejected',
              reject_reason: rejectReason.trim() || 'Cần chỉnh sửa lại nội dung trước khi xuất bản.',
              updated_at: new Date().toISOString(),
            }
          : a
      )
    );
    setRejectTarget(null);
    setRejectReason('');
  };

  const handleDelete = (article: Article) => {
    if (isContributor && (article.author_id !== currentUser.id || article.status === 'published')) {
      return;
    }
    setArticles((prev) => prev.filter((a) => a.id !== article.id));
  };

  const canEditArticle = (article: Article): boolean => {
    if (canModerate) return true;
    return (
      article.author_id === currentUser.id &&
      (article.status === 'draft' || article.status === 'rejected')
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Quản lý Bài viết
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Quy trình biên tập: Bản nháp &rarr; Chờ duyệt &rarr; Xuất bản / Trả lại.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="mt-3 sm:mt-0 inline-flex items-center px-4 py-2 rounded bg-primary hover:bg-primary-dark text-white text-xs font-bold shadow-sm transition-colors"
        >
          <LuPlus className="w-4 h-4 mr-1.5" />
          <span>Viết bài mới</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-md border border-border-subtle p-4 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center mb-3 md:mb-0">
          {(
            [
              { key: 'all', label: 'Tất cả' },
              { key: 'pending', label: 'Chờ duyệt' },
              { key: 'published', label: 'Đã xuất bản' },
              { key: 'draft', label: 'Bản nháp' },
              { key: 'rejected', label: 'Trả lại' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`mr-1.5 mb-1 md:mb-0 px-3 py-1.5 rounded text-xs font-bold transition-colors ${
                statusFilter === tab.key
                  ? 'bg-primary text-white'
                  : 'bg-page-bg text-ink-muted hover:text-primary-dark'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <LuSearch className="w-4 h-4 text-ink-muted absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề, tác giả..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {/* Articles Table */}
      <div className="bg-white rounded-md border border-border-subtle shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-page-bg border-b border-border-subtle text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              <th className="py-3 px-4">Tiêu đề bài viết</th>
              <th className="py-3 px-4">Chuyên mục</th>
              <th className="py-3 px-4">Tác giả</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 px-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle/70 text-xs">
            {filteredArticles.map((art) => {
              const st = STATUS_META[art.status];
              const editable = canEditArticle(art);
              return (
                <tr key={art.id} className="hover:bg-page-bg/50">
                  <td className="py-3 px-4 max-w-md">
                    <div className="font-semibold text-black leading-snug">
                      {art.title}
                    </div>
                    <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
                      Cập nhật: {formatArticleDateTime(art.updated_at)}
                      {art.is_featured && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-accent/70 text-ink font-bold text-[10px]">
                          Nổi bật
                        </span>
                      )}
                      {art.is_notice && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#991B1B] font-bold text-[10px]">
                          Thông báo
                        </span>
                      )}
                    </div>
                    {art.status === 'rejected' && art.reject_reason && (
                      <div className="mt-1 text-[11px] text-[#991B1B]">
                        Lý do trả lại: {art.reject_reason}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-ink-muted whitespace-nowrap">
                    {art.category_name}
                  </td>
                  <td className="py-3 px-4 text-ink whitespace-nowrap">
                    {art.author_name}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`inline-block px-2.5 py-1 rounded text-[11px] font-bold ${st.cls}`}>
                      {st.label}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center">
                      {/* Contributor submit for review */}
                      {isContributor &&
                        (art.status === 'draft' || art.status === 'rejected') && (
                          <button
                            type="button"
                            onClick={() => handleSubmitForReview(art)}
                            title="Gửi duyệt"
                            className="mr-1.5 px-2.5 py-1 rounded bg-primary text-white text-[11px] font-bold hover:bg-primary-dark inline-flex items-center"
                          >
                            <LuSend className="w-3 h-3 mr-1" />
                            Gửi duyệt
                          </button>
                        )}

                      {/* Editor / Admin Publish & Reject */}
                      {canModerate && art.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => handlePublish(art)}
                          title="Duyệt xuất bản"
                          className="mr-1.5 px-2.5 py-1 rounded bg-[#15803D] text-white text-[11px] font-bold hover:bg-[#166534] inline-flex items-center"
                        >
                          <LuCheck className="w-3.5 h-3.5 mr-1" />
                          Xuất bản
                        </button>
                      )}
                      {canModerate && art.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTarget(art);
                            setRejectReason('');
                          }}
                          title="Trả lại bài viết"
                          className="mr-1.5 px-2.5 py-1 rounded bg-[#B91C1C] text-white text-[11px] font-bold hover:bg-[#991B1B] inline-flex items-center"
                        >
                          <LuX className="w-3.5 h-3.5 mr-1" />
                          Trả lại
                        </button>
                      )}

                      {editable && (
                        <button
                          type="button"
                          onClick={() => openEditModal(art)}
                          title="Chỉnh sửa"
                          className="p-1.5 rounded text-primary-dark hover:bg-primary/10 mr-1"
                        >
                          <LuPencil className="w-4 h-4" />
                        </button>
                      )}

                      {(canModerate || (editable && art.status !== 'published')) && (
                        <button
                          type="button"
                          onClick={() => handleDelete(art)}
                          title="Xóa bài viết"
                          className="p-1.5 rounded text-[#B91C1C] hover:bg-[#FEE2E2]"
                        >
                          <LuTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Article Modal (2-Column Editorial Composer with Tiptap) */}
      {modalOpen && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-md shadow-2xl border border-border-subtle w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-white">
              <div>
                <h2 className="font-serif text-lg font-bold text-ink">
                  {editingArticle ? 'Chỉnh sửa bài viết' : 'Soạn bài viết mới'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded hover:bg-page-bg text-ink-muted hover:text-ink transition-colors"
                title="Đóng"
              >
                <LuX className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto bg-[#F8FAFC] text-xs flex-1">
              <div className="-mx-3 flex flex-wrap">
                {/* Left 8 cols: Main Editorial Content */}
                <div className="w-full lg:w-8/12 px-3 space-y-4 mb-5 lg:mb-0">
                  <div>
                    <label className="block font-bold text-ink mb-1.5">
                      Tiêu đề bài viết *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Nhập tiêu đề bài viết chính xác, súc tích..."
                      className="w-full h-10 px-3.5 bg-white border border-border-subtle rounded font-serif text-sm font-bold text-ink focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-ink mb-1.5">
                      Tóm tắt mở đầu (Sapo)
                    </label>
                    <textarea
                      rows={2}
                      value={sapo}
                      onChange={(e) => setSapo(e.target.value)}
                      placeholder="Đoạn sapo ngắn gọn 2–3 dòng hiển thị dưới tiêu đề ngoài Trang chủ..."
                      className="w-full p-3 bg-white border border-border-subtle rounded focus:border-primary focus:outline-none leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-ink mb-1.5">
                      Nội dung chi tiết
                    </label>
                    <RichTextEditor value={content} onChange={setContent} />
                  </div>
                </div>

                {/* Right 4 cols: Publishing Metadata & Live Thumbnail Preview */}
                <div className="w-full lg:w-4/12 px-3 space-y-4">
                  <div className="bg-white rounded-md border border-slate-200/80 p-4 space-y-3.5 shadow-sm">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-primary-dark pb-2 border-b border-slate-100">
                      Thuộc tính xuất bản
                    </div>

                    <div>
                      <label className="block font-bold text-ink mb-1">Chuyên mục</label>
                      <select
                        value={categorySlug}
                        onChange={(e) => setCategorySlug(e.target.value)}
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <ImageUploadField
                      label="Ảnh đại diện bài viết"
                      value={thumbnailUrl}
                      onChange={setThumbnailUrl}
                      previewShape="landscape"
                    />

                    {canModerate && (
                      <div className="pt-2 border-t border-slate-100 space-y-2.5">
                        <label className="flex items-center font-semibold text-ink cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isFeatured}
                            onChange={(e) => setIsFeatured(e.target.checked)}
                            className="mr-2"
                          />
                          Gắn Tin nổi bật trang chủ
                        </label>
                        <label className="flex items-center font-semibold text-ink cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isNotice}
                            onChange={(e) => setIsNotice(e.target.checked)}
                            className="mr-2"
                          />
                          Hiển thị trong Thông báo nội bộ
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-md border border-slate-200/80 p-4 text-[11.5px] text-ink-muted leading-relaxed">
                    <div className="font-bold text-ink mb-1">Quy trình phân quyền</div>
                    {isContributor ? (
                      <p>
                        Tài khoản <strong>Cộng tác viên</strong> có thể lưu <em>Bản nháp</em> hoặc gửi <em>Chờ duyệt</em> tới Ban Biên tập.
                      </p>
                    ) : (
                      <p>
                        Tài khoản <strong>{currentUser.role === 'admin' ? 'Admin' : 'Biên tập viên'}</strong> có quyền xuất bản trực tiếp ra Cổng thông tin ngay khi bấm <em>Xuất bản ngay</em>.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200/80 bg-white flex items-center justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3.5 py-2 rounded border border-border-subtle bg-white hover:bg-page-bg text-xs font-semibold text-ink mr-2 transition-colors"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => handleSaveArticle('draft')}
                className="px-3.5 py-2 rounded bg-slate-600 hover:bg-slate-700 text-white text-xs font-bold mr-2 transition-colors"
              >
                Lưu Bản nháp
              </button>
              {isContributor ? (
                <button
                  type="button"
                  onClick={() => handleSaveArticle('pending')}
                  className="px-4 py-2 rounded bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-colors"
                >
                  Gửi Chờ duyệt
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSaveArticle('published')}
                  className="px-4 py-2 rounded bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors"
                >
                  Xuất bản ngay
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmReject}
            className="bg-white rounded-md shadow-2xl border border-border-subtle w-full max-w-md overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-border-subtle flex items-center justify-between">
              <h3 className="font-serif text-base font-bold text-[#991B1B]">
                Trả lại bài viết
              </h3>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="text-ink-muted hover:text-ink"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 text-xs">
              <div className="font-semibold text-ink mb-3">{rejectTarget.title}</div>
              <label className="block font-bold text-ink mb-1.5">
                Lý do trả lại / Yêu cầu chỉnh sửa *
              </label>
              <textarea
                required
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Nhập góp ý cụ thể để Cộng tác viên chỉnh sửa..."
                className="w-full p-2.5 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>
            <div className="px-5 py-3 border-t border-border-subtle bg-page-bg/60 flex justify-end">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-3.5 py-1.5 rounded border border-border-subtle bg-white text-xs font-semibold mr-2"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-bold"
              >
                Xác nhận trả lại
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
