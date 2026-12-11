import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CommanderProfile, SiteSettings } from '../../types';
import { COMMANDER_PORTRAIT_URI } from '../../assets/placeholders';

interface CommanderBoxProps {
  settings: SiteSettings;
}

export const CommanderBox: React.FC<CommanderBoxProps> = ({ settings }) => {
  const commanders = settings.commanders || [];
  const [fallbackIds, setFallbackIds] = useState<Record<number, boolean>>({});

  const getAvatarSrc = (profile: CommanderProfile) =>
    fallbackIds[profile.id] ? COMMANDER_PORTRAIT_URI : profile.avatar_url;

  return (
    <section aria-label="Thủ trưởng Sư đoàn">
      {/* Clean Section Heading (no redundant icons) */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[13.5px] font-bold uppercase tracking-wider text-ink">
          Thủ trưởng {settings.unit_name}
        </h2>
        <span className="h-[2px] flex-1 ml-3 bg-border-subtle/80 rounded-full" />
      </div>

      {/* 2 Separate Vertical Executive Profile Cards (Crimson & Dong Son Bronze Drum) */}
      <div className="flex flex-col">
        {commanders.map((profile) => (
          <Link
            key={profile.id}
            to={`/thu-truong/${profile.slug}`}
            style={{
              background:
                'linear-gradient(160deg, #8F1D1D 0%, #6D1212 58%, #4E0B0B 100%)',
            }}
            className="group relative block w-full rounded-xl shadow-sm hover:shadow-lg overflow-hidden px-4 py-7 mb-3.5 last:mb-0 text-center text-white border border-[#B8863B]/40 transition-all duration-200 hover:-translate-y-0.5"
          >
            {/* Centered Dong Son Drum Watermark behind Portrait */}
            <img
              src="/login-bg-dongson.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute top-1/2 left-1/2 w-72 max-w-none opacity-[0.26] transition-transform duration-500 group-hover:scale-105"
              style={{ transform: 'translate(-50%, -50%)' }}
            />

            <div className="relative z-10 flex flex-col items-center">
              {/* Role Title (larger, authoritative) */}
              <div className="text-[13.5px] font-extrabold uppercase tracking-[0.12em] text-[#F6E05E] leading-snug">
                {profile.title}
              </div>
              <div className="w-12 h-[1.5px] bg-[#F6E05E]/60 mt-1.5 mb-3.5" />

              {/* Vertical Centered Portrait */}
              <div className="w-[96px] h-[96px] rounded-full p-1 bg-[#F6E05E]/80 shadow-xl mb-3.5 transition-transform duration-300 group-hover:scale-105">
                <img
                  src={getAvatarSrc(profile)}
                  onError={() =>
                    setFallbackIds((prev) => ({ ...prev, [profile.id]: true }))
                  }
                  alt={profile.full_name}
                  className="w-full h-full rounded-full object-cover object-top bg-[#4E0B0B]"
                />
              </div>

              {/* Rank & Full Name */}
              <div className="text-[11px] font-medium text-white/80 tracking-wide">
                {profile.rank}
              </div>
              <div className="mt-0.5 font-serif text-[16px] font-bold text-white group-hover:text-[#F6E05E] leading-snug transition-colors">
                {profile.full_name}
              </div>

              {/* Subtle Action Pill */}
              <div className="mt-3 inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 text-white/90 group-hover:bg-[#F6E05E] group-hover:text-[#4E0B0B] transition-colors">
                Xem tiểu sử &rarr;
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
