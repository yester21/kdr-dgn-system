// adjust.js — 좌측 조정 패널: 섹션별 편집 컨트롤
// 값 편집은 패널을 다시 그리지 않고(포커스 유지), 구조 변경(추가/삭제)만 다시 그린다.

import { slugify, contrastRatio, contrastGrade, normalizeToHex } from './util.js';
import { deriveDarkValues, deriveDarkToken, makeScale, shiftLuminance } from './scale.js';
import { COMMON_KIT, TYPE_KITS, isComponentOn } from './kit/index.js';

export function renderAdjust(container, store, section, hooks = {}) {
  container.replaceChildren();
  switch (section) {
    case 'colors': renderColors(container, store, hooks); break;
    case 'typography': renderTypography(container, store); break;
    case 'fonts': renderFonts(container, store); break;
    case 'spacing': renderSpacing(container, store); break;
    case 'components': renderComponents(container, store, hooks); break;
    case 'export': renderExport(container, store, hooks); break;
    default:
      container.innerHTML = `<div class="adj-empty">섹션을 선택하세요.</div>`;
  }
}

/* ---------- 공용 ---------- */

function block(title, actions = '') {
  const div = document.createElement('div');
  div.className = 'adj-block';
  div.innerHTML = `<div class="adj-block-title"><span>${title}</span>${actions}</div>`;
  return div;
}

function field(labelText, value, onInput, { placeholder = '', mono = false } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'adj-field';
  wrap.innerHTML = `<label>${labelText}</label>
    <input type="text" value="${escape(value)}" placeholder="${escape(placeholder)}" ${mono ? 'style="font-family:var(--dsg-mono);font-size:12px"' : ''}>`;
  const input = wrap.querySelector('input');
  input.addEventListener('input', () => onInput(input.value));
  return wrap;
}

function escape(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// ---------- 컬러 ----------
function renderColors(container, store, hooks) {
  const p = store.project;

  // 다카모드 설정
  const modeBlock = block('다크모드');
  modeBlock.insertAdjacentHTML('beforeend', `
    <div class="adj-field">
      <label>다크 팔레트</label>
      <select id="adj-color-mode">
        <option value="auto" ${p.colors.mode === 'auto' ? 'selected' : ''}>자동 도출 (비어 있는 값만 채움)</option>
        <option value="manual" ${p.colors.mode === 'manual' ? 'selected' : ''}>수동 (자동 채움 안 함)</option>
        <option value="none" ${p.colors.mode === 'none' ? 'selected' : ''}>사용 안 함</option>
      </select>
    </div>
    <button class="btn btn-ghost btn-sm btn-block" id="btn-derive-dark" style="margin-top:6px">다크 값 전체 재계산</button>`);
  container.append(modeBlock);
  modeBlock.querySelector('#adj-color-mode').addEventListener('change', (e) => {
    store.update((pr) => { pr.colors.mode = e.target.value; }, { tag: 'adjust-value' });
  });
  modeBlock.querySelector('#btn-derive-dark').addEventListener('click', () => {
    store.update((pr) => {
      const save = pr.colors.mode;
      pr.colors.mode = 'auto';
      for (const g of pr.colors.groups) for (const t of g.tokens) t.dark = '';
      deriveDarkValues(pr);
      pr.colors.mode = save;
    }, { tag: 'adjust-structure' });
    hooks.toast?.('다크 팔레트를 재계산했습니다', 'ok');
  });

  // 프라이머리 스케일 생성
  const scaleBlock = block('프라이머리 스케일');
  scaleBlock.insertAdjacentHTML('beforeend', `
    <div class="adj-note">프라이머리 색에서 11단계(50~950) 스케일을 만들어 <b>브랜드 그룹 뒤에</b> 추가합니다.</div>
    <button class="btn btn-accent btn-sm btn-block" id="btn-make-scale" style="margin-top:8px">스케일 11단계 생성</button>
    <button class="btn btn-ghost btn-sm btn-block" id="btn-derive-states" style="margin-top:6px" title="프라이머리를 바꾼 뒤 호버·누름·연함 색을 새 프라이머리에 맞춥니다">호버·누름·연함 다시 맞추기</button>`);
  container.append(scaleBlock);
  scaleBlock.querySelector('#btn-derive-states').addEventListener('click', () => {
    const all = p.colors.groups.flatMap((g) => g.tokens);
    const primary = all.find((t) => t.id === 'primary' || t.cssVar === '--primary');
    const base = primary && normalizeToHex(primary.value);
    if (!base) return hooks.toast?.('primary 토큰이 없거나 색상을 읽을 수 없습니다', 'error');
    const next = {
      '--primary-hover': shiftLuminance(base, 0.045),
      '--primary-active': shiftLuminance(base, -0.05),
      '--primary-soft': makeScale(base)?.[50],
    };
    store.update(() => {
      for (const t of all) {
        if (!next[t.cssVar]) continue;
        t.value = next[t.cssVar];
        t.dark = p.colors.mode === 'none' ? '' : deriveDarkToken(t, 'brand');
      }
    }, { tag: 'adjust-structure' });
    hooks.toast?.('호버·누름·연함 색을 프라이머리에 맞췄습니다', 'ok');
  });
  scaleBlock.querySelector('#btn-make-scale').addEventListener('click', () => {
    const primary = p.colors.groups.flatMap((g) => g.tokens).find((t) => t.id === 'primary' || t.cssVar === '--primary');
    if (!primary) return hooks.toast?.('primary 토큰이 없습니다', 'error');
    const steps = makeScale(primary.value);
    if (!steps) return hooks.toast?.('색상을 읽을 수 없습니다', 'error');
    store.update((pr) => {
      const brand = pr.colors.groups.find((g) => g.id === 'brand') || pr.colors.groups[0];
      // 기존 스케일 토큰 제거 후 추가
      brand.tokens = brand.tokens.filter((t) => !/^primary-\d+$/.test(t.id));
      for (const [step, hex] of Object.entries(steps)) {
        brand.tokens.push({ id: `primary-${step}`, name: `프라이머리 ${step}`, cssVar: `--primary-${step}`, value: hex, dark: '' });
      }
    }, { tag: 'adjust-structure' });
    hooks.toast?.('11단계 스케일을 추가했습니다', 'ok');
  });

  // 그룹별 토큰 편집
  const bgToken = p.colors.groups.flatMap((g) => g.tokens).find((t) => t.cssVar === '--bg-default');
  const showDark = p.colors.mode !== 'none';
  p.colors.groups.forEach((g, gi) => {
    const gblock = block(`${escape(g.name)} (${g.tokens.length})`,
      `<button class="btn btn-sm" data-add>+ 색상</button>`);
    if (gi === 0) {
      gblock.insertAdjacentHTML('beforeend', `<div class="adj-legend"><span class="adj-legend-rest">${showDark ? '왼쪽 칸 = 라이트, 오른쪽 칸 = 다크 · ' : ''}값은 직접 입력하거나 칸을 눌러 고릅니다</span></div>`);
    }
    g.tokens.forEach((t, ti) => {
      const row = document.createElement('div');
      row.className = `adj-row adj-color-row${showDark ? '' : ' no-dark'}`;
      row.innerHTML = `
        <label class="swatch" title="라이트 값 선택"><input type="color" data-c="value" value="${normalizeHexForInput(t.value)}"></label>
        ${showDark ? `<label class="swatch is-dark" title="다크 값 선택"><input type="color" data-c="dark" value="${normalizeHexForInput(t.dark || t.value)}"></label>` : ''}
        <div class="adj-main">
          <input type="text" data-k="name" value="${escape(t.name)}" placeholder="이름" aria-label="토큰 이름">
          <div class="adj-varline">
            <input type="text" class="adj-sub adj-hex" data-hex="value" value="${escape(t.value)}" placeholder="#000000" spellcheck="false" aria-label="라이트 값">
            ${showDark ? `<input type="text" class="adj-sub adj-hex" data-hex="dark" value="${escape(t.dark)}" placeholder="다크 값" spellcheck="false" aria-label="다크 값">` : ''}
          </div>
          <div class="adj-varline">
            <input type="text" class="adj-sub" data-k="cssVar" value="${escape(t.cssVar)}" placeholder="--var" spellcheck="false" aria-label="CSS 변수 이름">
            <span data-badge></span>
          </div>
        </div>
        <div class="row-actions is-col">
          <button class="icon-btn" data-act="up" title="위로" ${ti === 0 ? 'disabled' : ''}>↑</button>
          <button class="icon-btn danger" data-act="del" title="삭제">✕</button>
        </div>`;
      const badge = row.querySelector('[data-badge]');
      const paintBadge = () => {
        badge.innerHTML = bgToken && (g.id === 'text' || g.id === 'brand') && !/soft|bg|surface/.test(t.id)
          ? contrastBadgeHtml(t.value, bgToken.value) : '';
      };
      paintBadge();

      // 색 선택기 ↔ hex 입력 동기화
      row.querySelectorAll('input[type="color"]').forEach((ci) => {
        ci.addEventListener('input', () => {
          const key = ci.dataset.c;
          store.update(() => { t[key] = ci.value; }, { tag: 'adjust-value' });
          row.querySelector(`[data-hex="${key}"]`).value = ci.value;
          if (key === 'value') paintBadge();
        });
      });
      row.querySelectorAll('[data-hex]').forEach((hi) => {
        const commit = (final) => {
          const key = hi.dataset.hex;
          const raw = hi.value.trim();
          if (!raw && key === 'dark') {
            hi.classList.remove('is-invalid');
            store.update(() => { t.dark = ''; }, { tag: 'adjust-value' });
            return;
          }
          const hex = normalizeToHex(/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(raw) ? `#${raw}` : raw);
          hi.classList.toggle('is-invalid', !hex);
          if (!hex) return;
          store.update(() => { t[key] = hex; }, { tag: 'adjust-value' });
          const ci = row.querySelector(`input[data-c="${key}"]`);
          if (ci) ci.value = normalizeHexForInput(hex);
          if (final) hi.value = hex;
          if (key === 'value') paintBadge();
        };
        hi.addEventListener('input', () => commit(false));
        hi.addEventListener('change', () => commit(true));
      });
      row.querySelectorAll('input[data-k]').forEach((inp) => {
        inp.addEventListener('input', () => {
          store.update(() => { t[inp.dataset.k] = inp.value; }, { tag: 'adjust-value' });
        });
      });
      // CSS 변수 이름은 입력을 마칠 때 --접두어·허용 문자로 정리
      row.querySelector('[data-k="cssVar"]').addEventListener('change', (e) => {
        const clean = `--${slugify(e.target.value.replace(/^-+/, '')) || slugify(t.name) || 'color'}`;
        e.target.value = clean;
        store.update(() => { t.cssVar = clean; }, { tag: 'adjust-value' });
      });
      row.querySelector('[data-act="del"]').addEventListener('click', () => {
        store.update(() => { g.tokens.splice(ti, 1); }, { tag: 'adjust-structure' });
      });
      row.querySelector('[data-act="up"]').addEventListener('click', () => {
        if (ti === 0) return;
        store.update(() => { [g.tokens[ti - 1], g.tokens[ti]] = [g.tokens[ti], g.tokens[ti - 1]]; }, { tag: 'adjust-structure' });
      });
      gblock.append(row);
    });
    gblock.querySelector('[data-add]').addEventListener('click', () => {
      store.update(() => {
        const n = g.tokens.length + 1;
        g.tokens.push({ id: `c${Date.now().toString(36)}`, name: '새 색상', cssVar: `--${slugify(g.id)}-${n}`, value: '#888888', dark: '' });
      }, { tag: 'adjust-structure' });
    });
    container.append(gblock);
  });
}

function normalizeHexForInput(v) {
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v : '#888888';
}

function contrastBadgeHtml(fg, bg) {
  const r = contrastRatio(fg, bg);
  const g = contrastGrade(r);
  const cls = g === 'fail' ? 'badge-warn' : 'badge-ok';
  return `<span class="badge ${cls}" title="배경 기본 대비 ${r.toFixed(2)}:1">${g} ${r.toFixed(1)}</span>`;
}

// ---------- 타이포그래피 ----------
function renderTypography(container, store) {
  const t = store.project.typography;

  const famBlock = block('폰트 패밀리');
  const famRow = (key, label) => {
    const f = t.families[key];
    const wrap = document.createElement('div');
    wrap.className = 'adj-field';
    wrap.innerHTML = `<label>${label}</label>
      <input type="text" data-fam="${key}" value="${escape(f.name)}" placeholder="Pretendard" style="margin-bottom:4px">
      <textarea data-stack="${key}" rows="2" placeholder="CSS font-family 스택">${escape(f.stack)}</textarea>`;
    wrap.querySelector('[data-fam]').addEventListener('input', (e) => {
      store.update((pr) => { pr.typography.families[key].name = e.target.value; }, { tag: 'adjust-value' });
    });
    wrap.querySelector('[data-stack]').addEventListener('input', (e) => {
      store.update((pr) => { pr.typography.families[key].stack = e.target.value; }, { tag: 'adjust-value' });
    });
    return wrap;
  };
  famBlock.append(famRow('heading', '제목용 (heading)'));
  famBlock.append(famRow('body', '본문용 (body)'));
  container.append(famBlock);

  const bodyBlock = block('본문 기본값');
  const grid = document.createElement('div');
  grid.className = 'adj-grid2';
  for (const [key, label] of [['size', '크기 (16px)'], ['weight', '굵기 (400)'], ['lineHeight', '행간 (1.6)'], ['letterSpacing', '자간 (0)']]) {
    const wrap = document.createElement('div');
    wrap.className = 'adj-field';
    wrap.innerHTML = `<label>${label}</label><input type="text" data-body="${key}" value="${escape(t.body[key])}">`;
    wrap.querySelector('input').addEventListener('input', (e) => {
      store.update((pr) => { pr.typography.body[key] = e.target.value; }, { tag: 'adjust-value' });
    });
    grid.append(wrap);
  }
  bodyBlock.append(grid);
  container.append(bodyBlock);

  const hBlock = block('타이포 계층', `<button class="btn btn-sm" id="adj-add-hier">+ 단계</button>`);
  hBlock.insertAdjacentHTML('beforeend', `<div class="adj-legend"><span class="adj-legend-rest">크기 · 굵기 · 행간 · 자간 · 패밀리 / T 태블릿 · M 모바일 크기</span></div>`);
  t.hierarchy.forEach((item, idx) => {
    const row = document.createElement('div');
    row.className = 'adj-row';
    row.style.gridTemplateColumns = '1fr auto';
    row.innerHTML = `
      <div class="adj-main">
        <input type="text" data-k="label" value="${escape(item.label)}">
        <div style="display:flex;gap:4px;margin-top:4px">
          <input type="text" class="adj-sub" data-k="size" value="${escape(item.size)}" style="width:64px" title="크기">
          <input type="text" class="adj-sub" data-k="weight" value="${escape(item.weight)}" style="width:48px" title="굵기">
          <input type="text" class="adj-sub" data-k="lineHeight" value="${escape(item.lineHeight)}" style="width:48px" title="행간">
          <input type="text" class="adj-sub" data-k="letterSpacing" value="${escape(item.letterSpacing)}" style="width:62px" title="자간">
          <select class="adj-sub adj-mini-select" data-k="family" title="폰트 패밀리">
            <option value="heading" ${item.family === 'heading' ? 'selected' : ''}>제목</option>
            <option value="body" ${item.family === 'body' ? 'selected' : ''}>본문</option>
          </select>
        </div>
        <div style="display:flex;gap:4px;margin-top:3px;align-items:center" title="반응형 크기 — 비우면 해당 구간 값 없음">
          <span style="font-size:10px;color:var(--dsg-faint);width:14px;text-align:center">T</span>
          <input type="text" class="adj-sub" data-r="tablet" value="${escape(item.tablet?.size || '')}" style="width:56px" placeholder="태블릿">
          <span style="font-size:10px;color:var(--dsg-faint);width:14px;text-align:center">M</span>
          <input type="text" class="adj-sub" data-r="phone" value="${escape(item.phone?.size || '')}" style="width:56px" placeholder="모바일">
        </div>
      </div>
      <div class="row-actions">
        <button class="icon-btn" data-act="up" title="위로">↑</button>
        <button class="icon-btn" data-act="down" title="아래로">↓</button>
        <button class="icon-btn danger" data-act="del" title="삭제">✕</button>
      </div>`;
    row.querySelectorAll('[data-k]').forEach((inp) => {
      inp.addEventListener('input', () => {
        store.update((pr) => { pr.typography.hierarchy[idx][inp.dataset.k] = inp.value; }, { tag: 'adjust-value' });
      });
    });
    row.querySelectorAll('input[data-r]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const tier = inp.dataset.r;
        store.update((pr) => {
          const it = pr.typography.hierarchy[idx];
          if (!inp.value.trim()) {
            delete it[tier];
          } else {
            it[tier] = { size: inp.value.trim(), lineHeight: it[tier]?.lineHeight || '' };
          }
        }, { tag: 'adjust-value' });
      });
    });
    row.querySelector('[data-act="del"]').addEventListener('click', () => {
      store.update((pr) => { pr.typography.hierarchy.splice(idx, 1); }, { tag: 'adjust-structure' });
    });
    row.querySelector('[data-act="up"]').addEventListener('click', () => {
      if (idx === 0) return;
      store.update((pr) => {
        const h = pr.typography.hierarchy;
        [h[idx - 1], h[idx]] = [h[idx], h[idx - 1]];
      }, { tag: 'adjust-structure' });
    });
    row.querySelector('[data-act="down"]').addEventListener('click', () => {
      store.update((pr) => {
        const h = pr.typography.hierarchy;
        if (idx >= h.length - 1) return;
        [h[idx + 1], h[idx]] = [h[idx], h[idx + 1]];
      }, { tag: 'adjust-structure' });
    });
    hBlock.append(row);
  });
  hBlock.querySelector('#adj-add-hier').addEventListener('click', () => {
    store.update((pr) => {
      pr.typography.hierarchy.push({ id: `t${Date.now().toString(36)}`, label: '새 단계', size: '18px', weight: '600', lineHeight: '1.5', letterSpacing: '0', family: 'heading' });
    }, { tag: 'adjust-structure' });
  });
  container.append(hBlock);
}

// ---------- 폰트 ----------
function renderFonts(container, store) {
  const p = store.project;
  const b = block('웹폰트', `<button class="btn btn-sm" id="adj-add-font">+ 폰트</button>`);
  if (!p.fonts.length) {
    b.insertAdjacentHTML('beforeend', `<div class="adj-note">감지된 웹폰트가 없습니다. 사용 중인 폰트를 추가하면 미리보기에 반영됩니다.</div>`);
  }
  p.fonts.forEach((f, idx) => {
    const row = document.createElement('div');
    row.className = 'adj-card';
    row.innerHTML = `
      <div class="adj-card-line">
        <input type="text" class="adj-input" data-k="family" value="${escape(f.family)}" placeholder="Font Family" aria-label="폰트 이름">
        <select class="adj-input" data-k="source" style="width:84px;flex:none" aria-label="불러오는 방식">
          <option value="google" ${f.source === 'google' ? 'selected' : ''}>CDN</option>
          <option value="system" ${f.source !== 'google' ? 'selected' : ''}>시스템</option>
        </select>
        <button class="icon-btn danger" data-act="del" title="삭제">✕</button>
      </div>
      <div class="adj-card-line">
        <input type="text" class="adj-input is-mono" data-k="weights" value="${escape((f.weights || []).join(', '))}" placeholder="400, 700" title="굵기 — 쉼표로 구분 (100~900)" aria-label="굵기 목록">
      </div>
      <div class="adj-card-line">
        <input type="text" class="adj-input is-mono" data-k="cssUrl" value="${escape(f.cssUrl)}" placeholder="CSS URL (비우면 Google Fonts에서 찾음)" aria-label="폰트 CSS URL">
      </div>`;
    row.querySelector('[data-k="family"]').addEventListener('input', (e) => {
      store.update((pr) => { pr.fonts[idx].family = e.target.value; }, { tag: 'adjust-value' });
    });
    row.querySelector('[data-k="source"]').addEventListener('change', (e) => {
      store.update((pr) => { pr.fonts[idx].source = e.target.value; }, { tag: 'adjust-value' });
    });
    row.querySelector('[data-k="weights"]').addEventListener('change', (e) => {
      const weights = [...new Set(e.target.value.split(/[\s,]+/).map(Number).filter((w) => w >= 100 && w <= 900))].sort((x, y) => x - y);
      e.target.value = weights.join(', ');
      store.update((pr) => { pr.fonts[idx].weights = weights; }, { tag: 'adjust-value' });
    });
    row.querySelector('[data-k="cssUrl"]').addEventListener('change', (e) => {
      const url = e.target.value.trim();
      const ok = !url || /^https:\/\//i.test(url);
      e.target.classList.toggle('is-invalid', !ok);
      if (ok) store.update((pr) => { pr.fonts[idx].cssUrl = url; }, { tag: 'adjust-value' });
    });
    row.querySelector('[data-act="del"]').addEventListener('click', () => {
      store.update((pr) => { pr.fonts.splice(idx, 1); }, { tag: 'adjust-structure' });
    });
    b.append(row);
  });
  b.querySelector('#adj-add-font').addEventListener('click', () => {
    store.update((pr) => {
      pr.fonts.push({ family: 'Noto Sans KR', weights: [400, 700], source: 'google', cssUrl: '' });
    }, { tag: 'adjust-structure' });
  });
  container.append(b);
  container.insertAdjacentHTML('beforeend', `
    <div class="adj-note">CDN으로 두면 Google Fonts에서 폰트를 불러와 미리보기에 적용합니다. CSS URL(https)을 적으면 그 주소를 씁니다. 제목·본문에 실제로 쓰려면 <strong>타이포그래피</strong> 탭의 폰트 패밀리 스택에도 이름을 넣으세요.</div>`);
}

// ---------- 스페이싱·모양 ----------
function renderSpacing(container, store) {
  const p = store.project;
  const PREFIX = { spacing: 'space', radius: 'radius', shadows: 'shadow', layout: 'layout', motion: 'duration', zindex: 'z' };
  const dimEditor = (title, key, unitHint, note = '') => {
    const b = block(title, `<button class="btn btn-sm" data-add>+ 추가</button>`);
    if (note) b.insertAdjacentHTML('beforeend', `<div class="adj-legend"><span class="adj-legend-rest">${note}</span></div>`);
    (p[key] || []).forEach((d, idx) => {
      const row = document.createElement('div');
      row.className = 'adj-dim-row';
      row.innerHTML = `
        <input type="text" class="adj-input is-mono is-id" data-k="id" value="${escape(d.id)}" spellcheck="false" title="토큰 이름 (CSS 변수 --${escape(d.id)})" aria-label="토큰 이름">
        <input type="text" class="adj-input is-mono" data-k="value" value="${escape(d.value)}" placeholder="${escape(unitHint)}" spellcheck="false" aria-label="값">
        <button class="icon-btn danger" data-act="del" title="삭제">✕</button>`;
      row.querySelector('[data-k="value"]').addEventListener('input', (e) => {
        store.update((pr) => { pr[key][idx].value = e.target.value; }, { tag: 'adjust-value' });
      });
      row.querySelector('[data-k="id"]').addEventListener('change', (e) => {
        const clean = slugify(e.target.value.replace(/^-+/, '')) || d.id;
        e.target.value = clean;
        store.update((pr) => { pr[key][idx].id = clean; }, { tag: 'adjust-value' });
      });
      row.querySelector('[data-act="del"]').addEventListener('click', () => {
        store.update((pr) => { pr[key].splice(idx, 1); }, { tag: 'adjust-structure' });
      });
      b.append(row);
    });
    b.querySelector('[data-add]').addEventListener('click', () => {
      store.update((pr) => {
        pr[key] = pr[key] || [];
        pr[key].push({ id: `${PREFIX[key] || key}-${pr[key].length + 1}`, value: '' });
      }, { tag: 'adjust-structure' });
    });
    return b;
  };
  container.append(dimEditor('Spacing', 'spacing', '16px'));
  container.append(dimEditor('레이아웃', 'layout', '1200px', '컨테이너 폭 · 섹션 여백 · 위젯/스택 간격 — 이름을 바꾸면 미리보기 연결이 끊깁니다'));
  container.append(dimEditor('Radius', 'radius', '12px', 'radius-sm · md · lg · full 이름은 컴포넌트가 직접 참조합니다'));
  container.append(dimEditor('Shadow', 'shadows', '0 4px 12px rgba(0,0,0,.1)'));
  container.append(dimEditor('Motion', 'motion', '200ms', '전환 시간(duration-*)과 가속 곡선(ease-*)'));
  container.append(dimEditor('Z-index', 'zindex', '100', '겹침 순서 — 드롭다운 < 고정 헤더 < 오버레이 < 모달 < 토스트'));
}

// ---------- 컴포넌트 ----------
function renderComponents(container, store, hooks) {
  const p = store.project;
  const on = new Set(p.siteTypes || []);

  // 사이트 종류
  const tb = block('사이트·앱 종류');
  tb.insertAdjacentHTML('beforeend', `<div class="adj-note" style="margin-bottom:8px">종류를 고르면 <strong>공통 에셋</strong> 아래에 그 종류에 필요한 에셋이 추가됩니다. 여러 개를 함께 고를 수 있습니다.</div>`);
  const chips = document.createElement('div');
  chips.className = 'type-chips';
  for (const kit of TYPE_KITS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `type-chip${on.has(kit.id) ? ' is-active' : ''}`;
    b.setAttribute('aria-pressed', on.has(kit.id) ? 'true' : 'false');
    b.title = kit.desc || '';
    b.innerHTML = `${escape(kit.label)}<small>${kit.components.length}</small>`;
    b.addEventListener('click', () => hooks.onToggleSiteType?.(kit.id));
    chips.append(b);
  }
  tb.append(chips);
  container.append(tb);

  // 킷별 컴포넌트 토글
  const kits = [COMMON_KIT, ...TYPE_KITS.filter((k) => on.has(k.id))];
  for (const kit of kits) {
    const shown = kit.components.filter((c) => isComponentOn(p, c.id)).length;
    const b = block(`${escape(kit.id === 'common' ? '공통 에셋' : `${kit.label} 에셋`)} (${shown}/${kit.components.length})`,
      `<span class="adj-block-actions"><button class="btn btn-sm" data-all="1">모두 켜기</button><button class="btn btn-sm" data-all="0">모두 끄기</button></span>`);
    b.querySelectorAll('[data-all]').forEach((btn) => btn.addEventListener('click', () => {
      const value = btn.dataset.all === '1';
      store.update((pr) => { for (const c of kit.components) pr.preview.components[c.id] = value; }, { tag: 'adjust-structure' });
    }));
    for (const c of kit.components) {
      const row = document.createElement('div');
      row.className = 'adj-toggle';
      row.innerHTML = `<button type="button" class="adj-toggle-name" title="미리보기에서 이 항목으로 이동">${escape(c.label)}<small>${escape(c.title)}</small></button>
        <label class="adj-switch"><input type="checkbox" ${isComponentOn(p, c.id) ? 'checked' : ''} aria-label="${escape(c.label)} 표시"><span></span></label>`;
      row.querySelector('input').addEventListener('change', (e) => {
        store.update((pr) => { pr.preview.components[c.id] = e.target.checked; }, { tag: 'adjust-value' });
      });
      row.querySelector('.adj-toggle-name').addEventListener('click', () => hooks.onJumpTo?.(`comp-${c.id}`));
      b.append(row);
    }
    container.append(b);
  }
  container.insertAdjacentHTML('beforeend', `
    <div class="adj-note">모든 에셋은 토큰만으로 그려집니다 — 색·라디우스·폰트를 바꾸면 즉시 반영됩니다. 항목 이름을 누르면 미리보기에서 그 위치로 이동합니다.</div>`);
}

// ---------- 내보내기 ----------
function renderExport(container, store, hooks) {
  const p = store.project;

  const nameBlock = block('프로젝트');
  nameBlock.append(field('이름', p.meta.name, (v) => {
    store.update((pr) => { pr.meta.name = v; }, { tag: 'adjust-value' });
  }));
  container.append(nameBlock);

  const exBlock = block('내보낼 빌더');
  const builders = [
    ['bricks', 'Bricks', '테마 스타일·팔레트·변수 JSON — 실전 검증 형식'],
    ['elementor', 'Elementor', 'Site Settings(키트) JSON'],
    ['greenshift', 'GreenShift', 'figma_settings JSON (+직접 적용)'],
    ['divi', 'Divi', '커스터마이저 JSON — 초기 형식·검증 대기'],
    ['builderius', 'Builderius', '디자인 토큰 JSON — 초기 형식·검증 대기'],
    ['generic', '공용 토큰', 'tokens.css / tokens.json(W3C) / Tailwind'],
  ];
  for (const [key, name, desc] of builders) {
    const row = document.createElement('label');
    row.className = 'export-item';
    row.style.cursor = 'pointer';
    row.innerHTML = `
      <input type="checkbox" ${p.export.builders[key] ? 'checked' : ''}>
      <span class="ex-main"><span class="ex-name">${name}</span><br><span class="ex-desc">${desc}</span></span>`;
    row.querySelector('input').addEventListener('change', (e) => {
      store.update((pr) => { pr.export.builders[key] = e.target.checked; }, { tag: 'adjust-value' });
    });
    exBlock.append(row);
  }
  container.append(exBlock);

  const dlBlock = block('내보내기');
  dlBlock.insertAdjacentHTML('beforeend', `
    <button class="btn btn-primary btn-block" id="adj-export-zip">ZIP 패키지 내려받기</button>
    <button class="btn btn-accent btn-sm btn-block" id="adj-export-peek" style="margin-top:8px">파일 미리보기 · 복사</button>
    <button class="btn btn-ghost btn-sm btn-block" id="adj-export-project" style="margin-top:8px">project.json만 저장</button>`);
  container.append(dlBlock);
  dlBlock.querySelector('#adj-export-zip').addEventListener('click', () => hooks.onExportZip?.());
  dlBlock.querySelector('#adj-export-project').addEventListener('click', () => hooks.onExportProject?.());
  dlBlock.querySelector('#adj-export-peek').addEventListener('click', () => hooks.onPeekFiles?.());

  // GreenShift 직접 적용
  const gsBlock = block('GreenShift 직접 적용');
  gsBlock.insertAdjacentHTML('beforeend', `
    <div class="adj-note" style="margin-bottom:10px">WordPress 사이트의 <b>애플리케이션 비밀번호</b>로 글로벌 변수·폰트를 즉시 등록합니다. 기존 설정은 GET으로 읽어 병합되므로 안전합니다. (GreenShift 설정 → AI and API에서 발급)</div>
    <div class="adj-field"><label>사이트 URL</label><input type="url" id="gs-url" placeholder="https://example.com"></div>
    <div class="adj-grid2">
      <div class="adj-field"><label>로그인 ID</label><input type="text" id="gs-login"></div>
      <div class="adj-field"><label>앱 비밀번호</label><input type="password" id="gs-pass" placeholder="xxxx xxxx xxxx xxxx"></div>
    </div>
    <button class="btn btn-accent btn-block" id="gs-apply">사이트에 적용</button>
    <div id="gs-status" style="font-size:12px;color:var(--dsg-faint);margin-top:8px"></div>`);
  container.append(gsBlock);
  gsBlock.querySelector('#gs-apply').addEventListener('click', async () => {
    const url = gsBlock.querySelector('#gs-url').value.trim();
    const login = gsBlock.querySelector('#gs-login').value.trim();
    const pass = gsBlock.querySelector('#gs-pass').value;
    const status = gsBlock.querySelector('#gs-status');
    if (!url || !login || !pass) { status.textContent = '세 값을 모두 입력하세요.'; return; }
    status.textContent = '적용 중…';
    hooks.onApplyGreenShift?.(url, login, pass, (msg, kind) => {
      status.textContent = msg;
      hooks.toast?.(msg, kind || 'ok');
    });
  });
}
