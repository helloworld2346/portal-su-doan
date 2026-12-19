import { Select } from '../../components/ui/Select';
import React, { useMemo, useState } from "react";
import { LuPlus, LuTrash2, LuUpload, LuX } from "react-icons/lu";
import { useAppStore } from "../../context/AppStoreContext";
import { ImageUploadField } from "../../components/cms/ImageUploadField";
import { CmsPagination } from "../../components/cms/CmsPagination";
import { ConfirmModal } from "../../components/cms/ConfirmModal";
import { USE_MOCK_API, cmsApi } from "../../api";
import { uploadImageFile } from "../../utils/upload";
import { MediaItem, MediaType } from "../../types";

export const CmsMediaPage: React.FC = () => {
  const { mediaItems, setMediaItems } = useAppStore();
  const [title, setTitle] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("video");
  const [thumbnailUrl, setThumbnailUrl] = useState(
    "https://baoquankhu7.vn/Upload/tin-tuc/2026/12/10/thumb/IMG_7211_20261210081448092_ca13a253.JPG.webp",
  );
  const [duration, setDuration] = useState("05:00");
  const [description, setDescription] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [galleryUrls, setGalleryUrls] = useState<string[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 9;
  const [confirmAction, setConfirmAction] = useState<
    | { type: "add" }
    | { type: "toggle"; item: MediaItem }
    | { type: "delete"; item: MediaItem }
    | null
  >(null);

  const paginatedMedia = useMemo(() => {
    const start = (page - 1) * pageSize;
    return mediaItems.slice(start, start + pageSize);
  }, [mediaItems, page]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setConfirmAction({ type: "add" });
  };

  const toggleActive = (id: number) => {
    const target = mediaItems.find((m) => m.id === id);
    if (!target) return;
    setConfirmAction({ type: "toggle", item: target });
  };

  const removeItem = (id: number) => {
    const target = mediaItems.find((m) => m.id === id);
    if (!target) return;
    setConfirmAction({ type: "delete", item: target });
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const executeConfirmAction = async () => {
    if (!confirmAction || isSubmitting) return;
    const action = confirmAction;
    setConfirmAction(null);
    setIsSubmitting(true);

    if (action.type === "add") {
      const mainThumb = thumbnailUrl.trim() || galleryUrls[0] || "";
      const finalGallery =
        galleryUrls.length > 0 ? galleryUrls : mainThumb ? [mainThumb] : [];
      if (!USE_MOCK_API) {
        try {
          const created = await cmsApi.media.create({
            title: title.trim(),
            media_type: mediaType,
            thumbnail_url: mainThumb,
            gallery_urls: finalGallery,
            media_url: mediaUrl.trim() || "#",
            description: description.trim() || title.trim(),
            duration: duration.trim(),
            is_active: true,
          });
          setMediaItems((prev) =>
            prev.some((m) => m.id === created.id) ? prev : [created, ...prev]
          );
          setTitle("");
          setDescription("");
          setMediaUrl("");
          setGalleryUrls([]);
        } catch {}
        finally {
          setIsSubmitting(false);
        }
        return;
      }
      setIsSubmitting(false);
      const nextId = mediaItems.reduce((m, i) => Math.max(m, i.id), 0) + 1;
      const item: MediaItem = {
        id: nextId,
        title: title.trim(),
        media_type: mediaType,
        thumbnail_url: mainThumb,
        gallery_urls: finalGallery,
        media_url: mediaUrl.trim() || "#",
        description: description.trim() || title.trim(),
        duration: duration.trim(),
        sort_order: nextId,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      setMediaItems((prev) => [item, ...prev]);
      setTitle("");
      setDescription("");
      setMediaUrl("");
      setGalleryUrls([]);
      return;
    }

    if (action.type === "toggle") {
      const id = action.item.id;
      if (!USE_MOCK_API) {
        try {
          const updated = await cmsApi.media.update(id, {
            ...action.item,
            is_active: !action.item.is_active,
          });
          setMediaItems((prev) => prev.map((m) => (m.id === id ? updated : m)));
        } catch {}
        return;
      }
      setMediaItems((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_active: !m.is_active } : m)),
      );
      return;
    }

    if (action.type === "delete") {
      const id = action.item.id;
      if (!USE_MOCK_API) {
        try {
          await cmsApi.media.remove(id);
        } catch {
          return;
        }
      }
      setMediaItems((prev) => prev.filter((m) => m.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-ink">
          Quản lý Đa phương tiện
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Thêm, ẩn/hiện hoặc xóa Video, Phóng sự ảnh, Infographic và Podcast
          hiển thị trên dải Đa phương tiện Trang chủ.
        </p>
      </div>

      {/* Add Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-md border border-border-subtle p-5 shadow-sm text-xs space-y-3"
      >
        <div className="font-bold uppercase tracking-wider text-primary-dark">
          Thêm mục Đa phương tiện mới
        </div>
        <div className="-mx-2 flex flex-wrap">
          <div className="w-full md:w-5/12 px-2 mb-3">
            <label className="block font-semibold mb-1">Tiêu đề *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Phóng sự diễn tập bắn đạn thật..."
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
            />
          </div>
          <div className="w-1/2 md:w-2/12 px-2 mb-3">
            <label className="block font-semibold mb-1">Loại</label>
            <Select
              value={mediaType}
              onChange={(e) => {
                const nextType = e.target.value as MediaType;
                setMediaType(nextType);
                if (nextType === "photo") {
                  setDuration(
                    galleryUrls.length > 0
                      ? `${galleryUrls.length} ảnh`
                      : "Phóng sự ảnh",
                  );
                } else if (nextType === "infographic") {
                  setDuration("Infographic");
                } else {
                  setDuration("05:00");
                }
              }}
              className="w-full h-9 px-2 bg-page-bg border border-border-subtle rounded"
            >
              <option value="video">Video</option>
              <option value="photo">Phóng sự ảnh</option>
              <option value="infographic">Infographic</option>
              <option value="podcast">Podcast</option>
            </Select>
          </div>
          <div className="w-1/2 md:w-2/12 px-2 mb-3">
            <label className="block font-semibold mb-1">
              Thời lượng / Nhãn
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="05:30 / 12 ảnh"
              className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded"
            />
          </div>
          <div className="w-full md:w-3/12 px-2 mb-3">
            <ImageUploadField
              label="Ảnh đại diện"
              category="media"
              value={thumbnailUrl}
              onChange={setThumbnailUrl}
              compact
            />
          </div>
        </div>

        {(mediaType === "video" || mediaType === "podcast") && (
          <div className="mb-3 p-3 rounded bg-page-bg/70 border border-border-subtle/80">
            <label className="block font-semibold text-ink mb-1.5">
              {mediaType === "video"
                ? "Đường dẫn Video (MP4 / YouTube) hoặc tải tệp video"
                : "Đường dẫn Audio Podcast (MP3 / WAV) hoặc tải tệp âm thanh"}
            </label>
            <div className="flex flex-wrap items-center">
              <input
                type="text"
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder={
                  mediaType === "video"
                    ? "https://... hoặc /uploads/...mp4 hoặc link YouTube"
                    : "https://... hoặc /uploads/...mp3"
                }
                className="flex-1 min-w-[220px] h-9 px-3 bg-white border border-border-subtle rounded mr-2 mb-1 sm:mb-0"
              />
              <label className="inline-flex items-center h-9 px-3 rounded bg-white border border-border-subtle hover:border-primary text-primary-dark font-bold cursor-pointer">
                <LuUpload className="w-3.5 h-3.5 mr-1.5" />
                <span>
                  {uploadingMedia
                    ? "Đang tải..."
                    : mediaType === "video"
                      ? "Tải Video"
                      : "Tải Audio"}
                </span>
                <input
                  type="file"
                  accept={mediaType === "video" ? "video/*" : "audio/*"}
                  disabled={uploadingMedia}
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingMedia(true);
                    try {
                      const url = await uploadImageFile(file, "media");
                      setMediaUrl(url);
                    } finally {
                      setUploadingMedia(false);
                      e.target.value = "";
                    }
                  }}
                />
              </label>
            </div>
          </div>
        )}

        {/* Multi-image gallery uploader */}
        <div className="mb-3 p-3 rounded bg-page-bg/70 border border-border-subtle/80">
          <div className="flex flex-wrap items-center justify-between mb-2">
            <span className="font-semibold text-ink">
              Bộ sưu tập nhiều ảnh ({galleryUrls.length} ảnh đã chọn)
            </span>
            <label className="inline-flex items-center px-3 py-1 rounded bg-white border border-border-subtle hover:border-primary text-primary-dark font-bold cursor-pointer">
              <LuUpload className="w-3.5 h-3.5 mr-1.5" />
              <span>
                {uploadingGallery ? "Đang tải ảnh..." : "Chọn nhiều ảnh"}
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                disabled={uploadingGallery}
                className="hidden"
                onChange={async (e) => {
                  const files = e.target.files
                    ? Array.from(e.target.files)
                    : [];
                  if (files.length === 0) return;
                  setUploadingGallery(true);
                  try {
                    const uploaded: string[] = [];
                    for (const f of files) {
                      const url = await uploadImageFile(f, "media");
                      uploaded.push(url);
                    }
                    setGalleryUrls((prev) => [...prev, ...uploaded]);
                    if (!thumbnailUrl && uploaded[0])
                      setThumbnailUrl(uploaded[0]);
                  } finally {
                    setUploadingGallery(false);
                    e.target.value = "";
                  }
                }}
              />
            </label>
          </div>
          {galleryUrls.length > 0 && (
            <div className="-mx-1 flex flex-wrap">
              {galleryUrls.map((url, idx) => (
                <div key={`${url}-${idx}`} className="px-1 mb-2 relative">
                  <img
                    src={url}
                    alt={`Ảnh ${idx + 1}`}
                    className="w-16 h-12 object-cover rounded border border-border-subtle"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryUrls((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute -top-1.5 -right-0.5 w-4 h-4 rounded-full bg-[#B91C1C] text-white flex items-center justify-center"
                    title="Xóa ảnh này"
                  >
                    <LuX className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn hiển thị dưới thẻ đa phương tiện..."
            className="flex-1 h-9 px-3 bg-page-bg border border-border-subtle rounded sm:mr-3 mb-2 sm:mb-0"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center h-9 px-4 rounded bg-primary hover:bg-primary-dark text-white font-bold"
          >
            <LuPlus className="w-4 h-4 mr-1" />
            <span>Thêm mới</span>
          </button>
        </div>
      </form>

      {/* Media List */}
      <div className="-mx-2.5 flex flex-wrap">
        {paginatedMedia.map((item) => (
          <div key={item.id} className="w-full md:w-1/2 lg:w-1/3 px-2.5 mb-5">
            <div className="bg-white rounded-md border border-border-subtle shadow-sm overflow-hidden h-full flex flex-col">
              <div className="ratio-16-9">
                <img
                  src={item.thumbnail_url}
                  alt={item.title}
                  className="ratio-inner"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-ink/80 text-accent text-[10px] font-bold uppercase">
                  {item.media_type}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-black leading-snug clamp-2">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-ink-muted clamp-2">
                    {item.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-border-subtle/70 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => toggleActive(item.id)}
                    className={`px-2.5 py-1 rounded font-bold text-[11px] ${
                      item.is_active
                        ? "bg-[#DCFCE7] text-[#166534]"
                        : "bg-page-bg text-ink-muted"
                    }`}
                  >
                    {item.is_active ? "Đang hiển thị" : "Đang ẩn"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 rounded text-[#B91C1C] hover:bg-[#FEE2E2]"
                  >
                    <LuTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-md border border-slate-200/80 shadow-sm overflow-hidden">
        <CmsPagination
          page={page}
          pageSize={pageSize}
          totalItems={mediaItems.length}
          onPageChange={setPage}
        />
      </div>

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === "delete"
            ? "Xác nhận xóa tác phẩm đa phương tiện"
            : confirmAction?.type === "toggle"
              ? "Xác nhận thay đổi trạng thái hiển thị"
              : "Xác nhận thêm đa phương tiện"
        }
        message={
          confirmAction?.type === "delete"
            ? `Bạn có chắc chắn muốn xóa "${confirmAction.item.title}"?`
            : confirmAction?.type === "toggle"
              ? `${confirmAction.item.is_active ? "Ẩn" : "Hiển thị"} tác phẩm "${confirmAction.item.title}" trên Trang chủ?`
              : `Thêm mới tác phẩm "${title.trim()}" vào khối Đa phương tiện?`
        }
        confirmLabel={
          confirmAction?.type === "delete"
            ? "Xóa tác phẩm"
            : confirmAction?.type === "toggle"
              ? "Xác nhận"
              : "Thêm mới"
        }
        variant={confirmAction?.type === "delete" ? "danger" : "primary"}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
