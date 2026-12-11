const VIETNAMESE_WEEKDAYS = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/**
 * Formats current date in Vietnamese press style:
 * e.g. "Thứ Sáu, ngày 11/12/2026"
 */
export function formatCurrentVietnameseDate(date: Date = new Date()): string {
  const dayName = VIETNAMESE_WEEKDAYS[date.getDay()];
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = date.getFullYear();
  return `${dayName}, ngày ${day}/${month}/${year}`;
}

/**
 * Formats current date and time in Vietnamese press style:
 * e.g. "Thứ Sáu, 11/12/2026 | 17:25"
 */
export function formatCurrentVietnameseDateTime(date: Date = new Date()): string {
  const dayName = VIETNAMESE_WEEKDAYS[date.getDay()];
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  return `${dayName}, ${day}/${month}/${year} | ${hours}:${minutes}`;
}

/**
 * Formats ISO timestamp to Vietnamese press datetime:
 * e.g. "11/12/2026 08:30"
 */
export function formatArticleDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  const day = pad2(date.getDate());
  const month = pad2(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad2(date.getHours());
  const minutes = pad2(date.getMinutes());
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

/**
 * Formats ISO timestamp to short date:
 * e.g. "11/12/2026"
 */
export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}
