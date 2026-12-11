import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { SiteSettings } from '../types';
import { MOCK_UNIT_INTROS } from '../data/mockPortalPages';

interface UnitIntroPageProps {
  settings: SiteSettings;
}

export const UnitIntroPage: React.FC<UnitIntroPageProps> = ({ settings }) => {
  const { slug } = useParams();
  const unit =
    MOCK_UNIT_INTROS.find((u) => u.slug === slug) || MOCK_UNIT_INTROS[0];

  return (
    <div>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 text-xs text-ink-muted">
        <Link to="/" className="hover:text-primary-dark transition-colors">
          Trang chủ
        </Link>
        <span className="mx-2 text-ink-muted/50">/</span>
        <span>Giới thiệu</span>
        <span className="mx-2 text-ink-muted/50">/</span>
        <span className="font-semibold text-ink">{unit.short_label}</span>
      </nav>

      <div className="-mx-2.5 flex flex-wrap lg:flex-nowrap items-start">
        {/* Left Unit Navigation (3/12) */}
        <aside className="w-full lg:w-3/12 px-2.5 mb-5 lg:mb-0">
          <div className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3.5 border-b border-border-subtle/80 text-xs font-bold uppercase tracking-wider text-primary-dark">
              Các đơn vị trực thuộc
            </div>
            <ul className="p-2">
              {MOCK_UNIT_INTROS.map((item) => {
                const active = item.slug === unit.slug;
                return (
                  <li key={item.slug} className="mb-1 last:mb-0">
                    <Link
                      to={`/gioi-thieu/${item.slug}`}
                      className={`block px-3.5 py-2.5 rounded-lg text-[13.5px] transition-colors ${
                        active
                          ? 'bg-primary text-white font-semibold shadow-sm'
                          : 'text-ink hover:bg-page-bg hover:text-primary-dark font-medium'
                      }`}
                    >
                      {item.short_label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>

        {/* Right Detailed History & Tradition Content (9/12) */}
        <div className="w-full lg:w-9/12 px-2.5">
          <article className="bg-card-bg border border-border-subtle/90 rounded-xl shadow-sm overflow-hidden">
            {/* Unit Banner Header */}
            <div className="commander-gradient px-6 sm:px-8 py-6 text-white">
              <div className="text-[11px] font-bold uppercase tracking-widest text-accent">
                {settings.unit_subname} • Ngày thành lập: {unit.founded_date}
              </div>
              <h1 className="mt-1.5 font-serif text-2xl sm:text-3xl font-black text-white leading-snug">
                {unit.name}
              </h1>
              <p className="mt-2 text-xs sm:text-sm italic text-accent/95">
                Truyền thống: &ldquo;{unit.tradition}&rdquo;
              </p>
            </div>

            <div className="p-6 sm:p-8">
              <p className="text-[15px] font-semibold text-ink leading-relaxed mb-6">
                {unit.summary}
              </p>

              {/* Key Highlights */}
              <div className="bg-page-bg border border-border-subtle/80 rounded-xl p-5 mb-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-primary-dark mb-3">
                  Dấu ấn &amp; Thành tích nổi bật
                </h2>
                <ul className="space-y-2">
                  {unit.highlights.map((hl, idx) => (
                    <li
                      key={idx}
                      className="flex items-start text-[13.5px] text-ink leading-relaxed"
                    >
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-2.5 flex-shrink-0" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Body Prose */}
              <div
                className="article-prose"
                dangerouslySetInnerHTML={{ __html: unit.body_html }}
              />
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
