import React from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { LuArrowLeft, LuLayers } from 'react-icons/lu';

interface PlaceholderPageProps {
  sectionTitle: string;
  phaseNote: string;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  sectionTitle,
  phaseNote,
}) => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const query = searchParams.get('q');
  const category = searchParams.get('category');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const hasSearchFilters = Boolean(query || category || from || to);

  return (
    <div className="bg-card-bg border border-border-subtle/90 rounded-lg shadow-sm p-6 max-w-3xl mx-auto my-4">
      <div className="flex items-center text-primary-dark mb-3">
        <LuLayers className="w-5 h-5 mr-2" />
        <h2 className="font-serif text-xl font-bold">{sectionTitle}</h2>
      </div>

      <p className="text-sm text-ink-muted leading-relaxed mb-4">
        Đường dẫn hiện tại:{' '}
        <code className="px-2 py-0.5 bg-page-bg border border-border-subtle rounded text-primary-dark font-mono text-xs">
          {location.pathname}
          {location.search}
        </code>
        {slug ? (
          <>
            {' '}
            (slug: <strong className="text-ink">{slug}</strong>)
          </>
        ) : null}
      </p>

      {hasSearchFilters && (
        <div className="mb-4 p-3.5 bg-page-bg rounded-md border border-border-subtle text-xs space-y-1">
          <div className="font-bold uppercase tracking-wide text-primary-dark mb-1.5">
            Bộ lọc tìm kiếm đã chọn:
          </div>
          {query && (
            <div>
              <span className="text-ink-muted">Từ khóa:</span>{' '}
              <strong className="text-ink">{query}</strong>
            </div>
          )}
          {category && (
            <div>
              <span className="text-ink-muted">Chuyên mục:</span>{' '}
              <strong className="text-ink">{category}</strong>
            </div>
          )}
          {from && (
            <div>
              <span className="text-ink-muted">Từ ngày:</span>{' '}
              <strong className="text-ink tabular-nums">{from}</strong>
            </div>
          )}
          {to && (
            <div>
              <span className="text-ink-muted">Đến ngày:</span>{' '}
              <strong className="text-ink tabular-nums">{to}</strong>
            </div>
          )}
        </div>
      )}

      <div className="p-4 bg-page-bg border-l-4 border-primary rounded-r text-sm text-ink mb-5">
        {phaseNote}
      </div>

      <Link
        to="/"
        className="inline-flex items-center px-4 py-2 text-xs font-semibold bg-primary text-white hover:bg-primary-dark rounded-md transition-colors"
      >
        <LuArrowLeft className="w-3.5 h-3.5 mr-1.5" />
        <span>Quay lại Trang chủ</span>
      </Link>
    </div>
  );
};
