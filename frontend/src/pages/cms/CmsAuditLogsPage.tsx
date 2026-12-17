import { Select } from '../../components/ui/Select';
import React, { useEffect, useState } from 'react';
import {
  LuChevronLeft,
  LuChevronRight,
  LuHistory,
  LuRefreshCw,
  LuSearch,
} from 'react-icons/lu';
import { USE_MOCK_API, cmsApi } from '../../api';
import { AuditLogItem } from '../../types';
import { formatArticleDateTime } from '../../utils/format';

const ACTION_BADGE: Record<string, { label: string; cls: string }> = {
  login: { label: 'Đăng nhập', cls: 'bg-[#E6F4F9] text-[#186885]' },
  create: { label: 'Tạo mới', cls: 'bg-[#DCFCE7] text-[#166534]' },
  update: { label: 'Cập nhật', cls: 'bg-[#FEF3C7] text-[#92400E]' },
  delete: { label: 'Xóa', cls: 'bg-[#FEE2E2] text-[#991B1B]' },
  publish: { label: 'Xuất bản', cls: 'bg-[#DCFCE7] text-[#166534]' },
  reject: { label: 'Trả lại', cls: 'bg-[#FEE2E2] text-[#991B1B]' },
  reset_password: { label: 'Cấp lại MK', cls: 'bg-[#FEF3C7] text-[#92400E]' },
};

export const CmsAuditLogsPage: React.FC = () => {
  const [items, setItems] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const pageSize = 20;

  const loadLogs = async (targetPage = page) => {
    if (USE_MOCK_API) {
      setItems([]);
      setTotal(0);
      return;
    }
    setLoading(true);
    try {
      const res = await cmsApi.auditLogs.list({
        page: targetPage,
        pageSize,
        action: actionFilter,
        q: search.trim(),
      });
      setItems(res.items || []);
      setTotal(res.total || 0);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, actionFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadLogs(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            Nhật ký hệ thống (Audit Log)
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Theo dõi lịch sử đăng nhập, thao tác tài khoản, cấp lại mật khẩu và xuất bản bài viết trên hệ thống CMS.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadLogs(page)}
          className="mt-3 sm:mt-0 inline-flex items-center px-3.5 py-2 rounded border border-slate-200 bg-white hover:bg-page-bg text-xs font-bold text-ink transition-colors"
        >
          <LuRefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white rounded-md border border-slate-200/80 p-4 shadow-sm flex flex-wrap items-center text-xs"
      >
        <div className="relative flex-1 min-w-[220px] mr-3 mb-2 sm:mb-0">
          <LuSearch className="w-4 h-4 text-ink-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tài khoản, họ tên hoặc nội dung thao tác..."
            className="w-full h-9 pl-9 pr-3 bg-page-bg border border-border-subtle rounded focus:bg-white focus:border-primary focus:outline-none"
          />
        </div>

        <Select
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 px-3 bg-page-bg border border-border-subtle rounded mr-3 mb-2 sm:mb-0 font-semibold"
        >
          <option value="all">Tất cả hành động</option>
          <option value="login">Đăng nhập</option>
          <option value="create">Tạo mới</option>
          <option value="update">Cập nhật</option>
          <option value="delete">Xóa</option>
          <option value="publish">Xuất bản</option>
          <option value="reject">Trả lại</option>
          <option value="reset_password">Cấp lại mật khẩu</option>
        </Select>

        <button
          type="submit"
          className="h-9 px-4 rounded bg-primary hover:bg-primary-dark text-white font-bold transition-colors"
        >
          Lọc nhật ký
        </button>
      </form>

      {/* Audit Table */}
      <div className="bg-white rounded-md border border-slate-200/80 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-page-bg border-b border-slate-200/80 text-ink-muted uppercase text-[11px] font-bold">
              <th className="py-3 px-4 whitespace-nowrap">Thời gian</th>
              <th className="py-3 px-4">Người thực hiện</th>
              <th className="py-3 px-4">Hành động</th>
              <th className="py-3 px-4">Chi tiết</th>
              <th className="py-3 px-4">Địa chỉ IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((log) => {
              const badge = ACTION_BADGE[log.action] || {
                label: log.action,
                cls: 'bg-slate-100 text-slate-700',
              };
              return (
                <tr key={log.id} className="hover:bg-page-bg/60">
                  <td className="py-3 px-4 text-ink-muted tabular-nums whitespace-nowrap">
                    {formatArticleDateTime(log.created_at)}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-ink">{log.user_name || log.username}</div>
                    <div className="text-[11px] text-ink-muted font-mono">
                      @{log.username} &bull; {log.user_role}
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-ink">{log.detail}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-ink-muted whitespace-nowrap">
                    {log.ip_address || '—'}
                  </td>
                </tr>
              );
            })}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-ink-muted">
                  <LuHistory className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                  Chưa có bản ghi nhật ký nào.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span className="tabular-nums">
            Trang {page} / {totalPages} ({total} bản ghi)
          </span>
          <div className="flex items-center">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1.5 rounded border border-slate-200 bg-white disabled:opacity-40 mr-1.5"
            >
              <LuChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1.5 rounded border border-slate-200 bg-white disabled:opacity-40"
            >
              <LuChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
