import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LuArrowRight, LuShield } from "react-icons/lu";
import { SiteSettings } from "../types";
import {
  COMMANDER_PORTRAIT_URI,
  QUAN_HIEU_DATA_URI,
} from "../assets/placeholders";
import { useAppStore } from "../context/AppStoreContext";

interface UnitIntroPageProps {
  settings: SiteSettings;
}

const INTRO_TABS = [
  { slug: "lich-su-su-doan-5", label: "Lịch sử Sư đoàn 5" },
  { slug: "co-cau-to-chuc", label: "Cơ cấu - Tổ chức" },
  { slug: "trung-doan-4", label: "Trung đoàn 4" },
  { slug: "trung-doan-5", label: "Trung đoàn 5" },
  { slug: "trung-doan-271", label: "Trung đoàn 271" },
];

export const UnitIntroPage: React.FC<UnitIntroPageProps> = ({ settings }) => {
  const { slug } = useParams();
  const { unitHistories } = useAppStore();
  const activeSlug = slug || "lich-su-su-doan-5";
  const [logoSrc, setLogoSrc] = useState("/logo-su-doan-5.png");
  const [fallbackIds, setFallbackIds] = useState<Record<number, boolean>>({});

  const isOrgChart = activeSlug === "co-cau-to-chuc";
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
                    ? "bg-primary text-white shadow-sm"
                    : "text-ink-muted hover:bg-page-bg hover:text-primary-dark"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: CƠ CẤU - TỔ CHỨC (Không khung ngoài, ảnh lớn, 2-5-5-... + trực thuộc theo wiki) */}
      {isOrgChart ? (
        <div className="relative overflow-hidden py-2 sm:py-4">
          {/* Hoa văn trống đồng chìm phía sau khối Đảng ủy & Chỉ huy */}
          <img
            src="/login-bg-dongson.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-4 w-[520px] max-w-none opacity-[0.06]"
            style={{ left: "50%", transform: "translateX(-50%)" }}
          />
          {/* Open Editorial Header */}
          <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto mb-8">
            <img
              src={logoSrc}
              onError={() => setLogoSrc(QUAN_HIEU_DATA_URI)}
              alt={settings.unit_name}
              className="w-16 h-16 object-contain mb-3"
            />
            <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">
              {settings.unit_subname}
            </div>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-black text-primary-dark tracking-tight">
              Cơ cấu - Tổ chức {settings.unit_name}
            </h1>
            <div
              className="mt-4 inline-flex items-center px-5 py-2 rounded-full text-white shadow-sm text-[11px] font-bold uppercase tracking-[0.14em]"
              style={{
                background: "linear-gradient(135deg, #0D3546 0%, #16556E 100%)",
              }}
            >
              <span>{org.command_label}</span>
            </div>
          </div>

          {/* Tier 1: 2 Top Commanders (Distinct Warm Gold-Cream Background) */}
          <div className="max-w-3xl mx-auto">
            <div className="-mx-3 flex flex-wrap justify-center">
              {(settings.commanders || []).map((cmd) => (
                <div key={cmd.id} className="w-full sm:w-1/2 px-3 mb-4 sm:mb-0">
                  <Link
                    to={`/thu-truong/${cmd.slug}`}
                    className="group h-full flex flex-col items-center text-center p-6 rounded-xl border border-[#E5D39E] hover:border-primary shadow-sm hover:shadow-md transition-all"
                    style={{
                      background:
                        "linear-gradient(180deg, #FFFDF7 0%, #F9F2DC 100%)",
                    }}
                  >
                    <div className="p-1.5 rounded-xl bg-page-bg/60 border border-slate-200/80 shadow-sm mb-4">
                      <img
                        src={
                          fallbackIds[cmd.id]
                            ? COMMANDER_PORTRAIT_URI
                            : cmd.avatar_url
                        }
                        onError={() =>
                          setFallbackIds((prev) => ({
                            ...prev,
                            [cmd.id]: true,
                          }))
                        }
                        alt={cmd.full_name}
                        className="w-32 h-40 sm:w-36 sm:h-44 rounded-lg object-cover object-top bg-white"
                      />
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary-dark text-[10.5px] font-bold uppercase tracking-wider">
                      {cmd.title}
                    </span>
                    <div className="mt-2.5 font-serif text-[17px] font-bold text-primary-dark group-hover:text-primary leading-snug">
                      {cmd.rank} {cmd.full_name}
                    </div>
                    <div className="mt-4 pt-3 w-full border-t border-slate-100 inline-flex items-center justify-center text-[11.5px] font-semibold text-ink-muted group-hover:text-primary transition-colors">
                      <span>Xem hồ sơ</span>
                      <LuArrowRight className="w-3.5 h-3.5 ml-1.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Top-down Tree Connector */}
          {org.deputies && org.deputies.length > 0 && (
            <>
              <div className="hidden sm:flex flex-col items-center my-4">
                <div className="w-px h-6 bg-slate-300" />
                <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-primary/50" />
                <div className="w-4/5 max-w-4xl h-px bg-slate-300/80" />
                <div className="w-px h-5 bg-slate-300" />
              </div>

              {/* Tier 2+: Deputy Commanders in 5-per-row (2 - 5 - 5 - ...) with Larger Portraits */}
              <div className="-mx-2 flex flex-wrap justify-center mt-5 sm:mt-0">
                {org.deputies.map((dep) => (
                  <div
                    key={dep.id}
                    className="w-full sm:w-1/2 md:w-1/3 lg:w-1/5 px-2 mb-4"
                  >
                    <div
                      className="h-full rounded-xl border border-[#C8DDE6] hover:border-primary/60 hover:shadow-md p-4 shadow-sm transition-all flex flex-col items-center text-center"
                      style={{
                        background:
                          "linear-gradient(180deg, #FFFFFF 0%, #EDF5F8 100%)",
                      }}
                    >
                      <div className="p-1 rounded-lg bg-page-bg/60 border border-slate-200/80 shadow-sm mb-3 flex-shrink-0">
                        {dep.avatar_url ? (
                          <img
                            src={dep.avatar_url}
                            alt={dep.full_name}
                            className="w-24 h-32 object-cover object-top rounded-md bg-white"
                          />
                        ) : (
                          <div className="w-24 h-32 rounded-md bg-page-bg flex items-center justify-center font-serif text-2xl font-bold text-primary-dark">
                            {dep.full_name.split(/\s+/).slice(-1)[0]?.[0] ||
                              "T"}
                          </div>
                        )}
                      </div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-primary/10 text-primary-dark text-[10px] font-bold uppercase tracking-wide leading-snug">
                        {dep.title}
                      </span>
                      <div className="mt-2 font-serif text-[14.5px] font-bold text-primary-dark leading-snug">
                        {dep.rank} {dep.full_name}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Tier 3: Cây phân cấp các đơn vị trực thuộc (Distinct Slate-Blue Canvas Background + Trống đồng) */}
          <div
            className="relative overflow-hidden mt-6 rounded-2xl border border-[#D4E2EA] px-5 sm:px-8 py-7 sm:py-8 shadow-sm"
            style={{
              background: "linear-gradient(180deg, #F2F7FA 0%, #E7EFF4 100%)",
            }}
          >
            <img
              src="/login-bg-dongson.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute -right-20 -bottom-24 w-96 max-w-none opacity-[0.08]"
            />
            {/* Trục nối từ tầng Chỉ huy xuống khối trực thuộc */}
            <div className="hidden sm:flex flex-col items-center">
              <div className="w-px h-7 bg-slate-300" />
              <div className="w-2.5 h-2.5 rounded-full bg-white border-2 border-primary/60" />
              <div className="w-px h-4 bg-slate-300" />
            </div>

            {/* Nút gốc: Các đơn vị trực thuộc Sư đoàn 5 */}
            <div className="flex justify-center mt-4 sm:mt-0">
              <div className="inline-flex items-center px-5 py-2 rounded-xl bg-primary text-white shadow-sm text-xs font-bold uppercase tracking-[0.14em]">
                <span>Các đơn vị trực thuộc Sư đoàn 5</span>
              </div>
            </div>

            {/* Thanh phân nhánh 3 cột trên desktop */}
            <div className="hidden lg:flex flex-col items-center">
              <div className="w-px h-6 bg-slate-300" />
              <div className="w-2/3 h-px bg-slate-300" />
              <div className="w-full -mx-3 flex">
                <div className="w-1/3 px-3 flex justify-center">
                  <div className="w-px h-6 bg-slate-300" />
                </div>
                <div className="w-1/3 px-3 flex justify-center">
                  <div className="w-px h-6 bg-slate-300" />
                </div>
                <div className="w-1/3 px-3 flex justify-center">
                  <div className="w-px h-6 bg-slate-300" />
                </div>
              </div>
            </div>

            {/* 3 Nhánh cây: Trung đoàn - Tiểu đoàn - Đại đội */}
            <div className="-mx-3 flex flex-wrap mt-6 lg:mt-0">
              {/* Nhánh 1: Các Trung đoàn Bộ binh */}
              <div className="w-full lg:w-1/3 px-3 mb-7 lg:mb-0">
                <div className="flex justify-center lg:justify-start">
                  <div className="inline-flex items-center px-4 py-2 rounded-lg bg-white border border-slate-200/90 shadow-sm text-xs font-bold uppercase tracking-wider text-primary-dark">
                    <span>Trung đoàn Bộ binh ({org.regiments.length})</span>
                  </div>
                </div>
                <div className="mt-3 ml-5 pl-5 border-l border-slate-300">
                  {org.regiments.map((reg, idx) => (
                    <div
                      key={reg.id}
                      className={`relative flex items-center ${
                        idx === org.regiments.length - 1 ? "" : "mb-2.5"
                      }`}
                    >
                      <span className="w-5 h-px bg-slate-300 -ml-5 mr-2.5 flex-shrink-0" />
                      <span className="w-2 h-2 rounded-full bg-primary/70 mr-2.5 flex-shrink-0" />
                      <Link
                        to={`/gioi-thieu/${reg.slug}`}
                        className="group flex-1 flex items-center justify-between px-4 py-3 rounded-xl bg-white border border-slate-200/90 hover:border-primary/60 hover:shadow-md shadow-sm transition-all"
                      >
                        <span className="font-serif text-[14.5px] font-bold text-primary-dark group-hover:text-primary">
                          {reg.name}
                        </span>
                        <LuArrowRight className="w-4 h-4 text-ink-muted group-hover:text-primary ml-2 flex-shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nhánh 2: Các Tiểu đoàn trực thuộc */}
              <div className="w-full lg:w-1/3 px-3 mb-7 lg:mb-0">
                <div className="flex justify-center lg:justify-start">
                  <div className="inline-flex items-center px-4 py-2 rounded-lg bg-white border border-slate-200/90 shadow-sm text-xs font-bold uppercase tracking-wider text-primary-dark">
                    <span>
                      Các Tiểu đoàn trực thuộc ({org.battalions.length})
                    </span>
                  </div>
                </div>
                <div className="mt-3 ml-5 pl-5 border-l border-slate-300">
                  {org.battalions.map((bn, idx) => (
                    <div
                      key={bn.id}
                      className={`relative flex items-center ${
                        idx === org.battalions.length - 1 ? "" : "mb-2.5"
                      }`}
                    >
                      <span className="w-5 h-px bg-slate-300 -ml-5 mr-2.5 flex-shrink-0" />
                      <span className="w-2 h-2 rounded-full bg-primary/60 mr-2.5 flex-shrink-0" />
                      <div className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 shadow-sm text-[13.5px] font-semibold text-primary-dark">
                        {bn.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nhánh 3: Các Đại đội trực thuộc */}
              <div className="w-full lg:w-1/3 px-3">
                <div className="flex justify-center lg:justify-start">
                  <div className="inline-flex items-center px-4 py-2 rounded-lg bg-white border border-slate-200/90 shadow-sm text-xs font-bold uppercase tracking-wider text-primary-dark">
                    <span>Các Đại đội trực thuộc ({org.companies.length})</span>
                  </div>
                </div>
                <div className="mt-3 ml-5 pl-5 border-l border-slate-300">
                  {org.companies.map((co, idx) => (
                    <div
                      key={co.id}
                      className={`relative flex items-center ${
                        idx === org.companies.length - 1 ? "" : "mb-2.5"
                      }`}
                    >
                      <span className="w-5 h-px bg-slate-300 -ml-5 mr-2.5 flex-shrink-0" />
                      <span className="w-2 h-2 rounded-full bg-primary/60 mr-2.5 flex-shrink-0" />
                      <div className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 shadow-sm text-[13.5px] font-semibold text-primary-dark">
                        {co.name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* VIEW 2: LỊCH SỬ TRUYỀN THỐNG (SƯ ĐOÀN 5 & CÁC TRUNG ĐOÀN) */
        <div className="space-y-7">
          {/* Heritage Hero Banner */}
          <section
            className="relative rounded-md overflow-hidden shadow-md text-white"
            style={{
              background:
                "linear-gradient(145deg, #8F1D1D 0%, #6B1212 56%, #490A0A 100%)",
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
                  <div
                    key={st.label}
                    className="w-full sm:w-1/3 px-2.5 mb-3 sm:mb-0"
                  >
                    <div className="rounded-md bg-black/20 border border-white/10 px-4 py-3.5">
                      <div className="font-serif text-xl sm:text-2xl font-black text-accent tabular-nums">
                        {st.value}
                      </div>
                      <div className="mt-0.5 text-xs text-white/85">
                        {st.label}
                      </div>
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
                      isReversed ? "md:flex-row-reverse" : ""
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
                <figure
                  key={idx}
                  className="w-full sm:w-1/3 px-2.5 mb-4 sm:mb-0"
                >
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
                "linear-gradient(145deg, #FFFDF8 0%, #FDF4E3 55%, #F8E8CB 100%)",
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

              <div className="flex flex-col">
                {unit.highlights.map((hl, idx) => (
                  <div
                    key={idx}
                    className="mb-2.5 last:mb-0 flex items-center px-4 py-3 rounded-md bg-white/95 border border-[#E6CEA5] shadow-sm"
                  >
                    <span className="w-8 h-8 rounded bg-[#8B1A1A] text-[#F6E05E] font-serif text-xs font-black flex items-center justify-center mr-3.5 flex-shrink-0 tabular-nums shadow-sm">
                      0{idx + 1}
                    </span>
                    <p className="text-[14px] font-semibold text-black leading-snug">
                      {hl}
                    </p>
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
