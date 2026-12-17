import React from 'react';
import { useAppStore } from '../../context/AppStoreContext';

interface VisitorStats {
  total: number;
  last30Days: number;
  last7Days: number;
  today: number;
}

/**
 * Clean, understated full-width editorial ribbon for Visitor Statistics
 * (replaces boxed cards with a sleek horizontal metrics strip right above the footer).
 */
export const VisitorStatsBar: React.FC<{ stats?: VisitorStats }> = ({
  stats,
}) => {
  const { visitorStats } = useAppStore();
  const activeStats = stats || visitorStats;
  const items = [
    { label: 'Tổng truy cập', value: activeStats.total, accent: true },
    { label: '30 ngày', value: activeStats.last30Days, accent: false },
    { label: '7 ngày gần nhất', value: activeStats.last7Days, accent: false },
    { label: 'Trong ngày', value: activeStats.today, accent: false },
  ];

  return (
    <section
      aria-label="Thống kê truy cập"
      className="w-full bg-[#EAF1F6] border-t border-border-subtle mt-8"
    >
      <div className="portal-container mx-auto px-4 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          {/* Left Title */}
          <div className="flex items-center mb-3 lg:mb-0">
            <span className="inline-block w-2 h-2 rounded-full bg-[#16A34A] mr-2.5 flex-shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary-dark">
              Thống kê truy cập
            </span>
          </div>

          {/* Right Compact Inline Metrics */}
          <div className="-mx-3 flex flex-wrap items-center">
            {items.map((item, idx) => (
              <div
                key={item.label}
                className={`px-3 sm:px-5 mb-2 sm:mb-0 flex items-baseline ${
                  idx > 0 ? 'sm:border-l sm:border-border-subtle' : ''
                }`}
              >
                <span className="text-[11.5px] font-medium text-ink-muted mr-2">
                  {item.label}:
                </span>
                <span
                  className={`font-serif text-[17px] sm:text-[19px] font-black tabular-nums ${
                    item.accent ? 'text-primary-dark' : 'text-black'
                  }`}
                >
                  {item.value.toLocaleString('vi-VN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
