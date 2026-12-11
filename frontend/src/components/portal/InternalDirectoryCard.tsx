import React from 'react';
import {
  LuArchive,
  LuBookOpen,
  LuBuilding2,
  LuClipboardList,
  LuGlobe,
  LuLink2,
  LuMail,
  LuQrCode,
  LuServer,
} from 'react-icons/lu';
import { InternalLink } from '../../types';

interface InternalDirectoryCardProps {
  links: InternalLink[];
}

function renderLinkIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes('báo ban') || lower.includes('báo cáo')) {
    return <LuClipboardList className="w-[18px] h-[18px]" />;
  }
  if (lower.includes('thư viện') || lower.includes('tài liệu')) {
    return <LuBookOpen className="w-[18px] h-[18px]" />;
  }
  if (lower.includes('qr')) {
    return <LuQrCode className="w-[18px] h-[18px]" />;
  }
  if (lower.includes('kho') || lower.includes('lưu trữ')) {
    return <LuArchive className="w-[18px] h-[18px]" />;
  }
  if (lower.includes('thư điện tử') || lower.includes('mail')) {
    return <LuMail className="w-[18px] h-[18px]" />;
  }
  if (lower.includes('trung đoàn')) {
    return <LuBuilding2 className="w-[18px] h-[18px]" />;
  }
  if (lower.includes('quản lý')) {
    return <LuServer className="w-[18px] h-[18px]" />;
  }
  return <LuGlobe className="w-[18px] h-[18px]" />;
}

export const InternalDirectoryCard: React.FC<InternalDirectoryCardProps> = ({ links }) => {
  const activeLinks = links
    .filter((item) => item.is_active)
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section aria-label="Trang liên kết" className="h-full flex flex-col">
      {/* Compact Section Title */}
      <div className="mb-3 flex items-center">
        <LuLink2 className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
        <h2 className="text-[13.5px] font-bold uppercase tracking-wider text-ink">
          Trang liên kết
        </h2>
      </div>

      {/* Individual Compact Tech-Circuit Primary Tabs */}
      <ul className="flex flex-col">
        {activeLinks.map((link) => (
          <li key={link.id} className="mb-2.5 last:mb-0">
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group tech-circuit-bg flex items-center px-3.5 py-3.5 rounded-lg shadow-sm hover:shadow-md text-white"
            >
              <span className="mr-2.5 text-white/95 group-hover:text-accent flex-shrink-0 transition-colors">
                {renderLinkIcon(link.title)}
              </span>
              <span className="text-[13.5px] font-semibold text-white group-hover:text-accent leading-snug transition-colors">
                {link.title}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};
