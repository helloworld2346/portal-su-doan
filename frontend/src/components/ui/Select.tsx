import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LuCheck, LuChevronDown } from 'react-icons/lu';

interface ParsedOption {
  value: string;
  label: string;
  disabled: boolean;
}

export interface SelectChangeEvent {
  target: { value: string };
}

interface SelectProps {
  value: string | number;
  onChange: (e: SelectChangeEvent) => void;
  children?: React.ReactNode;
  className?: string;
  id?: string;
  title?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  'aria-label'?: string;
}

function nodeToText(node: React.ReactNode): string {
  return React.Children.toArray(node)
    .map((n) => (typeof n === 'string' || typeof n === 'number' ? String(n) : ''))
    .join('');
}

function parseOptions(children: React.ReactNode): ParsedOption[] {
  const result: ParsedOption[] = [];
  const walk = (nodes: React.ReactNode) => {
    React.Children.toArray(nodes).forEach((child) => {
      if (!React.isValidElement(child)) return;
      const props = child.props as {
        value?: string | number;
        disabled?: boolean;
        children?: React.ReactNode;
      };
      if (child.type === React.Fragment) {
        walk(props.children);
        return;
      }
      const label = nodeToText(props.children);
      result.push({
        value: props.value !== undefined ? String(props.value) : label,
        label,
        disabled: Boolean(props.disabled),
      });
    });
  };
  walk(children);
  return result;
}

/**
 * Select tuỳ biến thay thế <select> mặc định của trình duyệt.
 * - Danh sách xổ ra được render qua portal (position: fixed) nên không bị cắt bởi
 *   overflow của khối cha và không làm trang bị tràn / cuộn ngang.
 * - Độ rộng danh sách luôn bám theo ô chọn, chữ dài tự xuống dòng.
 * - Dùng như <select>: value, onChange(e) với e.target.value, các <option> con.
 */
export const Select: React.FC<SelectProps> = ({
  value,
  onChange,
  children,
  className = '',
  id,
  title,
  disabled,
  placeholder,
  'aria-label': ariaLabel,
}) => {
  const options = useMemo(() => parseOptions(children), [children]);
  const currentValue = String(value ?? '');
  const selectedIdx = options.findIndex((o) => o.value === currentValue);
  const selected = selectedIdx >= 0 ? options[selectedIdx] : undefined;

  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [pos, setPos] = useState<{
    left: number;
    width: number;
    top?: number;
    bottom?: number;
    maxHeight: number;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const computePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(Math.max(rect.width, 200), vw - 16);
    const left = Math.max(8, Math.min(rect.left, vw - width - 8));
    const spaceBelow = vh - rect.bottom - 8;
    const spaceAbove = rect.top - 8;
    const openUp = spaceBelow < 180 && spaceAbove > spaceBelow;
    if (openUp) {
      setPos({
        left,
        width,
        bottom: vh - rect.top + 4,
        maxHeight: Math.min(260, spaceAbove - 4),
      });
    } else {
      setPos({
        left,
        width,
        top: rect.bottom + 4,
        maxHeight: Math.min(260, spaceBelow - 4),
      });
    }
  }, []);

  useLayoutEffect(() => {
    if (open) computePosition();
  }, [open, computePosition]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleScrollResize = (e: Event) => {
      if (e.type === 'scroll' && panelRef.current?.contains(e.target as Node)) return;
      computePosition();
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('resize', handleScrollResize);
    window.addEventListener('scroll', handleScrollResize, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('resize', handleScrollResize);
      window.removeEventListener('scroll', handleScrollResize, true);
    };
  }, [open, computePosition]);

  // Cuộn tới mục đang chọn / đang highlight
  useEffect(() => {
    if (!open || !panelRef.current) return;
    const node = panelRef.current.querySelector<HTMLElement>('[data-active="true"]');
    if (node) {
      const panel = panelRef.current;
      if (node.offsetTop < panel.scrollTop) panel.scrollTop = node.offsetTop;
      else if (node.offsetTop + node.offsetHeight > panel.scrollTop + panel.clientHeight) {
        panel.scrollTop = node.offsetTop + node.offsetHeight - panel.clientHeight;
      }
    }
  }, [open, activeIdx, pos]);

  const openList = () => {
    if (disabled) return;
    setActiveIdx(selectedIdx >= 0 ? selectedIdx : 0);
    setOpen(true);
  };

  const choose = (opt: ParsedOption) => {
    if (opt.disabled) return;
    setOpen(false);
    triggerRef.current?.focus();
    if (opt.value !== currentValue) onChange({ target: { value: opt.value } });
  };

  const moveActive = (dir: 1 | -1) => {
    if (options.length === 0) return;
    let next = activeIdx;
    for (let i = 0; i < options.length; i += 1) {
      next = (next + dir + options.length) % options.length;
      if (!options[next].disabled) break;
    }
    setActiveIdx(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) openList();
      else moveActive(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!open) openList();
      else if (activeIdx >= 0 && options[activeIdx]) choose(options[activeIdx]);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        title={title}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`${className} inline-flex max-w-full align-middle items-center justify-between text-left cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
          open ? 'border-primary' : ''
        }`}
      >
        <span className={`min-w-0 flex-1 truncate ${selected ? '' : 'text-ink-muted/70'}`}>
          {selected ? selected.label : placeholder || '\u00a0'}
        </span>
        <LuChevronDown
          className={`w-3.5 h-3.5 ml-2 flex-shrink-0 text-ink-muted transition-transform duration-150 ${
            open ? 'transform rotate-180' : ''
          }`}
        />
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={panelRef}
            role="listbox"
            style={{
              position: 'fixed',
              left: pos.left,
              width: pos.width,
              top: pos.top,
              bottom: pos.bottom,
              maxHeight: pos.maxHeight,
              overflowY: 'auto',
              overflowX: 'hidden',
              zIndex: 1000,
            }}
            className="bg-white border border-border-subtle rounded-md shadow-xl py-1 text-[13px] text-ink normal-case font-normal tracking-normal"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === currentValue;
              const isActive = idx === activeIdx;
              return (
                <div
                  key={`${opt.value}-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  data-active={isActive ? 'true' : 'false'}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(opt)}
                  className={`flex items-start px-3 py-2 leading-snug break-words ${
                    opt.disabled
                      ? 'opacity-40 cursor-not-allowed'
                      : 'cursor-pointer'
                  } ${
                    isActive ? 'bg-primary/10' : ''
                  } ${isSelected ? 'text-primary-dark font-semibold' : ''}`}
                >
                  <span className="min-w-0 flex-1 whitespace-normal break-words">
                    {opt.label || '\u00a0'}
                  </span>
                  {isSelected && <LuCheck className="w-3.5 h-3.5 ml-2 mt-0.5 flex-shrink-0 text-primary" />}
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
};
