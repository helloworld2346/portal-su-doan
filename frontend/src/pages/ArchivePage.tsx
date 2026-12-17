import { Select } from "../components/ui/Select";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  LuArchive,
  LuArrowUp,
  LuCheck,
  LuChevronDown,
  LuChevronRight,
  LuClipboard,
  LuCopy,
  LuDownload,
  LuEye,
  LuFolderOpen,
  LuFolderPlus,
  LuHardDrive,
  LuInfo,
  LuLock,
  LuPencil,
  LuRefreshCw,
  LuScissors,
  LuSearch,
  LuTrash2,
  LuUpload,
  LuX,
} from "react-icons/lu";
import { archiveApi } from "../api";
import { useAppStore } from "../context/AppStoreContext";
import { ConfirmModal } from "../components/cms/ConfirmModal";
import { FileExplorerIcon } from "../components/archive/FileExplorerIcon";
import { ArchiveBreadcrumb, ArchiveItem, ArchiveStats, MenuItem } from "../types";
import { formatArticleDateTime } from "../utils/format";

function normalizeDisplayName(name: string): string {
  return typeof name.normalize === "function" ? name.normalize("NFC") : name;
}

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx += 1;
  }
  return `${val >= 100 || idx === 0 ? val.toFixed(0) : val.toFixed(2)} ${units[idx]}`;
}

function getFileExt(name: string): string {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
}

function isPreviewable(
  item: ArchiveItem,
): "image" | "pdf" | "video" | "audio" | "text" | null {
  if (item.is_folder) return null;
  const ext = getFileExt(item.name);
  if (["jpg", "jpeg", "png", "webp", "gif", "bmp"].includes(ext))
    return "image";
  if (ext === "pdf" || item.mime_type === "application/pdf") return "pdf";
  if (["mp4", "webm", "ogg", "mov"].includes(ext)) return "video";
  if (["mp3", "wav", "m4a", "flac"].includes(ext)) return "audio";
  if (["txt", "md", "json", "xml", "csv", "log"].includes(ext)) return "text";
  return null;
}

function renderItemIcon(item: ArchiveItem, sizeClass = "w-5 h-5") {
  return <FileExplorerIcon item={item} className={sizeClass} />;
}

interface TreeNode extends ArchiveItem {
  children: TreeNode[];
}

function buildFolderTree(folders: ArchiveItem[]): TreeNode[] {
  const map = new Map<number, TreeNode>();
  folders.forEach((f) => {
    map.set(f.id, { ...f, children: [] });
  });
  const roots: TreeNode[] = [];
  map.forEach((node) => {
    if (node.parent_id !== null && map.has(node.parent_id)) {
      map.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

export const ArchivePage: React.FC = () => {
  const { currentUser, menus } = useAppStore();

  const [folders, setFolders] = useState<ArchiveItem[]>([]);
  const [stats, setStats] = useState<ArchiveStats>({
    total_folders: 0,
    total_files: 0,
    total_size: 0,
    total_downloads: 0,
  });
  const [rawItems, setItems] = useState<ArchiveItem[]>([]);
  const [breadcrumbs, setBreadcrumbs] = useState<ArchiveBreadcrumb[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<number | null>(null);
  // Chế độ "thu hẹp" khi vào từ tab menu: /kho-luu-tru?thu-muc=Huấn luyện/Ngành Tham mưu
  const [searchParams] = useSearchParams();
  const folderParam = searchParams.get("thu-muc");
  const scoped = Boolean(folderParam);
  const [scopeRootId, setScopeRootId] = useState<number | null>(null);
  const [treeLoaded, setTreeLoaded] = useState(false);
  const appliedFolderParamRef = useRef<string | null>(null);

  // Thư mục tạo từ tab "Kho lưu trữ" trong CMS chỉ hiển thị khi vào từ tab đó,
  // ẩn khỏi giao diện /kho-luu-tru thông thường (cây thư mục và danh sách nội dung).
  const hiddenFolderIds = useMemo(() => {
    const hidden = new Set<number>();
    if (scoped) return hidden;
    const paths: string[] = [];
    const walk = (list: MenuItem[]) => {
      list.forEach((m) => {
        const url = m.url || "";
        const idx = url.indexOf("thu-muc=");
        if (url.indexOf("/kho-luu-tru") === 0 && idx >= 0) {
          try {
            paths.push(decodeURIComponent(url.slice(idx + 8)));
          } catch {
            // ignore malformed url
          }
        }
        if (m.children) walk(m.children);
      });
    };
    walk(menus);
    const rootNames = new Set<string>();
    paths.forEach((p) => {
      const first = normalizeDisplayName(p.split("/")[0].trim());
      if (first) rootNames.add(first);
    });
    folders.forEach((f) => {
      if (f.parent_id === null && rootNames.has(normalizeDisplayName(f.name))) {
        hidden.add(f.id);
      }
    });
    let changed = hidden.size > 0;
    while (changed) {
      changed = false;
      folders.forEach((f) => {
        if (f.parent_id !== null && hidden.has(f.parent_id) && !hidden.has(f.id)) {
          hidden.add(f.id);
          changed = true;
        }
      });
    }
    return hidden;
  }, [menus, folders, scoped]);
  const visibleFolders = useMemo(
    () =>
      hiddenFolderIds.size > 0
        ? folders.filter((f) => !hiddenFolderIds.has(f.id))
        : folders,
    [folders, hiddenFolderIds],
  );
  const items = useMemo(
    () =>
      hiddenFolderIds.size > 0
        ? rawItems.filter((i) => !(i.is_folder && hiddenFolderIds.has(i.id)))
        : rawItems,
    [rawItems, hiddenFolderIds],
  );

  const currentFolder = useMemo(
    () =>
      currentFolderId !== null
        ? folders.find((f) => f.id === currentFolderId) || null
        : null,
    [folders, currentFolderId],
  );

  const canManage = useMemo(() => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    if (currentFolder?.is_private) {
      return currentFolder.owner_id === currentUser.id;
    }
    return currentUser.role === "editor";
  }, [currentUser, currentFolder]);
  const canUpload = useMemo(() => {
    if (!currentUser) return false;
    if (currentUser.role === "admin") return true;
    if (currentFolder?.is_private) {
      return (
        currentUser.role === "archive" &&
        currentFolder.owner_id === currentUser.id
      );
    }
    return currentUser.role === "archive_uploader";
  }, [currentUser, currentFolder]);
  const renderApprovalBadge = (item: ArchiveItem) => {
    if (
      item.is_folder ||
      !item.approval_status ||
      item.approval_status === "approved"
    ) {
      return null;
    }
    return (
      <span
        className={`ml-2 inline-flex flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold ${
          item.approval_status === "rejected"
            ? "bg-[#FEF2F2] text-[#991B1B]"
            : "bg-[#FFFBEB] text-[#92400E]"
        }`}
      >
        {item.approval_status === "rejected" ? "Bị từ chối" : "Chờ duyệt"}
      </span>
    );
  };
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});
  const [publicExpanded, setPublicExpanded] = useState(true);
  const [selectedItem, setSelectedItem] = useState<ArchiveItem | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortField, setSortField] = useState<
    "name" | "updated_at" | "file_size" | "download_count"
  >("name");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("ASC");
  const [viewMode, setViewMode] = useState<
    "details" | "list" | "tiles" | "small" | "medium" | "large"
  >("details");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState<number>(0);
  const [dragOver, setDragOver] = useState(false);
  const [toast, setToast] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [pendingUploads, setPendingUploads] = useState<ArchiveItem[]>([]);
  const [pendingError, setPendingError] = useState("");
  const [reviewingUploadId, setReviewingUploadId] = useState<number | null>(
    null,
  );

  // Modals & Explorer States
  const [newFolderModalOpen, setNewFolderModalOpen] = useState(false);
  const [newFolderParentId, setNewFolderParentId] = useState<number | null>(
    null,
  );
  const [newFolderName, setNewFolderName] = useState("");
  const [renameTarget, setRenameTarget] = useState<ArchiveItem | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [previewItem, setPreviewItem] = useState<ArchiveItem | null>(null);
  const [propertiesItem, setPropertiesItem] = useState<ArchiveItem | null>(
    null,
  );

  // Cut / Copy Clipboard state (Admin / Editor)
  const [clipboard, setClipboard] = useState<{
    mode: "cut" | "copy";
    item: ArchiveItem;
  } | null>(null);

  // Internal Drag & Drop state (Move files/folders into folders)
  const [draggingItem, setDraggingItem] = useState<ArchiveItem | null>(null);
  const [dropTargetFolderId, setDropTargetFolderId] = useState<
    number | "root" | null
  >(null);

  const handleItemDragStart = (e: React.DragEvent, item: ArchiveItem) => {
    if (!canManage) return;
    setDraggingItem(item);
    e.dataTransfer.setData("application/x-archive-item-id", String(item.id));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleItemDragEnd = () => {
    setDraggingItem(null);
    setDropTargetFolderId(null);
  };

  const handleFolderDragOver = (
    e: React.DragEvent,
    targetId: number | "root",
  ) => {
    if (!canManage || !draggingItem) return;
    if (targetId !== "root" && draggingItem.id === targetId) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    setDropTargetFolderId(targetId);
  };

  const handleFolderDrop = (e: React.DragEvent, targetId: number | "root") => {
    if (!canManage || !draggingItem) return;
    e.preventDefault();
    e.stopPropagation();
    const dragged = draggingItem;
    setDraggingItem(null);
    setDropTargetFolderId(null);

    const destParentId = targetId === "root" ? null : targetId;
    if (destParentId !== null && dragged.id === destParentId) return;
    if (dragged.parent_id === destParentId) return;

    setConfirmAction({
      type: "paste",
      mode: "cut",
      item: dragged,
      targetFolderId: destParentId,
    });
  };

  // Right-click Context Menu state
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    item: ArchiveItem | null;
  } | null>(null);

  const [confirmAction, setConfirmAction] = useState<
    | { type: "createFolder"; name: string }
    | { type: "rename"; item: ArchiveItem; newName: string }
    | { type: "delete"; item: ArchiveItem }
    | {
        type: "paste";
        mode: "cut" | "copy";
        item: ArchiveItem;
        targetFolderId: number | null;
      }
    | null
  >(null);

  // Close context menu on click outside or Escape
  useEffect(() => {
    if (!contextMenu) return;
    const handleClose = () => setContextMenu(null);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setContextMenu(null);
    };
    window.addEventListener("click", handleClose);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("click", handleClose);
      window.removeEventListener("keydown", handleKey);
    };
  }, [contextMenu]);

  const openContextMenu = (e: React.MouseEvent, item: ArchiveItem | null) => {
    e.preventDefault();
    e.stopPropagation();
    if (item) {
      setSelectedItem(item);
    }
    const menuWidth = 220;
    const menuHeight = canManage ? 340 : 180;
    const x = Math.min(e.clientX, window.innerWidth - menuWidth - 12);
    const y = Math.min(e.clientY, window.innerHeight - menuHeight - 12);
    setContextMenu({ x: Math.max(8, x), y: Math.max(8, y), item });
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const uploadAbortRef = useRef<AbortController | null>(null);
  const uploadPausedRef = useRef(false);
  const [uploadPaused, setUploadPaused] = useState(false);

  const handleCancelUpload = () => {
    uploadPausedRef.current = false;
    setUploadPaused(false);
    if (uploadAbortRef.current) {
      uploadAbortRef.current.abort();
      uploadAbortRef.current = null;
    }
    setUploading(false);
    setUploadProgress(0);
    showToast("Đã hủy quá trình tải tệp lên.");
  };

  const handleTogglePauseUpload = () => {
    const next = !uploadPausedRef.current;
    uploadPausedRef.current = next;
    setUploadPaused(next);
  };

  const waitWhilePaused = async () => {
    while (uploadPausedRef.current) {
      await new Promise((r) => window.setTimeout(r, 250));
    }
  };

  // Upload a folder selected via <input webkitdirectory> preserving its folder structure
  const handleUploadFolderInput = async (fileList: FileList) => {
    if (!canManage || !canUpload || fileList.length === 0) return;
    const files = Array.from(fileList);
    setUploading(true);
    setUploadProgress(0);
    setErrorMsg("");
    try {
      const folderCache = new Map<string, number | null>();
      folderCache.set("", currentFolderId);

      const ensureFolderPath = async (
        relDir: string,
      ): Promise<number | null> => {
        if (folderCache.has(relDir)) return folderCache.get(relDir)!;
        const parts = relDir.split("/").filter(Boolean);
        let parentId = currentFolderId;
        let acc = "";
        for (const part of parts) {
          acc = acc ? `${acc}/${part}` : part;
          if (folderCache.has(acc)) {
            parentId = folderCache.get(acc)!;
          } else {
            const created = await archiveApi.createFolder({
              parent_id: parentId,
              name: normalizeDisplayName(part),
            });
            folderCache.set(acc, created.id);
            parentId = created.id;
          }
        }
        return parentId;
      };

      const groups = new Map<number | null, File[]>();
      for (const f of files) {
        const rel =
          (f as File & { webkitRelativePath?: string }).webkitRelativePath ||
          "";
        const slashIdx = rel.lastIndexOf("/");
        const relDir = slashIdx > 0 ? rel.slice(0, slashIdx) : "";
        const targetId = await ensureFolderPath(relDir);
        const list = groups.get(targetId) || [];
        list.push(f);
        groups.set(targetId, list);
      }

      let done = 0;
      for (const [targetId, groupFiles] of groups.entries()) {
        await waitWhilePaused();
        const ctrl = new AbortController();
        uploadAbortRef.current = ctrl;
        await archiveApi.uploadFiles(
          groupFiles,
          targetId,
          (pct) => {
            const overall = Math.round(
              ((done + (pct / 100) * groupFiles.length) / files.length) * 100,
            );
            setUploadProgress(Math.min(100, overall));
          },
          ctrl.signal,
        );
        done += groupFiles.length;
      }

      showToast(`Đã tải lên thư mục gồm ${files.length} tệp tin.`);
      await Promise.all([loadTree(), loadItems()]);
    } catch (err: unknown) {
      if ((err as { name?: string })?.name !== "CanceledError") {
        setErrorMsg(
          "Tải thư mục lên thất bại. Vui lòng kiểm tra dung lượng ổ đĩa máy chủ.",
        );
      }
    } finally {
      uploadAbortRef.current = null;
      uploadPausedRef.current = false;
      setUploadPaused(false);
      setUploading(false);
      setUploadProgress(0);
      if (folderInputRef.current) folderInputRef.current.value = "";
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2800);
  };

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(t);
  }, [search]);

  const loadTree = useCallback(async () => {
    try {
      const data = await archiveApi.getTree();
      setFolders(data.folders || []);
      setStats(data.stats);
    } catch {
      // ignore
    } finally {
      setTreeLoaded(true);
    }
  }, []);

  const loadItems = useCallback(async () => {
    // Đang ở chế độ thu hẹp nhưng chưa xác định được thư mục gốc: không hiển thị thư mục khác
    if (scoped && scopeRootId === null) {
      setItems([]);
      setBreadcrumbs([]);
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const data = await archiveApi.listItems({
        parent_id: debouncedSearch ? null : currentFolderId,
        q: debouncedSearch || undefined,
        sort: sortField,
        order: sortOrder,
      });
      setItems(data.items || []);
      setBreadcrumbs(data.breadcrumbs || []);
      setSelectedItem(null);
    } catch {
      setErrorMsg(
        "Không thể tải danh sách tài liệu. Vui lòng kiểm tra kết nối máy chủ.",
      );
    } finally {
      setLoading(false);
    }
  }, [
    currentFolderId,
    debouncedSearch,
    sortField,
    sortOrder,
    scoped,
    scopeRootId,
  ]);

  const loadPendingUploads = useCallback(async () => {
    if (currentUser?.role !== "admin") {
      setPendingUploads([]);
      setPendingError("");
      return;
    }
    try {
      setPendingError("");
      setPendingUploads(await archiveApi.getPendingUploads());
    } catch {
      setPendingError("Không thể tải danh sách tài liệu cần duyệt.");
    }
  }, [currentUser]);

  useEffect(() => {
    loadTree();
  }, [loadTree]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    loadPendingUploads();
  }, [loadPendingUploads]);

  const reviewPendingUpload = async (
    item: ArchiveItem,
    approved: boolean,
  ) => {
    setReviewingUploadId(item.id);
    setPendingError("");
    try {
      await archiveApi.reviewUpload(item.id, approved);
      showToast(
        approved
          ? `Đã duyệt tệp "${item.name}".`
          : `Đã từ chối tệp "${item.name}".`,
      );
      await Promise.all([loadPendingUploads(), loadTree(), loadItems()]);
    } catch (err: unknown) {
      const apiError = (err as { response?: { data?: { error?: string } } })
        ?.response?.data?.error;
      setPendingError(
        apiError || "Không thể cập nhật trạng thái duyệt tài liệu.",
      );
    } finally {
      setReviewingUploadId(null);
    }
  };

  const getFolderPath = (folderId: number | null): string => {
    const segments: string[] = [];
    const visited = new Set<number>();
    let currentId = folderId;
    while (currentId !== null && !visited.has(currentId)) {
      visited.add(currentId);
      const folder = folders.find((item) => item.id === currentId);
      if (!folder) break;
      segments.unshift(folder.name);
      currentId = folder.parent_id;
    }
    return segments.length > 0 ? segments.join(" / ") : "Dữ liệu dùng chung";
  };

  // Mở sẵn thư mục theo menu và khoá phạm vi hiển thị vào thư mục đó
  useEffect(() => {
    if (!folderParam) {
      if (appliedFolderParamRef.current !== null) {
        appliedFolderParamRef.current = null;
        setScopeRootId(null);
        setCurrentFolderId(null);
      }
      return;
    }
    if (!treeLoaded) return;
    if (appliedFolderParamRef.current === folderParam) return;
    appliedFolderParamRef.current = folderParam;
    let parentId: number | null = null;
    let found: ArchiveItem | null = null;
    let first: ArchiveItem | null = null;
    const pathIds: number[] = [];
    for (const segment of folderParam.split("/")) {
      const name = normalizeDisplayName(segment.trim());
      if (!name) continue;
      const match: ArchiveItem | undefined = folders.find(
        (f) =>
          !f.is_private &&
          f.parent_id === parentId && normalizeDisplayName(f.name) === name,
      );
      if (!match) {
        found = null;
        break;
      }
      found = match;
      if (!first) first = match;
      pathIds.push(match.id);
      parentId = match.id;
    }
    setSearch("");
    setDebouncedSearch("");
    if (found && first) {
      // Thư mục cha cấp cao nhất làm gốc cây; mở thẳng thư mục của tab
      setScopeRootId(first.id);
      setCurrentFolderId(found.id);
      setExpandedIds((prev) => {
        const next = { ...prev };
        pathIds.forEach((id) => {
          next[id] = true;
        });
        return next;
      });
    } else {
      setScopeRootId(null);
      setItems([]);
      setBreadcrumbs([]);
      setLoading(false);
    }
  }, [folderParam, folders, treeLoaded]);

  const scopeFolder = useMemo(
    () =>
      scopeRootId !== null
        ? folders.find((f) => f.id === scopeRootId) || null
        : null,
    [folders, scopeRootId],
  );
  const visibleBreadcrumbs = useMemo(() => {
    if (scopeRootId === null) return breadcrumbs;
    const idx = breadcrumbs.findIndex((b) => b.id === scopeRootId);
    return idx >= 0 ? breadcrumbs.slice(idx + 1) : breadcrumbs;
  }, [breadcrumbs, scopeRootId]);

  const publicFolderTree = useMemo(
    () => buildFolderTree(visibleFolders.filter((f) => !f.is_private)),
    [visibleFolders],
  );
  // Chỉ giữ nhánh đúng theo đường dẫn tab, không đưa các tab ngang hàng vào cây.
  const scopedFolderTree = useMemo(() => {
    if (scopeRootId === null || !folderParam) return [] as TreeNode[];
    const segments = folderParam
      .split('/')
      .map((segment) => normalizeDisplayName(segment.trim()))
      .filter(Boolean);
    let candidates = buildFolderTree(
      folders.filter((folder) => !folder.is_private),
    );
    const pathNodes: TreeNode[] = [];
    for (const segment of segments) {
      const node = candidates.find(
        (candidate) => normalizeDisplayName(candidate.name) === segment,
      );
      if (!node) return [];
      pathNodes.push(node);
      candidates = node.children;
    }
    if (pathNodes.length === 0 || pathNodes[0].id !== scopeRootId) return [];

    let branch: TreeNode = {
      ...pathNodes[pathNodes.length - 1],
      children: [],
    };
    for (let index = pathNodes.length - 2; index >= 0; index -= 1) {
      branch = { ...pathNodes[index], children: [branch] };
    }
    return [branch];
  }, [folderParam, folders, scopeRootId]);
  const privateFolderTree = useMemo(
    () => buildFolderTree(visibleFolders.filter((f) => Boolean(f.is_private))),
    [visibleFolders],
  );

  const openFolder = (folderIdInput: number | null) => {
    const folderId =
      folderIdInput === null && scopeRootId !== null
        ? scopeRootId
        : folderIdInput;
    setSearch("");
    setDebouncedSearch("");
    setCurrentFolderId(folderId);
    if (folderId !== null) {
      setExpandedIds((prev) => ({ ...prev, [folderId]: true }));
    }
  };

  const goUp = () => {
    if (breadcrumbs.length <= 1) {
      openFolder(null);
    } else {
      openFolder(breadcrumbs[breadcrumbs.length - 2].id);
    }
  };

  const toggleExpand = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSortClick = (
    field: "name" | "updated_at" | "file_size" | "download_count",
  ) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "ASC" ? "DESC" : "ASC"));
    } else {
      setSortField(field);
      setSortOrder(field === "name" ? "ASC" : "DESC");
    }
  };

  const handleDownload = (item: ArchiveItem) => {
    const url = archiveApi.getDownloadUrl(item.id);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.is_folder ? `${item.name}.zip` : item.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    if (!item.is_folder) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, download_count: i.download_count + 1 } : i,
        ),
      );
      setStats((prev) => ({
        ...prev,
        total_downloads: prev.total_downloads + 1,
      }));
    }
  };

  const handleCopyLink = async (item: ArchiveItem) => {
    const shareUrl = item.is_folder
      ? `${window.location.origin}/kho-luu-tru`
      : `${window.location.origin}${archiveApi.getDownloadUrl(item.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(`Đã sao chép đường dẫn "${item.name}"`);
    } catch {
      window.prompt("Sao chép đường dẫn tài liệu:", shareUrl);
    }
  };

  const handleUploadFiles = async (fileList: FileList | File[]) => {
    if (!canUpload) return;
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const maxBytes = 10 * 1024 * 1024 * 1024;
    const oversized = files.find((f) => f.size > maxBytes);
    if (oversized) {
      setErrorMsg(`Tệp "${oversized.name}" vượt quá giới hạn 10 GB.`);
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadSpeed(0);
    setErrorMsg("");
    const ctrl = new AbortController();
    uploadAbortRef.current = ctrl;
    try {
      await archiveApi.uploadFiles(
        files,
        currentFolderId,
        (pct, speed) => {
          setUploadProgress(pct);
          if (speed !== undefined) setUploadSpeed(speed);
        },
        ctrl.signal,
        waitWhilePaused,
      );
      showToast(
        currentUser?.role === "archive_uploader"
          ? `Đã gửi ${files.length} tệp lên admin xét duyệt.`
          : `Đã tải lên thành công ${files.length} tệp tin.`,
      );
      await Promise.all([loadTree(), loadItems()]);
    } catch (err: unknown) {
      const errName = (err as { name?: string })?.name;
      if (errName !== "CanceledError" && errName !== "AbortError") {
        setErrorMsg(
          "Tải tệp lên thất bại. Vui lòng thử lại hoặc kiểm tra dung lượng ổ đĩa máy chủ.",
        );
      }
    } finally {
      uploadAbortRef.current = null;
      uploadPausedRef.current = false;
      setUploadPaused(false);
      setUploading(false);
      setUploadProgress(0);
      setUploadSpeed(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCreateFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = normalizeDisplayName(newFolderName.trim());
    if (!trimmed) return;
    setConfirmAction({ type: "createFolder", name: trimmed });
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = normalizeDisplayName(renameValue.trim());
    if (!renameTarget || !trimmed) return;
    setConfirmAction({ type: "rename", item: renameTarget, newName: trimmed });
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);
    setErrorMsg("");

    try {
      if (action.type === "createFolder") {
        await archiveApi.createFolder({
          parent_id: newFolderParentId,
          name: action.name,
        });
        setNewFolderName("");
        setNewFolderModalOpen(false);
        showToast(`Đã tạo thư mục "${action.name}".`);
        await Promise.all([loadTree(), loadItems()]);
        return;
      }

      if (action.type === "rename") {
        await archiveApi.renameItem(action.item.id, action.newName);
        setRenameTarget(null);
        setRenameValue("");
        showToast(`Đã đổi tên thành "${action.newName}".`);
        await Promise.all([loadTree(), loadItems()]);
        return;
      }

      if (action.type === "delete") {
        await archiveApi.deleteItem(action.item.id);
        if (clipboard?.item.id === action.item.id) setClipboard(null);
        showToast(`Đã xóa "${action.item.name}".`);
        await Promise.all([loadTree(), loadItems()]);
        return;
      }

      if (action.type === "paste") {
        if (action.mode === "cut") {
          await archiveApi.moveItem(action.item.id, action.targetFolderId);
          setClipboard(null);
          showToast(`Đã di chuyển "${action.item.name}" thành công.`);
        } else {
          await archiveApi.copyItem(action.item.id, action.targetFolderId);
          showToast(`Đã sao chép "${action.item.name}" thành công.`);
        }
        await Promise.all([loadTree(), loadItems()]);
      }
    } catch {
      setErrorMsg("Thao tác không thành công. Vui lòng thử lại.");
    }
  };

  const renderTreeNodes = (nodes: TreeNode[], depth = 0) => {
    return nodes.map((node) => {
      const isExpanded = !!expandedIds[node.id];
      const isActive = currentFolderId === node.id && !debouncedSearch;
      const hasChildren = node.children.length > 0;

      const isDropTarget = dropTargetFolderId === node.id;
      return (
        <div key={node.id}>
          <div
            draggable={canManage}
            onDragStart={(e) => handleItemDragStart(e, node)}
            onDragEnd={handleItemDragEnd}
            onDragOver={(e) => handleFolderDragOver(e, node.id)}
            onDragLeave={() => {
              if (dropTargetFolderId === node.id) setDropTargetFolderId(null);
            }}
            onDrop={(e) => handleFolderDrop(e, node.id)}
            onClick={() => openFolder(node.id)}
            onContextMenu={(e) => openContextMenu(e, node)}
            style={{ paddingLeft: `${10 + depth * 16}px` }}
            className={`group flex items-center py-2 pr-3 rounded cursor-pointer text-[13px] transition-colors ${
              isDropTarget
                ? "bg-[#E6F4F9] ring-2 ring-primary text-primary-dark font-bold"
                : isActive
                  ? "bg-primary text-white font-bold shadow-sm"
                  : "text-ink hover:bg-page-bg font-medium"
            }`}
            title={normalizeDisplayName(node.name)}
          >
            <button
              type="button"
              onClick={(e) =>
                hasChildren ? toggleExpand(node.id, e) : e.stopPropagation()
              }
              className={`w-4 h-4 mr-1 flex items-center justify-center flex-shrink-0 ${
                hasChildren
                  ? "opacity-80 hover:opacity-100"
                  : "opacity-0 pointer-events-none"
              }`}
              aria-label="Mở rộng"
            >
              {isExpanded ? (
                <LuChevronDown className="w-3.5 h-3.5" />
              ) : (
                <LuChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
            <span className="mr-2 flex-shrink-0">
              <FileExplorerIcon
                item={node}
                isOpen={isActive || isExpanded}
                className="w-[18px] h-[18px]"
              />
            </span>
            <span className="truncate flex-1">
              {normalizeDisplayName(node.name)}
            </span>
          </div>
          {hasChildren && isExpanded && (
            <div>{renderTreeNodes(node.children, depth + 1)}</div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="space-y-5">
      {/* Official Header & Storage Summary Banner */}
      <div
        className="rounded-md overflow-hidden shadow-sm border border-primary-dark/30 px-6 py-5 text-white"
        style={{
          background:
            "linear-gradient(135deg, #134E63 0%, #186885 52%, #2596be 100%)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between">
          <div className="flex items-center mb-3 lg:mb-0">
            <div className="w-12 h-12 rounded-md bg-white/15 border border-white/25 flex items-center justify-center mr-4 flex-shrink-0">
              <LuArchive className="w-6 h-6 text-accent" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                Cổng thông tin điện tử Sư đoàn 5
              </div>
              <h1 className="font-serif text-xl sm:text-2xl font-black uppercase tracking-wide text-white mt-0.5">
                Kho lưu trữ trực tuyến
              </h1>
              <p className="text-xs text-white/80 mt-0.5">
                Tra cứu, tải xuống giáo án, văn bản, mẫu biểu và tư liệu nội bộ
                toàn Sư đoàn (hỗ trợ tệp lớn đến 10 GB).
              </p>
            </div>
          </div>

          <div
            className={`${scoped ? "hidden " : ""}-mx-1.5 flex flex-wrap items-center`}
          >
            <div className="px-1.5 mb-2 sm:mb-0">
              <div className="px-3.5 py-2 rounded bg-white/10 border border-white/15 text-center min-w-[84px]">
                <div className="text-base font-extrabold text-accent tabular-nums">
                  {stats.total_folders}
                </div>
                <div className="text-[10.5px] text-white/80 uppercase font-semibold">
                  Thư mục
                </div>
              </div>
            </div>
            <div className="px-1.5 mb-2 sm:mb-0">
              <div className="px-3.5 py-2 rounded bg-white/10 border border-white/15 text-center min-w-[84px]">
                <div className="text-base font-extrabold text-white tabular-nums">
                  {stats.total_files}
                </div>
                <div className="text-[10.5px] text-white/80 uppercase font-semibold">
                  Tệp tin
                </div>
              </div>
            </div>
            <div className="px-1.5 mb-2 sm:mb-0">
              <div className="px-3.5 py-2 rounded bg-white/10 border border-white/15 text-center min-w-[96px]">
                <div className="text-base font-extrabold text-white tabular-nums">
                  {formatFileSize(stats.total_size)}
                </div>
                <div className="text-[10.5px] text-white/80 uppercase font-semibold">
                  Dung lượng
                </div>
              </div>
            </div>
            <div className="px-1.5">
              <div className="px-3.5 py-2 rounded bg-white/10 border border-white/15 text-center min-w-[84px]">
                <div className="text-base font-extrabold text-accent tabular-nums">
                  {stats.total_downloads.toLocaleString("vi-VN")}
                </div>
                <div className="text-[10.5px] text-white/80 uppercase font-semibold">
                  Lượt tải
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast & Error */}
      {toast && (
        <div className="px-4 py-2.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-bold flex items-center">
          <LuCheck className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      {errorMsg && (
        <div className="px-4 py-2.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="ml-3 text-[#991B1B] hover:opacity-75"
          >
            <LuX className="w-4 h-4" />
          </button>
        </div>
      )}

      {currentUser?.role === "admin" &&
        (pendingUploads.length > 0 || pendingError) && (
          <section className="bg-white border border-border-subtle rounded-md shadow-sm p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h2 className="text-sm font-bold text-ink">
                  Tài liệu gửi lên chờ duyệt
                  <span className="ml-2 text-xs font-semibold text-ink-muted tabular-nums">
                    ({pendingUploads.length})
                  </span>
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Tệp chưa được duyệt không hiển thị công khai.
                </p>
              </div>
              <button
                type="button"
                onClick={loadPendingUploads}
                className="inline-flex items-center px-2.5 py-1.5 rounded border border-border-subtle bg-white hover:bg-page-bg text-xs font-semibold text-ink"
              >
                <LuRefreshCw className="w-3.5 h-3.5 mr-1.5" />
                Làm mới
              </button>
            </div>
            {pendingError && (
              <p role="alert" className="py-2 text-xs font-semibold text-[#B91C1C]">
                {pendingError}
              </p>
            )}
            {pendingUploads.length > 0 && (
              <div className="divide-y divide-border-subtle/70">
                {pendingUploads.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex flex-wrap items-center justify-between"
                  >
                    <div className="min-w-0 mr-4">
                      <div className="flex flex-wrap items-center">
                        <span className="font-semibold text-sm text-ink break-all">
                          {item.name}
                        </span>
                        <span
                          className={`ml-2 px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.approval_status === "rejected"
                              ? "bg-[#FEF2F2] text-[#991B1B]"
                              : "bg-[#FFFBEB] text-[#92400E]"
                          }`}
                        >
                          {item.approval_status === "rejected"
                            ? "Bị từ chối"
                            : "Chờ duyệt"}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-ink-muted">
                        {item.uploaded_by_name || "Tài khoản upload"}
                        {" · "}
                        {getFolderPath(item.parent_id)}
                        {" · "}
                        {formatFileSize(item.file_size)}
                      </div>
                    </div>
                    <div className="flex items-center mt-2 sm:mt-0">
                      <button
                        type="button"
                        disabled={reviewingUploadId === item.id}
                        onClick={() => reviewPendingUpload(item, true)}
                        className="inline-flex items-center px-3 py-1.5 mr-2 rounded bg-[#1F5B37] hover:bg-[#174429] text-white text-xs font-bold disabled:opacity-60"
                      >
                        <LuCheck className="w-3.5 h-3.5 mr-1" />
                        Duyệt
                      </button>
                      <button
                        type="button"
                        disabled={
                          reviewingUploadId === item.id ||
                          item.approval_status === "rejected"
                        }
                        onClick={() => reviewPendingUpload(item, false)}
                        className="inline-flex items-center px-3 py-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#B91C1C] hover:text-white text-[#B91C1C] text-xs font-bold disabled:opacity-50"
                      >
                        <LuX className="w-3.5 h-3.5 mr-1" />
                        Từ chối
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

      {/* Main Explorer Shell */}
      <div className="bg-card-bg border border-border-subtle/90 rounded-md shadow-sm overflow-hidden">
        {/* Top Action Toolbar */}
        <div className="px-4 py-3 bg-page-bg/80 border-b border-border-subtle flex flex-wrap items-center justify-between">
          {/* Left Action Buttons */}
          <div className="flex flex-wrap items-center mb-2 lg:mb-0">
            {canManage && (
              <button
                type="button"
                onClick={() => {
                  setNewFolderParentId(currentFolderId);
                  setNewFolderName("");
                  setNewFolderModalOpen(true);
                }}
                className="inline-flex items-center px-3 py-1.5 mr-2 mb-2 rounded bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-colors"
              >
                <LuFolderPlus className="w-3.5 h-3.5 mr-1.5" />
                Thư mục mới
              </button>
            )}

            {canUpload && (
              <>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center px-3 py-1.5 mr-2 mb-2 rounded bg-[#1F5B37] hover:bg-[#174429] text-white text-xs font-bold transition-colors disabled:opacity-60"
                >
                  <LuUpload className="w-3.5 h-3.5 mr-1.5" />
                  {uploading
                    ? `Đang tải (${uploadProgress}%)`
                    : currentUser?.role === "archive_uploader"
                      ? "Gửi tệp chờ duyệt"
                      : "Tải tệp lên"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) handleUploadFiles(e.target.files);
                  }}
                />
                {canManage && (
                  <>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => folderInputRef.current?.click()}
                      className="inline-flex items-center px-3 py-1.5 mr-2 mb-2 rounded border border-[#1F5B37]/40 bg-[#ECFDF5] hover:bg-[#1F5B37] hover:text-white text-[#1F5B37] text-xs font-bold transition-colors disabled:opacity-60"
                    >
                      <LuFolderPlus className="w-3.5 h-3.5 mr-1.5" />
                      Tải thư mục
                    </button>
                    <input
                      ref={folderInputRef}
                      type="file"
                      multiple
                      // @ts-expect-error webkitdirectory is supported in Chromium/Chrome 78+
                      webkitdirectory=""
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files) handleUploadFolderInput(e.target.files);
                      }}
                    />
                  </>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => {
                loadTree();
                loadItems();
              }}
              className="inline-flex items-center px-2.5 py-1.5 mr-2 mb-2 rounded border border-border-subtle bg-white hover:bg-page-bg text-ink text-xs font-semibold transition-colors"
              title="Làm mới"
            >
              <LuRefreshCw className="w-3.5 h-3.5 mr-1" />
              Làm mới
            </button>

            {selectedItem && (
              <>
                <button
                  type="button"
                  onClick={() => handleDownload(selectedItem)}
                  className="inline-flex items-center px-2.5 py-1.5 mr-2 mb-2 rounded border border-primary/40 bg-[#E6F4F9] hover:bg-primary hover:text-white text-primary-dark text-xs font-bold transition-colors"
                >
                  <LuDownload className="w-3.5 h-3.5 mr-1" />
                  {selectedItem.is_folder ? "Tải thư mục (.zip)" : "Tải xuống"}
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyLink(selectedItem)}
                  className="inline-flex items-center px-2.5 py-1.5 mr-2 mb-2 rounded border border-border-subtle bg-white hover:bg-page-bg text-ink text-xs font-semibold transition-colors"
                >
                  <LuCopy className="w-3.5 h-3.5 mr-1" />
                  Lấy đường dẫn
                </button>

                {canManage && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setClipboard({ mode: "cut", item: selectedItem });
                        showToast(
                          `Đã cắt "${selectedItem.name}". Mở thư mục đích và chọn Dán.`,
                        );
                      }}
                      className="inline-flex items-center px-2.5 py-1.5 mr-2 mb-2 rounded border border-border-subtle bg-white hover:bg-page-bg text-ink text-xs font-semibold transition-colors"
                      title="Cắt (Di chuyển)"
                    >
                      <LuScissors className="w-3.5 h-3.5 mr-1" />
                      Cắt
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setClipboard({ mode: "copy", item: selectedItem });
                        showToast(
                          `Đã sao chép "${selectedItem.name}". Mở thư mục đích và chọn Dán.`,
                        );
                      }}
                      className="inline-flex items-center px-2.5 py-1.5 mr-2 mb-2 rounded border border-border-subtle bg-white hover:bg-page-bg text-ink text-xs font-semibold transition-colors"
                      title="Sao chép"
                    >
                      <LuClipboard className="w-3.5 h-3.5 mr-1" />
                      Sao chép
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setRenameTarget(selectedItem);
                        setRenameValue(selectedItem.name);
                      }}
                      className="inline-flex items-center px-2.5 py-1.5 mr-2 mb-2 rounded border border-border-subtle bg-white hover:bg-page-bg text-ink text-xs font-semibold transition-colors"
                    >
                      <LuPencil className="w-3.5 h-3.5 mr-1" />
                      Đổi tên
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({ type: "delete", item: selectedItem })
                      }
                      className="inline-flex items-center px-2.5 py-1.5 mr-2 mb-2 rounded border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#B91C1C] hover:text-white text-[#B91C1C] text-xs font-bold transition-colors"
                    >
                      <LuTrash2 className="w-3.5 h-3.5 mr-1" />
                      Xóa
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setPropertiesItem(selectedItem)}
                  className="inline-flex items-center px-2.5 py-1.5 mr-2 mb-2 rounded border border-border-subtle bg-white hover:bg-page-bg text-ink text-xs font-semibold transition-colors"
                  title="Xem thuộc tính"
                >
                  <LuInfo className="w-3.5 h-3.5 mr-1" />
                  Thuộc tính
                </button>
              </>
            )}

            {canManage && clipboard && (
              <div className="inline-flex items-center px-2.5 py-1 mr-2 mb-2 rounded bg-[#FEF3C7] border border-[#F59E0B]/40 text-[#92400E] text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setConfirmAction({
                      type: "paste",
                      mode: clipboard.mode,
                      item: clipboard.item,
                      targetFolderId: currentFolderId,
                    })
                  }
                  className="inline-flex items-center font-bold hover:underline mr-2"
                >
                  <LuClipboard className="w-3.5 h-3.5 mr-1" />
                  Dán ({clipboard.mode === "cut"
                    ? "Di chuyển"
                    : "Sao chép"}: {clipboard.item.name.slice(0, 22)}
                  {clipboard.item.name.length > 22 ? "…" : ""})
                </button>
                <button
                  type="button"
                  onClick={() => setClipboard(null)}
                  className="text-[#92400E] hover:text-[#451A03]"
                  title="Hủy clipboard"
                >
                  <LuX className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Right Search + Sort Dropdown + 6 View Modes */}
          <div className="flex flex-wrap items-center w-full lg:w-auto">
            <div
              className={`${scoped ? "hidden " : ""}relative flex-1 lg:w-56 mr-2 mb-2`}
            >
              <LuSearch className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm tệp, thư mục..."
                className="w-full h-8 pl-8 pr-7 bg-white border border-border-subtle rounded text-xs text-ink focus:border-primary focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  <LuX className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <Select
              aria-label="Sắp xếp"
              value={`${sortField}:${sortOrder}`}
              onChange={(e) => {
                const [f, o] = e.target.value.split(":") as [
                  "name" | "updated_at" | "file_size" | "download_count",
                  "ASC" | "DESC",
                ];
                setSortField(f);
                setSortOrder(o);
              }}
              className="h-8 px-2.5 mr-2 mb-2 bg-white border border-border-subtle rounded text-xs font-semibold text-ink focus:border-primary focus:outline-none"
            >
              <option value="name:ASC">Sắp xếp: Tên (A → Z)</option>
              <option value="name:DESC">Sắp xếp: Tên (Z → A)</option>
              <option value="updated_at:DESC">Ngày sửa: Mới nhất</option>
              <option value="updated_at:ASC">Ngày sửa: Cũ nhất</option>
              <option value="file_size:DESC">Dung lượng: Lớn → Nhỏ</option>
              <option value="file_size:ASC">Dung lượng: Nhỏ → Lớn</option>
              <option value="download_count:DESC">Lượt tải: Nhiều nhất</option>
            </Select>

            <Select
              aria-label="Chế độ hiển thị"
              value={viewMode}
              onChange={(e) =>
                setViewMode(
                  e.target.value as
                    | "details"
                    | "list"
                    | "tiles"
                    | "small"
                    | "medium"
                    | "large",
                )
              }
              className="h-8 px-2.5 mb-2 bg-white border border-border-subtle rounded text-xs font-semibold text-ink focus:border-primary focus:outline-none"
            >
              <option value="details">Hiển thị: Chi tiết (Details)</option>
              <option value="list">Hiển thị: Danh sách gọn (List)</option>
              <option value="tiles">Hiển thị: Thẻ ngang (Tiles)</option>
              <option value="small">Hiển thị: Biểu tượng nhỏ (Small)</option>
              <option value="medium">Hiển thị: Biểu tượng vừa (Medium)</option>
              <option value="large">Hiển thị: Biểu tượng lớn (Large)</option>
            </Select>
          </div>
        </div>

        {/* Upload Progress Bar with Pause / Cancel */}
        {uploading && (
          <div className="px-4 py-2.5 bg-[#E6F4F9] border-b border-primary/20">
            <div className="flex items-center justify-between text-xs font-semibold text-primary-dark mb-1.5">
              <span>
                {uploadPaused
                  ? "Đã tạm dừng hàng đợi tải lên..."
                  : "Đang tải tệp lên máy chủ nội bộ..."}
              </span>
              <div className="flex items-center">
                <span className="tabular-nums mr-3">
                  {uploadProgress}%
                  {uploadSpeed > 0 ? ` • ${uploadSpeed.toFixed(1)} MB/s` : ""}
                </span>
                <button
                  type="button"
                  onClick={handleTogglePauseUpload}
                  className="px-2.5 py-0.5 rounded border border-primary/40 bg-white hover:bg-page-bg text-primary-dark text-[11px] font-bold mr-1.5"
                >
                  {uploadPaused ? "Tiếp tục" : "Tạm dừng"}
                </button>
                <button
                  type="button"
                  onClick={handleCancelUpload}
                  className="px-2.5 py-0.5 rounded bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[11px] font-bold"
                >
                  Hủy tải lên
                </button>
              </div>
            </div>
            <div className="w-full h-2 bg-white rounded overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Split-Pane Explorer */}
        <div className="flex flex-wrap lg:flex-nowrap min-h-[540px]">
          {/* LEFT SIDEBAR: Collapsible Folder Tree */}
          <aside
            className={`w-full lg:w-[270px] flex-shrink-0 border-b lg:border-b-0 lg:border-r border-border-subtle bg-[#FAFBFD] p-3 flex flex-col`}
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted px-2 mb-2 flex items-center">
              <LuHardDrive className="w-3.5 h-3.5 mr-1.5 text-primary" />
              Kho lưu trữ trực tuyến
            </div>

            <div
              onClick={() => openFolder(null)}
              onContextMenu={(e) => openContextMenu(e, null)}
              onDragOver={(e) => handleFolderDragOver(e, "root")}
              onDragLeave={() => {
                if (dropTargetFolderId === "root") setDropTargetFolderId(null);
              }}
              onDrop={(e) => handleFolderDrop(e, "root")}
              className={`${scoped ? "hidden " : ""}flex items-center px-2.5 py-2 rounded cursor-pointer text-[13px] mb-1 transition-colors ${
                dropTargetFolderId === "root"
                  ? "bg-[#E6F4F9] ring-2 ring-primary text-primary-dark font-bold"
                  : currentFolderId === null && !debouncedSearch
                    ? "bg-primary text-white font-bold shadow-sm"
                    : "text-ink hover:bg-page-bg font-bold"
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPublicExpanded((prev) => !prev);
                }}
                aria-label={
                  publicExpanded
                    ? "Thu gọn dữ liệu dùng chung"
                    : "Mở rộng dữ liệu dùng chung"
                }
                className="w-4 h-4 mr-1 flex items-center justify-center flex-shrink-0 opacity-85 hover:opacity-100"
              >
                {publicExpanded ? (
                  <LuChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <LuChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
              <span className="mr-2 flex-shrink-0">
                <FileExplorerIcon
                  item={{ is_folder: true, name: "root", mime_type: "" }}
                  isOpen={publicExpanded}
                  className="w-[18px] h-[18px]"
                />
              </span>
              <span className="truncate">DỮ LIỆU DÙNG CHUNG</span>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              {scoped
                ? renderTreeNodes(scopedFolderTree, 0)
                : publicExpanded && renderTreeNodes(publicFolderTree, 0)}

              {!scoped && privateFolderTree.length > 0 && (
                <div className="mt-4 pt-3 border-t border-border-subtle/80">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 px-2 mb-1.5 flex items-center">
                    <LuLock className="w-3.5 h-3.5 mr-1.5 text-amber-700 flex-shrink-0" />
                    <span className="truncate">
                      {currentUser?.role === "admin"
                        ? "Hồ sơ riêng các đơn vị"
                        : "Tài liệu nội bộ đơn vị"}
                    </span>
                  </div>
                  {renderTreeNodes(privateFolderTree, 0)}
                </div>
              )}
            </div>

            {!currentUser ? (
              <div className="mt-4 pt-3 border-t border-border-subtle/80 text-[11px] text-ink-muted px-2">
                Đơn vị / Cán bộ cần truy cập thư mục riêng?{" "}
                <Link
                  to="/cms/login"
                  className="text-primary-dark font-bold hover:underline"
                >
                  Đăng nhập
                </Link>
              </div>
            ) : currentUser.role === "archive_uploader" ? (
              <div className="mt-4 pt-3 border-t border-border-subtle/80 text-[11px] text-amber-800 bg-amber-50/80 rounded p-2">
                Chỉ hiển thị thư mục dùng chung. Tệp gửi lên sẽ được admin duyệt
                trước khi công khai.
              </div>
            ) : currentUser.role === "archive" && !currentFolder?.is_private ? (
              <div className="mt-4 pt-3 border-t border-border-subtle/80 text-[11px] text-amber-800 bg-amber-50/80 rounded p-2">
                Chọn thư mục dưới mục <strong>Tài liệu nội bộ đơn vị</strong> để
                tải lên và quản lý tài liệu riêng.
              </div>
            ) : null}
          </aside>

          {/* RIGHT PANE: Breadcrumb + File List / Grid */}
          <div
            className={`flex-1 min-w-0 flex flex-col relative ${
              dragOver ? "bg-[#E6F4F9]/60" : "bg-white"
            }`}
            onContextMenu={(e) => openContextMenu(e, null)}
            onDragOver={(e) => {
              if (!canUpload || draggingItem) return;
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={async (e) => {
              if (!canUpload || draggingItem) return;
              e.preventDefault();
              setDragOver(false);

              // Recursively create folders & upload files when user drops OS folders
              const items = e.dataTransfer.items;
              if (
                items &&
                items.length > 0 &&
                typeof items[0].webkitGetAsEntry === "function"
              ) {
                const entries: FileSystemEntry[] = [];
                for (let i = 0; i < items.length; i += 1) {
                  const entry = items[i].webkitGetAsEntry();
                  if (entry) entries.push(entry);
                }
                const hasDirectory = entries.some((en) => en.isDirectory);
                if (hasDirectory) {
                  if (!canManage) {
                    setErrorMsg(
                      "Tài khoản này chỉ được gửi tệp vào thư mục dùng chung đã có; không thể tạo thư mục mới.",
                    );
                    return;
                  }
                  setUploading(true);
                  setUploadProgress(0);
                  setErrorMsg("");
                  try {
                    const uploadEntry = async (
                      entry: FileSystemEntry,
                      targetParentId: number | null,
                    ): Promise<void> => {
                      if (entry.isFile) {
                        const file = await new Promise<File>(
                          (resolve, reject) => {
                            (entry as FileSystemFileEntry).file(
                              resolve,
                              reject,
                            );
                          },
                        );
                        await archiveApi.uploadFiles([file], targetParentId);
                      } else if (entry.isDirectory) {
                        const createdFolder = await archiveApi.createFolder({
                          parent_id: targetParentId,
                          name: normalizeDisplayName(entry.name),
                        });
                        const reader = (
                          entry as FileSystemDirectoryEntry
                        ).createReader();
                        const children = await new Promise<FileSystemEntry[]>(
                          (resolve, reject) => {
                            reader.readEntries(resolve, reject);
                          },
                        );
                        const childFiles: File[] = [];
                        for (const child of children) {
                          if (child.isFile) {
                            const f = await new Promise<File>(
                              (resolve, reject) => {
                                (child as FileSystemFileEntry).file(
                                  resolve,
                                  reject,
                                );
                              },
                            );
                            childFiles.push(f);
                          } else if (child.isDirectory) {
                            await uploadEntry(child, createdFolder.id);
                          }
                        }
                        if (childFiles.length > 0) {
                          await archiveApi.uploadFiles(
                            childFiles,
                            createdFolder.id,
                            (pct) => {
                              setUploadProgress(pct);
                            },
                          );
                        }
                      }
                    };
                    for (const en of entries) {
                      await uploadEntry(en, currentFolderId);
                    }
                    showToast(
                      "Đã tải lên thư mục và toàn bộ tệp tin bên trong.",
                    );
                    await Promise.all([loadTree(), loadItems()]);
                  } catch {
                    setErrorMsg(
                      "Tải thư mục lên thất bại. Vui lòng kiểm tra dung lượng ổ đĩa máy chủ.",
                    );
                  } finally {
                    setUploading(false);
                    setUploadProgress(0);
                  }
                  return;
                }
              }

              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleUploadFiles(e.dataTransfer.files);
              }
            }}
          >
            {/* Breadcrumb Path Bar */}
            <div className="px-4 py-2.5 border-b border-border-subtle/80 bg-white flex items-center text-xs">
              <button
                type="button"
                disabled={
                  (currentFolderId === null && !debouncedSearch) ||
                  (scoped &&
                    currentFolderId === scopeRootId &&
                    !debouncedSearch)
                }
                onClick={goUp}
                className="p-1 mr-2 rounded border border-border-subtle hover:bg-page-bg text-ink disabled:opacity-40"
                title="Quay lại thư mục cha"
              >
                <LuArrowUp className="w-3.5 h-3.5" />
              </button>

              <div className="flex flex-wrap items-center text-ink-muted">
                <button
                  type="button"
                  onClick={() => openFolder(null)}
                  onDragOver={(e) => handleFolderDragOver(e, "root")}
                  onDrop={(e) => handleFolderDrop(e, "root")}
                  className={`font-bold hover:underline px-1 rounded ${
                    dropTargetFolderId === "root"
                      ? "bg-[#E6F4F9] text-primary-dark ring-1 ring-primary"
                      : "text-primary-dark"
                  }`}
                >
                  {scoped
                    ? normalizeDisplayName(
                        scopeFolder?.name || folderParam || "",
                      )
                    : "DỮ LIỆU DÙNG CHUNG"}
                </button>
                {debouncedSearch ? (
                  <span className="ml-2 text-ink font-semibold">
                    / Kết quả tìm kiếm: &ldquo;{debouncedSearch}&rdquo;
                  </span>
                ) : (
                  visibleBreadcrumbs.map((bc) => (
                    <React.Fragment key={bc.id}>
                      <LuChevronRight className="w-3.5 h-3.5 mx-1.5 text-ink-muted/60" />
                      <button
                        type="button"
                        onClick={() => openFolder(bc.id)}
                        onDragOver={(e) => handleFolderDragOver(e, bc.id)}
                        onDrop={(e) => handleFolderDrop(e, bc.id)}
                        className={`font-semibold hover:text-primary-dark hover:underline px-1 rounded ${
                          dropTargetFolderId === bc.id
                            ? "bg-[#E6F4F9] text-primary-dark ring-1 ring-primary"
                            : "text-ink"
                        }`}
                      >
                        {normalizeDisplayName(bc.name)}
                      </button>
                    </React.Fragment>
                  ))
                )}
              </div>
            </div>

            {/* Drag-and-Drop Indicator */}
            {dragOver && canUpload && (
              <div className="absolute top-0 right-0 bottom-0 left-0 z-20 bg-primary/15 border-2 border-dashed border-primary flex items-center justify-center pointer-events-none">
                <div className="bg-white px-6 py-4 rounded-md shadow-lg text-center">
                  <LuUpload className="w-8 h-8 text-primary mx-auto mb-2" />
                  <div className="font-bold text-sm text-primary-dark">
                    Thả tệp tin vào đây để tải lên thư mục hiện tại
                  </div>
                  <div className="text-xs text-ink-muted mt-1">
                    Hỗ trợ PDF, Word, Excel, PowerPoint, RAR/ZIP, Ảnh, Video
                    (tối đa 10 GB/tệp)
                  </div>
                </div>
              </div>
            )}

            {/* Content Area */}
            {loading ? (
              <div className="p-10 text-center text-xs text-ink-muted">
                Đang tải dữ liệu kho lưu trữ...
              </div>
            ) : items.length === 0 ? (
              <div className="p-12 text-center flex-1 flex flex-col items-center justify-center">
                <LuFolderOpen className="w-12 h-12 text-border-subtle mb-3" />
                <div className="text-sm font-bold text-ink">
                  {debouncedSearch
                    ? "Không tìm thấy tệp tin hoặc thư mục phù hợp"
                    : "Thư mục này hiện chưa có tài liệu nào"}
                </div>
                {canUpload && !debouncedSearch && (
                  <p className="text-xs text-ink-muted mt-1.5">
                    {currentUser?.role === "archive_uploader" ? (
                      <>
                        Tệp tải lên sẽ được admin duyệt trước khi công khai.
                        <br />
                        Nhấn <strong>Gửi tệp chờ duyệt</strong> hoặc kéo thả tệp
                        vào khu vực này.
                      </>
                    ) : (
                      <>
                        Nhấn <strong>Tải tệp lên</strong> hoặc kéo thả tệp trực tiếp
                        vào khu vực này để lưu trữ.
                      </>
                    )}
                  </p>
                )}
              </div>
            ) : viewMode === "details" ? (
              <div className="flex-1 overflow-x-hidden">
                <table className="w-full table-fixed text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-page-bg/70 border-b border-border-subtle text-ink-muted uppercase text-[11px] font-bold">
                      <th className="py-2.5 px-4">
                        <button
                          type="button"
                          onClick={() => handleSortClick("name")}
                          className="hover:text-primary-dark font-bold uppercase"
                        >
                          Nội dung{" "}
                          {sortField === "name"
                            ? sortOrder === "ASC"
                              ? "↑"
                              : "↓"
                            : ""}
                        </button>
                      </th>
                      <th className="py-2.5 px-3 w-36">
                        <button
                          type="button"
                          onClick={() => handleSortClick("updated_at")}
                          className="hover:text-primary-dark font-bold uppercase"
                        >
                          Ngày sửa{" "}
                          {sortField === "updated_at"
                            ? sortOrder === "ASC"
                              ? "↑"
                              : "↓"
                            : ""}
                        </button>
                      </th>
                      <th className="py-2.5 px-3 w-28 text-right">
                        <button
                          type="button"
                          onClick={() => handleSortClick("file_size")}
                          className="hover:text-primary-dark font-bold uppercase"
                        >
                          Dung lượng{" "}
                          {sortField === "file_size"
                            ? sortOrder === "ASC"
                              ? "↑"
                              : "↓"
                            : ""}
                        </button>
                      </th>
                      <th className="py-2.5 px-3 w-20 text-center">
                        <button
                          type="button"
                          onClick={() => handleSortClick("download_count")}
                          className="hover:text-primary-dark font-bold uppercase"
                        >
                          Tải{" "}
                          {sortField === "download_count"
                            ? sortOrder === "ASC"
                              ? "↑"
                              : "↓"
                            : ""}
                        </button>
                      </th>
                      <th className="py-2.5 px-4 w-36 text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/60">
                    {items.map((item) => {
                      const isSelected = selectedItem?.id === item.id;
                      const isCut =
                        clipboard?.mode === "cut" &&
                        clipboard.item.id === item.id;
                      const isDropTarget =
                        item.is_folder && dropTargetFolderId === item.id;
                      const previewKind = isPreviewable(item);
                      const displayName = normalizeDisplayName(item.name);
                      return (
                        <tr
                          key={item.id}
                          draggable={canManage}
                          onDragStart={(e) => handleItemDragStart(e, item)}
                          onDragEnd={handleItemDragEnd}
                          onDragOver={(e) => {
                            if (item.is_folder)
                              handleFolderDragOver(e, item.id);
                          }}
                          onDragLeave={() => {
                            if (dropTargetFolderId === item.id)
                              setDropTargetFolderId(null);
                          }}
                          onDrop={(e) => {
                            if (item.is_folder) handleFolderDrop(e, item.id);
                          }}
                          onClick={() => setSelectedItem(item)}
                          onContextMenu={(e) => openContextMenu(e, item)}
                          onDoubleClick={() => {
                            if (item.is_folder) {
                              openFolder(item.id);
                            } else if (previewKind) {
                              setPreviewItem(item);
                            } else {
                              handleDownload(item);
                            }
                          }}
                          className={`cursor-pointer transition-colors ${
                            isDropTarget
                              ? "bg-[#D6EEF8] ring-2 ring-inset ring-primary"
                              : isSelected
                                ? "bg-[#E6F4F9]"
                                : "hover:bg-page-bg/60"
                          } ${isCut ? "opacity-50" : ""}`}
                        >
                          <td className="py-2.5 px-4 overflow-hidden">
                            <div className="flex items-center min-w-0 w-full">
                              <span className="mr-2.5 flex-shrink-0">
                                {renderItemIcon(item, "w-6 h-6")}
                              </span>
                              <button
                                type="button"
                                title={displayName}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (item.is_folder) {
                                    openFolder(item.id);
                                  } else {
                                    handleDownload(item);
                                  }
                                }}
                                className={`min-w-0 flex-1 text-left truncate font-semibold transition-colors ${
                                  item.is_folder
                                    ? "text-ink hover:text-primary-dark"
                                    : "text-primary-dark hover:underline"
                                }`}
                              >
                                {displayName}
                              </button>
                              {renderApprovalBadge(item)}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-ink-muted tabular-nums whitespace-nowrap">
                            {formatArticleDateTime(item.updated_at)}
                          </td>
                          <td className="py-2.5 px-3 text-right text-ink-muted tabular-nums whitespace-nowrap">
                            {item.is_folder ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded bg-page-bg text-[11px] font-semibold">
                                {item.file_size > 0
                                  ? formatFileSize(item.file_size)
                                  : "Thư mục"}
                              </span>
                            ) : (
                              <span className="font-medium text-ink">
                                {formatFileSize(item.file_size)}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-center tabular-nums">
                            {!item.is_folder && (
                              <span className="inline-block px-2 py-0.5 rounded bg-page-bg font-bold text-ink">
                                {item.download_count}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            {previewKind && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewItem(item);
                                }}
                                className="p-1.5 rounded text-primary-dark hover:bg-white mr-1"
                                title="Xem trước"
                              >
                                <LuEye className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(item);
                              }}
                              className="p-1.5 rounded text-[#1F5B37] hover:bg-white mr-1"
                              title={
                                item.is_folder
                                  ? "Tải thư mục (.zip)"
                                  : "Tải xuống"
                              }
                            >
                              <LuDownload className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCopyLink(item);
                              }}
                              className="p-1.5 rounded text-ink-muted hover:bg-white hover:text-ink mr-1"
                              title="Sao chép đường dẫn"
                            >
                              <LuCopy className="w-3.5 h-3.5" />
                            </button>
                            {canManage && (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setRenameTarget(item);
                                    setRenameValue(item.name);
                                  }}
                                  className="p-1.5 rounded text-ink-muted hover:bg-white hover:text-primary-dark mr-1"
                                  title="Đổi tên"
                                >
                                  <LuPencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmAction({ type: "delete", item });
                                  }}
                                  className="p-1.5 rounded text-[#B91C1C] hover:bg-[#FEE2E2]"
                                  title="Xóa"
                                >
                                  <LuTrash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : viewMode === "list" ? (
              /* Compact Multi-Column List View */
              <div className="p-4 flex-1">
                <div className="-mx-2 flex flex-wrap">
                  {items.map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    const isCut =
                      clipboard?.mode === "cut" &&
                      clipboard.item.id === item.id;
                    const isDropTarget =
                      item.is_folder && dropTargetFolderId === item.id;
                    const previewKind = isPreviewable(item);
                    const displayName = normalizeDisplayName(item.name);
                    return (
                      <div
                        key={item.id}
                        className="w-full sm:w-1/2 xl:w-1/3 px-2 mb-1.5"
                      >
                        <div
                          draggable={canManage}
                          onDragStart={(e) => handleItemDragStart(e, item)}
                          onDragEnd={handleItemDragEnd}
                          onDragOver={(e) => {
                            if (item.is_folder)
                              handleFolderDragOver(e, item.id);
                          }}
                          onDragLeave={() => {
                            if (dropTargetFolderId === item.id)
                              setDropTargetFolderId(null);
                          }}
                          onDrop={(e) => {
                            if (item.is_folder) handleFolderDrop(e, item.id);
                          }}
                          title={displayName}
                          onClick={() => setSelectedItem(item)}
                          onContextMenu={(e) => openContextMenu(e, item)}
                          onDoubleClick={() =>
                            item.is_folder
                              ? openFolder(item.id)
                              : previewKind
                                ? setPreviewItem(item)
                                : handleDownload(item)
                          }
                          className={`flex items-center px-2.5 py-2 rounded border cursor-pointer transition-colors ${
                            isDropTarget
                              ? "border-primary bg-[#D6EEF8] ring-2 ring-primary"
                              : isSelected
                                ? "border-primary bg-[#E6F4F9]"
                                : "border-transparent hover:border-border-subtle hover:bg-page-bg/60"
                          } ${isCut ? "opacity-50" : ""}`}
                        >
                          <span className="mr-2 flex-shrink-0">
                            {renderItemIcon(item, "w-5 h-5")}
                          </span>
                          <span className="text-xs font-semibold text-ink truncate flex-1 min-w-0">
                            {displayName}
                          </span>
                          {renderApprovalBadge(item)}
                          {!item.is_folder && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(item);
                              }}
                              className="ml-2 p-1 rounded text-[#1F5B37] hover:bg-white flex-shrink-0"
                              title="Tải xuống"
                            >
                              <LuDownload className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : viewMode === "tiles" ? (
              /* Tiles View (Horizontal Cards with Icon + Details) */
              <div className="p-4 flex-1">
                <div className="-mx-2 flex flex-wrap">
                  {items.map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    const isCut =
                      clipboard?.mode === "cut" &&
                      clipboard.item.id === item.id;
                    const isDropTarget =
                      item.is_folder && dropTargetFolderId === item.id;
                    const previewKind = isPreviewable(item);
                    const displayName = normalizeDisplayName(item.name);
                    return (
                      <div
                        key={item.id}
                        className="w-full md:w-1/2 xl:w-1/3 px-2 mb-3"
                      >
                        <div
                          draggable={canManage}
                          onDragStart={(e) => handleItemDragStart(e, item)}
                          onDragEnd={handleItemDragEnd}
                          onDragOver={(e) => {
                            if (item.is_folder)
                              handleFolderDragOver(e, item.id);
                          }}
                          onDragLeave={() => {
                            if (dropTargetFolderId === item.id)
                              setDropTargetFolderId(null);
                          }}
                          onDrop={(e) => {
                            if (item.is_folder) handleFolderDrop(e, item.id);
                          }}
                          title={displayName}
                          onClick={() => setSelectedItem(item)}
                          onContextMenu={(e) => openContextMenu(e, item)}
                          onDoubleClick={() =>
                            item.is_folder
                              ? openFolder(item.id)
                              : previewKind
                                ? setPreviewItem(item)
                                : handleDownload(item)
                          }
                          className={`flex items-center p-3 rounded-md border cursor-pointer transition-all ${
                            isDropTarget
                              ? "border-primary bg-[#D6EEF8] ring-2 ring-primary"
                              : isSelected
                                ? "border-primary bg-[#E6F4F9]/70 shadow-sm"
                                : "border-border-subtle bg-white hover:border-primary/60 hover:shadow-sm"
                          } ${isCut ? "opacity-50" : ""}`}
                        >
                          <div className="w-11 h-11 rounded bg-page-bg flex items-center justify-center mr-3 flex-shrink-0">
                            {renderItemIcon(item, "w-8 h-8")}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center min-w-0">
                              <div className="min-w-0 flex-1 text-[13px] font-bold text-ink truncate">
                                {displayName}
                              </div>
                              {renderApprovalBadge(item)}
                            </div>
                            <div className="mt-0.5 text-[11px] text-ink-muted tabular-nums truncate">
                              {item.is_folder
                                ? item.file_size > 0
                                  ? `Thư mục • ${formatFileSize(item.file_size)}`
                                  : "Thư mục"
                                : `${formatFileSize(item.file_size)} • ${item.download_count} lượt tải`}
                            </div>
                            <div className="text-[10.5px] text-ink-muted/80 tabular-nums">
                              {formatArticleDateTime(item.updated_at)}
                            </div>
                          </div>
                          {!item.is_folder && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownload(item);
                              }}
                              className="ml-2 p-1.5 rounded text-[#1F5B37] hover:bg-page-bg flex-shrink-0"
                              title="Tải xuống"
                            >
                              <LuDownload className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Small / Medium / Large Icons View */
              <div className="p-4 flex-1">
                <div className="-mx-2 flex flex-wrap">
                  {items.map((item) => {
                    const isSelected = selectedItem?.id === item.id;
                    const isCut =
                      clipboard?.mode === "cut" &&
                      clipboard.item.id === item.id;
                    const isDropTarget =
                      item.is_folder && dropTargetFolderId === item.id;
                    const previewKind = isPreviewable(item);
                    const displayName = normalizeDisplayName(item.name);
                    const colClass =
                      viewMode === "small"
                        ? "w-1/2 sm:w-1/3 md:w-1/4 xl:w-1/6"
                        : viewMode === "medium"
                          ? "w-1/2 sm:w-1/3 xl:w-1/4"
                          : "w-full sm:w-1/2 xl:w-1/3";
                    const iconWrapClass =
                      viewMode === "small"
                        ? "w-11 h-11 mb-2"
                        : viewMode === "medium"
                          ? "w-16 h-16 mb-2.5"
                          : "w-full h-36 mb-3";
                    const iconSizeClass =
                      viewMode === "small"
                        ? "w-8 h-8"
                        : viewMode === "medium"
                          ? "w-12 h-12"
                          : "w-16 h-16";

                    return (
                      <div key={item.id} className={`${colClass} px-2 mb-3.5`}>
                        <div
                          draggable={canManage}
                          onDragStart={(e) => handleItemDragStart(e, item)}
                          onDragEnd={handleItemDragEnd}
                          onDragOver={(e) => {
                            if (item.is_folder)
                              handleFolderDragOver(e, item.id);
                          }}
                          onDragLeave={() => {
                            if (dropTargetFolderId === item.id)
                              setDropTargetFolderId(null);
                          }}
                          onDrop={(e) => {
                            if (item.is_folder) handleFolderDrop(e, item.id);
                          }}
                          title={displayName}
                          onClick={() => setSelectedItem(item)}
                          onContextMenu={(e) => openContextMenu(e, item)}
                          onDoubleClick={() =>
                            item.is_folder
                              ? openFolder(item.id)
                              : previewKind
                                ? setPreviewItem(item)
                                : handleDownload(item)
                          }
                          className={`h-full rounded-md border p-3 cursor-pointer transition-all flex flex-col items-center text-center ${
                            isDropTarget
                              ? "border-primary bg-[#D6EEF8] ring-2 ring-primary"
                              : isSelected
                                ? "border-primary bg-[#E6F4F9]/60 shadow-sm"
                                : "border-border-subtle bg-white hover:border-primary/60 hover:shadow-sm"
                          } ${isCut ? "opacity-50" : ""}`}
                        >
                          <div
                            className={`${iconWrapClass} rounded bg-page-bg flex items-center justify-center overflow-hidden flex-shrink-0`}
                          >
                            {viewMode === "large" && previewKind === "image" ? (
                              <img
                                src={archiveApi.getPreviewUrl(item.id)}
                                alt={displayName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              renderItemIcon(item, iconSizeClass)
                            )}
                          </div>

                          <div className="w-full text-[12.5px] font-bold text-ink clamp-2 leading-snug mb-1.5 break-words">
                            {displayName}
                          </div>
                          {renderApprovalBadge(item)}

                          <div className="mt-auto w-full pt-1.5 border-t border-border-subtle/50 flex items-center justify-between text-[11px] text-ink-muted tabular-nums">
                            <span className="truncate">
                              {item.is_folder
                                ? item.file_size > 0
                                  ? formatFileSize(item.file_size)
                                  : "Thư mục"
                                : formatFileSize(item.file_size)}
                            </span>
                            {!item.is_folder && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownload(item);
                                }}
                                className="p-1 rounded text-[#1F5B37] hover:bg-page-bg flex-shrink-0"
                                title="Tải xuống"
                              >
                                <LuDownload className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Folder Modal */}
      {newFolderModalOpen && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-40 bg-ink/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateFolderSubmit}
            className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden text-xs"
          >
            <div className="px-5 py-3.5 border-b border-border-subtle flex items-center justify-between">
              <h3 className="font-serif text-base font-bold text-ink">
                Tạo thư mục lưu trữ mới
              </h3>
              <button
                type="button"
                onClick={() => setNewFolderModalOpen(false)}
                className="text-ink-muted hover:text-ink"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <label className="block font-bold text-ink mb-1.5">
                Tên thư mục <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                autoFocus
                required
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="VD: Giáo án huấn luyện năm 2027"
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:border-primary focus:outline-none"
              />
            </div>
            <div className="px-5 py-3 border-t border-border-subtle bg-page-bg/60 flex justify-end">
              <button
                type="button"
                onClick={() => setNewFolderModalOpen(false)}
                className="px-3.5 py-1.5 rounded border border-border-subtle bg-white font-semibold mr-2"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-primary hover:bg-primary-dark text-white font-bold"
              >
                Tạo thư mục
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Rename Modal */}
      {renameTarget && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-40 bg-ink/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleRenameSubmit}
            className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden text-xs"
          >
            <div className="px-5 py-3.5 border-b border-border-subtle flex items-center justify-between">
              <h3 className="font-serif text-base font-bold text-ink">
                Đổi tên {renameTarget.is_folder ? "thư mục" : "tệp tin"}
              </h3>
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="text-ink-muted hover:text-ink"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <label className="block font-bold text-ink mb-1.5">
                Tên mới <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                autoFocus
                required
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                className="w-full h-9 px-3 bg-page-bg border border-border-subtle rounded focus:border-primary focus:outline-none"
              />
            </div>
            <div className="px-5 py-3 border-t border-border-subtle bg-page-bg/60 flex justify-end">
              <button
                type="button"
                onClick={() => setRenameTarget(null)}
                className="px-3.5 py-1.5 rounded border border-border-subtle bg-white font-semibold mr-2"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-primary hover:bg-primary-dark text-white font-bold"
              >
                Lưu tên mới
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Preview Modal (PDF / Image) */}
      {previewItem && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3 border-b border-border-subtle flex items-center justify-between bg-page-bg">
              <div className="flex items-center min-w-0 mr-4">
                {renderItemIcon(previewItem, "w-5 h-5 mr-2 flex-shrink-0")}
                <span className="font-bold text-sm text-ink truncate">
                  {previewItem.name}
                </span>
              </div>
              <div className="flex items-center flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem)}
                  className="inline-flex items-center px-3 py-1.5 rounded bg-primary hover:bg-primary-dark text-white text-xs font-bold mr-2"
                >
                  <LuDownload className="w-3.5 h-3.5 mr-1.5" />
                  Tải xuống
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="p-1.5 rounded hover:bg-white text-ink-muted hover:text-ink"
                >
                  <LuX className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 bg-[#1A242F] flex items-center justify-center overflow-auto p-4">
              {isPreviewable(previewItem) === "image" ? (
                <img
                  src={archiveApi.getPreviewUrl(previewItem.id)}
                  alt={previewItem.name}
                  className="max-w-full max-h-full object-contain rounded shadow"
                />
              ) : isPreviewable(previewItem) === "video" ? (
                <video
                  src={archiveApi.getPreviewUrl(previewItem.id)}
                  controls
                  autoPlay
                  className="max-w-full max-h-full rounded shadow bg-black"
                />
              ) : isPreviewable(previewItem) === "audio" ? (
                <div className="bg-white rounded-md p-6 shadow-xl w-full max-w-md text-center">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-page-bg flex items-center justify-center">
                    {renderItemIcon(previewItem, "w-10 h-10")}
                  </div>
                  <div className="font-bold text-sm text-ink mb-4 break-words">
                    {normalizeDisplayName(previewItem.name)}
                  </div>
                  <audio
                    src={archiveApi.getPreviewUrl(previewItem.id)}
                    controls
                    autoPlay
                    className="w-full"
                  />
                </div>
              ) : (
                <iframe
                  src={archiveApi.getPreviewUrl(previewItem.id)}
                  title={previewItem.name}
                  className="w-full h-full bg-white rounded"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Right-Click Context Menu (Role-aware: Public sees Download/Preview/CopyLink/Properties; Admin/Editor sees full Cut/Copy/Paste/Rename/Delete) */}
      {contextMenu && (
        <div
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 w-56 bg-white rounded-md shadow-xl border border-slate-200 py-1.5 text-xs text-ink"
        >
          {contextMenu.item ? (
            <>
              {contextMenu.item.is_folder ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      openFolder(contextMenu.item!.id);
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-semibold"
                  >
                    <LuFolderOpen className="w-4 h-4 mr-2.5 text-[#D97706]" />
                    Mở thư mục
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleDownload(contextMenu.item!);
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-bold text-[#1F5B37]"
                  >
                    <LuDownload className="w-4 h-4 mr-2.5" />
                    Tải thư mục (.zip)
                  </button>
                </>
              ) : (
                <>
                  {isPreviewable(contextMenu.item) && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewItem(contextMenu.item);
                        setContextMenu(null);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-semibold"
                    >
                      <LuEye className="w-4 h-4 mr-2.5 text-primary-dark" />
                      Xem trước
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      handleDownload(contextMenu.item!);
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-bold text-[#1F5B37]"
                  >
                    <LuDownload className="w-4 h-4 mr-2.5" />
                    Tải xuống tệp
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  handleCopyLink(contextMenu.item!);
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center"
              >
                <LuCopy className="w-4 h-4 mr-2.5 text-ink-muted" />
                Sao chép đường dẫn
              </button>

              {canManage && (
                <>
                  <div className="my-1 border-t border-border-subtle/70" />
                  {contextMenu.item.is_folder && (
                    <button
                      type="button"
                      onClick={() => {
                        setNewFolderParentId(contextMenu.item!.id);
                        setNewFolderName("");
                        setNewFolderModalOpen(true);
                        setContextMenu(null);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-semibold text-primary-dark"
                    >
                      <LuFolderPlus className="w-4 h-4 mr-2.5" />
                      Tạo thư mục con
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setClipboard({ mode: "cut", item: contextMenu.item! });
                      showToast(`Đã cắt "${contextMenu.item!.name}".`);
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center"
                  >
                    <LuScissors className="w-4 h-4 mr-2.5 text-ink-muted" />
                    Cắt (Di chuyển)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setClipboard({ mode: "copy", item: contextMenu.item! });
                      showToast(`Đã sao chép "${contextMenu.item!.name}".`);
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center"
                  >
                    <LuClipboard className="w-4 h-4 mr-2.5 text-ink-muted" />
                    Sao chép
                  </button>

                  {clipboard && contextMenu.item.is_folder && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmAction({
                          type: "paste",
                          mode: clipboard.mode,
                          item: clipboard.item,
                          targetFolderId: contextMenu.item!.id,
                        });
                        setContextMenu(null);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-semibold text-primary-dark"
                    >
                      <LuClipboard className="w-4 h-4 mr-2.5" />
                      Dán vào thư mục này
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setRenameTarget(contextMenu.item);
                      setRenameValue(contextMenu.item!.name);
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center"
                  >
                    <LuPencil className="w-4 h-4 mr-2.5 text-ink-muted" />
                    Đổi tên
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmAction({
                        type: "delete",
                        item: contextMenu.item!,
                      });
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#FEF2F2] text-[#B91C1C] font-semibold flex items-center"
                  >
                    <LuTrash2 className="w-4 h-4 mr-2.5" />
                    Xóa
                  </button>
                </>
              )}

              <div className="my-1 border-t border-border-subtle/70" />
              <button
                type="button"
                onClick={() => {
                  setPropertiesItem(contextMenu.item);
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center"
              >
                <LuInfo className="w-4 h-4 mr-2.5 text-primary" />
                Thuộc tính (Properties)
              </button>
            </>
          ) : (
            /* Empty space context menu */
            <>
              {canManage && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setNewFolderParentId(currentFolderId);
                      setNewFolderName("");
                      setNewFolderModalOpen(true);
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-semibold"
                  >
                    <LuFolderPlus className="w-4 h-4 mr-2.5 text-primary" />
                    Tạo thư mục mới
                  </button>
                </>
              )}
              {canUpload && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      fileInputRef.current?.click();
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-semibold"
                  >
                    <LuUpload className="w-4 h-4 mr-2.5 text-[#1F5B37]" />
                    {currentUser?.role === "archive_uploader"
                      ? "Gửi tệp chờ duyệt"
                      : "Tải tệp lên đây"}
                  </button>
                </>
              )}
              {canManage && clipboard && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmAction({
                        type: "paste",
                        mode: clipboard.mode,
                        item: clipboard.item,
                        targetFolderId: currentFolderId,
                      });
                      setContextMenu(null);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center font-bold text-primary-dark"
                  >
                    <LuClipboard className="w-4 h-4 mr-2.5" />
                    Dán vào đây
                  </button>
                  <div className="my-1 border-t border-border-subtle/70" />
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  loadTree();
                  loadItems();
                  setContextMenu(null);
                }}
                className="w-full px-3.5 py-2 text-left hover:bg-page-bg flex items-center"
              >
                <LuRefreshCw className="w-4 h-4 mr-2.5 text-ink-muted" />
                Làm mới danh sách
              </button>
            </>
          )}
        </div>
      )}

      {/* Properties Modal (Thuộc tính tệp / thư mục) */}
      {propertiesItem && (
        <div className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden text-xs">
            <div className="px-5 py-3.5 border-b border-border-subtle flex items-center justify-between bg-page-bg/60">
              <div className="flex items-center">
                <LuInfo className="w-4 h-4 text-primary mr-2" />
                <h3 className="font-serif text-base font-bold text-ink">
                  Thuộc tính {propertiesItem.is_folder ? "thư mục" : "tệp tin"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPropertiesItem(null)}
                className="text-ink-muted hover:text-ink"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div className="flex items-center pb-3 border-b border-border-subtle/70">
                <div className="w-11 h-11 rounded bg-page-bg flex items-center justify-center mr-3 flex-shrink-0">
                  {renderItemIcon(propertiesItem, "w-6 h-6")}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-ink break-words">
                    {propertiesItem.name}
                  </div>
                  <div className="text-[11px] text-ink-muted mt-0.5">
                    {propertiesItem.is_folder
                      ? "Thư mục lưu trữ"
                      : `Định dạng: .${getFileExt(propertiesItem.name).toUpperCase() || "FILE"}`}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-[12.5px]">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Dung lượng (Size):</span>
                  <span className="font-bold text-ink tabular-nums">
                    {formatFileSize(propertiesItem.file_size)}{" "}
                    <span className="text-[11px] font-normal text-ink-muted">
                      ({propertiesItem.file_size.toLocaleString("vi-VN")} bytes)
                    </span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Vị trí:</span>
                  <span className="font-semibold text-ink text-right max-w-[230px] truncate">
                    DỮ LIỆU DÙNG CHUNG
                    {breadcrumbs.length > 0
                      ? ` / ${breadcrumbs.map((b) => b.name).join(" / ")}`
                      : ""}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Người tải lên:</span>
                  <span className="font-semibold text-ink">
                    {propertiesItem.uploaded_by_name || "Ban Quản trị"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Ngày tạo:</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatArticleDateTime(propertiesItem.created_at)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Cập nhật gần nhất:</span>
                  <span className="font-semibold text-ink tabular-nums">
                    {formatArticleDateTime(propertiesItem.updated_at)}
                  </span>
                </div>
                {!propertiesItem.is_folder && (
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Lượt tải xuống:</span>
                    <span className="font-bold text-primary-dark tabular-nums">
                      {propertiesItem.download_count.toLocaleString("vi-VN")}{" "}
                      lượt
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-border-subtle bg-page-bg/60 flex items-center justify-end">
              {!propertiesItem.is_folder && (
                <button
                  type="button"
                  onClick={() => handleDownload(propertiesItem)}
                  className="inline-flex items-center px-3.5 py-1.5 rounded bg-[#1F5B37] hover:bg-[#174429] text-white font-bold mr-2"
                >
                  <LuDownload className="w-3.5 h-3.5 mr-1.5" />
                  Tải xuống
                </button>
              )}
              <button
                type="button"
                onClick={() => setPropertiesItem(null)}
                className="px-4 py-1.5 rounded bg-primary hover:bg-primary-dark text-white font-bold"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal for Create Folder, Rename, Paste (Move/Copy), Delete */}
      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === "delete"
            ? "Xác nhận xóa mục lưu trữ"
            : confirmAction?.type === "rename"
              ? "Xác nhận đổi tên"
              : confirmAction?.type === "paste"
                ? confirmAction.mode === "cut"
                  ? "Xác nhận di chuyển (Cắt → Dán)"
                  : "Xác nhận sao chép (Copy → Dán)"
                : "Xác nhận tạo thư mục mới"
        }
        message={
          confirmAction?.type === "delete"
            ? confirmAction.item.is_folder
              ? `Bạn có chắc chắn muốn xóa thư mục "${confirmAction.item.name}" và toàn bộ tệp tin bên trong? Hành động này không thể hoàn tác.`
              : `Bạn có chắc chắn muốn xóa tệp tin "${confirmAction.item.name}"?`
            : confirmAction?.type === "rename"
              ? `Đổi tên "${confirmAction.item.name}" thành "${confirmAction.newName}"?`
              : confirmAction?.type === "paste"
                ? confirmAction.mode === "cut"
                  ? `Di chuyển "${confirmAction.item.name}" vào thư mục đích đã chọn?`
                  : `Sao chép "${confirmAction.item.name}" vào thư mục đích đã chọn?`
                : `Tạo thư mục mới "${confirmAction?.name}" trong thư mục hiện tại?`
        }
        confirmLabel={
          confirmAction?.type === "delete"
            ? "Xóa vĩnh viễn"
            : confirmAction?.type === "rename"
              ? "Lưu tên mới"
              : confirmAction?.type === "paste"
                ? confirmAction.mode === "cut"
                  ? "Di chuyển ngay"
                  : "Sao chép ngay"
                : "Tạo thư mục"
        }
        variant={confirmAction?.type === "delete" ? "danger" : "primary"}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
