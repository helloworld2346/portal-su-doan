import React from "react";
import { Link } from "react-router-dom";
import {
  LuArchive,
  LuBookOpen,
  LuBuilding2,
  LuClipboardCheck,
  LuClipboardList,
  LuFileText,
  LuGlobe,
  LuMail,
  LuMonitor,
  LuQrCode,
  LuServer,
} from "react-icons/lu";
import { InternalLink } from "../../types";

interface InternalDirectoryCardProps {
  links: InternalLink[];
}

function renderLinkIcon(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("văn bản")) {
    return <LuFileText className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("chỉ đạo") || lower.includes("điều hành")) {
    return <LuMonitor className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("trắc nghiệm") || lower.includes("thi")) {
    return <LuClipboardCheck className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("báo ban") || lower.includes("báo cáo")) {
    return <LuClipboardList className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("thư viện") || lower.includes("tài liệu")) {
    return <LuBookOpen className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("qr")) {
    return <LuQrCode className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("kho") || lower.includes("lưu trữ")) {
    return <LuArchive className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("thư điện tử") || lower.includes("mail")) {
    return <LuMail className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("trung đoàn")) {
    return <LuBuilding2 className="w-[18px] h-[18px]" />;
  }
  if (lower.includes("quản lý")) {
    return <LuServer className="w-[18px] h-[18px]" />;
  }
  return <LuGlobe className="w-[18px] h-[18px]" />;
}

export const InternalDirectoryCard: React.FC<InternalDirectoryCardProps> = ({
  links,
}) => {
  const activeLinks = links
    .filter((item) => item.is_active)
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section aria-label="Trang liên kết" className="h-full flex flex-col">
      {/* Individual Tech-Circuit Primary Tabs (crisp subtle corners rounded-md) */}
      <ul className="flex flex-col">
        {activeLinks.length === 0
          ? Array.from({ length: 7 }).map((_, idx) => (
              <li key={idx} className="mb-1.5 last:mb-0">
                <div className="flex items-center px-3.5 py-2.5 min-h-[46px] rounded-md bg-primary/15 border border-primary/10 animate-pulse">
                  <div className="mr-3 w-8 h-8 rounded bg-primary/20 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="h-3 bg-primary/20 rounded w-4/5" />
                  </div>
                </div>
              </li>
            ))
          : activeLinks.map((link) => {
          const isInternalRoute = link.url.startsWith("/");
          const innerContent = (
            <>
              <span className="mr-3 w-7 h-7 rounded bg-white/10 flex items-center justify-center text-white group-hover:text-accent flex-shrink-0 transition-colors">
                {renderLinkIcon(link.title)}
              </span>
              <span className="text-[12.5px] font-bold uppercase tracking-wide text-white group-hover:text-accent leading-snug transition-colors">
                {link.title}
              </span>
            </>
          );
          const tabClass =
            "group internal-link-tab flex items-center px-3.5 py-2.5 min-h-[46px] rounded-md shadow-sm hover:shadow-md text-white";

          return (
            <li key={link.id} className="mb-1.5 last:mb-0">
              {isInternalRoute ? (
                <Link to={link.url} className={tabClass}>
                  {innerContent}
                </Link>
              ) : (
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={tabClass}
                >
                  {innerContent}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};
