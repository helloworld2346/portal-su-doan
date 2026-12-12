import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { SiteSettings } from "../types";
import { COMMANDER_PORTRAIT_URI } from "../assets/placeholders";

interface CommanderDetailPageProps {
  settings: SiteSettings;
}

export const CommanderDetailPage: React.FC<CommanderDetailPageProps> = ({
  settings,
}) => {
  const { slug } = useParams();
  const [fallbackIds, setFallbackIds] = useState<Record<number, boolean>>({});

  const commanders = settings.commanders || [];
  const profile =
    commanders.find((c) => c.slug === slug) || commanders[0] || null;

  if (!profile) {
    return null;
  }

  const avatarSrc = fallbackIds[profile.id]
    ? COMMANDER_PORTRAIT_URI
    : profile.avatar_url;

  return (
    <div className="max-w-[1060px] mx-auto">
      {/* Top Navigation & Commander Switcher (clean typography, zero cluttered icons) */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-ink-muted mb-3 sm:mb-0">
          <Link to="/" className="hover:text-primary-dark transition-colors">
            Trang chủ
          </Link>
          <span className="mx-2 text-ink-muted/50">/</span>
          <span>Thủ trưởng {settings.unit_name}</span>
          <span className="mx-2 text-ink-muted/50">/</span>
          <span className="font-semibold text-ink">{profile.full_name}</span>
        </div>

        {commanders.length > 1 && (
          <div className="inline-flex items-center p-1 rounded bg-[#F5E8D3] border border-[#E2CAA6] shadow-inner">
            {commanders.map((item) => {
              const active = item.slug === profile.slug;
              return (
                <Link
                  key={item.id}
                  to={`/thu-truong/${item.slug}`}
                  className={`px-4 py-1.5 rounded-md text-xs font-bold tracking-wide transition-all ${
                    active
                      ? "bg-[#8B1A1A] text-[#FFF9EE] shadow-sm"
                      : "text-[#6B441F] hover:text-[#8B1A1A]"
                  }`}
                >
                  {item.title}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Executive Profile Canvas harmonized with Dong Son Drum artwork */}
      <article
        className="relative rounded-md overflow-hidden shadow-md border border-[#E8D5B7]"
        style={{
          background:
            "linear-gradient(145deg, #FFFDF9 0%, #FDF6EA 52%, #F9ECD6 100%)",
        }}
      >
        {/* Subtle Dong Son Drum Watermarks (Top-Right large + Bottom-Left smaller) */}
        <img
          src="/login-bg-dongson.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-24 -right-24 w-[560px] max-w-none opacity-[0.16]"
        />
        <img
          src="/login-bg-dongson.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute -bottom-24 -left-24 w-[320px] max-w-none opacity-[0.13]"
        />

        <div className="relative z-10 p-7 sm:p-10 lg:p-12">
          {/* Upper Hero: Portrait + Identity */}
          <div className="flex flex-col md:flex-row items-center md:items-end pb-8 border-b border-[#DFC7A2]/80">
            {/* Portrait Frame */}
            <div className="w-44 sm:w-52 flex-shrink-0 md:mr-9 mb-6 md:mb-0">
              <div className="rounded-md overflow-hidden shadow-xl border-2 border-[#D49B54]/60 bg-white p-1">
                <div className="ratio-3-4 rounded overflow-hidden">
                  <img
                    src={avatarSrc}
                    onError={() =>
                      setFallbackIds((prev) => ({
                        ...prev,
                        [profile.id]: true,
                      }))
                    }
                    alt={profile.full_name}
                    className="ratio-inner object-top"
                  />
                </div>
              </div>
            </div>

            {/* Official Title & Name */}
            <div className="flex-1 text-center md:text-left">
              <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9A6329]">
                {settings.unit_name} • {settings.unit_subname}
              </div>

              <div className="mt-3 text-base sm:text-lg font-semibold text-[#5C3A1B]">
                {profile.rank}
              </div>

              <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#134E63] leading-tight">
                {profile.full_name}
              </h1>

              <div className="mt-4 inline-block px-4 py-1.5 rounded bg-[#9E1C1C] text-[#FFF9EE] text-xs font-bold uppercase tracking-widest shadow-sm">
                {profile.title}
              </div>

              <div className="mt-5 h-[2px] w-20 bg-[#D49B54] mx-auto md:mx-0" />
            </div>
          </div>

          {/* Lower Structured Information Panel (high-contrast pearl glass over watermark) */}
          <div className="mt-8 bg-white/85 rounded-md border border-[#E7D4B6]/90 p-6 sm:p-8 shadow-sm">
            {/* 4-Column Personal Metadata Row */}
            <div className="-mx-3 flex flex-wrap pb-6 mb-7 border-b border-[#EADBC2]">
              <div className="w-1/2 lg:w-1/4 px-3 mb-4 lg:mb-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A6329] mb-1">
                  Họ và tên
                </div>
                <div className="text-[15px] font-bold text-[#1A242F]">
                  {profile.full_name}
                </div>
              </div>

              <div className="w-1/2 lg:w-1/4 px-3 mb-4 lg:mb-0 lg:border-l lg:border-[#EADBC2]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A6329] mb-1">
                  Năm sinh
                </div>
                <div className="text-[15px] font-bold text-[#1A242F] tabular-nums">
                  {profile.birth_year}
                </div>
              </div>

              <div className="w-1/2 lg:w-1/4 px-3 lg:border-l lg:border-[#EADBC2]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A6329] mb-1">
                  Quê quán
                </div>
                <div className="text-[15px] font-semibold text-[#1A242F]">
                  {profile.hometown}
                </div>
              </div>

              <div className="w-1/2 lg:w-1/4 px-3 lg:border-l lg:border-[#EADBC2]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A6329] mb-1">
                  Dân tộc
                </div>
                <div className="text-[15px] font-semibold text-[#1A242F]">
                  {profile.ethnicity}
                </div>
              </div>
            </div>

            {/* 2-Column Positions & Awards */}
            <div className="-mx-4 flex flex-wrap">
              {/* Left: Positions */}
              <div className="w-full lg:w-5/12 px-4 mb-7 lg:mb-0">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#134E63] pb-2 mb-3.5 border-b-2 border-[#D49B54]/60 inline-block">
                  Chức vụ đảm nhiệm
                </h2>
                <ul className="space-y-2.5">
                  {profile.positions.map((pos, idx) => (
                    <li
                      key={idx}
                      className="flex items-start text-[14.5px] font-semibold text-[#1A242F] leading-relaxed"
                    >
                      <span className="inline-block w-2 h-[2px] bg-[#9E1C1C] mt-2.5 mr-3 flex-shrink-0" />
                      <span>{pos}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right: Awards */}
              <div className="w-full lg:w-7/12 px-4 lg:border-l lg:border-[#EADBC2]">
                <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#134E63] pb-2 mb-3.5 border-b-2 border-[#D49B54]/60 inline-block">
                  Khen thưởng tiêu biểu
                </h2>
                <ul className="space-y-2.5">
                  {profile.awards.map((award, idx) => (
                    <li
                      key={idx}
                      className="flex items-start text-[14px] text-[#2C3640] leading-relaxed"
                    >
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C98A3A] mt-2 mr-3 flex-shrink-0" />
                      <span>{award}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-7 flex items-center justify-between text-xs">
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2 rounded-md font-semibold bg-[#134E63] text-[#FFF9EE] hover:bg-[#186885] transition-colors shadow-sm"
            >
              &larr; Quay lại Trang chủ
            </Link>
            <span className="text-[#7A542B] font-medium">
              Phòng Chính trị {settings.unit_name}
            </span>
          </div>
        </div>
      </article>
    </div>
  );
};
