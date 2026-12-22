// kit/helpers.js — 컴포넌트 킷 공용 헬퍼 (아이콘 · 플레이스홀더 이미지 · 별점 · 금액)
//
// 킷 모듈 규약 (js/kit/<type>.js):
//   export default {
//     id: 'shop', label: '쇼핑몰', desc: '한 줄 설명',
//     components: [{ id: 'shop-product-card', label: '상품 카드', title: 'Product Cards',
//                    html: () => `…`, wire: (el) => {} }],
//   };
// - html()은 정적 문자열만 반환한다(사용자 입력을 넣지 않는다).
// - 색·라디우스·그림자·폰트는 --p-* 토큰만 쓴다. 토큰은 현재 테마 값으로 주입되므로 다크 전용 규칙이 필요 없다.
// - 반응형은 @container pv (max-width: …) 로 쓴다(캔버스가 컨테이너) — 뷰포트 토글과 함께 동작한다.
// - 클래스는 k-<type>-* 로 짓고, 공용 프리미티브(pv-btn, pv-badge, pv-input, pv-select, pv-chip, pv-avatar, k-*)를 재사용한다.

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5 7-5s7 1.5 7 5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 15.2c2.4.5 4 1.9 4 4.8"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.8 2.8L16 9.8"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  'chevron-left': '<path d="m15 6-6 6 6 6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  home: '<path d="m4 11 8-7 8 7v9h-5v-6H9v6H4z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  'map-pin': '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone: '<path d="M5 4h4l1.5 4.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2L20 15v4a1 1 0 0 1-1 1C10.7 20 4 13.3 4 5a1 1 0 0 1 1-1z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  message: '<path d="M4 5h16v11H9l-5 4z"/>',
  'thumbs-up': '<path d="M7 11v9H4v-9zM7 11l4-7c1.5 0 2.5 1 2.5 2.5V10h5a1.5 1.5 0 0 1 1.5 1.8l-1.3 6.7A1.8 1.8 0 0 1 16.9 20H7"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.9 7.6-3.8M8.2 13.1l7.6 3.8"/>',
  bookmark: '<path d="M6 4h12v17l-6-4.5L6 21z"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h5l3 3.5V16h-8z"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
  file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
  tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.3"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4.5-6-4-6-1.5S9 9 12 9zm0 0c2-4.5 6-4 6-1.5S15 9 12 9z"/>',
  card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.5h18M7 15h4"/>',
  shield: '<path d="M12 21s7-3.5 7-9.5V6l-7-3-7 3v5.5C5 17.5 12 21 12 21z"/>',
  zap: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M9 12h10"/>',
  refresh: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  alert: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v5M12 17.5v.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  send: '<path d="M21 3 3 10.5l7 2.5 2.5 7z"/><path d="m10 13 5-5"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
};

export const ICON_NAMES = Object.keys(ICONS);

// 스트로크 아이콘 (24×24, currentColor). fill=true면 채움.
export function icon(name, { size = 18, fill = false, cls = '' } = {}) {
  const body = ICONS[name] || ICONS.info;
  return `<svg class="k-ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// 플레이스홀더 이미지 (SVG, 토큰 색). variant 0~5로 모양을 바꾼다. 부모(.k-thumb)가 비율을 정한다.
export function ph(variant = 0) {
  const P = 'var(--p-primary)';
  const shapes = [
    `<circle cx="315" cy="72" r="34" fill="${P}" opacity=".9"/><path d="M0 232 110 128l80 84 82-74 128 114v48H0z" fill="${P}" opacity=".22"/><path d="M0 262l140-94 100 74 160-74v132H0z" fill="${P}" opacity=".42"/>`,
    `<path d="M0 150q60-50 120 0t120 0 120 0 120 0v150H0z" fill="${P}" opacity=".3"/><path d="M0 190q66-44 132 0t132 0 132 0v110H0z" fill="${P}" opacity=".5"/><circle cx="320" cy="66" r="26" fill="${P}" opacity=".85"/>`,
    `<rect x="40" y="170" width="70" height="90" rx="10" fill="${P}" opacity=".35"/><rect x="130" y="120" width="70" height="140" rx="10" fill="${P}" opacity=".55"/><rect x="220" y="80" width="70" height="180" rx="10" fill="${P}" opacity=".8"/><circle cx="330" cy="70" r="22" fill="${P}" opacity=".9"/>`,
    `<circle cx="200" cy="150" r="86" fill="${P}" opacity=".2"/><circle cx="200" cy="150" r="54" fill="${P}" opacity=".45"/><circle cx="200" cy="150" r="24" fill="${P}" opacity=".9"/>`,
    `<rect x="120" y="60" width="160" height="180" rx="22" fill="${P}" opacity=".3"/><rect x="150" y="96" width="100" height="108" rx="14" fill="${P}" opacity=".6"/><circle cx="96" cy="230" r="30" fill="${P}" opacity=".85"/>`,
    `<path d="M60 240 200 60l140 180z" fill="${P}" opacity=".3"/><path d="M130 240l70-92 70 92z" fill="${P}" opacity=".65"/><rect x="290" y="50" width="56" height="56" rx="12" fill="${P}" opacity=".85"/>`,
  ];
  return `<svg class="k-ph" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="var(--p-primary-soft)"/>${shapes[variant % shapes.length]}</svg>`;
}

// 별점 (0~5, 0.5 단위는 반올림). count가 있으면 (123) 표기.
export function stars(score = 5, count = null) {
  const full = Math.round(score);
  let s = '';
  for (let i = 1; i <= 5; i++) s += `<span class="k-star${i <= full ? ' is-on' : ''}">★</span>`;
  return `<span class="k-stars" aria-label="5점 만점에 ${score}점">${s}${count != null ? `<span class="k-stars-n">${score.toFixed(1)} (${Number(count).toLocaleString('ko-KR')})</span>` : ''}</span>`;
}

export const won = (n) => `${Number(n).toLocaleString('ko-KR')}원`;
