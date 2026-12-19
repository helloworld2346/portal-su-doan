import { Select } from "../../components/ui/Select";
import React, { useEffect, useMemo, useState } from "react";
import {
  LuCheck,
  LuEye,
  LuEyeOff,
  LuFilter,
  LuPencil,
  LuPlus,
  LuRotateCcw,
  LuSearch,
  LuSend,
  LuStar,
  LuTrash2,
  LuX,
} from "react-icons/lu";
import { useAppStore } from "../../context/AppStoreContext";
import { RichTextEditor } from "../../components/cms/RichTextEditor";
import { ImageUploadField } from "../../components/cms/ImageUploadField";
import { ConfirmModal } from "../../components/cms/ConfirmModal";
import { CmsPagination } from "../../components/cms/CmsPagination";
import { USE_MOCK_API, cmsApi } from "../../api";
import { Article, ArticleStatus } from "../../types";
import { formatArticleDateTime } from "../../utils/format";

function toSlug(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

const STATUS_META: Record<ArticleStatus, { label: string; cls: string }> = {
  draft: {
    label: "Bản nháp",
    cls: "bg-slate-100 text-slate-700 border border-slate-200",
  },
  pending: { label: "Chờ duyệt", cls: "bg-[#FEF3C7] text-[#92400E]" },
  published: { label: "Đã xuất bản", cls: "bg-[#DCFCE7] text-[#166534]" },
  hidden: { label: "Đã ẩn", cls: "bg-slate-200 text-slate-700" },
  rejected: { label: "Trả lại", cls: "bg-[#FEE2E2] text-[#991B1B]" },
};

const PAGE_SIZE = 10;

const toDatetimeLocalValue = (iso?: string): string => {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const CmsArticlesPage: React.FC = () => {
  const { currentUser, articles, setArticles, categories } = useAppStore();

  const [statusFilter, setStatusFilter] = useState<"all" | ArticleStatus>(
    "all",
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Editor / Create Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [title, setTitle] = useState("");
  const [sapo, setSapo] = useState("");
  const [content, setContent] = useState("");
  const [categorySlug, setCategorySlug] = useState("tin-tuc-quan-khu-su-doan");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNotice, setIsNotice] = useState(false);
  const [publishedAtInput, setPublishedAtInput] = useState("");

  // Reject Modal state
  const [rejectTarget, setRejectTarget] = useState<Article | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Confirm Submit / Publish / Hide / Delete / SetFeatured Modal state
  const [confirmAction, setConfirmAction] = useState<{
    type: "submit" | "publish" | "hide" | "delete" | "setFeatured";
    article: Article;
  } | null>(null);
  const [pendingSaveStatus, setPendingSaveStatus] =
    useState<ArticleStatus | null>(null);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, categoryFilter, search]);

  if (!currentUser) return null;
  const isContributor = currentUser.role === "contributor";
  const canModerate =
    currentUser.role === "admin" || currentUser.role === "editor";

  const roleScopedArticles = useMemo(() => {
    return isContributor
      ? articles.filter((a) => a.author_id === currentUser.id)
      : articles;
  }, [articles, isContributor, currentUser.id]);

  const statusCounts = useMemo(() => {
    const counts: Record<"all" | ArticleStatus, number> = {
      all: roleScopedArticles.length,
      draft: 0,
      pending: 0,
      published: 0,
      hidden: 0,
      rejected: 0,
    };
    roleScopedArticles.forEach((a) => {
      if (counts[a.status] !== undefined) counts[a.status] += 1;
    });
    return counts;
  }, [roleScopedArticles]);

  const filteredArticles = useMemo(() => {
    return roleScopedArticles.filter((a) => {
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (categoryFilter === "featured" && !a.is_featured) return false;
      if (
        categoryFilter !== "all" &&
        categoryFilter !== "featured" &&
        a.category_slug !== categoryFilter
      ) {
        return false;
      }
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
  }, [roleScopedArticles, statusFilter, categoryFilter, search]);

  const paginatedArticles = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredArticles.slice(start, start + PAGE_SIZE);
  }, [filteredArticles, page]);

  const openCreateModal = () => {
    setEditingArticle(null);
    setTitle("");
    setSapo("");
    setContent("");
    setCategorySlug(categories[0]?.slug || "tin-tuc-quan-khu-su-doan");
    setThumbnailUrl(
      "https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/5_20261209150401952_5de1becd.jpg.webp",
    );
    setIsFeatured(false);
    setIsNotice(false);
    setPublishedAtInput(toDatetimeLocalValue());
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
    setPublishedAtInput(toDatetimeLocalValue(article.published_at));
    setModalOpen(true);
  };

  const handleSaveArticle = (targetStatus: ArticleStatus) => {
    if (!title.trim()) return;
    setPendingSaveStatus(targetStatus);
  };

  const executeSaveArticle = async () => {
    if (!pendingSaveStatus || !title.trim()) return;
    const targetStatus = pendingSaveStatus;
    setPendingSaveStatus(null);
    const cat =
      categories.find((c) => c.slug === categorySlug) || categories[0];
    const nowIso = new Date().toISOString();
    const parsedPublishedAt = publishedAtInput
      ? new Date(publishedAtInput)
      : null;
    const publishedAtIso =
      parsedPublishedAt && !Number.isNaN(parsedPublishedAt.getTime())
        ? parsedPublishedAt.toISOString()
        : nowIso;

    // Enforce strict RBAC: Contributor can never directly publish
    const safeStatus: ArticleStatus =
      isContributor && targetStatus === "published" ? "pending" : targetStatus;

    if (!USE_MOCK_API) {
      const payload: Partial<Article> = {
        title: title.trim(),
        slug: toSlug(title.trim()),
        sapo: sapo.trim(),
        content: content.trim() || `<p>${sapo.trim()}</p>`,
        thumbnail_url: thumbnailUrl.trim(),
        category_id: cat?.id || 1,
        category_slug: cat?.slug || categorySlug,
        status: safeStatus,
        is_featured: canModerate ? isFeatured : false,
        featured_rank: isFeatured ? 1 : 0,
        is_notice: canModerate ? isNotice : false,
        published_at: publishedAtIso,
      };
      try {
        if (editingArticle) {
          const updated = await cmsApi.articles.update(
            editingArticle.id,
            payload,
          );
          setArticles((prev) =>
            prev.map((a) => (a.id === updated.id ? updated : a)),
          );
        } else {
          const created = await cmsApi.articles.create(payload);
          setArticles((prev) => [created, ...prev]);
        }
        setModalOpen(false);
      } catch {
        // Keep modal open on error
      }
      return;
    }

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
                reject_reason: safeStatus === "rejected" ? a.reject_reason : "",
                published_at: publishedAtIso,
                updated_at: nowIso,
              }
            : a,
        ),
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
          "https://baoquankhu7.vn/Upload/tin-tuc/2026/12/9/thumb/5_20261209150401952_5de1becd.jpg.webp",
        category_id: cat?.id || 1,
        category_name: cat?.name || "Tin tức Quân khu & Sư đoàn",
        category_slug: cat?.slug || "tin-tuc-quan-khu-su-doan",
        author_id: currentUser.id,
        author_name: currentUser.full_name,
        status: safeStatus,
        reject_reason: "",
        is_featured: canModerate ? isFeatured : false,
        featured_rank: isFeatured ? 1 : 0,
        is_commander: false,
        is_notice: canModerate ? isNotice : false,
        is_page: false,
        view_count: 1,
        published_at: publishedAtIso,
        created_at: nowIso,
        updated_at: nowIso,
      };
      setArticles((prev) => [newArticle, ...prev]);
    }
    setModalOpen(false);
  };

  const handleSubmitForReview = (article: Article) => {
    setConfirmAction({ type: "submit", article });
  };

  const handlePublish = (article: Article) => {
    if (!canModerate) return;
    setConfirmAction({ type: "publish", article });
  };

  const handleHide = (article: Article) => {
    if (!canModerate) return;
    setConfirmAction({ type: "hide", article });
  };

  const handleSetMainFeatured = (article: Article) => {
    if (!canModerate || article.status !== "published") return;
    setConfirmAction({ type: "setFeatured", article });
  };

  const executeSetMainFeatured = async (article: Article) => {
    const prevMains = articles.filter(
      (a) => a.id !== article.id && a.is_featured && a.featured_rank === 1,
    );

    if (!USE_MOCK_API) {
      try {
        for (const pm of prevMains) {
          await cmsApi.articles.update(pm.id, { ...pm, featured_rank: 2 });
        }
        const updated = await cmsApi.articles.update(article.id, {
          ...article,
          is_featured: true,
          featured_rank: 1,
        });
        setArticles((prev) =>
          prev.map((a) => {
            if (a.id === updated.id) return updated;
            if (a.is_featured && a.featured_rank === 1)
              return { ...a, featured_rank: 2 };
            return a;
          }),
        );
      } catch {}
      return;
    }

    setArticles((prev) =>
      prev.map((a) => {
        if (a.id === article.id)
          return { ...a, is_featured: true, featured_rank: 1 };
        if (a.is_featured && a.featured_rank === 1)
          return { ...a, featured_rank: 2 };
        return a;
      }),
    );
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget || !canModerate) return;
    const reason =
      rejectReason.trim() || "Cần chỉnh sửa lại nội dung trước khi xuất bản.";
    if (!USE_MOCK_API) {
      try {
        const updated = await cmsApi.articles.reject(rejectTarget.id, reason);
        setArticles((prev) =>
          prev.map((a) => (a.id === updated.id ? updated : a)),
        );
      } catch {}
      setRejectTarget(null);
      setRejectReason("");
      return;
    }
    setArticles((prev) =>
      prev.map((a) =>
        a.id === rejectTarget.id
          ? {
              ...a,
              status: "rejected",
              reject_reason: reason,
              updated_at: new Date().toISOString(),
            }
          : a,
      ),
    );
    setRejectTarget(null);
    setRejectReason("");
  };

  const handleDelete = (article: Article) => {
    if (
      isContributor &&
      (article.author_id !== currentUser.id || article.status === "published")
    ) {
      return;
    }
    setConfirmAction({ type: "delete", article });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, article } = confirmAction;
    setConfirmAction(null);

    if (type === "submit") {
      if (!USE_MOCK_API) {
        try {
          const updated = await cmsApi.articles.submit(article.id);
          setArticles((prev) =>
            prev.map((a) => (a.id === updated.id ? updated : a)),
          );
        } catch {}
        return;
      }
      setArticles((prev) =>
        prev.map((a) =>
          a.id === article.id
            ? {
                ...a,
                status: "pending",
                reject_reason: "",
                updated_at: new Date().toISOString(),
              }
            : a,
        ),
      );
      return;
    }

    if (type === "publish") {
      if (!USE_MOCK_API) {
        try {
          const updated = await cmsApi.articles.publish(article.id);
          setArticles((prev) =>
            prev.map((a) => (a.id === updated.id ? updated : a)),
          );
        } catch {}
        return;
      }
      const nowIso = new Date().toISOString();
      setArticles((prev) =>
        prev.map((a) =>
          a.id === article.id
            ? {
                ...a,
                status: "published",
                reject_reason: "",
                published_at: nowIso,
                updated_at: nowIso,
              }
            : a,
        ),
      );
      return;
    }

    if (type === "hide") {
      if (!USE_MOCK_API) {
        try {
          const updated = await cmsApi.articles.hide(article.id);
          setArticles((prev) =>
            prev.map((a) => (a.id === updated.id ? updated : a)),
          );
        } catch {}
        return;
      }
      setArticles((prev) =>
        prev.map((a) =>
          a.id === article.id
            ? { ...a, status: "hidden", updated_at: new Date().toISOString() }
            : a,
        ),
      );
      return;
    }

    if (type === "setFeatured") {
      await executeSetMainFeatured(article);
      return;
    }

    if (type === "delete") {
      if (!USE_MOCK_API) {
        try {
          await cmsApi.articles.remove(article.id);
        } catch {
          return;
        }
      }
      setArticles((prev) => prev.filter((a) => a.id !== article.id));
    }
  };

  const canEditArticle = (article: Article): boolean => {
    if (canModerate) return true;
    return (
      article.author_id === currentUser.id &&
      (article.status === "draft" || article.status === "rejected")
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
            Quy trình biên tập: Bản nháp &rarr; Chờ duyệt &rarr; Xuất bản / Trả
            lại.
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

      {/* Modern Editorial Filter Bar */}
      <div className="bg-white rounded-md border border-slate-200/80 p-4 shadow-sm space-y-3">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center pb-3 border-b border-slate-100">
          {(
            [
              { key: "all", label: "Tất cả" },
              { key: "pending", label: "Chờ duyệt" },
              { key: "published", label: "Đã xuất bản" },
              { key: "draft", label: "Chưa đăng (Nháp)" },
              { key: "hidden", label: "Đã ẩn" },
              { key: "rejected", label: "Trả lại" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`mr-1.5 mb-1.5 sm:mb-0 px-3 py-1.5 rounded text-xs font-bold transition-colors inline-flex items-center ${
                statusFilter === tab.key
                  ? "bg-primary text-white shadow-sm"
                  : "bg-page-bg text-ink-muted hover:text-primary-dark"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`ml-1.5 px-1.5 py-0.5 rounded text-[10px] tabular-nums ${
                  statusFilter === tab.key
                    ? "bg-white/20 text-white"
                    : "bg-white text-ink-muted"
                }`}
              >
                {statusCounts[tab.key]}
              </span>
            </button>
          ))}
        </div>

        {/* Category / News Type Filter + Search */}
        <div className="-mx-2 flex flex-wrap items-center">
          <div className="w-full md:w-5/12 px-2 mb-2 md:mb-0">
            <div className="relative">
              <LuFilter className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-2.5 pointer-events-none" />
              <Select
                aria-label="Lọc theo loại tin / chuyên mục"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full h-9 pl-8 pr-3 text-xs font-semibold bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
              >
                <option value="all">Tất cả chuyên mục &amp; loại tin</option>
                <option value="featured">Tin nổi bật Trang chủ</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    Chuyên mục: {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="w-full md:w-5/12 px-2 mb-2 md:mb-0">
            <div className="relative">
              <LuSearch className="w-4 h-4 text-ink-muted absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo tiêu đề hoặc tác giả..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="w-full md:w-2/12 px-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setCategoryFilter("all");
                setSearch("");
              }}
              className="w-full h-9 px-3 rounded border border-slate-200 bg-white hover:bg-page-bg text-xs font-semibold text-ink-muted hover:text-ink inline-flex items-center justify-center transition-colors"
            >
              <LuRotateCcw className="w-3.5 h-3.5 mr-1.5" />
              <span>Đặt lại</span>
            </button>
          </div>
        </div>
      </div>

      {/* Articles Table + Pagination */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-page-bg border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                <th className="py-3 px-4">Bài viết</th>
                <th className="py-3 px-4">Chuyên mục</th>
                <th className="py-3 px-4">Tác giả</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginatedArticles.map((art) => {
                const st = STATUS_META[art.status] || STATUS_META.draft;
                const editable = canEditArticle(art);
                return (
                  <tr
                    key={art.id}
                    className="hover:bg-page-bg/50 transition-colors"
                  >
                    <td className="py-3 px-4 max-w-md">
                      <div className="flex items-start">
                        {art.thumbnail_url ? (
                          <img
                            src={art.thumbnail_url}
                            alt=""
                            className="w-16 h-11 object-cover rounded border border-slate-200 mr-3 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-16 h-11 rounded border border-slate-200 bg-page-bg mr-3 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-ink-muted">
                            No img
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold text-black leading-snug line-clamp-2">
                            {art.title}
                          </div>
                          <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
                            {formatArticleDateTime(
                              art.published_at || art.updated_at,
                            )}
                            {art.is_featured && (
                              <span className="ml-2 px-1.5 py-0.5 rounded bg-accent/70 text-ink font-bold text-[10px]">
                                Nổi bật
                              </span>
                            )}
                          </div>
                          {art.status === "rejected" && art.reject_reason && (
                            <div className="mt-1 text-[11px] text-[#991B1B]">
                              Lý do trả lại: {art.reject_reason}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-ink-muted whitespace-nowrap">
                      {art.category_name}
                    </td>
                    <td className="py-3 px-4 text-ink whitespace-nowrap">
                      {art.author_name}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-[11px] font-bold ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center">
                        {/* Contributor submit for review */}
                        {isContributor &&
                          (art.status === "draft" ||
                            art.status === "rejected") && (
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

                        {/* Editor / Admin Publish, Hide & Reject */}
                        {canModerate && art.status !== "published" && (
                          <button
                            type="button"
                            onClick={() => handlePublish(art)}
                            title={
                              art.status === "hidden"
                                ? "Đăng lại bài viết"
                                : "Duyệt xuất bản"
                            }
                            className="mr-1.5 px-2.5 py-1 rounded bg-[#15803D] text-white text-[11px] font-bold hover:bg-[#166534] inline-flex items-center"
                          >
                            {art.status === "hidden" ? (
                              <LuEye className="w-3.5 h-3.5 mr-1" />
                            ) : (
                              <LuCheck className="w-3.5 h-3.5 mr-1" />
                            )}
                            {art.status === "hidden" ? "Đăng lại" : "Xuất bản"}
                          </button>
                        )}
                        {canModerate && art.status === "published" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSetMainFeatured(art)}
                              title={
                                art.is_featured && art.featured_rank === 1
                                  ? "Đang là Tin nổi bật chính (Cột giữa)"
                                  : "Chọn làm Tin nổi bật chính (Cột giữa)"
                              }
                              className={`mr-1.5 px-2 py-1 rounded text-[11px] font-bold inline-flex items-center transition-colors ${
                                art.is_featured && art.featured_rank === 1
                                  ? "bg-accent text-[#0D2B38]"
                                  : "bg-page-bg text-ink-muted hover:bg-accent/50 hover:text-ink"
                              }`}
                            >
                              <LuStar className="w-3.5 h-3.5 mr-1" />
                              <span>
                                {art.is_featured && art.featured_rank === 1
                                  ? "Tiêu điểm #1"
                                  : "Lên cột giữa"}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleHide(art)}
                              title="Ẩn bài viết khỏi Cổng thông tin"
                              className="mr-1.5 px-2.5 py-1 rounded bg-slate-600 text-white text-[11px] font-bold hover:bg-slate-700 inline-flex items-center"
                            >
                              <LuEyeOff className="w-3.5 h-3.5 mr-1" />
                              Ẩn bài
                            </button>
                          </>
                        )}
                        {canModerate && art.status === "pending" && (
                          <button
                            type="button"
                            onClick={() => {
                              setRejectTarget(art);
                              setRejectReason("");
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

                        {(canModerate ||
                          (editable && art.status !== "published")) && (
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
              {paginatedArticles.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-ink-muted">
                    Không tìm thấy bài viết nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <CmsPagination
          page={page}
          pageSize={PAGE_SIZE}
          totalItems={filteredArticles.length}
          onPageChange={setPage}
        />
      </div>

      {/* Create / Edit Article Modal (2-Column Editorial Composer with Tiptap) */}
      {modalOpen && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-md shadow-2xl border border-border-subtle w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200/80 flex items-center justify-between bg-white">
              <div>
                <h2 className="font-serif text-lg font-bold text-ink">
                  {editingArticle ? "Chỉnh sửa bài viết" : "Soạn bài viết mới"}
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
                      <label className="block font-bold text-ink mb-1">
                        Chuyên mục
                      </label>
                      <Select
                        value={categorySlug}
                        onChange={(e) => setCategorySlug(e.target.value)}
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
                      >
                        {categories.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div>
                      <label className="block font-bold text-ink mb-1">
                        Ngày đăng
                      </label>
                      <input
                        type="datetime-local"
                        value={publishedAtInput}
                        onChange={(e) => setPublishedAtInput(e.target.value)}
                        className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none text-xs"
                      />
                      <p className="mt-1 text-[11px] text-ink-muted">
                        Có thể chọn ngày cũ để đăng lại các bài viết trước đây.
                      </p>
                    </div>

                    <ImageUploadField
                      label="Ảnh đại diện bài viết"
                      category="articles"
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
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-md border border-slate-200/80 p-4 text-[11.5px] text-ink-muted leading-relaxed">
                    <div className="font-bold text-ink mb-1">
                      Quy trình phân quyền
                    </div>
                    {isContributor ? (
                      <p>
                        Tài khoản <strong>Cộng tác viên</strong> có thể lưu{" "}
                        <em>Bản nháp</em> hoặc gửi <em>Chờ duyệt</em> tới Ban
                        Biên tập.
                      </p>
                    ) : (
                      <p>
                        Tài khoản{" "}
                        <strong>
                          {currentUser.role === "admin"
                            ? "Admin"
                            : "Biên tập viên"}
                        </strong>{" "}
                        có quyền xuất bản trực tiếp ra Cổng thông tin ngay khi
                        bấm <em>Xuất bản ngay</em>.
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
                onClick={() => handleSaveArticle("draft")}
                className="px-3.5 py-2 rounded bg-slate-600 hover:bg-slate-700 text-white text-xs font-bold mr-2 transition-colors"
              >
                Lưu Bản nháp
              </button>
              {isContributor ? (
                <button
                  type="button"
                  onClick={() => handleSaveArticle("pending")}
                  className="px-4 py-2 rounded bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-colors"
                >
                  Gửi Chờ duyệt
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSaveArticle("published")}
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
              <div className="font-semibold text-ink mb-3">
                {rejectTarget.title}
              </div>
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

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === "delete"
            ? "Xác nhận xóa bài viết"
            : confirmAction?.type === "publish"
              ? "Xác nhận duyệt & xuất bản"
              : confirmAction?.type === "hide"
                ? "Xác nhận ẩn bài viết"
                : confirmAction?.type === "setFeatured"
                  ? "Xác nhận đặt Tiêu điểm #1"
                  : "Xác nhận gửi chờ duyệt"
        }
        message={
          confirmAction?.type === "delete"
            ? `Bạn có chắc chắn muốn xóa bài viết "${confirmAction.article.title}"?`
            : confirmAction?.type === "publish"
              ? `Xuất bản bài viết "${confirmAction.article.title}" lên Cổng thông tin điện tử ngay?`
              : confirmAction?.type === "hide"
                ? `Ẩn bài viết "${confirmAction.article.title}" khỏi Cổng thông tin điện tử? (Có thể đăng lại bất cứ lúc nào)`
                : confirmAction?.type === "setFeatured"
                  ? `Đặt bài viết "${confirmAction.article.title}" làm Tin Tiêu điểm #1 trên trang chủ?`
                  : `Gửi bài viết "${confirmAction?.article.title}" tới Ban Biên tập để kiểm duyệt?`
        }
        confirmLabel={
          confirmAction?.type === "delete"
            ? "Xóa bài viết"
            : confirmAction?.type === "publish"
              ? "Xuất bản ngay"
              : confirmAction?.type === "hide"
                ? "Ẩn bài viết"
                : confirmAction?.type === "setFeatured"
                  ? "Đặt Tiêu điểm #1"
                  : "Gửi chờ duyệt"
        }
        variant={
          confirmAction?.type === "delete"
            ? "danger"
            : confirmAction?.type === "publish" ||
                confirmAction?.type === "setFeatured"
              ? "primary"
              : "warning"
        }
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />

      <ConfirmModal
        open={pendingSaveStatus !== null}
        title={
          editingArticle ? "Xác nhận lưu bài viết" : "Xác nhận thêm bài viết"
        }
        message={
          editingArticle
            ? `Bạn có chắc chắn muốn lưu thay đổi cho bài viết "${title.trim()}"?`
            : pendingSaveStatus === "published"
              ? `Bạn có chắc chắn muốn tạo và xuất bản bài viết "${title.trim()}" ngay?`
              : pendingSaveStatus === "pending"
                ? `Bạn có chắc chắn muốn tạo bài viết "${title.trim()}" và gửi chờ duyệt?`
                : `Bạn có chắc chắn muốn lưu nháp bài viết "${title.trim()}"?`
        }
        confirmLabel={editingArticle ? "Lưu bài viết" : "Thêm bài viết"}
        variant="primary"
        onConfirm={executeSaveArticle}
        onCancel={() => setPendingSaveStatus(null)}
      />
    </div>
  );
};
