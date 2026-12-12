import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LuArrowRight } from 'react-icons/lu';
import { SiteSettings } from '../types';
import { COMMANDER_PORTRAIT_URI, QUAN_HIEU_DATA_URI } from '../assets/placeholders';
import { useAppStore } from '../context/AppStoreContext';

interface UnitIntroPageProps {
  settings: SiteSettings;
}

const INTRO_TABS = [
  { slug: 'lich-su-su-doan-5', label: 'Lịch sử Sư đoàn 5' },
  { slug: 'co-cau-to-chuc', label: 'Cơ cấu - Tổ chức' },
  { slug: 'trung-doan-4', label: 'Trung đoàn 4' },
  { slug: 'trung-doan-5', label: 'Trung đoàn 5' },
  { slug: 'trung-doan-271', label: 'Trung đoàn 271' },
];

export const UnitIntroPage: React.FC<UnitIntroPageProps> = ({ settings }) => {
  const { slug } = useParams();
  const { unitHistories } = useAppStore();
  const activeSlug = slug || 'lich-su-su-doan-5';
  const [logoSrc, setLogoSrc] = useState('/logo-su-doan-5.png');
  const [fallbackIds, setFallbackIds] = useState<Record<number, boolean>>({});

  const isOrgChart = activeSlug === 'co-cau-to-chuc';
  const org = settings.org_structure;
  const unit =
    unitHistories.find((u) => u.slug === activeSlug) || unitHistories[0];

  const activeTabLabel =
    INTRO_TABS.find((t) => t.slug === activeSlug)?.label || unit.short_label;

  return (
    <div>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-ink-muted">
        <Link to="/" className="hover:text-primary-dark transition-colors">
          Trang chủ
        </Link>
        <span className="mx-2 text-ink-muted/50">/</span>
        <span>Giới thiệu</span>
        <span className="mx-2 text-ink-muted/50">/</span>
        <span className="font-semibold text-ink">{activeTabLabel}</span>
      </nav>

      {/* Top Horizontal Sub-Navigation Tabs (5 tabs including Cơ cấu - Tổ chức) */}
      <div className="mb-6 bg-white rounded-md border border-border-subtle/85 shadow-sm p-1.5 overflow-x-auto">
        <div className="flex items-center min-w-max">
          {INTRO_TABS.map((tab) => {
            const selected = tab.slug === activeSlug;
            return (
              <Link
                key={tab.slug}
                to={`/gioi-thieu/${tab.slug}`}
                className={`px-4 py-2.5 rounded text-[13px] font-bold transition-colors mr-1 last:mr-0 ${
                  selected
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-ink-muted hover:bg-page-bg hover:text-primary-dark'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: CƠ CẤU - TỔ CHỨC */}
      {isOrgChart ? (
        <div className="space-y-6">
          {/* Org Chart Hero */}
          <section
            className="relative rounded-md overflow-hidden shadow-md px-6 sm:px-10 py-8 text-white"
            style={{
              background:
                'linear-gradient(150deg, #0D3546 0%, #16556E 55%, #1E7596 100%)',
            }}
          >
            <img
              src="/login-bg-dongson.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-20 -bottom-28 w-80 max-w-none opacity-[0.14]"
            />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center">
              <img
                src={logoSrc}
                onError={() => setLogoSrc(QUAN_HIEU_DATA_URI)}
                alt={settings.unit_name}
                className="w-16 h-16 object-contain mr-5 mb-4 sm:mb-0 flex-shrink-0"
              />
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
                  {settings.unit_subname}
                </div>
                <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-black text-white">
                  Cơ cấu tổ chức {settings.unit_name}
                </h1>
                <p className="mt-1.5 text-sm text-white/85 max-w-2xl">
                  Hệ thống lãnh đạo, chỉ huy, các cơ quan tham mưu và đơn vị trực thuộc bảo đảm sức mạnh chiến đấu tổng hợp của Sư đoàn.
                </p>
              </div>
            </div>
          </section>

          {/* Visual Hierarchical Org Chart */}
          <section className="bg-white rounded-md border border-border-subtle/85 shadow-sm p-6 sm:p-8">
            {/* Level 1: Đảng ủy & Chỉ huy Sư đoàn 5 (dynamic from settings.org_structure) */}
            <div className="text-center mb-2">
              <span className="inline-block px-5 py-1.5 rounded bg-[#8B1A1A] text-[#FFF9EE] text-xs font-bold uppercase tracking-widest shadow-sm">
                {org.command_label}
              </span>
            </div>

            <div className="w-[2px] h-6 bg-border-subtle mx-auto" />

            {/* 2 Top Commanders */}
            <div className="max-w-3xl mx-auto">
              <div className="-mx-2.5 flex flex-wrap justify-center">
                {(settings.commanders || []).map((cmd) => (
                  <div key={cmd.id} className="w-full sm:w-1/2 px-2.5 mb-4 sm:mb-0">
                    <Link
                      to={`/thu-truong/${cmd.slug}`}
                      className="group flex items-center p-4 rounded-md bg-[#FDF8F0] border border-[#E5CFAF] hover:border-[#8B1A1A] shadow-sm transition-all"
                    >
                      <div className="w-16 h-16 rounded-full p-0.5 bg-[#D49B54] flex-shrink-0 mr-3.5 overflow-hidden">
                        <img
                          src={
                            fallbackIds[cmd.id]
                              ? COMMANDER_PORTRAIT_URI
                              : cmd.avatar_url
                          }
                          onError={() =>
                            setFallbackIds((prev) => ({ ...prev, [cmd.id]: true }))
                          }
                          alt={cmd.full_name}
                          className="w-full h-full rounded-full object-cover object-top bg-[#4E0B0B]"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#8B1A1A]">
                          {cmd.title}
                        </div>
                        <div className="font-serif text-[15.5px] font-bold text-black group-hover:text-primary-dark leading-snug mt-0.5">
                          {cmd.rank} {cmd.full_name}
                        </div>
                        <div className="mt-1 text-[11px] font-semibold text-primary-dark">
                          Xem hồ sơ &rarr;
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-[2px] h-6 bg-border-subtle mx-auto mt-2" />

            {/* Deputy Commanders Tier (Dynamic — editable by CMS roles) */}
            <div className="text-center mb-3.5">
              <span className="inline-block px-3.5 py-1 rounded bg-[#FDF3E3] border border-[#E2C69B] text-[#7A4414] text-[11px] font-bold uppercase tracking-wider">
                Các Phó Thủ trưởng {settings.unit_name}
              </span>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="-mx-2.5 flex flex-wrap justify-center">
                {org.deputies.map((dep) => (
                  <div
                    key={dep.id}
                    className="w-full md:w-1/3 px-2.5 mb-3 md:mb-0"
                  >
                    <div className="h-full rounded-md bg-white border border-[#E5D3B8] hover:border-[#C98A3A] p-4 text-center shadow-sm transition-colors flex flex-col items-center">
                      {dep.avatar_url ? (
                        <img
                          src={dep.avatar_url}
                          alt={dep.full_name}
                          className="w-20 h-24 object-cover object-top rounded border border-[#E5D3B8] mb-3 shadow-sm"
                        />
                      ) : (
                        <div className="w-20 h-24 rounded bg-[#FDF6EC] border border-[#E5D3B8] mb-3 flex items-center justify-center font-serif text-lg font-black text-[#8B1A1A]">
                          {dep.full_name.split(/\s+/).slice(-1)[0]?.[0] || 'T'}
                        </div>
                      )}
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#8B1A1A]">
                        {dep.title}
                      </div>
                      <div className="mt-1 font-serif text-[15px] font-bold text-black leading-snug">
                        {dep.rank} {dep.full_name}
                      </div>
                      <div className="mt-1.5 text-[11.5px] text-ink-muted leading-snug">
                        {dep.unit_note}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-[2px] h-8 bg-border-subtle mx-auto mt-2" />

            {/* Level 2: Khối 3 Cơ quan Sư đoàn */}
            <div className="text-center mb-4">
              <span className="inline-block px-4 py-1.5 rounded bg-primary-dark text-white text-xs font-bold uppercase tracking-wider">
                Khối Cơ quan Sư đoàn
              </span>
            </div>

            <div className="-mx-2.5 flex flex-wrap">
              {org.agencies.map((agency) => (
                <div
                  key={agency.id}
                  className="w-full md:w-1/3 px-2.5 mb-4 md:mb-0"
                >
                  <div className="h-full rounded-md bg-page-bg border border-border-subtle/80 p-5">
                    <h3 className="font-serif text-[16px] font-bold text-primary-dark mb-2">
                      {agency.name}
                    </h3>
                    <p className="text-[13px] text-ink-muted leading-relaxed">
                      {agency.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="w-[2px] h-8 bg-border-subtle mx-auto mt-2" />

            {/* Level 3: Các Trung đoàn chủ lực */}
            <div className="text-center mb-4">
              <span className="inline-block px-4 py-1.5 rounded bg-primary text-white text-xs font-bold uppercase tracking-wider">
                Các Trung đoàn Bộ binh trực thuộc
              </span>
            </div>

            <div className="-mx-2.5 flex flex-wrap mb-8">
              {org.regiments.map((reg) => (
                <div
                  key={reg.id}
                  className="w-full md:w-1/3 px-2.5 mb-4 md:mb-0"
                >
                  <Link
                    to={`/gioi-thieu/${reg.slug}`}
                    className="group block h-full rounded-md bg-white border border-border-subtle hover:border-primary shadow-sm p-5 transition-all"
                  >
                    <div className="flex items-start">
                      {reg.logo_url && (
                        <img
                          src={reg.logo_url}
                          alt={reg.name}
                          className="w-11 h-11 object-contain mr-3.5 flex-shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-serif text-[16px] font-bold text-black group-hover:text-primary-dark transition-colors">
                          {reg.name}
                        </div>
                        <p className="mt-1.5 text-xs text-ink-muted">{reg.note}</p>
                      </div>
                    </div>
                    <div className="mt-3 inline-flex items-center text-xs font-semibold text-primary-dark group-hover:text-primary">
                      <span>Xem truyền thống đơn vị</span>
                      <LuArrowRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </Link>
                </div>
              ))}
            </div>

            {/* Level 4: Upgraded Battalions & Companies Showcase (Dynamic — editable by CMS roles) */}
            <div className="-mx-3 flex flex-wrap items-stretch">
              {/* Tiểu đoàn binh chủng & bảo đảm trực thuộc (7/12) */}
              <div className="w-full lg:w-7/12 px-3 mb-6 lg:mb-0 flex flex-col">
                <div className="h-full rounded-md border border-border-subtle overflow-hidden bg-white shadow-sm flex flex-col">
                  <div className="px-5 py-3.5 bg-primary-dark text-white flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                      Các Tiểu đoàn binh chủng &amp; bảo đảm trực thuộc
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-bold text-accent tabular-nums">
                      0{org.battalions.length} đơn vị
                    </span>
                  </div>

                  <div className="p-4 flex-1 bg-page-bg/40">
                    <div className="-mx-2 flex flex-wrap">
                      {org.battalions.map((bn) => (
                        <div key={bn.id} className="w-full sm:w-1/2 px-2 mb-3">
                          <div className="h-full flex items-center p-3 rounded bg-white border border-border-subtle/90 hover:border-primary shadow-sm transition-colors">
                            {bn.logo_url ? (
                              <img
                                src={bn.logo_url}
                                alt={bn.name}
                                className="w-10 h-10 object-contain rounded border border-border-subtle/70 bg-page-bg p-0.5 mr-3 flex-shrink-0"
                              />
                            ) : (
                              <span className="w-10 h-10 rounded bg-primary text-white font-mono text-xs font-extrabold uppercase flex items-center justify-center mr-3 flex-shrink-0">
                                {bn.code}
                              </span>
                            )}
                            <div className="min-w-0">
                              <div className="text-[13px] font-bold text-black leading-snug">
                                {bn.name}
                              </div>
                              <div className="text-[11px] text-ink-muted mt-0.5 truncate">
                                {bn.specialty}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Đại đội trực thuộc (5/12) */}
              <div className="w-full lg:w-5/12 px-3 flex flex-col">
                <div className="h-full rounded-md border border-border-subtle overflow-hidden bg-white shadow-sm flex flex-col">
                  <div
                    className="px-5 py-3.5 text-white flex items-center justify-between"
                    style={{
                      background: 'linear-gradient(135deg, #174429 0%, #1F5B37 100%)',
                    }}
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                      Các Đại đội trực thuộc
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-bold text-accent tabular-nums">
                      0{org.companies.length} đơn vị
                    </span>
                  </div>

                  <div className="p-4 flex-1 bg-page-bg/40 space-y-2.5">
                    {org.companies.map((co) => (
                      <div
                        key={co.id}
                        className="flex items-center p-3 rounded bg-white border border-border-subtle/90 hover:border-[#1F5B37] shadow-sm transition-colors"
                      >
                        {co.logo_url ? (
                          <img
                            src={co.logo_url}
                            alt={co.name}
                            className="w-10 h-10 object-contain rounded border border-border-subtle/70 bg-page-bg p-0.5 mr-3 flex-shrink-0"
                          />
                        ) : (
                          <span className="w-10 h-10 rounded bg-[#1F5B37] text-accent font-mono text-xs font-extrabold uppercase flex items-center justify-center mr-3 flex-shrink-0">
                            {co.code}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-black leading-snug">
                            {co.name}
                          </div>
                          <div className="text-[11px] text-ink-muted mt-0.5 truncate">
                            {co.specialty}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* VIEW 2: LỊCH SỬ TRUYỀN THỐNG (SƯ ĐOÀN 5 & CÁC TRUNG ĐOÀN) */
        <div className="space-y-7">
          {/* Heritage Hero Banner */}
          <section
            className="relative rounded-md overflow-hidden shadow-md text-white"
            style={{
              background:
                'linear-gradient(145deg, #8F1D1D 0%, #6B1212 56%, #490A0A 100%)',
            }}
          >
            <img
              src="/login-bg-dongson.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-24 -top-20 w-[480px] max-w-none opacity-[0.18]"
            />

            <div className="relative z-10 p-7 sm:p-10">
              <div className="-mx-4 flex flex-wrap lg:flex-nowrap items-center">
                <div className="w-full lg:w-7/12 px-4 mb-6 lg:mb-0">
                  <div className="inline-block px-3 py-1 rounded bg-white/15 border border-white/20 text-[11px] font-bold uppercase tracking-widest text-accent mb-3">
                    Ngày truyền thống: {unit.founded_date} • {unit.honor_badge}
                  </div>
                  <h1 className="font-serif text-2xl sm:text-4xl font-black text-white leading-tight">
                    {unit.name}
                  </h1>
                  <p className="mt-3 text-sm sm:text-[15px] italic font-medium text-accent leading-relaxed">
                    &ldquo;{unit.tradition}&rdquo;
                  </p>
                  <p className="mt-4 text-sm text-white/90 leading-relaxed">
                    {unit.summary}
                  </p>
                </div>

                <div className="w-full lg:w-5/12 px-4">
                  <div className="rounded-md overflow-hidden shadow-2xl border-2 border-accent/50 bg-black/20">
                    <div className="ratio-16-9">
                      <img
                        src={unit.hero_image}
                        alt={unit.name}
                        className="ratio-inner"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Key Stats Row */}
              <div className="-mx-2.5 flex flex-wrap mt-7 pt-6 border-t border-white/15">
                {unit.stats.map((st) => (
                  <div key={st.label} className="w-full sm:w-1/3 px-2.5 mb-3 sm:mb-0">
                    <div className="rounded-md bg-black/20 border border-white/10 px-4 py-3.5">
                      <div className="font-serif text-xl sm:text-2xl font-black text-accent tabular-nums">
                        {st.value}
                      </div>
                      <div className="mt-0.5 text-xs text-white/85">{st.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Visual Alternating Historical Timeline */}
          <section className="bg-white rounded-md border border-border-subtle/85 shadow-sm p-6 sm:p-9">
            <div className="text-center max-w-2xl mx-auto mb-9">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                Chặng đường lịch sử
              </div>
              <h2 className="mt-1 font-serif text-2xl font-black text-black">
                Các mốc son tiêu biểu
              </h2>
            </div>

            <div className="space-y-8">
              {unit.timeline.map((milestone, idx) => {
                const isReversed = idx % 2 === 1;
                return (
                  <div
                    key={milestone.period}
                    className={`-mx-4 flex flex-wrap md:flex-nowrap items-center pb-8 border-b border-border-subtle/70 last:border-b-0 last:pb-0 ${
                      isReversed ? 'md:flex-row-reverse' : ''
                    }`}
                  >
                    {/* Milestone Image (5/12) */}
                    <div className="w-full md:w-5/12 px-4 mb-4 md:mb-0">
                      <figure className="rounded-md overflow-hidden border border-border-subtle/80 shadow-sm bg-page-bg">
                        <div className="ratio-16-9">
                          <img
                            src={milestone.image_url}
                            alt={milestone.title}
                            className="ratio-inner"
                          />
                        </div>
                        <figcaption className="px-3.5 py-2 text-[11.5px] italic text-ink-muted">
                          {milestone.caption}
                        </figcaption>
                      </figure>
                    </div>

                    {/* Milestone Content (7/12) */}
                    <div className="w-full md:w-7/12 px-4">
                      <span className="inline-block px-3.5 py-1 rounded-md bg-primary text-white font-serif text-sm font-black tracking-wide tabular-nums mb-3">
                        {milestone.period}
                      </span>
                      <h3 className="font-serif text-xl font-bold text-black leading-snug">
                        {milestone.title}
                      </h3>
                      <p className="mt-2.5 text-[14.5px] text-ink-muted leading-relaxed">
                        {milestone.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Historical Photo Gallery */}
          <section className="bg-white rounded-md border border-border-subtle/85 shadow-sm p-6 sm:p-8">
            <div className="mb-5 border-b-2 border-border-subtle">
              <h2 className="inline-block font-serif text-xl font-black uppercase tracking-wide text-primary-dark pb-2.5 border-b-[3px] border-primary -mb-[2px]">
                Hình ảnh tư liệu tiêu biểu
              </h2>
            </div>

            <div className="-mx-2.5 flex flex-wrap">
              {unit.gallery.map((photo, idx) => (
                <figure key={idx} className="w-full sm:w-1/3 px-2.5 mb-4 sm:mb-0">
                  <div className="rounded overflow-hidden border border-border-subtle/70 shadow-sm">
                    <div className="ratio-16-9">
                      <img
                        src={photo.image_url}
                        alt={photo.caption}
                        className="ratio-inner"
                      />
                    </div>
                  </div>
                  <figcaption className="mt-2 text-xs text-ink-muted leading-snug">
                    {photo.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          {/* Distinct Honor Roll Showcase: Phần thưởng & Dấu ấn tiêu biểu */}
          <section
            className="relative rounded-md overflow-hidden border border-[#DFC191] shadow-sm p-6 sm:p-9"
            style={{
              background:
                'linear-gradient(145deg, #FFFDF8 0%, #FDF4E3 55%, #F8E8CB 100%)',
            }}
          >
            <img
              src="/login-bg-dongson.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-20 -bottom-24 w-80 max-w-none opacity-[0.14]"
            />

            <div className="relative z-10">
              <div className="mb-6 pb-4 border-b border-[#DFC191]/80 flex flex-col sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9A6329]">
                    Bảng vàng truyền thống
                  </div>
                  <h2 className="mt-1 font-serif text-2xl font-black uppercase text-[#8B1A1A]">
                    Phần thưởng &amp; Dấu ấn tiêu biểu
                  </h2>
                </div>
                <span className="mt-2 sm:mt-0 inline-block px-3 py-1 rounded bg-[#8B1A1A] text-[#FFF9EE] text-[11px] font-bold uppercase tracking-wider">
                  {unit.honor_badge}
                </span>
              </div>

              <div className="-mx-2.5 flex flex-wrap">
                {unit.highlights.map((hl, idx) => (
                  <div
                    key={idx}
                    className="w-full md:w-1/2 px-2.5 mb-4"
                  >
                    <div className="h-full flex items-start p-4 rounded-md bg-white/90 border border-[#E6CEA5] shadow-sm">
                      <span className="w-9 h-9 rounded bg-[#8B1A1A] text-[#F6E05E] font-serif text-sm font-black flex items-center justify-center mr-3.5 flex-shrink-0 tabular-nums shadow-sm">
                        0{idx + 1}
                      </span>
                      <p className="text-[14px] font-semibold text-black leading-relaxed">
                        {hl}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
