// 100% offline SVG assets bundled directly into the app (zero external CDN requests)

function toSvgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

export const QUAN_HIEU_DATA_URI = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>
    <radialGradient id="crimsonBg" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#DC2626"/>
      <stop offset="100%" stop-color="#991B1B"/>
    </radialGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="55%" stop-color="#F6E05E"/>
      <stop offset="100%" stop-color="#CA8A04"/>
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="56" fill="url(#goldGrad)"/>
  <circle cx="60" cy="60" r="51" fill="#8B1515"/>
  <circle cx="60" cy="56" r="39" fill="url(#crimsonBg)" stroke="url(#goldGrad)" stroke-width="2.5"/>
  <path d="M22 66 C18 46, 26 26, 44 18" fill="none" stroke="url(#goldGrad)" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M98 66 C102 46, 94 26, 76 18" fill="none" stroke="url(#goldGrad)" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M26 78 C36 92, 50 97, 60 98 C70 97, 84 92, 94 78" fill="none" stroke="url(#goldGrad)" stroke-width="4" stroke-linecap="round"/>
  <path d="M44 96 L47 90 L53 91 L56 87 L64 87 L67 91 L73 90 L76 96 Z" fill="url(#goldGrad)"/>
  <polygon
    points="60,24 67.5,46 90.5,46 72,59.5 79,82 60,68.5 41,82 48,59.5 29.5,46 52.5,46"
    fill="url(#goldGrad)"
    stroke="#A67C00"
    stroke-width="1"
  />
</svg>
`);

export const COMMANDER_PORTRAIT_URI = toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <defs>
    <linearGradient id="bgPort" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E6B88"/>
      <stop offset="100%" stop-color="#0F3C4E"/>
    </linearGradient>
    <linearGradient id="uniform" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#3C5E47"/>
      <stop offset="100%" stop-color="#243C2C"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" fill="url(#bgPort)"/>
  <circle cx="120" cy="100" r="82" fill="rgba(255,255,255,0.05)"/>
  <path d="M38 240 C44 185, 74 164, 120 164 C166 164, 196 185, 202 240 Z" fill="url(#uniform)"/>
  <polygon points="96,164 120,202 144,164" fill="#ECEAE0"/>
  <polygon points="114,174 126,174 123,216 120,224 117,216" fill="#2A4634"/>
  <rect x="54" y="169" width="34" height="11" rx="2.5" transform="rotate(-13 54 169)" fill="#A92424" stroke="#F6E05E" stroke-width="1.2"/>
  <rect x="152" y="161" width="34" height="11" rx="2.5" transform="rotate(13 152 161)" fill="#A92424" stroke="#F6E05E" stroke-width="1.2"/>
  <rect x="106" y="134" width="28" height="32" rx="11" fill="#E4C1A3"/>
  <ellipse cx="120" cy="103" rx="34" ry="40" fill="#EACAB0"/>
  <path d="M86 96 C86 64, 101 56, 120 56 C139 56, 154 64, 154 96 C148 79, 137 73, 120 73 C103 73, 92 79, 86 96 Z" fill="#1F2937"/>
  <path d="M84 82 C94 65, 146 65, 156 82 L150 64 C135 55, 105 55, 90 64 Z" fill="#2E4E39"/>
  <path d="M84 82 Q120 75 156 82 L152 87 Q120 81 88 87 Z" fill="#18221D"/>
  <circle cx="120" cy="69" r="4.5" fill="#A92424" stroke="#F6E05E" stroke-width="1"/>
  <ellipse cx="108" cy="103" rx="2.6" ry="2" fill="#2C353F"/>
  <ellipse cx="132" cy="103" rx="2.6" ry="2" fill="#2C353F"/>
  <path d="M112 121 Q120 125 128 121" fill="none" stroke="#8C5E45" stroke-width="1.8" stroke-linecap="round"/>
</svg>
`);

function createEditorialVisual(
  label: string,
  colorStart: string,
  colorEnd: string,
  shapeTone: string
): string {
  return toSvgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${colorStart}"/>
      <stop offset="100%" stop-color="${colorEnd}"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(255,255,255,0.12)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  <!-- Subtle architectural diagonal planes -->
  <polygon points="480,0 800,0 800,450 320,450" fill="url(#sheen)"/>
  <circle cx="650" cy="130" r="170" fill="${shapeTone}" opacity="0.16"/>
  <circle cx="650" cy="130" r="110" fill="${shapeTone}" opacity="0.12"/>
  <path d="M0 360 Q220 300 440 345 T800 310 L800 450 L0 450 Z" fill="rgba(10,30,42,0.22)"/>
  <path d="M0 400 Q260 355 520 385 T800 360 L800 450 L0 450 Z" fill="rgba(10,30,42,0.28)"/>
  <!-- Minimal editorial corner caption -->
  <rect x="32" y="388" width="28" height="3" rx="1.5" fill="#F6E05E"/>
  <text x="72" y="395" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="600" fill="rgba(255,255,255,0.88)" letter-spacing="1.8">${label}</text>
</svg>
`);
}

export const NEWS_IMAGES = {
  featuredMain: createEditorialVisual(
    'SƯ ĐOÀN 5 • TIÊU ĐIỂM',
    '#144A61',
    '#2596BE',
    '#7DD3FC'
  ),
  featuredSub1: createEditorialVisual(
    'HUẤN LUYỆN • SSCĐ',
    '#174E4A',
    '#21859E',
    '#99F6E4'
  ),
  featuredSub2: createEditorialVisual(
    'CHUYỂN ĐỔI SỐ',
    '#163F66',
    '#2584B0',
    '#BAE6FD'
  ),
  training: createEditorialVisual(
    'THAO TRƯỜNG',
    '#174A5E',
    '#247996',
    '#7DD3FC'
  ),
  party: createEditorialVisual(
    'XÂY DỰNG ĐẢNG',
    '#5C2434',
    '#186885',
    '#FDE68A'
  ),
  logistics: createEditorialVisual(
    'HẬU CẦN • KỸ THUẬT',
    '#1A4D45',
    '#1D708C',
    '#A7F3D0'
  ),
  media1: createEditorialVisual(
    'PHÓNG SỰ VIDEO',
    '#0E3B4D',
    '#1E7291',
    '#7DD3FC'
  ),
  media2: createEditorialVisual(
    'PHÓNG SỰ ẢNH',
    '#134E63',
    '#2596BE',
    '#BAE6FD'
  ),
  media3: createEditorialVisual(
    'INFOGRAPHIC',
    '#184E68',
    '#2B8CAE',
    '#FDE68A'
  ),
};
