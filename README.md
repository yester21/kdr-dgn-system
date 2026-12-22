# Design Studio — 디자인 시스템 생성기

사이트 URL을 넣으면 **폰트 계층 · 컬러 · CSS 토큰을 추출**해서 에셋 형태(타이포 스펙imen ·
컬러 스와치 · 버튼/카드/입력창 컴포넌트)로 미리보고, 왼쪽 패널에서 조정한 뒤
**WordPress 빌더 5종(Bricks · Elementor · GreenShift · Divi · Builderius)** 용 임포트 파일로
발행하는 독립형 정적 웹앱. 라이트/다크 모드 지원.

```
URL 입력 → 추출(CSSOM 분석) → 미리보기 + 좌측 조정 → ZIP 내보내기 / GreenShift 직접 적용
```

## 공통 에셋 + 사이트·앱 종류별 에셋 (v1.4)

미리보기의 Components 섹션은 **공통 에셋** 위에, 고른 종류의 **전용 에셋**을 얹어 보여준다.
미리보기 위의 `사이트 종류` 칩(여러 개 선택 가능)이나 좌측 `컴포넌트` 탭에서 고른다.
URL에서 추출하면 HTML 흔적(WooCommerce·LearnDash·KBoard 등)으로 종류를 추정해 미리 켜 둔다.

| 구분 | 에셋 |
|---|---|
| 공통 (30) | 버튼·버튼 상태, 입력·확장 필드(검색·비밀번호·수량·파일·OTP), 카드, 배지, 알럿, 탭, 아코디언, 캐러셀, 폼 컨트롤, 내비, 테이블, 히어로, 검색·자동완성, 빈 상태·스켈레톤·토스트, 로그인·약관 동의, 이미지 비율·갤러리·비디오, 공지 바·쿠키·플로팅 버튼, 푸터(사업자 정보), 404·점검, 아이콘 61종 등 |
| 쇼핑몰 (7) | 상품 카드, 필터·정렬, 구매 박스(옵션·수량), 장바구니·주문 요약, 리뷰·평점, 주문·배송 상태, 쿠폰·등급 혜택 |
| 강의·LMS (7) | 강좌 카드, 커리큘럼, 학습 플레이어, 수강 신청 박스, 퀴즈, 내 학습 대시보드, 과제·Q&A |
| 블로그·매거진 (7) | 글 카드·리스트, 본문 타이포(prose), 목차·태그, 작성자·이전/다음 글, 댓글, 사이드바 위젯 |
| 기업·랜딩 (7) | 로고 클라우드, 기능 소개 분할, 후기, 팀, 진행 절차·연혁, 문의 폼·오시는 길, CTA 밴드 |
| SaaS·대시보드 (7) | 앱 셸, KPI·차트, 데이터 테이블, 설정, 요금·사용량, 알림·온보딩, 커맨드 팔레트 |
| 커뮤니티·게시판 (6) | 게시판 목록(공지·말머리), 피드 카드, 글 보기(추천), 댓글 스레드, 글쓰기 에디터, 프로필·랭킹 |
| 예약·매장 (6) | 달력·시간 선택, 서비스·담당자 선택, 예약 요약·완료, 매장 정보·영업시간, 메뉴판, 내 예약 |
| 모바일 앱 (6) | 앱바·탭바·리스트, 온보딩·로그인·권한, 바텀 시트·다이얼로그, 빈·로딩·오류 상태, 홈·프로필, 낱개 요소 |

종류를 추가하려면 `js/kit/<type>.js`(규약은 `js/kit/helpers.js` 머리말)와 `assets/kit/<type>.css`를 만들고
`js/kit/index.js`의 `TYPE_KITS`, `index.html`의 스타일 링크에 넣는다. 에셋은 `--p-*` 토큰만 쓰고
반응형은 캔버스 컨테이너 쿼리(`@container pv`)로 작성해 뷰포트 토글과 함께 움직인다.

그 밖의 v1.4 변경: 되돌리기/다시 실행(Ctrl+Z), 미리보기 스크롤과 좌측 탭 연동, 컬러 hex 직접 입력과
다크 값 인라인 편집, 대비 검사(WCAG) 표, 모션·z-index 토큰, 내보낼 파일 미리보기·복사, 샘플로 초기화,
다크 미리보기가 배경·테두리 토큰을 무시하던 문제 수정.

## 실행법

빌드 도구·npm 없이 정적 서빙만으로 동작한다:

```bash
cd design-studio
python -m http.server 3100
# http://localhost:3100
```

Cloudflare Pages / Netlify / Vercel / GitHub Pages 어디든 그대로 배포 가능.

## 워크플로

1. **가져오기** — 헤더에 URL 입력. CORS 프록시 체인(allorigins → corsproxy.io → codetabs → r.jina.ai)으로
   HTML과 외부 CSS를 가져온 뒤, 감춘 iframe의 **브라우저 네이티브 CSSOM**으로 분석한다.
   전부 실패하면 `소스 붙여넣기`(페이지 소스 직접 붙여넣기)로 동일하게 분석된다.
2. **추출 결과** — `:root` CSS 변수, 색상 빈도(OKLCH 클러스터링으로 브랜드/중립 분리),
   font-family 빈도 + Google Fonts 링크, h1~h6/p 규칙의 타이포 계층, border-radius·box-shadow·
   스페이싱 후보, `prefers-color-scheme: dark` 변수(있으면 다크 값으로 승격),
   **@media(max-width) 안의 폰트 크기 오버라이드(반응형 타이포)** — 사이트 max-width 통계에서
   태블릿/모바일 브레이크포인트를 추정해 계층 항목에 `tablet`/`phone` 값으로 붙인다.
   **레이아웃 토큰**도 추출한다 — 컨테이너 폭(max-width 960~1600 최빈값), 섹션 세로 여백
   (padding-y 40~200), 위젯 간격(큰 gap)·스택 간격(작은 gap). 컴포넌트 미리보기는 12종
   (버튼·입력창·카드·배지·얼럿·**탭·아코디언·캐러셀**·폼 컨트롤·내비·데이터·기타)에서 시작해
   지금은 공통 30종 + 종류별 53종이며, 탭/아코디언/캐러셀 등은 실제로 클릭 동작한다.
3. **조정** — 좌측 패널에서 토큰 이름·값·cssVar·다크값 편집, 프라이머리 11단계 스케일 생성,
   타이포 계층 편집, 컴포넌트 표시 선택. 추출은 자동이지만 **판단·조정은 사람이** — 사이트마다
   CSS 편차가 크므로 편집을 전제로 설계됐다.
4. **미리보기** — 중앙 캔버스가 곧 산출물. 모든 요소는 `--p-*` 토큰만 사용해 렌더되고
   **라이트/다크 토글**로 두 테마를, **뷰포트 토글(🖥/📱T/📱M)**로 반응형 폰트 크기 적용 상태를
   확인한다(태블릿 720px·모바일 400px 캔버스 시뮬레이션). 폰트는 Google Fonts/jsdelivr CDN에서 로드
   (오프라인이면 시스템 폰트 폴백).
5. **발행** — `내보내기` → ZIP(`IMPORT-GUIDE.md` 포함). 또는 GreenShift는 사이트에 직접 적용.

## 빌더별 내보내기 형식과 상태

| 폴더 | 파일 | 근거 | 상태 |
|---|---|---|---|
| `bricks/` | `theme-styles.json` · `color-palette.json` · `global-variables.json` | fin-calc 실전 투입 샘플과 동일 구조(6자리 hex id, `conditions:[{main:"any"}]`, 팔레트 `raw=var(--x)` 참조 + 변수 파일이 값 정의). 반응형은 `_tablet`(≤991)/`_landscape`(≤767)/`_portrait`(≤478) 접미어 | ✅ 검증 형식 (반응형 포함 분은 검증 대기) |
| `elementor/` | `site-settings.json` | 키트 site-settings 표준 키(`system_colors` 4슬롯 + `custom_colors` + `system_typography` + `custom_typography`). 반응형은 `typography_font_size_tablet`/`_mobile` | ✅ 표준 키 (래퍼 문서 기반) |
| `greenshift/` | `figma-settings.json` | `wp-json/greenshift/v1/figma_settings` 실측 규격(`variables` 배열, `figma_fonts`) | ✅ 실측 규격 + 앱 내 직접 적용(GET 병합 POST) |
| `divi/` | `divi-customizer.json` | 테마 커스터마이저 포터빌리티 + `et_divi`/`et_global_data.global_colors` | ⚠ 초기 형식 — 실제 임포트 검증 대기 |
| `builderius/` | `design-tokens.json` | W3C 토큰 구조 | ⚠ 초기 형식 — 실제 임포트 검증 대기 |
| `generic/` | `tokens.css`(+`[data-theme="dark"]`) · `tokens.json`(W3C) · `tailwind-snippet.js` | — | ✅ |

Divi·Builderius가 거부하면 `generic/tokens.css`를 각 빌더의 글로벌 CSS에 붙여넣는
확실한 경로가 항상 있다(IMPORT-GUIDE에 안내).

## 프라이버시 / 외부 의존

- **CORS 프록시**: 입력한 URL이 제3자 프록시 서비스(allorigins, corsproxy.io, codetabs, r.jina.ai)로
  전송된다. 내부 사이트를 분석할 때는 `소스 붙여넣기`를 쓰면 URL이 외부로 나가지 않는다(CSS 파일은 제외).
- **폰트 CDN**: 미리보기 폰트 로드에 fonts.googleapis.com / cdn.jsdelivr.net 사용. 실패·차단 시
  시스템 폰트로 렌더되며 앱 동작에는 영향 없음.
- 그 외 외부 네트워크 호출 0. 상태는 localStorage(`design-studio-v1`)에 자동 저장.

## project.json 스키마 (요약)

```jsonc
{
  "version": 1,
  "meta": { "name": "", "sourceUrl": "", "extractedAt": "" },
  "colors": {
    "mode": "auto|manual|none",           // 다크값 자동 도출 여부
    "groups": [ { "id": "brand", "name": "브랜드",
      "tokens": [ { "id": "primary", "name": "프라이머리", "cssVar": "--primary", "value": "#3182f6", "dark": "#5c9dff" } ] } ]
  },
  "typography": {
    "families": { "heading": { "name": "", "stack": "" }, "body": { "name": "", "stack": "" }, "mono": {} },
    "body": { "size": "16px", "weight": "400", "lineHeight": "1.6", "letterSpacing": "0" },
    "heading": { "weight": "700", "lineHeight": "1.25", "letterSpacing": "-0.01em" },
    "breakpoints": { "tablet": 991, "phone": 640 },
    "hierarchy": [ { "id": "h1", "label": "제목 1", "size": "42px", "weight": "700", "lineHeight": "1.25", "letterSpacing": "-0.02em", "family": "heading",
                     "tablet": { "size": "34px", "lineHeight": "1.3" }, "phone": { "size": "26px", "lineHeight": "1.35" } } ]
  },
  "spacing": [ { "id": "space-4", "value": "16px" } ],
  "layout": [ { "id": "container-width", "value": "1200px" }, { "id": "section-pad-y", "value": "80px" }, { "id": "section-pad-y-sm", "value": "48px" }, { "id": "widget-gap", "value": "24px" }, { "id": "stack-gap", "value": "12px" } ],
  "radius":  [ { "id": "radius-md", "value": "12px" } ],
  "shadows": [ { "id": "shadow-md", "value": "0 4px 16px rgba(0,0,0,.08)" } ],
  "fonts": [ { "family": "Pretendard Variable", "weights": [400,700], "source": "google", "cssUrl": "…" } ],
  "motion":  [ { "id": "duration-base", "value": "200ms" }, { "id": "ease-standard", "value": "cubic-bezier(0.2, 0, 0, 1)" } ],
  "zindex":  [ { "id": "z-modal", "value": "1000" } ],
  "siteTypes": ["shop", "blog"],           // 종류별 에셋 표시 (shop·lms·blog·corp·saas·community·booking·app)
  "preview": { "theme": "light", "components": { "carousel": false } },  // false인 것만 숨김
  "export":  { "builders": { "bricks": true } }
}
```

외부 JSON은 `store.js`의 `normalizeProject()`가 현 스키마로 방어적으로 정규화한다.

## 파일 구성

```
design-studio/
├── index.html          # 다크 UI 스켈레톤
├── assets/app.css      # 앱 토큰(--dsg-*) + 미리보기(--p-*) + 기본 컴포넌트
├── assets/kit.css      # 킷 공용 프리미티브(k-*)
├── assets/kit/*.css    # 공통 보강분 + 종류별 에셋 스타일
└── js/
    ├── kit/            # 컴포넌트 킷: index(레지스트리·종류 추정) · helpers(아이콘·플레이스홀더) · common-* · 종류별 8개
    ├── app.js          # 배선
    ├── store.js        # 상태 + 이벤트 버스 + localStorage + normalize
    ├── util.js         # uid·download·색 변환(hex/hsl/oklch)·WCAG 대비
    ├── proxy.js        # CORS 프록시 체인
    ├── extract.js      # CSSOM 추출 + 클러스터링 (핵심 엔진)
    ├── scale.js        # 11단계 스케일 · 다크 팔레트 도출
    ├── preview.js      # 미리보기 렌더 (토큰 주입)
    ├── adjust.js       # 좌측 조정 패널
    ├── exporters.js    # 빌더 5종 + generic 변환기 · IMPORT-GUIDE
    ├── rest.js         # GreenShift 직접 적용 (GET 병합 POST)
    ├── export.js       # ZIP/JSON 내보내기
    ├── zip.js          # 자체 ZIP 라이터 (store 방식, CRC32)
    └── sample.js       # 첫 로드 샘플
```
