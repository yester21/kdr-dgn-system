// preview.js — 디자인 시스템 미리보기: 토큰 주입 + 에셋 갤러리 렌더
// 캔버스의 모든 요소는 --p-* 토큰만 사용 (프리뷰 = 출력물 원칙)

import { escapeHtml, contrastRatio, contrastGrade, hexToOklch, oklchToHex, safeCssValue } from './util.js';
import { findToken } from './store.js';
import { activeKits, isComponentOn } from './kit/index.js';

const SAMPLE_HEADING = '제목처럼 쓰이는 문장의 샘플';
const SAMPLE_BODY = '본문처럼 읽히는 문장입니다. 행간과 자간, 글자의 굵기가 실제 문서에서 어떻게 보이는지 확인할 수 있습니다.';

// 인라인 스타일 값 게이트: 안전 검증 후 HTML 이스케이프 (미승인 값은 fallback)
const cssVal = (v, fb = '') => escapeHtml(safeCssValue(v, fb));

/* ---------- 토큰 → 캔버스 CSS 변수 ---------- */

function tokenValue(project, cssVar, theme) {
  const t = findToken(project, cssVar);
  if (!t) return null;
  return theme === 'dark' && t.dark ? t.dark : t.value;
}

function contrastOn(hex) {
  return contrastRatio(hex, '#ffffff') >= 3 ? '#ffffff' : '#111418';
}

function softTint(hex, theme = 'light') {
  const o = hexToOklch(hex);
  if (!o) return hex;
  // 다크에서는 어두운 틴트 — 밝은 틴트 위에 밝은 글자가 올라가 읽히지 않는 문제 방지
  return theme === 'dark'
    ? oklchToHex({ l: 0.29, c: Math.min(o.c * 0.45, 0.07), h: o.h })
    : oklchToHex({ l: 0.952, c: Math.min(o.c * 0.3, 0.045), h: o.h });
}

export function applyTokens(canvas, project, theme) {
  const S = canvas.style;
  const dark = theme === 'dark';
  const val = (name, fallback = null) => tokenValue(project, name, theme) || fallback;

  // 이전 렌더의 --p-* 정리 (삭제·이름 변경된 토큰이 남지 않게)
  for (const name of [...S]) if (name.startsWith('--p-')) S.removeProperty(name);

  // 모든 색 토큰 → --p-<name> (현재 테마 값)
  for (const g of project.colors.groups) {
    for (const t of g.tokens) {
      const name = t.cssVar.replace(/^--/, '');
      if (!/^[\w-]+$/.test(name)) continue;
      S.setProperty(`--p-${name}`, dark && t.dark ? t.dark : t.value);
    }
  }

  // 컴포넌트용 별칭 — 값은 항상 현재 테마 기준. 기존 CSS의 `-dark` 접미어 변수에도 같은 값을 넣는다.
  const alias = (name, value) => {
    if (value == null || value === '') return;
    S.setProperty(`--p-${name}`, value);
    S.setProperty(`--p-${name}-dark`, value);
  };

  const primary = val('--primary', '#4c8dff');
  const danger = val('--danger', dark ? '#ff6b78' : '#f04452');
  const success = val('--success', dark ? '#3fb950' : '#1d8a3e');
  const warn = val('--warn', dark ? '#d29922' : '#b25000');
  const info = val('--info', primary);

  alias('bg', val('--bg-default', dark ? '#10141a' : '#ffffff'));
  alias('surface', val('--bg-subtle', dark ? '#161c25' : '#f7f8fa'));
  alias('surface-2', val('--bg-muted', dark ? '#1d2531' : '#eef0f3'));
  alias('text-strong', val('--text-strong', dark ? '#f2f5f9' : '#111418'));
  alias('text-body', val('--text-body', dark ? '#d6dde6' : '#333a45'));
  alias('text-muted', val('--text-sub', dark ? '#8b95a1' : '#66707f'));
  alias('text-sub', val('--text-sub', dark ? '#8b95a1' : '#66707f'));
  alias('text-disabled', val('--text-disabled', dark ? '#5d6a7d' : '#9aa3b2'));
  alias('border', val('--border-light', dark ? '#2a3547' : '#e3e6ea'));
  alias('border-strong', val('--border-medium', dark ? '#46536a' : '#cfd4da'));
  alias('primary', primary);
  alias('primary-hover', val('--primary-hover', primary));
  alias('primary-soft', val('--primary-soft', softTint(primary, theme)));
  alias('primary-contrast', contrastOn(primary));
  alias('secondary', dark ? val('--bg-muted', '#2a3444') : val('--text-strong', '#1f2937'));
  alias('secondary-contrast', dark ? val('--text-strong', '#ffffff') : '#ffffff');
  alias('danger', danger);
  alias('danger-soft', softTint(danger, theme));
  alias('success', success);
  alias('success-soft', softTint(success, theme));
  alias('warn', warn);
  alias('warn-soft', softTint(warn, theme));
  alias('info', info);
  alias('info-soft', softTint(info, theme));
  alias('star', '#f5a623');

  // 치수 토큰
  const dim = (list, id) => list?.find((x) => x.id === id)?.value;
  const midRadius = project.radius[Math.floor(project.radius.length / 2)]?.value;
  alias('radius-sm', dim(project.radius, 'radius-sm') || dim(project.radius, 'radius-xs') || '6px');
  alias('radius-md', dim(project.radius, 'radius-md') || midRadius || '10px');
  alias('radius-lg', dim(project.radius, 'radius-lg') || midRadius || '14px');
  alias('radius-full', dim(project.radius, 'radius-full') || '999px');
  alias('shadow-sm', dim(project.shadows, 'shadow-sm') || '0 1px 3px rgba(0,0,0,.08)');
  alias('shadow-md', dim(project.shadows, 'shadow-md') || '0 4px 16px rgba(0,0,0,.1)');
  alias('shadow-lg', dim(project.shadows, 'shadow-lg') || '0 12px 32px rgba(0,0,0,.16)');

  // 레이아웃 토큰 (컨테이너 폭·섹션 여백·위젯/스택 간격)
  alias('container-width', dim(project.layout, 'container-width') || '1200px');
  alias('section-pad-y', dim(project.layout, 'section-pad-y') || '80px');
  alias('section-pad-y-sm', dim(project.layout, 'section-pad-y-sm') || '48px');
  alias('widget-gap', dim(project.layout, 'widget-gap') || '16px');
  alias('stack-gap', dim(project.layout, 'stack-gap') || '10px');

  // 모션 토큰
  alias('duration', dim(project.motion, 'duration-base') || '200ms');
  alias('duration-fast', dim(project.motion, 'duration-fast') || '120ms');
  alias('ease', dim(project.motion, 'ease-standard') || 'cubic-bezier(.2, 0, 0, 1)');

  // 폰트
  const sysStack = `-apple-system, BlinkMacSystemFont, system-ui, 'Malgun Gothic', sans-serif`;
  const fam = project.typography.families;
  alias('font-heading', fam.heading.stack || fam.body.stack || sysStack);
  alias('font-body', fam.body.stack || sysStack);
  alias('font-mono', fam.mono?.stack || `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`);
}

/* ---------- 폰트 CDN 로드 ---------- */

export function ensureFontsLoaded(project) {
  const head = document.head;
  const wanted = new Set();
  for (const f of project.fonts) {
    if (f.source !== 'google') continue;
    const name = f.family.trim();
    if (!name) continue;
    let href = f.cssUrl;
    if (!href) {
      const fam = name.replace(/ /g, '+');
      const w = [...new Set([...(f.weights || []), 400, 700])].sort((a, b) => a - b).filter((x) => x >= 100 && x <= 900);
      href = `https://fonts.googleapis.com/css2?family=${fam}:wght@${w.join(';')}&display=swap`;
    }
    wanted.add(href);
  }
  // 기존 링크 정리
  for (const link of [...head.querySelectorAll('link[data-dsg-font]')]) {
    if (!wanted.has(link.href)) link.remove();
  }
  const existing = new Set([...head.querySelectorAll('link[data-dsg-font]')].map((l) => l.href));
  for (const href of wanted) {
    if (existing.has(href)) continue;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.dsgFont = '1';
    head.appendChild(link);
  }
}

/* ---------- 렌더 ---------- */

export function renderPreview(canvas, project, { onCopyColor } = {}) {
  ensureFontsLoaded(project);
  const viewport = project.preview.viewport || 'desktop';
  const frag = document.createDocumentFragment();

  // 뷰포트 시뮬레이션 클래스
  canvas.classList.toggle('pv-vp-tablet', viewport === 'tablet');
  canvas.classList.toggle('pv-vp-phone', viewport === 'phone');

  frag.append(sectionColors(project, onCopyColor));
  frag.append(sectionTypography(project, viewport));
  frag.append(sectionFonts(project));
  frag.append(sectionSpacing(project));
  frag.append(sectionComponents(project));

  canvas.replaceChildren(frag);
}

function tierValue(item, viewport, key) {
  const tier = viewport === 'tablet' ? item.tablet : viewport === 'phone' ? item.phone : null;
  return (tier && tier[key]) || item[key];
}

function section(project, id, title, meta) {
  const sec = document.createElement('section');
  sec.className = 'pv-section';
  sec.id = `sec-${id}`;
  sec.innerHTML = `<div class="pv-section-head">
    <div class="pv-section-title">${escapeHtml(title)}</div>
    ${meta ? `<div class="pv-section-meta">${escapeHtml(meta)}</div>` : ''}
  </div>`;
  return sec;
}

/* --- 컬러 --- */
function copyText(text, done) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => {});
  }
}

function sectionColors(project, onCopyColor) {
  const theme = project.preview.theme;
  const sec = section(project, 'colors', 'Colors', `다크모드: ${project.colors.mode === 'manual' ? '사이트 값 사용' : project.colors.mode === 'none' ? '없음' : '자동 도출'} · 스와치를 클릭하면 값이 복사됩니다`);
  for (const g of project.colors.groups) {
    if (!g.tokens.length) continue;
    const label = document.createElement('div');
    label.className = 'pv-group-label';
    label.textContent = g.name;
    sec.append(label);

    const grid = document.createElement('div');
    grid.className = 'sw-grid';
    for (const t of g.tokens) {
      const shown = theme === 'dark' && t.dark ? t.dark : t.value;
      const card = document.createElement('div');
      card.className = 'sw';
      card.innerHTML = `
        <button type="button" class="sw-chip" style="background:${cssVal(shown, '#888888')}" title="클릭하면 ${escapeHtml(shown)} 복사" aria-label="${escapeHtml(t.name)} 색상 값 복사"></button>
        <div class="sw-info">
          <div class="sw-name">${escapeHtml(t.name)}</div>
          <div class="sw-hex">${escapeHtml(t.value.toUpperCase())}${t.dark ? ` · 다크 ${escapeHtml(t.dark.toUpperCase())}` : ''}</div>
          <button type="button" class="sw-var" title="클릭하면 var(${escapeHtml(t.cssVar)}) 복사">${escapeHtml(t.cssVar)}</button>
        </div>`;
      card.querySelector('.sw-chip').addEventListener('click', () => copyText(shown, () => onCopyColor?.(t, shown)));
      card.querySelector('.sw-var').addEventListener('click', () => copyText(`var(${t.cssVar})`, () => onCopyColor?.(t, `var(${t.cssVar})`)));
      grid.append(card);
    }
    sec.append(grid);
  }
  sec.append(contrastReport(project, theme));
  return sec;
}

// 대비 검사 — 실제로 겹쳐 쓰이는 글자/배경 조합의 WCAG 대비비
function contrastReport(project, theme) {
  const v = (cssVar) => {
    const t = findToken(project, cssVar);
    return t ? (theme === 'dark' && t.dark ? t.dark : t.value) : null;
  };
  const primary = v('--primary');
  const pairs = [
    ['제목', '--text-strong', '--bg-default'],
    ['본문', '--text-body', '--bg-default'],
    ['보조 텍스트', '--text-sub', '--bg-default'],
    ['본문 / 연한 배경', '--text-body', '--bg-subtle'],
    ['보조 / 연한 배경', '--text-sub', '--bg-subtle'],
    ['링크·강조', '--primary', '--bg-default'],
    ['위험', '--danger', '--bg-default'],
    ['성공', '--success', '--bg-default'],
  ].map(([label, fg, bg]) => ({ label, fg: v(fg), bg: v(bg), note: `${fg} / ${bg}` }));
  if (primary) pairs.push({ label: '버튼 글자', fg: contrastOn(primary), bg: primary, note: '버튼 글자 / --primary' });

  const wrap = document.createElement('div');
  wrap.innerHTML = `<div class="pv-group-label">대비 검사 (WCAG) — 본문은 AA 4.5 이상, 큰 글자·아이콘은 3 이상</div>`;
  const grid = document.createElement('div');
  grid.className = 'ct-grid';
  for (const p of pairs) {
    if (!p.fg || !p.bg || !/^#[0-9a-f]{3,8}$/i.test(p.fg) || !/^#[0-9a-f]{3,8}$/i.test(p.bg)) continue;
    const r = contrastRatio(p.fg, p.bg);
    const grade = contrastGrade(r);
    const cls = grade === 'fail' ? 'is-fail' : grade === 'AA-large' ? 'is-warn' : 'is-ok';
    grid.insertAdjacentHTML('beforeend', `
      <div class="ct-card ${cls}" title="${escapeHtml(p.note)}">
        <div class="ct-sample" style="background:${cssVal(p.bg, '#fff')};color:${cssVal(p.fg, '#000')}">가나다 Aa</div>
        <div class="ct-info"><span>${escapeHtml(p.label)}</span><b>${r.toFixed(1)}</b><em>${grade === 'fail' ? '미달' : grade === 'AA-large' ? '큰 글자만' : grade}</em></div>
      </div>`);
  }
  wrap.append(grid);
  return wrap;
}

/* --- 타이포그래피 --- */
function sectionTypography(project, viewport) {
  const h = project.typography;
  const fam = h.families.heading.name || h.families.body.name || '시스템';
  const bps = h.breakpoints || {};
  const bpNote = bps.tablet || bps.phone
    ? ` · 반응형 감지 T≤${bps.tablet || '?'} / M≤${bps.phone || '?'}px`
    : '';
  const vpNote = viewport === 'tablet' ? ' · 태블릿 뷰' : viewport === 'phone' ? ' · 모바일 뷰' : '';
  const sec = section(project, 'typography', 'Typography', `${fam} · 본문 ${h.body.size}${bpNote}${vpNote}`);
  for (const item of h.hierarchy) {
    const size = tierValue(item, viewport, 'size');
    const lineHeight = tierValue(item, viewport, 'lineHeight');
    const respChips = [
      item.tablet?.size ? `<span class="type-resp-chip" title="태블릿${bps.tablet ? ` (≤${bps.tablet}px)` : ''}">T ${escapeHtml(item.tablet.size)}</span>` : '',
      item.phone?.size ? `<span class="type-resp-chip" title="모바일${bps.phone ? ` (≤${bps.phone}px)` : ''}">M ${escapeHtml(item.phone.size)}</span>` : '',
    ].join('');
    const row = document.createElement('div');
    row.className = 'type-row';
    row.innerHTML = `
      <div class="type-meta">
        <div><b>${escapeHtml(item.label)}</b></div>
        <div>${escapeHtml(size)} / ${escapeHtml(item.weight)}</div>
        <div>LH ${escapeHtml(lineHeight)} · LS ${escapeHtml(item.letterSpacing)}</div>
        ${respChips ? `<div class="type-resp">${respChips}</div>` : ''}
      </div>
      <div class="type-sample" style="
        font-size:${cssVal(size, '16px')};
        font-weight:${cssVal(item.weight, '400')};
        line-height:${cssVal(lineHeight, '1.5')};
        letter-spacing:${cssVal(item.letterSpacing, '0')};
        ${item.family === 'heading' ? '' : 'font-family:var(--p-font-body);'}
        ${/^(display|h[1-3])$/.test(item.id) ? `color:var(--p-text-strong, inherit)` : ''}
      ">${item.id === 'body' || item.id === 'small' ? SAMPLE_BODY : SAMPLE_HEADING}</div>`;
    sec.append(row);
  }
  return sec;
}

/* --- 폰트 --- */
function sectionFonts(project) {
  const sec = section(project, 'fonts', 'Fonts', `${project.fonts.length}개 패밀리`);
  if (!project.fonts.length) {
    sec.insertAdjacentHTML('beforeend', `<div class="adj-note" style="color:inherit;opacity:.6">감지된 웹폰트가 없습니다 — 시스템 폰트로 렌더 중입니다.</div>`);
    return sec;
  }
  const grid = document.createElement('div');
  grid.className = 'font-cards';
  for (const f of project.fonts) {
    const stack = `"${f.family.replace(/["'\\;,()]/g, '')}", -apple-system, system-ui, sans-serif`;
    const stackCss = cssVal(stack, 'system-ui');
    grid.insertAdjacentHTML('beforeend', `
      <div class="font-card">
        <div class="font-card-aa" style="font-family:${stackCss}">Aa 가</div>
        <div class="font-card-name">${escapeHtml(f.family)}</div>
        <div class="font-card-meta">${f.source === 'google' ? '웹폰트 CDN' : '시스템 폰트'}</div>
        <div class="font-weights" style="font-family:${stackCss}">
          ${(f.weights || []).map((w) => `<span style="font-weight:${Number(w) || 400}" title="${Number(w) || 400}">${escapeHtml(String(w))}</span>`).join('')}
        </div>
      </div>`);
  }
  sec.append(grid);
  return sec;
}

/* --- 스페이싱·라디우스·섀도우·레이아웃 --- */
function sectionSpacing(project) {
  const sec = section(project, 'spacing', 'Spacing · Radius · Shadow · Layout',
    `${project.spacing.length} / ${project.radius.length} / ${project.shadows.length} / ${project.layout?.length || 0}`);

  sec.insertAdjacentHTML('beforeend', `<div class="pv-group-label">Spacing</div>`);
  const dimList = document.createElement('div');
  dimList.className = 'dim-list';
  const maxVal = Math.max(...project.spacing.map((d) => parseFloat(d.value) || 0), 1);
  for (const d of project.spacing) {
    const w = parseFloat(d.value) || 0;
    dimList.insertAdjacentHTML('beforeend', `
      <div class="dim-row">
        <span class="dim-id">${escapeHtml(d.id)}</span>
        <span class="dim-bar" style="width:${Math.max(4, (w / maxVal) * 100)}%"></span>
        <span class="dim-val">${escapeHtml(d.value)}</span>
      </div>`);
  }
  sec.append(dimList);

  // 레이아웃 스펙imen — 컨테이너 폭 / 섹션 여백 / 위젯·스택 간격
  const L = (id, fb) => project.layout?.find((l) => l.id === id)?.value || fb;
  const cw = L('container-width', '1200px');
  const padY = L('section-pad-y', '80px');
  const padYSm = L('section-pad-y-sm', '48px');
  const wGap = L('widget-gap', '24px');
  const sGap = L('stack-gap', '12px');
  const padScale = Math.min(1, 96 / Math.max(parseFloat(padY) || 80, 1)); // 시각화용 축소 비율

  sec.insertAdjacentHTML('beforeend', `<div class="pv-group-label">Layout — 레이아웃 토큰 (레퍼런스 사이트에서 추출)</div>`);
  const lv = document.createElement('div');
  lv.className = 'layout-viz';
  lv.innerHTML = `
    <div class="dim-row" style="margin-bottom:12px">
      <span class="dim-id">container-width</span>
      <span style="flex:1">
        <span class="layout-canvas-frame" style="display:block">
          <span class="layout-container-bar" style="width:min(88%, calc((${cssVal(cw, '1200px')} / 1600px) * 100%))"></span>
          <span class="layout-container-label">${escapeHtml(cw)}</span>
        </span>
      </span>
      <span class="dim-val">${escapeHtml(cw)}</span>
    </div>
    <div class="dim-row" style="margin-bottom:12px;align-items:flex-start">
      <span class="dim-id">section-pad-y</span>
      <span style="flex:1">
        <span class="layout-pad-box" style="display:block">
          <span class="layout-pad-fill" style="display:block;height:${Math.round((parseFloat(padY) || 80) * padScale)}px"></span>
          <span class="layout-pad-content">섹션 콘텐츠 — 위아래 ${escapeHtml(padY)}</span>
          <span class="layout-pad-fill" style="display:block;height:${Math.round((parseFloat(padY) || 80) * padScale)}px"></span>
        </span>
        <span class="layout-viz-meta">--section-pad-y: ${escapeHtml(padY)} · --section-pad-y-sm: ${escapeHtml(padYSm)}</span>
      </span>
      <span class="dim-val">${escapeHtml(padY)}</span>
    </div>
    <div class="dim-row" style="align-items:flex-start">
      <span class="dim-id">widget-gap</span>
      <span style="flex:1">
        <span class="layout-gap-demo" style="display:flex">
          <span class="layout-gap-cell" style="display:flex;flex:1">위젯 A</span>
          <span style="width:${cssVal(wGap, '24px')};display:flex;align-items:center;justify-content:center"><span style="font-size:10px;font-family:var(--dsg-mono);color:var(--p-primary,#4c8dff);font-weight:700">${escapeHtml(wGap)}</span></span>
          <span class="layout-gap-cell" style="display:flex;flex:1">위젯 B</span>
        </span>
        <span class="layout-viz-meta">--widget-gap: ${escapeHtml(wGap)} (위젯 사이) · --stack-gap: ${escapeHtml(sGap)} (위젯 내부 요소 사이)</span>
      </span>
      <span class="dim-val">${escapeHtml(wGap)}</span>
    </div>`;
  sec.append(lv);

  sec.insertAdjacentHTML('beforeend', `<div class="pv-group-label">Radius</div>`);
  const rGrid = document.createElement('div');
  rGrid.className = 'radius-grid';
  for (const d of project.radius) {
    rGrid.insertAdjacentHTML('beforeend', `
      <div class="radius-box" style="border-radius:${cssVal(d.value, '0')}">${escapeHtml(d.id)}</div>`);
  }
  sec.append(rGrid);

  sec.insertAdjacentHTML('beforeend', `<div class="pv-group-label">Shadow</div>`);
  const sGrid = document.createElement('div');
  sGrid.className = 'shadow-grid';
  for (const d of project.shadows) {
    sGrid.insertAdjacentHTML('beforeend', `
      <div class="shadow-card" style="box-shadow:${cssVal(d.value, 'none')}">${escapeHtml(d.id)}</div>`);
  }
  sec.append(sGrid);

  if (project.motion?.length) {
    sec.insertAdjacentHTML('beforeend', `<div class="pv-group-label">Motion — 마우스를 올리면 해당 시간·가속으로 움직입니다</div>`);
    const mGrid = document.createElement('div');
    mGrid.className = 'motion-grid';
    const ease = project.motion.find((m) => m.id.startsWith('ease'))?.value || 'ease';
    for (const d of project.motion) {
      const isEase = d.id.startsWith('ease');
      mGrid.insertAdjacentHTML('beforeend', `
        <div class="motion-card">
          <div class="motion-track"><span class="motion-dot" style="transition:transform ${cssVal(isEase ? '600ms' : d.value, '200ms')} ${cssVal(isEase ? d.value : ease, 'ease')}"></span></div>
          <div class="motion-id">${escapeHtml(d.id)}</div><div class="motion-val">${escapeHtml(d.value)}</div>
        </div>`);
    }
    sec.append(mGrid);
  }

  if (project.zindex?.length) {
    sec.insertAdjacentHTML('beforeend', `<div class="pv-group-label">Z-index — 겹침 순서</div>`);
    const zRow = document.createElement('div');
    zRow.className = 'z-stack';
    const sorted = [...project.zindex].sort((a, b) => (parseFloat(a.value) || 0) - (parseFloat(b.value) || 0));
    sorted.forEach((d, i) => {
      zRow.insertAdjacentHTML('beforeend', `<div class="z-layer" style="margin-left:${i * 22}px"><span>${escapeHtml(d.id)}</span><b>${escapeHtml(d.value)}</b></div>`);
    });
    sec.append(zRow);
  }
  return sec;
}

/* --- 컴포넌트 (공통 + 사이트 종류별 킷) --- */
// 토큰 값만 바뀐 경우에는 기존 DOM을 재사용한다 — CSS 변수만 바뀌면 되고, 열어 둔 탭·입력 상태가 유지된다.
let compCache = { sig: '', node: null };

function componentsSignature(project) {
  const kits = activeKits(project);
  return kits.map((k) => `${k.id}:${k.components.filter((c) => isComponentOn(project, c.id)).map((c) => c.id).join(',')}`).join('|');
}

function sectionComponents(project) {
  const sig = componentsSignature(project);
  if (compCache.node && compCache.sig === sig) return compCache.node;

  const kits = activeKits(project);
  const shownTotal = kits.reduce((n, k) => n + k.components.filter((c) => isComponentOn(project, c.id)).length, 0);
  const sec = section(project, 'components', 'Components', `${shownTotal}개 표시 · ${kits.map((k) => k.label).join(' + ')}`);

  for (const kit of kits) {
    const shown = kit.components.filter((c) => isComponentOn(project, c.id));
    const head = document.createElement('div');
    head.className = 'kit-head';
    head.id = `kit-${kit.id}`;
    head.innerHTML = `<span class="kit-head-name">${escapeHtml(kit.id === 'common' ? '공통 에셋' : `${kit.label} 에셋`)}</span>
      <span class="kit-head-desc">${escapeHtml(kit.desc || '')}</span>
      <span class="kit-head-count">${shown.length} / ${kit.components.length}</span>`;
    sec.append(head);
    if (!shown.length) {
      sec.insertAdjacentHTML('beforeend', `<div class="pv-hint">표시할 항목이 없습니다 — 좌측 '컴포넌트' 패널에서 켜세요.</div>`);
      continue;
    }
    for (const c of shown) {
      const g = compGroup(c.title, c.label);
      g.id = `comp-${c.id}`;
      try {
        g.insertAdjacentHTML('beforeend', c.html());
        c.wire?.(g);
      } catch (err) {
        g.insertAdjacentHTML('beforeend', `<div class="pv-hint">이 컴포넌트를 그리지 못했습니다: ${escapeHtml(err.message || String(err))}</div>`);
      }
      sec.append(g);
    }
  }
  if (kits.length === 1) {
    sec.insertAdjacentHTML('beforeend', `<div class="pv-hint">지금은 공통 에셋만 보입니다. 미리보기 위의 <b>사이트 종류</b>에서 쇼핑몰·강의·블로그 등을 고르면 그 종류에 필요한 에셋이 여기에 추가됩니다.</div>`);
  }

  wireInteractions(sec);
  compCache = { sig, node: sec };
  return sec;
}

/* ---------- 컴포넌트 인터랙션 (탭·아코디언·캐러셀) ---------- */
function wireInteractions(sec) {
  // 탭
  for (const tabs of sec.querySelectorAll('[data-tabs]')) {
    tabs.addEventListener('click', (e) => {
      const tab = e.target.closest('.pv-tab');
      if (!tab) return;
      const all = [...tabs.querySelectorAll('.pv-tab')];
      const idx = all.indexOf(tab);
      all.forEach((t, i) => t.classList.toggle('is-active', i === idx));
      tabs.querySelectorAll('.pv-tab-panel').forEach((p, i) => p.classList.toggle('is-active', i === idx));
    });
  }
  // 아코디언
  for (const head of sec.querySelectorAll('.pv-acc-head')) {
    head.addEventListener('click', () => {
      head.closest('.pv-acc-item').classList.toggle('is-open');
    });
  }
  // 캐러셀 — 스크롤 스냅 + 도트 동기화
  for (const car of sec.querySelectorAll('[data-carousel]')) {
    const track = car.querySelector('.pv-carousel-track');
    const slides = [...track.children];
    const dots = [...car.querySelectorAll('.pv-carousel-dot')];
    if (!track || !slides.length) continue;
    const step = () => {
      const first = slides[0].getBoundingClientRect();
      const second = slides[1]?.getBoundingClientRect() || first;
      return Math.max(second.left - first.left, first.width * 0.8);
    };
    // 즉시 스크롤(snap) — smooth는 렌더 프레임이 없는 환경(숨겨진 창)에서 동작하지 않는다
    car.querySelector('[data-car-prev]')?.addEventListener('click', () => track.scrollBy({ left: -step() }));
    car.querySelector('[data-car-next]')?.addEventListener('click', () => track.scrollBy({ left: step() }));
    const io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const i = slides.indexOf(en.target);
        dots.forEach((d, j) => d.classList.toggle('is-active', j === i));
      }
    }, { root: track, threshold: 0.6 });
    slides.forEach((sl) => io.observe(sl));
  }
  // 모달 — 열기/닫기(백드롭·버튼)
  for (const demo of sec.querySelectorAll('[data-modal-demo]')) {
    const backdrop = demo.querySelector('[data-modal-backdrop]');
    demo.querySelector('[data-modal-open]')?.addEventListener('click', () => backdrop.classList.add('is-open'));
    demo.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', () => backdrop.classList.remove('is-open')));
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('is-open'); });
  }
  // 드롭다운 — 토글, 항목 클릭 시 닫힘, 섹션 밖 클릭 닫힘은 같은 클릭의 다른 대상에서 처리
  for (const dd of sec.querySelectorAll('[data-dropdown]')) {
    dd.querySelector('[data-dd-toggle]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const was = dd.classList.contains('is-open');
      closeAllDropdowns(sec);
      if (!was) dd.classList.add('is-open');
    });
    dd.querySelectorAll('.pv-dropdown-item').forEach((it) => it.addEventListener('click', () => closeAllDropdowns(sec)));
  }
  sec.addEventListener('click', (e) => {
    if (!e.target.closest('[data-dropdown]')) closeAllDropdowns(sec);
  });
  // 뉴스레터 — 제출 시 완료 상태
  for (const nl of sec.querySelectorAll('[data-newsletter]')) {
    nl.querySelector('form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      nl.classList.add('is-done');
    });
  }
}

function closeAllDropdowns(scope) {
  scope.querySelectorAll('[data-dropdown].is-open').forEach((d) => d.classList.remove('is-open'));
}

function compGroup(title, label = '') {
  const div = document.createElement('div');
  div.className = 'comp-group';
  div.innerHTML = `<div class="comp-group-title">${escapeHtml(title)}${label ? `<span>${escapeHtml(label)}</span>` : ''}</div>`;
  return div;
}
