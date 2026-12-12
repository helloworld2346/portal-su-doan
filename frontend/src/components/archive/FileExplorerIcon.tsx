import React from 'react';
import { ArchiveItem } from '../../types';

interface FileExplorerIconProps {
  item: Pick<ArchiveItem, 'is_folder' | 'name' | 'mime_type'>;
  isOpen?: boolean;
  className?: string;
}

function getExt(name: string): string {
  const parts = name.toLowerCase().split('.');
  return parts.length > 1 ? parts[parts.length - 1] : '';
}

/**
 * Rich Synology DSM / Windows 11 File Explorer style layered SVG icon pack.
 * 100% offline, zero external CDN dependencies, crisp at 16px to 64px, Chrome 78+ compatible.
 */
export const FileExplorerIcon: React.FC<FileExplorerIconProps> = ({
  item,
  isOpen = false,
  className = 'w-6 h-6',
}) => {
  if (item.is_folder) {
    if (isOpen) {
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
          <path
            d="M4 12C4 9.79 5.79 8 8 8H18.2C19.35 8 20.44 8.5 21.2 9.36L23.8 12.3C24.28 12.84 24.97 13.15 25.69 13.15H40C42.21 13.15 44 14.94 44 17.15V36C44 38.21 42.21 40 40 40H8C5.79 40 4 38.21 4 36V12Z"
            fill="#E59E18"
          />
          <path
            d="M7.5 18.5C7.5 16.84 8.84 15.5 10.5 15.5H41.5C43.36 15.5 44.73 17.24 44.3 19.05L40.4 36.7C39.98 38.63 38.27 40 36.29 40H8.5C6.29 40 4.5 38.21 4.5 36L7.5 18.5Z"
            fill="#F9C74F"
          />
          <path
            d="M9 17.5H42.2"
            stroke="#FFF3C4"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path
          d="M4 11.5C4 9.57 5.57 8 7.5 8H18.1C19.22 8 20.28 8.48 21.02 9.32L23.5 12.15C23.97 12.69 24.66 13 25.38 13H40.5C42.43 13 44 14.57 44 16.5V36.5C44 38.43 42.43 40 40.5 40H7.5C5.57 40 4 38.43 4 36.5V11.5Z"
          fill="#E09612"
        />
        <rect x="4" y="15.5" width="40" height="24.5" rx="3.5" fill="#F8C546" />
        <path
          d="M6.5 17.5H41.5"
          stroke="#FFF4CC"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M4 35.5C4 37.99 6.01 40 8.5 40H39.5C41.99 40 44 37.99 44 35.5V37C44 38.66 42.66 40 41 40H7C5.34 40 4 38.66 4 37V35.5Z"
          fill="#D48806"
          opacity="0.45"
        />
      </svg>
    );
  }

  const ext = getExt(item.name);

  // Determine badge color, label, and accent
  let badgeBg = '#64748B';
  let foldColor = '#CBD5E1';
  let label = ext ? ext.slice(0, 4).toUpperCase() : 'FILE';

  if (ext === 'pdf' || item.mime_type === 'application/pdf') {
    badgeBg = '#DC2626';
    foldColor = '#FCA5A5';
    label = 'PDF';
  } else if (['doc', 'docx', 'rtf', 'odt'].includes(ext)) {
    badgeBg = '#2563EB';
    foldColor = '#93C5FD';
    label = 'DOC';
  } else if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) {
    badgeBg = '#15803D';
    foldColor = '#86EFAC';
    label = 'XLS';
  } else if (['ppt', 'pptx', 'odp'].includes(ext)) {
    badgeBg = '#EA580C';
    foldColor = '#FDBA74';
    label = 'PPT';
  } else if (['rar', 'zip', '7z', 'tar', 'gz'].includes(ext)) {
    // Classic Synology / WinRAR style archive box icon
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <rect x="7" y="6" width="34" height="36" rx="4" fill="#7C3AED" />
        <rect x="7" y="6" width="34" height="10" rx="4" fill="#6D28D9" />
        <rect x="21" y="6" width="6" height="22" fill="#EDE9FE" opacity="0.9" />
        <rect x="22" y="9" width="4" height="2.2" fill="#5B21B6" />
        <rect x="22" y="13.5" width="4" height="2.2" fill="#5B21B6" />
        <rect x="22" y="18" width="4" height="2.2" fill="#5B21B6" />
        <rect x="19.5" y="23" width="9" height="6" rx="1.5" fill="#F6E05E" />
        <rect x="10" y="31" width="28" height="8" rx="2" fill="#4C1D95" />
        <text
          x="24"
          y="37.2"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="7.5"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          {ext.toUpperCase()}
        </text>
      </svg>
    );
  } else if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg'].includes(ext)) {
    // Rich photo frame icon
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <rect x="5" y="8" width="38" height="32" rx="4" fill="#0891B2" />
        <rect x="8" y="11" width="32" height="26" rx="2" fill="#E0F2FE" />
        <circle cx="16.5" cy="18.5" r="3.2" fill="#F59E0B" />
        <path d="M9 35L19 23L27 31L32 25L39 35H9Z" fill="#0284C7" />
        <path d="M23 35L32 25L39 35H23Z" fill="#0369A1" />
      </svg>
    );
  } else if (['mp4', 'mkv', 'avi', 'mov', 'webm', 'wmv'].includes(ext)) {
    // Rich cinema/video icon
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <rect x="5" y="8" width="38" height="32" rx="4" fill="#BE185D" />
        <rect x="8" y="11" width="32" height="26" rx="2" fill="#1E293B" />
        <path d="M20 17.5L32 24L20 30.5V17.5Z" fill="#F6E05E" />
      </svg>
    );
  } else if (['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(ext)) {
    badgeBg = '#4F46E5';
    foldColor = '#A5B4FC';
    label = 'AUDIO';
  } else if (['txt', 'md', 'json', 'xml', 'log'].includes(ext)) {
    badgeBg = '#0F766E';
    foldColor = '#99F6E4';
    label = ext.toUpperCase();
  }

  // Classic crisp layered Document sheet with folded corner & colored format ribbon
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <path
        d="M11 5C9.34 5 8 6.34 8 8V40C8 41.66 9.34 43 11 43H37C38.66 43 40 41.66 40 40V15.5L29.5 5H11Z"
        fill="#FFFFFF"
        stroke="#CBD5E1"
        strokeWidth="1.6"
      />
      <path d="M29.5 5V13C29.5 14.38 30.62 15.5 32 15.5H40L29.5 5Z" fill={foldColor} />
      <rect x="13" y="15" width="12" height="2" rx="1" fill="#CBD5E1" />
      <rect x="13" y="20" width="21" height="2" rx="1" fill="#E2E8F0" />
      <rect x="13" y="24.5" width="17" height="2" rx="1" fill="#E2E8F0" />
      <rect x="6" y="29" width="36" height="11" rx="2.5" fill={badgeBg} />
      <text
        x="24"
        y="37"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="800"
        fontFamily="sans-serif"
      >
        {label}
      </text>
    </svg>
  );
};
