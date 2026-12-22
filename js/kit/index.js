// kit/index.js — 컴포넌트 킷 레지스트리: 공통 + 사이트/앱 종류별 에셋
// 종류를 추가하려면 js/kit/<type>.js(+ assets/kit/<type>.css)를 만들고 아래 TYPE_KITS에 넣는다.

import { BASE_COMPONENTS } from './common-base.js';
import { EXTRA_COMPONENTS } from './common-extra.js';
import shop from './shop.js';
import lms from './lms.js';
import blog from './blog.js';
import corp from './corp.js';
import saas from './saas.js';
import community from './community.js';
import booking from './booking.js';
import app from './app.js';

export const COMMON_KIT = {
  id: 'common', label: '공통', desc: '어떤 사이트·앱에도 쓰이는 기본 에셋',
  components: [...BASE_COMPONENTS, ...EXTRA_COMPONENTS],
};

export const TYPE_KITS = [shop, lms, blog, corp, saas, community, booking, app];

export const ALL_KITS = [COMMON_KIT, ...TYPE_KITS];

export const SITE_TYPE_IDS = TYPE_KITS.map((k) => k.id);

// 프로젝트에서 현재 보여줄 킷 목록 (공통 + 선택된 종류)
export function activeKits(project) {
  const on = new Set(project.siteTypes || []);
  return [COMMON_KIT, ...TYPE_KITS.filter((k) => on.has(k.id))];
}

// 컴포넌트 표시 여부 — 저장값이 false일 때만 숨김(신규 컴포넌트는 기본 표시)
export function isComponentOn(project, id) {
  return project.preview?.components?.[id] !== false;
}

// HTML 소스에서 사이트 종류 추정 (워드프레스 플러그인 흔적 + 일반 신호)
const TYPE_SIGNALS = {
  shop: /woocommerce|wc-block|add[-_]to[-_]cart|product[-_]price|cafe24|shopify|godomall|장바구니|바로\s?구매|smartstore/i,
  lms: /learndash|sfwd-|tutor-lms|tutor-course|learnpress|lifterlms|masterstudy|sensei-lms|수강\s?신청|커리큘럼|강의\s?목록/i,
  blog: /class="[^"]*\b(single-post|blog|hentry|post-\d+)\b|<article[\s>]|rel="category tag"|tistory|wp-block-post/i,
  community: /kboard|bbpress|buddypress|mangboard|gnuboard|rhymix|xpressengine|게시판|wpforo/i,
  booking: /bookly|amelia|wc-bookings|ea-appointment|예약\s?하기|진료\s?시간|영업\s?시간|reservation/i,
  saas: /pricing-table|무료\s?체험|free\s?trial|대시보드|dashboard|start\s?for\s?free|요금제/i,
  corp: /회사\s?소개|오시는\s?길|about[-_ ]us|인사말|연혁|사업\s?분야|문의\s?하기/i,
  app: /apple-itunes-app|play\.google\.com\/store\/apps|apps\.apple\.com|manifest\.json|앱\s?다운로드/i,
};

export function detectSiteTypes(html) {
  const text = String(html || '').slice(0, 600000);
  return SITE_TYPE_IDS.filter((id) => TYPE_SIGNALS[id]?.test(text));
}
