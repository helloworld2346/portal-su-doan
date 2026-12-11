import React from 'react';
import { LuCalendar, LuCalendarDays, LuClock, LuTrendingUp } from 'react-icons/lu';

interface VisitorStats {
  total: number;
  last30Days: number;
  last7Days: number;
  today: number;
}

const DEFAULT_STATS: VisitorStats = {
  total: 1284560,
  last30Days: 34920,
  last7Days: 8640,
  today: 1286,
};

export const VisitorStatsBar: React.FC<{ stats?: VisitorStats }> = ({
  stats = DEFAULT_STATS,
}) => {
  const items = [
    {
      label: 'Tổng truy cập',
      sub: 'Lũy kế toàn hệ thống',
      value: stats.total,
      icon: <LuTrendingUp className="w-5 h-5 text-primary" />,
      highlight: true,
    },
    {
      label: '30 ngày',
      sub: 'Lượt xem trong tháng',
      value: stats.last30Days,
      icon: <LuCalendarDays className="w-5 h-5 text-primary" />,
      highlight: false,
    },
    {
      label: '7 ngày gần nhất',
      sub: 'Lượt xem trong tuần',
      value: stats.last7Days,
      icon: <LuCalendar className="w-5 h-5 text-primary" />,
      highlight: false,
    },
    {
      label: 'Trong ngày',
      sub: 'Cập nhật hôm nay',
      value: stats.today,
      icon: <LuClock className="w-5 h-5 text-primary" />,
      highlight: false,
    },
  ];

  return (
    <section aria-label="Thống kê truy cập" className="w-full mt-10 mb-8">
      <div className="max-w-[1180px] mx-auto px-4">
        <div className="bg-white rounded-2xl border border-border-subtle/85 shadow-sm px-6 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 mb-5 border-b border-border-subtle/70">
            <h2 className="text-[13px] font-bold uppercase tracking-widest text-primary-dark">
              Thống kê truy cập Cổng thông tin
            </h2>
            <span className="mt-1 sm:mt-0 inline-flex items-center text-xs font-medium text-ink-muted">
              <span className="inline-block w-2 h-2 rounded-full bg-[#16A34A] mr-2" />
              Mạng truyền số liệu quân sự hoạt động ổn định
            </span>
          </div>

          <div className="-mx-3 flex flex-wrap">
            {items.map((item, idx) => (
              <div
                key={item.label}
                className={`w-1/2 lg:w-1/4 px-3 mb-4 lg:mb-0 ${
                  idx > 0 ? 'lg:border-l lg:border-border-subtle/70' : ''
                }`}
              >
                <div className="flex items-start lg:pl-2">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mr-3.5 flex-shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                      {item.label}
                    </div>
                    <div
                      className={`mt-1 font-serif text-2xl sm:text-[26px] font-black tabular-nums leading-none ${
                        item.highlight ? 'text-primary-dark' : 'text-ink'
                      }`}
                    >
                      {item.value.toLocaleString('vi-VN')}
                    </div>
                    <div className="mt-1.5 text-[11px] text-ink-muted/85">
                      {item.sub}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
