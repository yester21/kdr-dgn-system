// app.js — 배선: URL 가져오기, 섹션 전환, 미리보기·조정 패널 갱신, 저장/내보내기

import { Store, SECTIONS } from './store.js';
import { normalizeUrl, fetchPage } from './proxy.js';
import { extractDesignSystem } from './extract.js';
import { ensureDarkValues } from './scale.js';
import { renderPreview, applyTokens } from './preview.js';
import { renderAdjust } from './adjust.js';
import { exportZip, exportProjectJson, exportSingleFile } from './export.js';
import { buildExports } from './exporters.js';
import { TYPE_KITS } from './kit/index.js';
import { applyToGreenShift } from './rest.js';
import { SAMPLE_PROJECT } from './sample.js';
import { readTextFile, debounce } from './util.js';

const $ = (sel) => document.querySelector(sel);

const store = new Store(Store.loadSaved() || SAMPLE_PROJECT);
ensureDarkValues(store.project);

let activeSection = 'colors';

/* ---------- 토스트 ---------- */

function toast(msg, kind = 'ok') {
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = msg;
  const area = $('#toast-area');
  while (area.children.length >= 3) area.firstElementChild.remove();
  area.append(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; }, 2600);
  setTimeout(() => el.remove(), 3000);
}

/* ---------- 모달 ---------- */

function openModal({ title, build, actions = [] }) {
  const root = $('#modal-root');
  const back = document.createElement('div');
  back.className = 'modal-backdrop';
  back.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head"><span class="modal-title"></span>
        <button class="icon-btn" data-close aria-label="닫기">✕</button></div>
      <div class="modal-body"></div>
      <div class="modal-foot"></div>
    </div>`;
  back.querySelector('.modal-title').textContent = title;
  const body = back.querySelector('.modal-body');
  build?.(body);
  const foot = back.querySelector('.modal-foot');
  const opener = document.activeElement;
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const close = () => {
    back.remove();
    document.removeEventListener('keydown', onKey);
    opener?.focus?.();
  };
  document.addEventListener('keydown', onKey);
  for (const a of actions) {
    const btn = document.createElement('button');
    btn.className = `btn ${a.class || 'btn-ghost'}`;
    btn.textContent = a.label;
    btn.addEventListener('click', () => a.onClick?.(body, close));
    foot.append(btn);
  }
  back.addEventListener('click', (e) => { if (e.target === back) close(); });
  back.querySelector('[data-close]').addEventListener('click', close);
  root.append(back);
  return close;
}

/* ---------- 미리보기 / 조정 패널 갱신 ---------- */

const canvas = $('#pv-canvas');

function repaintPreview() {
  const theme = store.project.preview.theme;
  canvas.dataset.theme = theme;
  applyTokens(canvas, store.project, theme);
  renderPreview(canvas, store.project, {
    onCopyColor: (t, copied) => toast(`${t.name} — ${copied} 복사됨`, 'ok'),
  });
}

function repaintAdjust() {
  renderAdjust($('#adjust-pane'), store, activeSection, {
    toast,
    onExportZip: () => doExportZip(),
    onExportProject: () => { exportProjectJson(store.project); toast('project.json을 저장했습니다', 'ok'); },
    onPeekFiles: () => openFilesModal(),
    onToggleSiteType: (id) => toggleSiteType(id),
    onJumpTo: (elId) => jumpTo(elId),
    onApplyGreenShift: (url, login, pass, report) => {
      applyToGreenShift(store.project, url, login, pass, report).catch((e) => report(`오류: ${e.message}`, 'error'));
    },
  });
}

const repaintPreviewDebounced = debounce(repaintPreview, 60);

store.on('project', (e) => {
  repaintPreviewDebounced();
  if (e.tag !== 'adjust-value') repaintAdjust();
  updateHeaderMeta();
  renderTypeBar();
  updateHistoryButtons();
  if (e.replaced) syncToolbarToggles();
});
store.on('persist-error', () => toast('브라우저 저장 공간이 부족해 자동 저장하지 못했습니다 — 상단 "저장"으로 파일을 받아 두세요', 'warn'));

/* ---------- 되돌리기 / 다시 실행 ---------- */

function updateHistoryButtons() {
  $('#btn-undo').disabled = !store.canUndo;
  $('#btn-redo').disabled = !store.canRedo;
}
$('#btn-undo').addEventListener('click', () => { if (store.undo()) toast('되돌렸습니다'); });
$('#btn-redo').addEventListener('click', () => { if (store.redo()) toast('다시 실행했습니다'); });
document.addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
  const key = e.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  // 입력 중에는 브라우저의 글자 단위 실행 취소를 그대로 둔다
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  e.preventDefault();
  if (key === 'y' || e.shiftKey) $('#btn-redo').click(); else $('#btn-undo').click();
});

/* ---------- 사이트·앱 종류 ---------- */

function renderTypeBar() {
  const wrap = $('#type-bar-chips');
  const on = new Set(store.project.siteTypes);
  const common = document.createElement('span');
  common.className = 'type-chip is-fixed';
  common.textContent = '공통';
  common.title = '공통 에셋은 항상 포함됩니다';
  const chips = [common];
  for (const kit of TYPE_KITS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `type-chip${on.has(kit.id) ? ' is-active' : ''}`;
    b.setAttribute('aria-pressed', on.has(kit.id) ? 'true' : 'false');
    b.title = kit.desc || '';
    b.textContent = kit.label;
    b.addEventListener('click', () => toggleSiteType(kit.id));
    chips.push(b);
  }
  wrap.replaceChildren(...chips);
}

function toggleSiteType(id) {
  const kit = TYPE_KITS.find((k) => k.id === id);
  if (!kit) return;
  const adding = !store.project.siteTypes.includes(id);
  store.update((pr) => {
    pr.siteTypes = adding ? [...pr.siteTypes, id] : pr.siteTypes.filter((t) => t !== id);
  }, { tag: 'site-type' });
  if (adding) {
    toast(`${kit.label} 에셋 ${kit.components.length}종을 추가했습니다`, 'ok');
    jumpTo(`kit-${id}`, 140);
  }
}

// 미리보기에서 해당 요소로 이동 (다시 그린 뒤 실행되도록 지연)
function jumpTo(elId, delay = 0) {
  spyLockUntil = Date.now() + 900 + delay;
  setTimeout(() => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.add('is-flash');
    setTimeout(() => el.classList.remove('is-flash'), 1200);
  }, delay);
}

function syncToolbarToggles() {
  for (const b of $('#theme-seg').children) b.classList.toggle('is-active', b.dataset.theme === store.project.preview.theme);
  for (const b of $('#vp-seg').children) b.classList.toggle('is-active', b.dataset.viewport === (store.project.preview.viewport || 'desktop'));
}

function updateHeaderMeta() {
  $('#pv-project-name').textContent = store.project.meta.name || '새 프로젝트';
  $('#pv-source-url').textContent = store.project.meta.sourceUrl || '';
  const badge = $('#source-badge');
  if (store.project.meta.sourceUrl) {
    badge.hidden = false;
    badge.textContent = store.project.meta.sourceUrl.replace(/^https?:\/\//, '');
    badge.title = store.project.meta.sourceUrl;
  } else {
    badge.hidden = true;
  }
}

/* ---------- 좌측 내비 ---------- */

function renderNav() {
  const nav = $('#side-nav');
  nav.replaceChildren();
  for (const s of SECTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `nav-chip${s.id === activeSection ? ' is-active' : ''}`;
    btn.textContent = s.label;
    if (s.id === activeSection) btn.setAttribute('aria-current', 'true');
    btn.addEventListener('click', () => selectSection(s.id));
    nav.append(btn);
  }
}

function selectSection(id) {
  activeSection = id;
  renderNav();
  repaintAdjust();
  $('#adjust-pane').scrollTop = 0;
  const target = $(`#sec-${id}`);
  // 내보내기는 미리보기 섹션이 없다 — 보던 위치를 그대로 둔다
  if (target) {
    spyLockUntil = Date.now() + 900;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// 미리보기를 스크롤하면 좌측 패널이 보고 있는 섹션을 따라간다.
// (좌측에서 입력 중이거나 내보내기 탭일 때, 버튼으로 이동 중일 때는 건드리지 않는다)
let spyLockUntil = 0;
$('#pv-scroll').addEventListener('scroll', debounce(() => {
  if (Date.now() < spyLockUntil || activeSection === 'export') return;
  if ($('#side-panel').contains(document.activeElement) && document.activeElement.matches('input, textarea, select')) return;
  const top = $('#pv-scroll').getBoundingClientRect().top + 120;
  let current = null;
  for (const s of SECTIONS) {
    const el = $(`#sec-${s.id}`);
    if (el && el.getBoundingClientRect().top <= top) current = s.id;
  }
  if (current && current !== activeSection) {
    activeSection = current;
    renderNav();
    repaintAdjust();
  }
}, 120), { passive: true });

/* ---------- 테마 토글 ---------- */

$('#theme-seg').addEventListener('click', (e) => {
  const btn = e.target.closest('.seg-btn');
  if (!btn) return;
  const theme = btn.dataset.theme;
  store.update((pr) => { pr.preview.theme = theme; }, { tag: 'theme' });
  for (const b of $('#theme-seg').children) b.classList.toggle('is-active', b === btn);
});

/* ---------- 뷰포트 전환 (반응형 폰트 미리보기) ---------- */

$('#vp-seg').addEventListener('click', (e) => {
  const btn = e.target.closest('.seg-btn');
  if (!btn) return;
  const viewport = btn.dataset.viewport;
  store.update((pr) => { pr.preview.viewport = viewport; }, { tag: 'viewport' });
  for (const b of $('#vp-seg').children) b.classList.toggle('is-active', b === btn);
});

/* ---------- URL 가져오기 ---------- */

async function runExtraction(html, baseUrl, via) {
  const project = await extractDesignSystem(html, baseUrl, {
    onProgress: (m) => toast(m),
  });
  ensureDarkValues(project);
  store.replace(project);
  const labels = project.siteTypes.map((id) => TYPE_KITS.find((k) => k.id === id)?.label).filter(Boolean);
  toast(`추출 완료 (${via}) — 좌측에서 조정하고 내보내세요`, 'ok');
  if (labels.length) toast(`사이트 종류 추정: ${labels.join(' · ')} — 미리보기 위에서 바꿀 수 있습니다`);
}

$('#url-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = $('#url-input').value;
  const url = normalizeUrl(raw);
  if (!url) { toast('URL 형식을 확인하세요', 'error'); return; }
  const btn = $('#btn-fetch');
  btn.disabled = true;
  btn.textContent = '가져오는 중…';
  try {
    const result = await fetchPage(url, { onProgress: (m) => toast(m) });
    if (!result) {
      toast('프록시 전체 실패 — 소스 붙여넣기로 시도하세요', 'error');
      openPasteModal(url);
      return;
    }
    await runExtraction(result.html, url, `프록시: ${result.via}`);
  } catch (err) {
    toast(`오류: ${err.message || err}`, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '가져오기';
  }
});

function openPasteModal(url) {
  openModal({
    title: '페이지 소스 붙여넣기',
    build: (body) => {
      body.insertAdjacentHTML('beforeend', `
        <div class="adj-note" style="margin-bottom:10px">
          대상 사이트에서 <b>우클릭 → 페이지 소스 보기</b>(또는 Ctrl+U)로 전체 HTML을 복사해 아래에 붙여넣으세요.
          외부 CSS 파일도 함께 분석하려면 사이트 URL을 상단 입력창에 남겨두세요(프록시가 CSS 파일은 가져올 수 있는 경우가 있습니다).
        </div>
        <textarea placeholder="<!doctype html> …"></textarea>`);
      const ta = body.querySelector('textarea');
      ta.value = '';
      setTimeout(() => ta.focus(), 50);
    },
    actions: [
      { label: '취소', onClick: (_b, close) => close() },
      {
        label: '분석 시작', class: 'btn-primary',
        onClick: async (body, close) => {
          const html = body.querySelector('textarea').value;
          if (!html.includes('<')) { toast('HTML 소스가 아닌 것 같습니다', 'error'); return; }
          close();
          const baseUrl = normalizeUrl($('#url-input').value) || url || '';
          try {
            await runExtraction(html, baseUrl, '소스 붙여넣기');
          } catch (err) {
            toast(`분석 오류: ${err.message || err}`, 'error');
          }
        },
      },
    ],
  });
}

$('#btn-paste').addEventListener('click', () => openPasteModal($('#url-input').value));

/* ---------- 저장 / 열기 / 내보내기 ---------- */

$('#btn-save').addEventListener('click', () => {
  exportProjectJson(store.project);
  toast('project.json을 저장했습니다', 'ok');
});

$('#btn-reset').addEventListener('click', () => {
  openModal({
    title: '샘플 프로젝트로 되돌릴까요?',
    build: (body) => {
      body.insertAdjacentHTML('beforeend', `<div class="adj-note">지금 프로젝트의 토큰·설정이 샘플 값으로 바뀝니다. 되돌리기(↶)로 복구할 수 있지만, 필요하면 먼저 <b>저장</b>으로 project.json을 받아 두세요.</div>`);
    },
    actions: [
      { label: '취소', onClick: (_b, close) => close() },
      { label: '샘플로 되돌리기', class: 'btn-primary', onClick: (_b, close) => {
        close();
        const sample = structuredClone(SAMPLE_PROJECT);
        ensureDarkValues(sample);
        store.replace(sample);
        toast('샘플 프로젝트를 불러왔습니다', 'ok');
      } },
    ],
  });
});

/* ---------- 내보낼 파일 미리보기 ---------- */

function openFilesModal() {
  let files;
  try {
    files = buildExports(store.project);
  } catch (err) {
    toast(`내보내기 오류: ${err.message || err}`, 'error');
    return;
  }
  let current = files.find((f) => f.path === 'generic/tokens.css') || files[0];
  openModal({
    title: `내보낼 파일 ${files.length}개`,
    build: (body) => {
      body.classList.add('files-modal');
      const list = document.createElement('div');
      list.className = 'files-list';
      const view = document.createElement('div');
      view.className = 'files-view';
      view.innerHTML = `<div class="files-view-head"><span class="files-path"></span>
        <span><button class="btn btn-sm btn-ghost" data-copy>복사</button> <button class="btn btn-sm btn-ghost" data-dl>이 파일만 받기</button></span></div><pre tabindex="0"></pre>`;
      const show = (f) => {
        current = f;
        view.querySelector('.files-path').textContent = f.path;
        view.querySelector('pre').textContent = f.content;
        for (const b of list.children) b.classList.toggle('is-active', b.dataset.path === f.path);
      };
      for (const f of files) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'files-item';
        b.dataset.path = f.path;
        b.textContent = f.path;
        b.addEventListener('click', () => show(f));
        list.append(b);
      }
      view.querySelector('[data-copy]').addEventListener('click', () => {
        navigator.clipboard?.writeText(current.content)
          .then(() => toast(`${current.path} 내용을 복사했습니다`, 'ok'))
          .catch(() => toast('복사하지 못했습니다 — 내용을 직접 선택해 복사하세요', 'error'));
      });
      view.querySelector('[data-dl]').addEventListener('click', () => exportSingleFile(store.project, current.path));
      body.append(list, view);
      show(current);
    },
    actions: [
      { label: '닫기', onClick: (_b, close) => close() },
      { label: 'ZIP 전체 내려받기', class: 'btn-primary', onClick: (_b, close) => { close(); doExportZip(); } },
    ],
  });
}

$('#btn-open').addEventListener('click', () => $('#file-json').click());
$('#file-json').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await readTextFile(file);
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || !data.colors) throw new Error('project.json 구조가 아닙니다');
    ensureDarkValues(data);
    store.replace(data);
    toast('프로젝트를 불러왔습니다', 'ok');
  } catch (err) {
    toast(`불러오기 실패: ${err.message}`, 'error');
  }
});

function doExportZip() {
  try {
    const files = exportZip(store.project);
    toast(`${files.length}개 파일 ZIP으로 내보냈습니다 — IMPORT-GUIDE.md 참고`, 'ok');
  } catch (err) {
    toast(`내보내기 오류: ${err.message || err}`, 'error');
  }
}
$('#btn-export').addEventListener('click', doExportZip);

/* ---------- 초기 렌더 ---------- */

renderNav();
renderTypeBar();
repaintAdjust();
repaintPreview();
updateHeaderMeta();
updateHistoryButtons();
syncToolbarToggles();
