import React from 'react';
import { LuShieldAlert, LuX } from 'react-icons/lu';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  const confirmBtnClass =
    variant === 'danger'
      ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white'
      : variant === 'warning'
      ? 'bg-[#D97706] hover:bg-[#B45309] text-white'
      : 'bg-primary hover:bg-primary-dark text-white';

  const iconBgClass =
    variant === 'danger'
      ? 'bg-[#FEE2E2] text-[#B91C1C]'
      : variant === 'warning'
      ? 'bg-[#FEF3C7] text-[#B45309]'
      : 'bg-[#E6F4F9] text-primary-dark';

  return (
    <div className="fixed top-0 right-0 bottom-0 left-0 z-50 bg-ink/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-md shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden text-xs">
        <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center">
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center mr-2.5 flex-shrink-0 ${iconBgClass}`}
            >
              <LuShieldAlert className="w-4 h-4" />
            </span>
            <h3 className="font-serif text-base font-bold text-ink">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-ink-muted hover:text-ink p-1 rounded"
          >
            <LuX className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 text-[13px] text-ink leading-relaxed">{message}</div>

        <div className="px-5 py-3.5 border-t border-slate-200/80 bg-page-bg/60 flex justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded border border-border-subtle bg-white hover:bg-page-bg font-semibold text-ink mr-2 transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded font-bold transition-colors ${confirmBtnClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
