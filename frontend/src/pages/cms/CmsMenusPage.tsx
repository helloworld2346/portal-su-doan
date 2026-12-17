import { Select } from '../../components/ui/Select';
import React, { useState } from 'react';
import { LuArrowDown, LuArrowUp, LuPlus, LuTrash2 } from 'react-icons/lu';
import { useAppStore } from '../../context/AppStoreContext';
import { USE_MOCK_API, archiveApi, cmsApi } from '../../api';
import { ConfirmModal } from '../../components/cms/ConfirmModal';
import { ArchiveItem, MenuItem } from '../../types';

/** Chuẩn hoá tên hiển thị thành slug: bỏ dấu tiếng Việt, chữ thường, nối bằng dấu gạch ngang. */
function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildMenuUrl(title: string): string {
  const slug = slugify(title);
  return slug ? `/chuyen-muc/${slug}` : '';
}

type LinkType = 'category' | 'archive';

/** Đường dẫn tới Kho lưu trữ, mở sẵn thư mục cùng tên (thư mục con: "Cha/Con"). */
function buildArchiveUrl(folderPath: string): string {
  return folderPath ? `/kho-luu-tru?thu-muc=${encodeURIComponent(folderPath)}` : '';
}

const bySortOrder = (a: MenuItem, b: MenuItem) => a.sort_order - b.sort_order;

export const CmsMenusPage: React.FC = () => {
  const { menus, setMenus } = useAppStore();
  const [urlTouched, setUrlTouched] = useState(false);
  const [linkType, setLinkType] = useState<LinkType>('category');
  const [saveError, setSaveError] = useState('');

  const computeUrl = (titleVal: string, parentVal: string, typeVal: LinkType): string => {
    const t = titleVal.trim();
    if (typeVal === 'archive') {
      const parentTitle =
        parentVal === 'root' ? '' : menus.find((m) => m.id === Number(parentVal))?.title || '';
      return buildArchiveUrl(t ? (parentTitle ? `${parentTitle}/${t}` : t) : '');
    }
    return buildMenuUrl(t);
  };

  /** Tạo (nếu chưa có) chuỗi thư mục "Cha/Con" trong Kho lưu trữ tương ứng với tab. */
  const ensureArchiveFolders = async (path: string) => {
    const segments = path
      .split('/')
      .map((s) => s.trim().normalize('NFC'))
      .filter(Boolean);
    if (segments.length === 0) return;
    const tree = await archiveApi.getTree();
    const existing = (tree.folders || []).filter((folder) => !folder.is_private);
    let parentId: number | null = null;
    for (const name of segments) {
      const found: { id: number } | undefined = existing.find(
        (f) => f.parent_id === parentId && f.name.normalize('NFC') === name
      );
      if (found) {
        parentId = found.id;
      } else {
        const created = await archiveApi.createFolder({ parent_id: parentId, name });
        existing.push(created);
        parentId = created.id;
      }
    }
  };

  const targetInfo = (): { type: 'page' | 'category' | 'url'; slug: string } => {
    if (linkType === 'archive') {
      return { type: 'url', slug: decodeURIComponent(url.split('thu-muc=')[1] || '') };
    }
    return {
      type: url.startsWith('/gioi-thieu') ? 'page' : 'category',
      slug: url.replace(/^\/(chuyen-muc|gioi-thieu)\//, '').replace(/^\//, ''),
    };
  };
  const sortedMenus = menus.slice().sort(bySortOrder);

  const nextSortOrder = (): number => {
    const siblings =
      parentId === 'root'
        ? menus
        : menus.find((m) => m.id === Number(parentId))?.children || [];
    return siblings.reduce((max, m) => Math.max(max, m.sort_order), 0) + 1;
  };

  const moveMenu = async (id: number, isChild: boolean, pid: number | undefined, dir: -1 | 1) => {
    const list = (isChild ? menus.find((m) => m.id === pid)?.children || [] : menus)
      .slice()
      .sort(bySortOrder);
    const idx = list.findIndex((m) => m.id === id);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;
    const a = list[idx];
    const b = list[swapIdx];
    // Hoán đổi rồi đánh số lại liên tục toàn bộ nhóm anh em để tránh trùng sort_order
    const reordered = list.slice();
    reordered[idx] = b;
    reordered[swapIdx] = a;
    const orderMap = new Map<number, number>();
    reordered.forEach((m, i) => orderMap.set(m.id, i + 1));

    if (!USE_MOCK_API) {
      try {
        for (const m of reordered) {
          if (m.sort_order !== orderMap.get(m.id)) {
            await cmsApi.menus.update(m.id, { ...m, sort_order: orderMap.get(m.id) as number });
          }
        }
        const fresh = await cmsApi.menus.list();
        setMenus(fresh);
      } catch {}
      return;
    }

    const apply = (m: MenuItem): MenuItem =>
      orderMap.has(m.id) ? { ...m, sort_order: orderMap.get(m.id) as number } : m;
    if (!isChild) {
      setMenus((prev) => prev.map(apply));
    } else {
      setMenus((prev) =>
        prev.map((m) =>
          m.id === pid ? { ...m, children: (m.children || []).map(apply) } : m
        )
      );
    }
  };
  const [parentId, setParentId] = useState<string>('root');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [confirmAction, setConfirmAction] = useState<
    | { type: 'add' }
    | { type: 'toggle'; id: number; isChild: boolean; pid?: number; label: string }
    | {
        type: 'delete';
        id: number;
        isChild: boolean;
        pid?: number;
        label: string;
        archiveCheck?: 'clear' | 'blocked';
        archiveMessage?: string;
      }
    | null
  >(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    setSaveError('');
    setConfirmAction({ type: 'add' });
  };

  const toggleMenu = (id: number, isChild: boolean, pid?: number) => {
    const target = !isChild
      ? menus.find((m) => m.id === id)
      : menus.find((m) => m.id === pid)?.children?.find((c) => c.id === id);
    setConfirmAction({
      type: 'toggle',
      id,
      isChild,
      pid,
      label: target?.title || `Menu #${id}`,
    });
  };

  const getArchivePath = (menu: MenuItem): string | null => {
    const query = menu.url.split('?')[1] || '';
    const path = new URLSearchParams(query).get('thu-muc');
    return (
      path
        ?.split('/')
        .map((segment) => segment.trim().normalize('NFC'))
        .filter(Boolean)
        .join('/') || null
    );
  };

  const findPublicFolder = (
    folders: ArchiveItem[],
    path: string,
  ): ArchiveItem | null => {
    let parentId: number | null = null;
    let found: ArchiveItem | undefined;
    for (const segment of path.split('/')) {
      found = folders.find(
        (folder) =>
          !folder.is_private &&
          folder.is_folder &&
          folder.parent_id === parentId &&
          folder.name.normalize('NFC') === segment,
      );
      if (!found) return null;
      parentId = found.id;
    }
    return found || null;
  };

  const countFilesInFolder = async (folderId: number): Promise<number> => {
    const pending = [folderId];
    let fileCount = 0;
    while (pending.length > 0) {
      const parentId = pending.shift();
      if (parentId === undefined) continue;
      const response = await archiveApi.listItems({ parent_id: parentId });
      for (const item of response.items) {
        if (item.is_folder) pending.push(item.id);
        else fileCount += 1;
      }
    }
    return fileCount;
  };

  const getArchiveFoldersToDelete = async (
    id: number,
    isChild: boolean,
    pid?: number,
  ): Promise<ArchiveItem[]> => {
    const parent = menus.find((menu) => menu.id === id);
    const target = isChild
      ? menus.find((menu) => menu.id === pid)?.children?.find(
          (child) => child.id === id,
        )
      : parent;
    const removedMenus = isChild
      ? target
        ? [target]
        : []
      : parent
        ? [parent, ...(parent.children || [])]
        : [];
    if (removedMenus.length === 0) return [];

    const removedIds = new Set(removedMenus.map((menu) => menu.id));
    const remainingPaths = menus
      .flatMap((menu) => [menu, ...(menu.children || [])])
      .filter((menu) => !removedIds.has(menu.id))
      .map(getArchivePath)
      .filter((path): path is string => path !== null);
    const candidatePaths = Array.from(
      new Set(
        removedMenus
          .map(getArchivePath)
          .filter((path): path is string => path !== null),
      ),
    ).filter(
      (path) =>
        !remainingPaths.some(
          (remaining) => remaining === path || remaining.startsWith(`${path}/`),
        ),
    );
    const pathsToDelete = candidatePaths.filter(
      (path) =>
        !candidatePaths.some(
          (other) => other !== path && path.startsWith(`${other}/`),
        ),
    );
    if (pathsToDelete.length === 0) return [];

    const tree = await archiveApi.getTree();
    const foldersToDelete: ArchiveItem[] = [];
    for (const path of pathsToDelete) {
      const folder = findPublicFolder(tree.folders || [], path);
      if (!folder) continue;
      const fileCount = await countFilesInFolder(folder.id);
      if (fileCount > 0) {
        throw new Error(
          `Không thể xóa tab vì thư mục "${path}" còn ${fileCount} tệp tin (kể cả trong thư mục con). Hãy di chuyển hoặc xóa dữ liệu trước.`,
        );
      }
      foldersToDelete.push(folder);
    }
    return foldersToDelete;
  };

  const deleteMenu = async (id: number, isChild: boolean, pid?: number) => {
    const target = !isChild
      ? menus.find((menu) => menu.id === id)
      : menus.find((menu) => menu.id === pid)?.children?.find(
          (child) => child.id === id,
        );
    const action = {
      type: 'delete' as const,
      id,
      isChild,
      pid,
      label: target?.title || `Menu #${id}`,
    };
    setSaveError('');
    if (!USE_MOCK_API) {
      try {
        const foldersToDelete = await getArchiveFoldersToDelete(
          id,
          isChild,
          pid,
        );
        setConfirmAction({
          ...action,
          archiveCheck: 'clear',
          archiveMessage: foldersToDelete.length
            ? 'Các thư mục lưu trữ liên quan đang trống và sẽ được xóa cùng tab.'
            : undefined,
        });
      } catch (err: unknown) {
        setConfirmAction({
          ...action,
          archiveCheck: 'blocked',
          archiveMessage:
            err instanceof Error
              ? err.message
              : 'Không thể kiểm tra dữ liệu trong thư mục lưu trữ. Tab chưa bị xóa.',
        });
      }
      return;
    }
    setConfirmAction(action);
  };

  const executeConfirmAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);

    if (action.type === 'add') {
      if (!USE_MOCK_API) {
        try {
          if (linkType === 'archive') {
            await ensureArchiveFolders(targetInfo().slug);
          }
          await cmsApi.menus.create({
            parent_id: parentId === 'root' ? null : Number(parentId),
            title: title.trim(),
            target_type: targetInfo().type,
            target_slug: targetInfo().slug,
            url: url.trim(),
            sort_order: nextSortOrder(),
            is_active: true,
          });
          const fresh = await cmsApi.menus.list();
          setMenus(fresh);
          setTitle('');
          setUrl('');
          setUrlTouched(false);
          setSaveError('');
        } catch (err: unknown) {
          const apiError = (err as { response?: { data?: { error?: string } } })
            ?.response?.data?.error;
          setSaveError(
            apiError ||
              'Không thể tạo thư mục Kho lưu trữ hoặc thêm mục menu. Vui lòng thử lại.',
          );
        }
        return;
      }
      const newId = Date.now();
      const newItem: MenuItem = {
        id: newId,
        parent_id: parentId === 'root' ? null : Number(parentId),
        title: title.trim(),
        target_type: targetInfo().type,
        target_slug: targetInfo().slug,
        url: url.trim(),
        sort_order: nextSortOrder(),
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
      setUrlTouched(false);
      return;
    }

    if (action.type === 'toggle') {
      const { id, isChild, pid } = action;
      if (!USE_MOCK_API) {
        const target = !isChild
          ? menus.find((m) => m.id === id)
          : menus.find((m) => m.id === pid)?.children?.find((c) => c.id === id);
        if (!target) return;
        try {
          await cmsApi.menus.update(id, { ...target, is_active: !target.is_active });
          const fresh = await cmsApi.menus.list();
          setMenus(fresh);
        } catch {}
        return;
      }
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
      return;
    }

    if (action.type === 'delete') {
      const { id, isChild, pid } = action;
      if (action.archiveCheck === 'blocked') return;
      if (!USE_MOCK_API) {
        try {
          const foldersToDelete = await getArchiveFoldersToDelete(
            id,
            isChild,
            pid,
          );
          await cmsApi.menus.remove(id);
          setMenus(await cmsApi.menus.list());
          for (const folder of foldersToDelete) {
            await archiveApi.deleteItem(folder.id);
          }
          setSaveError('');
        } catch (err: unknown) {
          const apiError = (err as { response?: { data?: { error?: string } } })
            ?.response?.data?.error;
          setSaveError(
            apiError ||
              (err instanceof Error
                ? err.message
                : 'Không thể xóa mục menu và thư mục lưu trữ liên quan.'),
          );
        }
        return;
      }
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
            <Select
              value={parentId}
              onChange={(e) => {
                setParentId(e.target.value);
                if (!urlTouched) setUrl(computeUrl(title, e.target.value, linkType));
              }}
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
            >
              <option value="root">Menu cha (Cấp 1)</option>
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  Con của: {m.title}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-full sm:w-4/12 px-2 mb-2 sm:mb-0">
            <label className="block font-semibold mb-1">Tên hiển thị *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!urlTouched) setUrl(computeUrl(e.target.value, parentId, linkType));
              }}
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
              onChange={(e) => {
                setUrl(e.target.value);
                setUrlTouched(e.target.value.trim() !== '');
              }}
              placeholder={linkType === 'archive' ? '/kho-luu-tru?thu-muc=...' : '/chuyen-muc/...'}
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
        <div className="-mx-2 flex flex-wrap mt-3">
          <div className="w-full sm:w-3/12 px-2">
            <label className="block font-semibold mb-1">Loại liên kết</label>
            <Select
              value={linkType}
              onChange={(e) => {
                const next = e.target.value as LinkType;
                setLinkType(next);
                if (!urlTouched) setUrl(computeUrl(title, parentId, next));
              }}
              className="w-full h-9 px-2.5 bg-page-bg border border-border-subtle rounded"
            >
              <option value="category">Chuyên mục tin tức</option>
              <option value="archive">Kho lưu trữ (thư mục cùng tên)</option>
            </Select>
          </div>
          {linkType === 'archive' && (
            <p className="w-full sm:w-9/12 px-2 mt-2 sm:mt-5 text-ink-muted">
              Khi thêm tab, hệ thống tự tạo thư mục tương ứng trong Kho lưu trữ. Tab con
              sẽ tự tạo cả thư mục cha nếu chưa có, ví dụ "Huấn luyện" → "Ngành Chính trị".
            </p>
          )}
        </div>
        {saveError && (
          <p role="alert" className="mt-3 text-xs font-semibold text-[#B91C1C]">
            {saveError}
          </p>
        )}
      </form>

      {/* 2-Level Menu Tree */}
      <div className="space-y-4">
        {sortedMenus.map((parent, parentIdx) => (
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
                  onClick={() => moveMenu(parent.id, false, undefined, -1)}
                  disabled={parentIdx === 0}
                  title="Chuyển lên"
                  className="p-1.5 rounded text-ink-muted hover:bg-white disabled:opacity-30"
                >
                  <LuArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveMenu(parent.id, false, undefined, 1)}
                  disabled={parentIdx === sortedMenus.length - 1}
                  title="Chuyển xuống"
                  className="p-1.5 mr-1 rounded text-ink-muted hover:bg-white disabled:opacity-30"
                >
                  <LuArrowDown className="w-4 h-4" />
                </button>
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
              {(parent.children || []).slice().sort(bySortOrder).map((child, childIdx, childList) => (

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
                      onClick={() => moveMenu(child.id, true, parent.id, -1)}
                      disabled={childIdx === 0}
                      title="Chuyển lên"
                      className="p-1 rounded text-ink-muted hover:bg-page-bg disabled:opacity-30"
                    >
                      <LuArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMenu(child.id, true, parent.id, 1)}
                      disabled={childIdx === childList.length - 1}
                      title="Chuyển xuống"
                      className="p-1 mr-1 rounded text-ink-muted hover:bg-page-bg disabled:opacity-30"
                    >
                      <LuArrowDown className="w-3.5 h-3.5" />
                    </button>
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

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.type === 'delete' &&
          confirmAction.archiveCheck === 'blocked'
            ? 'Không thể xóa tab'
            : confirmAction?.type === 'delete'
            ? 'Xác nhận xóa mục Menu'
            : confirmAction?.type === 'toggle'
            ? 'Xác nhận thay đổi trạng thái Menu'
            : 'Xác nhận thêm mục Menu'
        }
        message={
          confirmAction?.type === 'delete'
            ? confirmAction.archiveMessage ||
              `Bạn có chắc chắn muốn xóa mục menu "${confirmAction.label}"?`
            : confirmAction?.type === 'toggle'
            ? `Thay đổi trạng thái hiển thị cho mục menu "${confirmAction.label}"?`
            : `Thêm mới mục menu "${title.trim()}" vào thanh điều hướng?`
        }
        confirmLabel={
          confirmAction?.type === 'delete' &&
          confirmAction.archiveCheck === 'blocked'
            ? 'Đóng'
            : confirmAction?.type === 'delete'
            ? 'Xóa Menu'
            : confirmAction?.type === 'toggle'
            ? 'Xác nhận'
            : 'Thêm Menu'
        }
        variant={confirmAction?.type === 'delete' ? 'danger' : 'primary'}
        onConfirm={executeConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
