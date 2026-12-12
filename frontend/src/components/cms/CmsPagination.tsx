import React from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

interface CmsPaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
}

export const CmsPagination: React.FC<CmsPaginationProps> = ({
  page,
  pageSize,
  totalItems,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const startItem = (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalItems);

  // Build compact page number list (max ~7 buttons)
  const pages: number[] = [];
  const startPage = Math.max(1, page - 2);
  const endPage = Math.min(totalPages, page + 2);
  for (let p = startPage; p <= endPage; p += 1) {
    pages.push(p);
  }

  return (
    <div className="px-4 py-3 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-ink-muted">
      <div className="tabular-nums mb-2 sm:mb-0">
        Hiển thị <strong className="text-ink">{startItem}</strong>&ndash;
        <strong className="text-ink">{endItem}</strong> trong tổng số{' '}
        <strong className="text-ink">{totalItems}</strong> mục
      </div>

      {totalPages > 1 && (
        <div className="flex items-center">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="h-8 px-2.5 rounded border border-slate-200 bg-white hover:bg-page-bg disabled:opacity-40 inline-flex items-center font-semibold text-ink mr-1 transition-colors"
          >
            <LuChevronLeft className="w-3.5 h-3.5 mr-0.5" />
            <span>Trước</span>
          </button>

          {startPage > 1 && (
            <>
              <button
                type="button"
                onClick={() => onPageChange(1)}
                className="w-8 h-8 rounded border border-slate-200 bg-white hover:bg-page-bg font-semibold text-ink mr-1"
              >
                1
              </button>
              {startPage > 2 && <span className="px-1.5">...</span>}
            </>
          )}

          {pages.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`w-8 h-8 rounded border font-bold mr-1 tabular-nums transition-colors ${
                p === page
                  ? 'bg-primary border-primary text-white shadow-sm'
                  : 'border-slate-200 bg-white hover:bg-page-bg text-ink'
              }`}
            >
              {p}
            </button>
          ))}

          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && <span className="px-1.5">...</span>}
              <button
                type="button"
                onClick={() => onPageChange(totalPages)}
                className="w-8 h-8 rounded border border-slate-200 bg-white hover:bg-page-bg font-semibold text-ink mr-1"
              >
                {totalPages}
              </button>
            </>
          )}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="h-8 px-2.5 rounded border border-slate-200 bg-white hover:bg-page-bg disabled:opacity-40 inline-flex items-center font-semibold text-ink transition-colors"
          >
            <span>Sau</span>
            <LuChevronRight className="w-3.5 h-3.5 ml-0.5" />
          </button>
        </div>
      )}
    </div>
  );
};
