// kit/saas.js — SaaS·대시보드: 로그인 후 화면 (앱 셸·지표·테이블·설정)

import { icon, won } from './helpers.js';

const SWITCH = (on) => `<span class="pv-switch"><input type="checkbox"${on ? ' checked' : ''}><span class="pv-switch-track"></span><span class="pv-switch-knob"></span></span>`;

const menu = (name, label, { active = false, badge = '' } = {}) =>
  `<a class="k-saas-menu${active ? ' is-active' : ''}" href="#" onclick="return false">${icon(name, { size: 17 })}<span class="k-grow">${label}</span>${badge ? `<span class="k-saas-menu-badge">${badge}</span>` : ''}</a>`;

const spark = (points, tone) => `<svg class="k-saas-spark is-${tone}" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;

const kpi = (label, value, delta, up, good, points) => `
        <div class="k-panel k-saas-kpi">
          <div class="k-meta">${label}</div>
          <div class="k-saas-kpi-value">${value}</div>
          <div class="k-row is-between is-nowrap">
            <span class="pv-badge pv-badge-${good ? 'success' : 'danger'}">${up ? '▲' : '▼'} ${delta}</span>
            ${spark(points, good ? 'good' : 'bad')}
          </div>
        </div>`;

const bar = (label, a, b) => `<div class="k-saas-bar"><div class="k-saas-bar-cols"><span class="is-a" style="height:${a}%"></span><span class="is-b" style="height:${b}%"></span></div><span class="k-saas-bar-label">${label}</span></div>`;

const row = (name, mail, plan, status, tone, amount, date) => `
            <tr>
              <td class="k-saas-td-check"><input type="checkbox" class="pv-check" data-row aria-label="${name} 선택"></td>
              <td><div class="k-saas-cell-main">${name}</div><div class="k-meta">${mail}</div></td>
              <td>${plan}</td>
              <td><span class="pv-badge pv-badge-${tone}">${status}</span></td>
              <td class="num">${amount}</td>
              <td class="k-saas-col-date">${date}</td>
              <td class="k-saas-td-act"><button type="button" class="k-iconbtn is-plain" aria-label="${name} 더보기">${icon('more')}</button></td>
            </tr>`;

const usage = (label, used, total, pct, tone = '') => `
          <div class="pv-progress k-saas-usage${tone ? ` is-${tone}` : ''}">
            <div class="pv-progress-label"><span>${label}</span><span>${used} / ${total}</span></div>
            <div class="pv-progress-track"><div class="pv-progress-bar" style="width:${pct}%"></div></div>
          </div>`;

const invoice = (date, plan, amount) => `
          <li class="k-saas-invoice">
            <span class="k-grow"><span class="k-saas-cell-main">${date}</span><br><span class="k-meta">${plan}</span></span>
            <span class="k-saas-invoice-amount">${amount}</span>
            <span class="pv-badge pv-badge-success">결제 완료</span>
            <button type="button" class="k-iconbtn is-plain" aria-label="${date} 영수증 다운로드">${icon('download', { size: 17 })}</button>
          </li>`;

const notice = (name, tone, text, time, unread) => `
          <li class="k-saas-notice${unread ? ' is-unread' : ''}">
            <span class="k-saas-notice-dot"></span>
            <span class="k-saas-notice-ico is-${tone}">${icon(name, { size: 17 })}</span>
            <span class="k-grow"><span class="k-saas-notice-text">${text}</span><br><span class="k-meta">${time}</span></span>
          </li>`;

const todo = (label, done) => `
          <label class="k-saas-todo"><input type="checkbox" class="pv-check" data-todo${done ? ' checked' : ''}><span>${label}</span></label>`;

const cmd = (name, label, keys, active = false) => `
          <button type="button" class="k-saas-cmd-item${active ? ' is-active' : ''}" data-cmd>${icon(name, { size: 17 })}<span class="k-grow">${label}</span>${keys ? `<span class="k-saas-kbds">${keys.split(' ').map((k) => `<kbd>${k}</kbd>`).join('')}</span>` : ''}</button>`;

export default {
  id: 'saas', label: 'SaaS·대시보드', desc: '로그인 후 화면 — 앱 셸·지표·테이블·설정',
  components: [
    {
      id: 'saas-shell', label: '앱 셸 (사이드바·상단바)', title: 'App Shell',
      html: () => `
      <div class="k-saas-shell">
        <aside class="k-saas-side">
          <div class="k-saas-logo"><span class="k-saas-logo-mark">${icon('layers', { size: 16 })}</span>워크보드</div>
          <nav class="k-saas-nav">
            ${menu('home', '대시보드', { active: true })}
            ${menu('chart', '분석')}
            ${menu('users', '고객', { badge: '12' })}
            ${menu('file', '문서')}
            ${menu('card', '결제')}
            ${menu('settings', '설정')}
          </nav>
          <div class="k-saas-side-user">
            <span class="pv-avatar k-saas-avatar">김</span>
            <span class="k-grow"><span class="k-saas-cell-main">김도현</span><br><span class="k-meta">프로 요금제</span></span>
            ${icon('chevron-down', { size: 15 })}
          </div>
        </aside>
        <div class="k-saas-main">
          <header class="k-saas-top">
            <button type="button" class="k-iconbtn is-plain k-saas-burger" aria-label="메뉴 열기">${icon('menu')}</button>
            <label class="k-saas-search">${icon('search', { size: 16 })}<input type="search" placeholder="검색…" aria-label="검색"><kbd>⌘K</kbd></label>
            <button type="button" class="k-iconbtn is-plain k-saas-bell" aria-label="알림 3건">${icon('bell')}<span class="k-saas-bell-dot"></span></button>
            <span class="pv-avatar k-saas-avatar">김</span>
          </header>
          <div class="k-saas-content">
            <div class="k-row is-between"><div><div class="k-title is-lg">대시보드</div><div class="k-meta">2026년 12월 22일 화요일</div></div><button type="button" class="pv-btn pv-btn-primary pv-btn-sm">${icon('plus', { size: 15 })} 새 프로젝트</button></div>
            <div class="k-saas-slots"><span></span><span></span><span></span></div>
            <div class="k-saas-slot-lg">콘텐츠 영역</div>
          </div>
        </div>
      </div>`,
    },
    {
      id: 'saas-kpi', label: 'KPI 카드·차트', title: 'KPI · Chart',
      html: () => `
      <div class="k-grid k-grid-4 k-saas-kpis">
        ${kpi('월 매출', '₩48.2M', '12.4%', true, true, '0,26 14,22 28,24 42,16 56,18 70,10 84,12 100,4')}
        ${kpi('활성 사용자', '8,214', '5.1%', true, true, '0,24 14,20 28,21 42,18 56,13 70,14 84,8 100,6')}
        ${kpi('이탈률', '2.8%', '0.6%p', true, false, '0,22 14,24 28,18 42,20 56,14 70,15 84,9 100,7')}
        ${kpi('평균 응답 시간', '1.4시간', '18%', false, true, '0,6 14,9 28,8 42,14 56,16 70,20 84,22 100,26')}
      </div>
      <div class="k-panel k-saas-chart" data-saas-chart>
        <div class="k-row is-between">
          <div><div class="k-title">신규 가입 추이</div><div class="k-meta">단위: 명</div></div>
          <div class="k-saas-seg" role="group" aria-label="기간">
            <button type="button" class="is-active">7일</button><button type="button">30일</button><button type="button">90일</button>
          </div>
        </div>
        <div class="k-saas-chart-body">
          <div class="k-saas-axis"><span>400</span><span>300</span><span>200</span><span>100</span><span>0</span></div>
          <div class="k-saas-bars">
            ${bar('월', 52, 38)}${bar('화', 64, 44)}${bar('수', 48, 50)}${bar('목', 78, 56)}${bar('금', 90, 62)}${bar('토', 40, 30)}${bar('일', 34, 26)}
          </div>
        </div>
        <div class="k-saas-legend"><span><i class="is-a"></i>이번 기간</span><span><i class="is-b"></i>이전 기간</span></div>
      </div>`,
      wire: (el) => {
        const chart = el.querySelector('[data-saas-chart]');
        const seg = chart?.querySelector('.k-saas-seg');
        seg?.addEventListener('click', (e) => {
          const btn = e.target.closest('button');
          if (!btn) return;
          [...seg.children].forEach((b) => b.classList.toggle('is-active', b === btn));
          // 기간 전환 시 막대 높이를 순환시켜 변화만 보여준다
          const shift = [...seg.children].indexOf(btn) * 2 + 1;
          const cols = [...chart.querySelectorAll('.k-saas-bar-cols')];
          const heights = cols.map((c) => [...c.children].map((s) => s.style.height));
          cols.forEach((c, i) => [...c.children].forEach((s, j) => { s.style.height = heights[(i + shift) % cols.length][j]; }));
        });
      },
    },
    {
      id: 'saas-table', label: '데이터 테이블 (툴바·선택·페이지)', title: 'Data Table',
      html: () => `
      <div class="k-saas-tablebox" data-saas-table>
        <div class="k-saas-toolbar">
          <label class="k-saas-search is-field">${icon('search', { size: 16 })}<input type="search" placeholder="고객 이름·이메일 검색" aria-label="고객 검색"></label>
          <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">${icon('filter', { size: 15 })} 필터</button>
          <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">${icon('download', { size: 15 })} 내보내기</button>
        </div>
        <div class="k-saas-bulk" data-bulk hidden>
          <span><b data-count>0</b>개 선택됨</span>
          <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">${icon('mail', { size: 15 })} 메일 보내기</button>
          <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm k-saas-danger-text">${icon('trash', { size: 15 })} 삭제</button>
        </div>
        <div class="k-saas-scroll">
          <table class="pv-table k-saas-table">
            <thead><tr>
              <th class="k-saas-td-check"><input type="checkbox" class="pv-check" data-all aria-label="전체 선택"></th>
              <th><button type="button" class="k-saas-sort is-active">고객 <span>▲</span></button></th>
              <th><button type="button" class="k-saas-sort">요금제 <span>↕</span></button></th>
              <th>상태</th>
              <th class="num"><button type="button" class="k-saas-sort">결제액 <span>↕</span></button></th>
              <th class="k-saas-col-date">가입일</th>
              <th class="k-saas-td-act"></th>
            </tr></thead>
            <tbody>
              ${row('모아랩', 'admin@moalab.example', '팀', '활성', 'success', '₩390,000', '2026.03.14')}
              ${row('새봄스튜디오', 'hello@saebom.example', '프로', '활성', 'success', '₩120,000', '2026.05.02')}
              ${row('한결물산', 'it@hangyeol.example', '엔터프라이즈', '결제 대기', 'warn', '₩1,800,000', '2026.07.21')}
              ${row('오르빗', 'team@orbit.example', '프로', '체험 중', 'primary', '₩0', '2026.12.09')}
              ${row('노스베이', 'ops@northbay.example', '팀', '해지', 'danger', '₩0', '2025.11.30')}
            </tbody>
          </table>
        </div>
        <div class="k-saas-tablefoot">
          <span class="k-meta">1–10 / 128</span>
          <div class="pv-pagination">
            <button type="button" class="pv-page" disabled aria-label="이전">‹</button>
            <button type="button" class="pv-page is-current">1</button>
            <button type="button" class="pv-page">2</button>
            <button type="button" class="pv-page">3</button>
            <button type="button" class="pv-page" aria-label="다음">›</button>
          </div>
        </div>
      </div>`,
      wire: (el) => {
        const box = el.querySelector('[data-saas-table]');
        if (!box) return;
        const all = box.querySelector('[data-all]');
        const rows = [...box.querySelectorAll('[data-row]')];
        const bulk = box.querySelector('[data-bulk]');
        const sync = () => {
          const n = rows.filter((r) => r.checked).length;
          rows.forEach((r) => r.closest('tr').classList.toggle('is-selected', r.checked));
          bulk.hidden = n === 0;
          bulk.querySelector('[data-count]').textContent = String(n);
          all.checked = n === rows.length;
          all.indeterminate = n > 0 && n < rows.length;
        };
        all.addEventListener('change', () => { rows.forEach((r) => { r.checked = all.checked; }); sync(); });
        rows.forEach((r) => r.addEventListener('change', sync));
        box.querySelectorAll('.k-saas-sort').forEach((btn) => btn.addEventListener('click', () => {
          const asc = btn.classList.contains('is-active') && btn.querySelector('span').textContent === '▲';
          box.querySelectorAll('.k-saas-sort').forEach((b) => { b.classList.remove('is-active'); b.querySelector('span').textContent = '↕'; });
          btn.classList.add('is-active');
          btn.querySelector('span').textContent = asc ? '▼' : '▲';
        }));
      },
    },
    {
      id: 'saas-settings', label: '설정 화면', title: 'Settings',
      html: () => `
      <div class="k-saas-settings">
        <section class="k-saas-set">
          <div class="k-saas-set-info"><div class="k-title is-sm">프로필</div><p class="k-meta">팀원에게 표시되는 이름과 연락처입니다.</p></div>
          <div class="k-saas-set-body k-panel">
            <div class="k-grid k-grid-2 k-saas-fields">
              <label class="k-saas-field"><span>이름</span><input class="pv-input" type="text" value="김도현"></label>
              <label class="k-saas-field"><span>직함</span><input class="pv-input" type="text" value="운영 매니저"></label>
            </div>
            <label class="k-saas-field"><span>이메일</span><input class="pv-input" type="email" value="dohyun@example.com"><small class="k-meta">이메일을 바꾸면 인증 메일이 발송됩니다.</small></label>
          </div>
        </section>
        <section class="k-saas-set">
          <div class="k-saas-set-info"><div class="k-title is-sm">알림</div><p class="k-meta">받고 싶은 알림만 켜 두세요.</p></div>
          <div class="k-saas-set-body k-panel k-saas-toggles">
            <label class="k-saas-toggle"><span class="k-grow"><span class="k-saas-cell-main">새 댓글·멘션</span><br><span class="k-meta">내가 언급되면 바로 알려 줍니다.</span></span>${SWITCH(true)}</label>
            <label class="k-saas-toggle"><span class="k-grow"><span class="k-saas-cell-main">주간 요약 메일</span><br><span class="k-meta">매주 월요일 오전 9시에 발송됩니다.</span></span>${SWITCH(true)}</label>
            <label class="k-saas-toggle"><span class="k-grow"><span class="k-saas-cell-main">제품 소식·이벤트</span><br><span class="k-meta">새 기능과 프로모션 안내입니다.</span></span>${SWITCH(false)}</label>
          </div>
        </section>
        <section class="k-saas-set">
          <div class="k-saas-set-info"><div class="k-title is-sm k-saas-danger-text">위험 구역</div><p class="k-meta">되돌릴 수 없는 작업입니다.</p></div>
          <div class="k-saas-set-body k-saas-dangerbox">
            <span class="k-grow"><span class="k-saas-cell-main">계정 삭제</span><br><span class="k-meta">모든 프로젝트와 데이터가 영구 삭제됩니다.</span></span>
            <button type="button" class="pv-btn pv-btn-sm k-saas-btn-danger">계정 삭제</button>
          </div>
        </section>
        <div class="k-saas-savebar">
          <span class="k-meta">${icon('info', { size: 15 })} 저장하지 않은 변경 사항이 있습니다.</span>
          <span class="k-row"><button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">취소</button><button type="button" class="pv-btn pv-btn-primary pv-btn-sm">변경 사항 저장</button></span>
        </div>
      </div>`,
    },
    {
      id: 'saas-billing', label: '요금제·사용량·결제 내역', title: 'Billing · Usage',
      html: () => `
      <div class="k-grid k-grid-2 k-saas-billing">
        <div class="k-panel k-saas-plan">
          <div class="k-row is-between"><span class="pv-badge pv-badge-primary">현재 요금제</span><span class="k-meta">다음 결제일 2027.01.15</span></div>
          <div class="k-saas-plan-name">프로 <small>${won(29000)} / 월</small></div>
          <p class="k-meta">팀원 10명 · 프로젝트 무제한 · 우선 지원</p>
          <div class="k-row"><button type="button" class="pv-btn pv-btn-primary pv-btn-sm">${icon('zap', { size: 15 })} 업그레이드</button><button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">요금제 변경</button></div>
        </div>
        <div class="k-panel k-stack k-saas-usages">
          <div class="k-title is-sm">이번 달 사용량</div>
          ${usage('팀원', '7명', '10명', 70)}
          ${usage('저장 용량', '42GB', '50GB', 84, 'warn')}
          ${usage('API 호출', '98,200', '100,000', 98, 'danger')}
        </div>
      </div>
      <div class="k-panel k-saas-invoices">
        <div class="k-row is-between"><div class="k-title is-sm">결제 내역</div><a class="k-link k-meta" href="#" onclick="return false">전체 보기</a></div>
        <ul>
          ${invoice('2026.12.15', '프로 · 월간', won(29000))}
          ${invoice('2026.11.15', '프로 · 월간', won(29000))}
          ${invoice('2026.10.15', '스타터 · 월간', won(12000))}
        </ul>
      </div>`,
    },
    {
      id: 'saas-notify', label: '알림 목록·온보딩 체크리스트', title: 'Notifications · Onboarding',
      html: () => `
      <div class="k-grid k-grid-2 k-saas-notify">
        <div class="k-panel k-saas-notices" data-saas-notices>
          <div class="k-row is-between"><div class="k-title is-sm">알림 <span class="pv-badge pv-badge-primary" data-unread>2</span></div><button type="button" class="k-link k-meta k-saas-linkbtn" data-readall>모두 읽음</button></div>
          <ul>
            ${notice('message', 'primary', '<b>이서연</b>님이 견적서 초안에 댓글을 남겼습니다.', '5분 전', true)}
            ${notice('alert', 'warn', 'API 호출량이 한도의 <b>98%</b>에 도달했습니다.', '1시간 전', true)}
            ${notice('check-circle', 'success', '12월 결제가 정상 처리되었습니다.', '어제', false)}
            ${notice('users', 'primary', '<b>박준영</b>님이 팀에 합류했습니다.', '3일 전', false)}
          </ul>
        </div>
        <div class="k-panel k-saas-onboard" data-saas-onboard>
          <div class="k-title is-sm">시작하기</div>
          <div class="pv-progress">
            <div class="pv-progress-label"><span>설정 진행률</span><span data-pct>50%</span></div>
            <div class="pv-progress-track"><div class="pv-progress-bar" data-bar style="width:50%"></div></div>
          </div>
          <div class="k-saas-todos">
            ${todo('프로필 완성하기', true)}
            ${todo('첫 프로젝트 만들기', true)}
            ${todo('팀원 초대하기', false)}
            ${todo('메신저 연동하기', false)}
          </div>
        </div>
      </div>`,
      wire: (el) => {
        const box = el.querySelector('[data-saas-notices]');
        box?.querySelector('[data-readall]')?.addEventListener('click', () => {
          box.querySelectorAll('.is-unread').forEach((n) => n.classList.remove('is-unread'));
          box.querySelector('[data-unread]').hidden = true;
        });
        const ob = el.querySelector('[data-saas-onboard]');
        const todos = [...(ob?.querySelectorAll('[data-todo]') || [])];
        const sync = () => {
          const pct = Math.round((todos.filter((t) => t.checked).length / todos.length) * 100);
          ob.querySelector('[data-pct]').textContent = `${pct}%`;
          ob.querySelector('[data-bar]').style.width = `${pct}%`;
        };
        todos.forEach((t) => t.addEventListener('change', sync));
      },
    },
    {
      id: 'saas-command', label: '커맨드 팔레트·빠른 검색', title: 'Command Palette',
      html: () => `
      <div class="k-grid k-grid-2 k-saas-cmds">
        <div class="k-saas-cmd">
          <label class="k-saas-cmd-input">${icon('search', { size: 18 })}<input type="search" value="프로" aria-label="명령 검색"><kbd>ESC</kbd></label>
          <div class="k-saas-cmd-list">
            <div class="k-saas-cmd-group">바로가기</div>
            ${cmd('file', '<mark>프로</mark>젝트 목록 열기', 'G P', true)}
            ${cmd('plus', '새 <mark>프로</mark>젝트 만들기', '⌘ N')}
            ${cmd('user', '<mark>프로</mark>필 설정', '')}
            <div class="k-saas-cmd-group">최근 문서</div>
            ${cmd('clock', '2027 상반기 <mark>프로</mark>모션 기획안', '')}
            ${cmd('clock', '신규 <mark>프로</mark>세스 정리', '')}
          </div>
          <div class="k-saas-cmd-foot"><span><kbd>↑</kbd><kbd>↓</kbd> 이동</span><span><kbd>↵</kbd> 열기</span></div>
        </div>
        <div class="k-saas-cmd">
          <label class="k-saas-cmd-input">${icon('search', { size: 18 })}<input type="search" value="ㅁㄴㅇㄹ" aria-label="명령 검색 (결과 없음)"><kbd>ESC</kbd></label>
          <div class="k-saas-cmd-empty">
            <span class="k-saas-cmd-empty-ico">${icon('search', { size: 22 })}</span>
            <div class="k-title is-sm">검색 결과가 없습니다</div>
            <p class="k-meta">다른 검색어를 입력하거나 철자를 확인해 주세요.</p>
            <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">검색어 지우기</button>
          </div>
        </div>
      </div>`,
      wire: (el) => {
        el.querySelectorAll('.k-saas-cmd-list').forEach((list) => {
          const items = [...list.querySelectorAll('[data-cmd]')];
          const select = (it) => items.forEach((x) => x.classList.toggle('is-active', x === it));
          items.forEach((it) => { it.addEventListener('mouseenter', () => select(it)); it.addEventListener('focus', () => select(it)); });
        });
      },
    },
  ],
};
