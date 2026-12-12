import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  LuArrowUpRight,
  LuCircleCheck,
  LuCircleX,
  LuClock,
  LuEye,
  LuFilePen,
  LuFileText,
  LuLink2,
  LuTrendingUp,
  LuVideo,
} from 'react-icons/lu';
import { USE_MOCK_API } from '../../api';
import { useAppStore } from '../../context/AppStoreContext';
import { formatArticleDateTime } from '../../utils/format';

export const CmsDashboardPage: React.FC = () => {
  const {
    currentUser,
    articles,
    categories,
    mediaItems,
    internalLinks,
    users,
    visitorStats,
  } = useAppStore();
  const [rangeDays, setRangeDays] = useState<7 | 14>(14);

  if (!currentUser) return null;

  const isContributor = currentUser.role === 'contributor';
  const visibleArticles = isContributor
    ? articles.filter((a) => a.author_id === currentUser.id)
    : articles;

  const publishedCount = visibleArticles.filter((a) => a.status === 'published').length;
  const pendingCount = visibleArticles.filter((a) => a.status === 'pending').length;
  const draftCount = visibleArticles.filter((a) => a.status === 'draft').length;
  const rejectedCount = visibleArticles.filter((a) => a.status === 'rejected').length;
  const totalViews = visibleArticles.reduce((sum, a) => sum + (a.view_count || 0), 0);
  const publishRate =
    visibleArticles.length > 0
      ? Math.round((publishedCount / visibleArticles.length) * 100)
      : 0;

  const trafficData = useMemo(() => {
    const daily = visitorStats.daily || [];
    const mapped = daily.map((d) => {
      const parts = d.stat_date.split('-');
      const label = parts.length === 3 ? `${parts[2]}/${parts[1]}` : d.stat_date;
      return {
        day: label,
        visits: d.visits,
        views: d.page_views,
      };
    });
    if (mapped.length === 0 && !USE_MOCK_API) {
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      return [{ day: `${dd}/${mm}`, visits: visitorStats.today, views: totalViews }];
    }
    return rangeDays === 7 ? mapped.slice(-7) : mapped;
  }, [visitorStats.daily, visitorStats.today, totalViews, rangeDays]);

  const statusChartData = useMemo(
    () => [
      { name: 'Đã xuất bản', value: publishedCount, color: '#16A34A' },
      { name: 'Chờ duyệt', value: pendingCount, color: '#D97706' },
      { name: 'Bản nháp', value: draftCount, color: '#64748B' },
      { name: 'Trả lại', value: rejectedCount, color: '#DC2626' },
    ],
    [publishedCount, pendingCount, draftCount, rejectedCount]
  );

  const categoryChartData = useMemo(() => {
    const map = new Map<string, { name: string; articles: number; views: number }>();
    categories.slice(0, 6).forEach((c) => {
      const shortName =
        c.name.length > 22 ? `${c.name.slice(0, 22).trim()}…` : c.name;
      map.set(c.slug, { name: shortName, articles: 0, views: 0 });
    });
    visibleArticles.forEach((a) => {
      const entry = map.get(a.category_slug);
      if (entry) {
        entry.articles += 1;
        entry.views += a.view_count || 0;
      }
    });
    return Array.from(map.values()).sort((a, b) => b.articles - a.articles);
  }, [categories, visibleArticles]);

  const queueArticles = isContributor
    ? visibleArticles.filter((a) => a.status !== 'published').slice(0, 5)
    : articles.filter((a) => a.status === 'pending').slice(0, 5);

  const kpis = [
    {
      label: isContributor ? 'Bài viết của tôi' : 'Tổng bài viết',
      value: visibleArticles.length.toLocaleString('vi-VN'),
      sub: `${publishRate}% đã xuất bản`,
      icon: <LuFileText className="w-5 h-5 text-primary" />,
      iconBg: 'bg-[#E6F4F9]',
      accent: 'text-ink',
    },
    {
      label: 'Đã xuất bản',
      value: publishedCount.toLocaleString('vi-VN'),
      sub: 'Hiển thị trên Cổng thông tin',
      icon: <LuCircleCheck className="w-5 h-5 text-[#16A34A]" />,
      iconBg: 'bg-[#ECFDF5]',
      accent: 'text-[#15803D]',
    },
    {
      label: 'Chờ biên tập duyệt',
      value: pendingCount.toLocaleString('vi-VN'),
      sub: `${draftCount} nháp • ${rejectedCount} trả lại`,
      icon: <LuClock className="w-5 h-5 text-[#D97706]" />,
      iconBg: 'bg-[#FEF3C7]',
      accent: 'text-[#B45309]',
    },
    {
      label: 'Tổng lượt đọc bài',
      value: totalViews.toLocaleString('vi-VN'),
      sub: `${visitorStats.today.toLocaleString('vi-VN')} truy cập hôm nay`,
      icon: <LuEye className="w-5 h-5 text-[#186885]" />,
      iconBg: 'bg-[#EFF6F9]',
      accent: 'text-primary-dark',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-widest text-primary">
            Báo cáo hoạt động Tòa soạn nội bộ
          </div>
          <h1 className="mt-0.5 font-serif text-2xl font-bold text-ink">
            Xin chào, {currentUser.full_name}
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            {isContributor
              ? 'Theo dõi trạng thái tin bài cá nhân, tiếp nhận góp ý của Ban Biên tập và gửi bài mới.'
              : 'Thống kê lưu lượng truy cập mạng LAN, sản lượng tin bài theo chuyên mục và hàng đợi duyệt xuất bản.'}
          </p>
        </div>

        <div className="mt-3 sm:mt-0 flex items-center">
          <Link
            to="/cms/articles"
            className="inline-flex items-center px-4 py-2.5 rounded bg-primary hover:bg-primary-dark text-white text-xs font-bold transition-colors shadow-sm"
          >
            <LuFilePen className="w-4 h-4 mr-1.5" />
            <span>Soạn & Quản lý Bài viết</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="-mx-2.5 flex flex-wrap">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="w-1/2 lg:w-1/4 px-2.5 mb-4">
            <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm h-full flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  {kpi.label}
                </div>
                <div
                  className={`w-9 h-9 rounded-md flex items-center justify-center flex-shrink-0 ${kpi.iconBg}`}
                >
                  {kpi.icon}
                </div>
              </div>
              <div className="mt-3">
                <div
                  className={`font-serif text-3xl font-black tabular-nums leading-none ${kpi.accent}`}
                >
                  {kpi.value}
                </div>
                <div className="mt-2 text-[11.5px] text-ink-muted flex items-center">
                  <LuTrendingUp className="w-3.5 h-3.5 text-primary mr-1 flex-shrink-0" />
                  <span className="truncate">{kpi.sub}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1: Traffic Area Chart (8 cols) + Status Donut Chart (4 cols) */}
      <div className="-mx-2.5 flex flex-wrap">
        <div className="w-full lg:w-8/12 px-2.5 mb-5">
          <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm h-full">
            <div className="flex flex-wrap items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-ink">
                  Lưu lượng truy cập Cổng thông tin nội bộ
                </h2>
                <p className="text-[11.5px] text-ink-muted mt-0.5">
                  Biểu đồ lượt truy cập và lượt đọc bài trên mạng LAN Sư đoàn
                </p>
              </div>
              <div className="inline-flex bg-[#F1F5F9] p-0.5 rounded border border-slate-200/80 text-[11px] font-bold mt-2 sm:mt-0">
                <button
                  type="button"
                  onClick={() => setRangeDays(7)}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    rangeDays === 7
                      ? 'bg-white text-primary-dark shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  7 ngày
                </button>
                <button
                  type="button"
                  onClick={() => setRangeDays(14)}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    rangeDays === 14
                      ? 'bg-white text-primary-dark shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  14 ngày
                </button>
              </div>
            </div>

            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trafficData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2596be" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2596be" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="gradVisits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1F5B37" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#1F5B37" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '6px',
                      fontSize: '12px',
                      boxShadow: '0 8px 24px rgba(15,23,42,0.08)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="views"
                    name="Lượt đọc bài"
                    stroke="#2596be"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#gradViews)"
                  />
                  <Area
                    type="monotone"
                    dataKey="visits"
                    name="Phiên truy cập"
                    stroke="#1F5B37"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gradVisits)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Status Donut Chart */}
        <div className="w-full lg:w-4/12 px-2.5 mb-5">
          <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm h-full flex flex-col">
            <h2 className="text-sm font-bold text-ink">
              Phân bổ trạng thái bài viết
            </h2>
            <p className="text-[11.5px] text-ink-muted mt-0.5 mb-2">
              Tỷ lệ quy trình biên tập hiện tại
            </p>

            <div className="relative h-[190px] w-full flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={2}
                  >
                    {statusChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-0 right-0 bottom-0 left-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="font-serif text-2xl font-black text-ink tabular-nums">
                  {visibleArticles.length}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Bài viết
                </span>
              </div>
            </div>

            <div className="mt-auto pt-3 border-t border-slate-100 -mx-1.5 flex flex-wrap text-xs">
              {statusChartData.map((st) => (
                <div
                  key={st.name}
                  className="w-1/2 px-1.5 py-1 flex items-center justify-between"
                >
                  <span className="inline-flex items-center text-ink-muted truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full mr-1.5 flex-shrink-0"
                      style={{ backgroundColor: st.color }}
                    />
                    <span className="truncate">{st.name}</span>
                  </span>
                  <span className="font-bold text-ink tabular-nums ml-1">
                    {st.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Category Bar Chart (7 cols) + Editorial Queue & Resources (5 cols) */}
      <div className="-mx-2.5 flex flex-wrap">
        <div className="w-full lg:w-7/12 px-2.5 mb-5 lg:mb-0">
          <div className="bg-white rounded-md border border-slate-200/80 p-5 shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-ink">
                  Sản lượng bài viết theo Chuyên mục
                </h2>
                <p className="text-[11.5px] text-ink-muted mt-0.5">
                  Tổng hợp số lượng tin bài từ dữ liệu thực tế trong CMS
                </p>
              </div>
              {currentUser.role === 'admin' && (
                <Link
                  to="/cms/categories"
                  className="inline-flex items-center text-xs font-semibold text-primary hover:text-primary-dark"
                >
                  <span>Chuyên mục</span>
                  <LuArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                </Link>
              )}
            </div>

            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={150}
                    tick={{ fontSize: 11.5, fill: '#334155' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="articles"
                    name="Số bài viết"
                    fill="#2596be"
                    radius={[0, 4, 4, 0]}
                    barSize={18}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right: Editorial Queue + Compact Resource Strip */}
        <div className="w-full lg:w-5/12 px-2.5 flex flex-col space-y-5">
          <div className="bg-white rounded-md border border-slate-200/80 shadow-sm overflow-hidden flex-1">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-ink">
                {isContributor
                  ? 'Bài viết Nháp / Chờ duyệt / Trả lại'
                  : 'Hàng đợi bài viết Chờ duyệt'}
              </h2>
              <Link
                to="/cms/articles"
                className="inline-flex items-center text-xs font-semibold text-primary hover:text-primary-dark"
              >
                <span>Xử lý ngay</span>
                <LuArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
              </Link>
            </div>

            {queueArticles.length === 0 ? (
              <div className="p-8 text-center text-xs text-ink-muted">
                Hiện không có bài viết nào đang chờ xử lý.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {queueArticles.map((art) => (
                  <li
                    key={art.id}
                    className="px-5 py-3 flex items-start justify-between hover:bg-page-bg/60 transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="text-[13px] font-semibold text-ink leading-snug line-clamp-2">
                        {art.title}
                      </div>
                      <div className="mt-1 text-[11px] text-ink-muted tabular-nums">
                        {art.author_name} &bull; {formatArticleDateTime(art.updated_at)}
                      </div>
                      {art.status === 'rejected' && art.reject_reason && (
                        <div className="mt-1.5 inline-flex items-center text-[11px] text-[#991B1B] bg-[#FEF2F2] px-2 py-0.5 rounded">
                          <LuCircleX className="w-3.5 h-3.5 mr-1 flex-shrink-0" />
                          <span className="truncate max-w-[260px]">
                            {art.reject_reason}
                          </span>
                        </div>
                      )}
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10.5px] font-bold flex-shrink-0 ${
                        art.status === 'pending'
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : art.status === 'rejected'
                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {art.status === 'pending'
                        ? 'Chờ duyệt'
                        : art.status === 'rejected'
                        ? 'Trả lại'
                        : 'Nháp'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Compact Resource Summary */}
          <div className="bg-white rounded-md border border-slate-200/80 p-4 shadow-sm">
            <div className="-mx-2 flex flex-wrap text-xs">
              <div className="w-1/3 px-2">
                <div className="p-2.5 rounded bg-page-bg text-center">
                  <LuVideo className="w-4 h-4 text-primary mx-auto mb-1" />
                  <div className="font-bold text-ink tabular-nums">
                    {mediaItems.length}
                  </div>
                  <div className="text-[10.5px] text-ink-muted">Đa phương tiện</div>
                </div>
              </div>
              <div className="w-1/3 px-2">
                <div className="p-2.5 rounded bg-page-bg text-center">
                  <LuLink2 className="w-4 h-4 text-primary mx-auto mb-1" />
                  <div className="font-bold text-ink tabular-nums">
                    {internalLinks.length}
                  </div>
                  <div className="text-[10.5px] text-ink-muted">Liên kết LAN</div>
                </div>
              </div>
              <div className="w-1/3 px-2">
                <div className="p-2.5 rounded bg-page-bg text-center">
                  <LuFileText className="w-4 h-4 text-primary mx-auto mb-1" />
                  <div className="font-bold text-ink tabular-nums">
                    {users.length}
                  </div>
                  <div className="text-[10.5px] text-ink-muted">Tài khoản CMS</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
