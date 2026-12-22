// kit/app.js — 모바일 앱 킷: 폰 프레임 안의 네이티브 패턴 (내비·온보딩·시트·상태·홈) + 낱개 요소

import { icon, ph } from './helpers.js';

// 폰 프레임 — 상태바 + 화면. overlay는 화면 위에 덮이는 레이어(딤·시트·다이얼로그).
function phone(body, { overlay = '', cls = '' } = {}) {
  return `
  <div class="k-app-phone ${cls}">
    <div class="k-app-status"><span>9:41</span><span class="k-app-status-r"><i class="k-app-sig"></i><i class="k-app-batt"></i></span></div>
    <div class="k-app-screen">${body}</div>
    ${overlay}
    <span class="k-app-homebar"></span>
  </div>`;
}

const tab = (ic, label, { on = false, badge = '' } = {}) => `
  <button type="button" class="k-app-tab${on ? ' is-active' : ''}">
    <span class="k-app-tab-ico">${icon(ic, { size: 20 })}${badge ? `<i class="k-app-tab-badge">${badge}</i>` : ''}</span>
    <span>${label}</span>
  </button>`;

const tabbar = () => `
  <nav class="k-app-tabbar" data-tabbar>
    ${tab('home', '홈', { on: true })}${tab('search', '검색')}${tab('calendar', '일정')}${tab('message', '채팅', { badge: '3' })}${tab('user', '내 정보')}
  </nav>`;

const cell = (ic, title, sub, right) => `
  <div class="k-app-cell">
    <span class="k-app-cell-ico">${icon(ic, { size: 17 })}</span>
    <span class="k-grow"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>
    ${right}
  </div>`;

const chev = `<span class="k-app-chev">${icon('chevron-right', { size: 16 })}</span>`;
const sw = (on) => `<span class="pv-switch k-app-switch"><input type="checkbox"${on ? ' checked' : ''}><span class="pv-switch-track"></span><span class="pv-switch-knob"></span></span>`;

const appbar = (title, { left = 'chevron-left', right = 'more' } = {}) => `
  <header class="k-app-bar">
    <button type="button" class="k-app-bar-btn" aria-label="뒤로">${icon(left, { size: 20 })}</button>
    <span class="k-app-bar-title">${title}</span>
    <button type="button" class="k-app-bar-btn" aria-label="더보기">${icon(right, { size: 20 })}</button>
  </header>`;

const feedCard = (v, tag, title, meta) => `
  <div class="k-app-feed">
    <span class="k-thumb is-wide">${ph(v)}</span>
    <div class="k-app-feed-body"><span class="k-eyebrow">${tag}</span><b>${title}</b><small>${meta}</small></div>
  </div>`;

const skel = () => `
  <div class="k-app-skel-row"><i class="k-app-skel is-circle"></i><span class="k-grow"><i class="k-app-skel" style="width:70%"></i><i class="k-app-skel" style="width:45%"></i></span></div>`;

// 뒤 배경으로 깔리는 흐린 목록 (시트·다이얼로그 데모용)
const backdropList = (title) => `
  ${appbar(title)}
  <div class="k-app-body">
    <div class="k-app-group">
      ${cell('image', '여름 제주 여행', '사진 128장', chev)}
      ${cell('file', '2026 가계부', '어제 수정됨', chev)}
      ${cell('book', '독서 기록', '12권', chev)}
      ${cell('layers', '프로젝트 자료', '파일 34개', chev)}
    </div>
  </div>`;

function wireToggle(el, groupSel, itemSel) {
  el.querySelectorAll(groupSel).forEach((group) => {
    const items = [...group.querySelectorAll(itemSel)];
    items.forEach((item) => item.addEventListener('click', () => {
      items.forEach((x) => x.classList.toggle('is-active', x === item));
    }));
  });
}

export default {
  id: 'app',
  label: '모바일 앱',
  desc: '앱 화면 프레임과 네이티브 패턴',
  components: [
    {
      id: 'app-navigation', label: '앱바·탭바·리스트', title: 'App Navigation',
      html: () => `
      <div class="k-app-phones">
        ${phone(`
          ${appbar('알림 설정')}
          <div class="k-app-body">
            <div class="k-app-seg" data-seg>
              <button type="button" class="is-active">전체</button><button type="button">활동</button><button type="button">혜택</button>
            </div>
            <div class="k-app-group">
              ${cell('bell', '푸시 알림', '새 소식을 바로 받아요', sw(true))}
              ${cell('mail', '이메일 알림', '주 1회 요약', sw(false))}
              ${cell('gift', '혜택·이벤트', '쿠폰과 할인 소식', sw(true))}
            </div>
            <div class="k-app-group">
              ${cell('clock', '방해 금지 시간', '오후 10:00 – 오전 8:00', chev)}
              ${cell('globe', '언어', '한국어', chev)}
            </div>
          </div>
          ${tabbar()}`)}
        ${phone(`
          <div class="k-app-body">
            <div class="k-app-large">둘러보기</div>
            <div class="k-app-search">${icon('search', { size: 16 })}<span>모임, 장소, 사람 검색</span>${icon('mic', { size: 16 })}</div>
            ${feedCard(0, '이번 주 추천', '주말에 걷기 좋은 숲길 5곳', '읽는 시간 4분')}
            ${feedCard(2, '새 모임', '성수동 드로잉 클럽', '멤버 48명 · 매주 토요일')}
          </div>
          <button type="button" class="k-app-fab" aria-label="새 글 쓰기">${icon('plus', { size: 22 })}</button>
          ${tabbar()}`)}
      </div>`,
      wire(el) {
        wireToggle(el, '[data-tabbar]', '.k-app-tab');
        wireToggle(el, '[data-seg]', 'button');
      },
    },
    {
      id: 'app-onboarding', label: '온보딩·로그인·권한', title: 'Onboarding & Sign-in',
      html: () => `
      <div class="k-app-phones">
        ${phone(`
          <div class="k-app-body k-app-center">
            <button type="button" class="k-app-skip">건너뛰기</button>
            <span class="k-app-illust">${ph(3)}</span>
            <div class="k-app-h">하루 기록을 한곳에</div>
            <p class="k-app-p">일정, 메모, 사진을 한 번에 모아 보고 필요한 순간에 바로 꺼내 보세요.</p>
            <div class="k-app-dots"><i class="is-active"></i><i></i><i></i></div>
            <button type="button" class="pv-btn pv-btn-primary k-app-block">다음</button>
          </div>`)}
        ${phone(`
          <div class="k-app-body k-app-login">
            <span class="k-app-logo">${icon('layers', { size: 24 })}</span>
            <div class="k-app-h">다시 만나서 반가워요</div>
            <input class="pv-input k-app-block" type="email" placeholder="이메일" autocomplete="off">
            <input class="pv-input k-app-block" type="password" placeholder="비밀번호" autocomplete="off">
            <button type="button" class="pv-btn pv-btn-primary k-app-block">로그인</button>
            <a class="k-link k-app-small" href="#" onclick="return false">비밀번호를 잊으셨나요?</a>
            <div class="k-app-or"><span>또는</span></div>
            <button type="button" class="k-app-social">${icon('message', { size: 16 })} 카카오로 계속하기</button>
            <button type="button" class="k-app-social">${icon('globe', { size: 16 })} 네이버로 계속하기</button>
            <button type="button" class="k-app-social">${icon('user', { size: 16 })} Apple로 계속하기</button>
          </div>`)}
        ${phone(`
          <div class="k-app-body k-app-center" aria-hidden="true">
            <span class="k-app-illust">${ph(1)}</span>
            <div class="k-app-h">놓치지 않게 알려 드릴게요</div>
            <p class="k-app-p">일정 시작 전에 알림을 보내 드려요.</p>
          </div>`, {
          overlay: `
          <div class="k-app-dim is-center">
            <div class="k-app-dialog" role="dialog">
              <span class="k-app-dialog-ico">${icon('bell', { size: 22 })}</span>
              <b>알림을 허용하시겠어요?</b>
              <p>일정 알림과 새 메시지를 받을 수 있습니다. 설정에서 언제든 바꿀 수 있어요.</p>
              <div class="k-app-dialog-btns"><button type="button">허용 안 함</button><button type="button" class="is-primary">허용</button></div>
            </div>
          </div>`,
        })}
      </div>`,
    },
    {
      id: 'app-sheets', label: '바텀 시트·다이얼로그·모달', title: 'Sheets & Dialogs',
      html: () => `
      <div class="k-app-phones">
        ${phone(backdropList('내 보관함'), {
          overlay: `
          <div class="k-app-dim">
            <div class="k-app-sheet">
              <span class="k-app-handle"></span>
              <div class="k-app-sheet-title">여름 제주 여행</div>
              <button type="button" class="k-app-sheet-item">${icon('share', { size: 18 })} 공유하기</button>
              <button type="button" class="k-app-sheet-item">${icon('edit', { size: 18 })} 이름 바꾸기</button>
              <button type="button" class="k-app-sheet-item">${icon('download', { size: 18 })} 기기에 저장</button>
              <button type="button" class="k-app-sheet-item is-danger">${icon('trash', { size: 18 })} 삭제</button>
              <button type="button" class="k-app-sheet-cancel">취소</button>
            </div>
          </div>`,
        })}
        ${phone(backdropList('내 보관함'), {
          overlay: `
          <div class="k-app-dim is-center">
            <div class="k-app-dialog" role="alertdialog">
              <b>앨범을 삭제할까요?</b>
              <p>사진 128장이 휴지통으로 이동하며 30일 뒤 완전히 삭제됩니다.</p>
              <div class="k-app-dialog-btns"><button type="button">취소</button><button type="button" class="is-danger">삭제</button></div>
            </div>
            <div class="k-app-snackbar"><span>항목 1개를 삭제했습니다</span><button type="button">실행취소</button></div>
          </div>`,
        })}
        ${phone(`
          <header class="k-app-bar is-modal">
            <button type="button" class="k-app-bar-btn" aria-label="닫기">${icon('x', { size: 20 })}</button>
            <span class="k-app-bar-title">새 일정</span>
            <button type="button" class="k-app-bar-text">저장</button>
          </header>
          <div class="k-app-body">
            <label class="k-app-field"><span>제목</span><input class="pv-input k-app-block" type="text" value="팀 주간 회의"></label>
            <label class="k-app-field"><span>날짜</span><input class="pv-input k-app-block" type="text" value="12월 23일 (수) 오후 2:00"></label>
            <label class="k-app-field"><span>메모</span><textarea class="k-app-textarea" rows="3" placeholder="안건을 적어 두세요"></textarea></label>
            <div class="k-app-group">
              ${cell('bell', '10분 전 알림', '', sw(true))}
              ${cell('refresh', '매주 반복', '', sw(false))}
            </div>
          </div>`)}
      </div>`,
    },
    {
      id: 'app-states', label: '빈 상태·로딩·오류', title: 'Empty · Loading · Error',
      html: () => `
      <div class="k-app-phones">
        ${phone(`
          ${appbar('채팅', { left: 'menu', right: 'edit' })}
          <div class="k-app-body k-app-center">
            <span class="k-app-state-ico">${icon('message', { size: 30 })}</span>
            <div class="k-app-h">아직 대화가 없어요</div>
            <p class="k-app-p">친구를 초대하고 첫 메시지를 보내 보세요.</p>
            <button type="button" class="pv-btn pv-btn-primary pv-btn-sm">친구 초대하기</button>
          </div>
          ${tabbar()}`)}
        ${phone(`
          ${appbar('피드', { left: 'menu', right: 'bell' })}
          <div class="k-app-body">
            <div class="k-app-ptr"><i class="k-app-spinner"></i><span>새 글을 불러오는 중…</span></div>
            <i class="k-app-skel is-block"></i>
            ${skel()}${skel()}${skel()}${skel()}
          </div>
          ${tabbar()}`)}
        ${phone(`
          ${appbar('피드', { left: 'menu', right: 'bell' })}
          <div class="k-app-offline">${icon('alert', { size: 14 })} 오프라인 상태입니다</div>
          <div class="k-app-body k-app-center">
            <span class="k-app-state-ico is-danger">${icon('globe', { size: 30 })}</span>
            <div class="k-app-h">연결할 수 없어요</div>
            <p class="k-app-p">네트워크 상태를 확인한 뒤 다시 시도해 주세요.</p>
            <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">${icon('refresh', { size: 15 })} 다시 시도</button>
          </div>
          ${tabbar()}`)}
      </div>`,
      wire(el) { wireToggle(el, '[data-tabbar]', '.k-app-tab'); },
    },
    {
      id: 'app-home', label: '홈 대시보드·프로필', title: 'Home & Profile',
      html: () => `
      <div class="k-app-phones">
        ${phone(`
          <div class="k-app-body">
            <div class="k-row is-between is-nowrap">
              <div><small class="k-app-hello">좋은 아침이에요</small><div class="k-app-large" style="margin:0;font-size:20px">지우 님</div></div>
              <button type="button" class="k-app-bar-btn k-app-bell" aria-label="알림">${icon('bell', { size: 20 })}<i></i></button>
            </div>
            <div class="k-app-summary">
              <small>이번 달 목표</small>
              <b>18 / 25일 달성</b>
              <div class="pv-progress-track"><div class="pv-progress-bar" style="width:72%"></div></div>
              <span>7일만 더 하면 배지를 받아요</span>
            </div>
            <div class="k-app-quick">
              ${[['calendar', '일정'], ['edit', '메모'], ['chart', '통계'], ['gift', '쿠폰'], ['users', '모임'], ['bookmark', '저장'], ['map-pin', '주변'], ['more', '더보기']]
                .map(([ic, l]) => `<button type="button"><i>${icon(ic, { size: 19 })}</i><span>${l}</span></button>`).join('')}
            </div>
            <div class="k-row is-between is-nowrap"><b class="k-app-sec">추천 루틴</b><a class="k-link k-app-small" href="#" onclick="return false">전체 보기</a></div>
            <div class="k-app-hscroll">
              ${[[1, '아침 스트레칭', '10분'], [5, '점심 산책', '20분'], [3, '저녁 명상', '15분']]
                .map(([v, t, m]) => `<div class="k-app-hcard"><span class="k-thumb">${ph(v)}</span><b>${t}</b><small>${m}</small></div>`).join('')}
            </div>
          </div>
          ${tabbar()}`)}
        ${phone(`
          ${appbar('내 정보', { left: 'chevron-left', right: 'settings' })}
          <div class="k-app-body">
            <div class="k-app-profile">
              <span class="pv-avatar" style="width:60px;height:60px;font-size:20px">지</span>
              <b>한지우</b><small>jiwoo@example.com</small>
              <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">프로필 편집</button>
            </div>
            <div class="k-app-stats"><div><b>128</b><span>기록</span></div><div><b>24</b><span>연속 일수</span></div><div><b>9</b><span>배지</span></div></div>
            <div class="k-app-group">
              ${cell('bell', '알림', '', chev)}
              ${cell('shield', '개인정보·보안', '', chev)}
              ${cell('info', '고객센터', '', chev)}
            </div>
            <button type="button" class="k-app-logout">${icon('logout', { size: 16 })} 로그아웃</button>
          </div>`)}
      </div>`,
      wire(el) { wireToggle(el, '[data-tabbar]', '.k-app-tab'); },
    },
    {
      id: 'app-elements', label: '앱 요소 모음', title: 'App Elements',
      html: () => `
      <div class="k-app-els">
        <div class="k-app-el">
          <div class="k-meta">탭바</div>
          <div class="k-app-el-frame">${tabbar()}</div>
        </div>
        <div class="k-app-el">
          <div class="k-meta">푸시 알림 배너</div>
          <div class="k-app-push">
            <span class="k-app-icon is-sm">${icon('layers', { size: 16 })}</span>
            <span class="k-grow"><span class="k-row is-between is-nowrap"><b>데일리</b><small>지금</small></span><span class="k-app-push-text">오후 2시 팀 주간 회의가 10분 뒤 시작됩니다.</span></span>
          </div>
        </div>
        <div class="k-app-el">
          <div class="k-meta">앱 아이콘 · 60 / 44 / 29</div>
          <div class="k-row" style="align-items:flex-end;gap:14px">
            <span class="k-app-icon is-lg">${icon('layers', { size: 30 })}</span>
            <span class="k-app-icon">${icon('layers', { size: 22 })}</span>
            <span class="k-app-icon is-sm">${icon('layers', { size: 15 })}</span>
            <span class="k-app-icon is-lg is-soft">${icon('layers', { size: 30 })}</span>
          </div>
        </div>
        <div class="k-app-el">
          <div class="k-meta">필터 칩 (가로 스크롤)</div>
          <div class="k-app-chips" data-chips>
            <button type="button" class="is-active">전체</button><button type="button">오늘</button><button type="button">이번 주</button><button type="button">즐겨찾기</button><button type="button">완료</button><button type="button">보관함</button><button type="button">공유됨</button>
          </div>
        </div>
        <div class="k-app-el">
          <div class="k-meta">스텝 인디케이터</div>
          <div class="k-app-steps"><i class="is-done"></i><i class="is-done"></i><i class="is-active"></i><i></i><span>3 / 4 단계</span></div>
          <div class="k-app-dots" style="justify-content:flex-start;margin-top:14px"><i></i><i class="is-active"></i><i></i><i></i></div>
        </div>
        <div class="k-app-el">
          <div class="k-meta">플로팅 버튼</div>
          <div class="k-row" style="gap:14px">
            <button type="button" class="k-app-fab is-static" aria-label="추가">${icon('plus', { size: 22 })}</button>
            <button type="button" class="k-app-fab is-static is-extended">${icon('edit', { size: 18 })} 글쓰기</button>
            <button type="button" class="k-app-fab is-static is-small is-surface" aria-label="위로">${icon('chevron-down', { size: 18 })}</button>
          </div>
        </div>
      </div>`,
      wire(el) {
        wireToggle(el, '[data-tabbar]', '.k-app-tab');
        wireToggle(el, '[data-chips]', 'button');
      },
    },
  ],
};
