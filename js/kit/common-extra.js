// kit/common-extra.js — 공통 에셋 보강분 (히어로·푸터·상태·인증·검색·미디어·배너·오류·아이콘 등)

import { icon, ph, ICON_NAMES } from './helpers.js';

export const EXTRA_COMPONENTS = [
  {
    id: 'btn-states', label: '버튼 상태·변형', title: 'Button States',
    html: () => `
      <div class="comp-row">
        <button type="button" class="pv-btn pv-btn-primary">${icon('plus', { size: 16 })}아이콘 버튼</button>
        <button type="button" class="pv-btn pv-btn-outline">다음 ${icon('arrow-right', { size: 16 })}</button>
        <button type="button" class="pv-btn pv-btn-primary is-loading" data-loading><span class="k-spinner"></span>처리 중…</button>
        <button type="button" class="pv-btn k-btn-danger">삭제</button>
        <button type="button" class="pv-btn k-btn-soft">소프트</button>
        <a class="k-link" href="#" onclick="return false">텍스트 링크 ${icon('chevron-right', { size: 14 })}</a>
      </div>
      <div class="comp-row" style="margin-top:12px">
        <div class="k-btn-group" data-btn-group>
          <button type="button" class="is-active">일간</button><button type="button">주간</button><button type="button">월간</button>
        </div>
        <button type="button" class="k-iconbtn" title="검색">${icon('search')}</button>
        <button type="button" class="k-iconbtn" title="알림">${icon('bell')}</button>
        <button type="button" class="k-iconbtn is-plain" title="더보기">${icon('more')}</button>
        <button type="button" class="pv-btn pv-btn-primary k-focus-demo">포커스 링</button>
      </div>
      <div class="k-meta" style="margin-top:10px">상태 4종을 함께 확인하세요 — 기본 · 호버(마우스 올리기) · 포커스(Tab 키) · 비활성. "처리 중" 버튼은 클릭하면 로딩이 토글됩니다.</div>`,
    wire(el) {
      el.querySelector('[data-loading]')?.addEventListener('click', (e) => e.currentTarget.classList.toggle('is-loading'));
      el.querySelector('[data-btn-group]')?.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        for (const x of e.currentTarget.children) x.classList.toggle('is-active', x === b);
      });
    },
  },
  {
    id: 'fields', label: '확장 입력 필드', title: 'Fields',
    html: () => `
      <div class="k-grid k-grid-3">
        <label class="pv-field"><span>검색</span>
          <span class="k-input-wrap">${icon('search', { size: 16 })}<input class="pv-input" type="search" placeholder="검색어를 입력하세요"></span></label>
        <label class="pv-field"><span>비밀번호</span>
          <span class="k-input-wrap is-trailing"><input class="pv-input" type="password" value="design1234"><button type="button" class="k-input-btn" data-pw title="비밀번호 보기">${icon('eye', { size: 16 })}</button></span>
          <span class="k-field-help">영문·숫자 포함 8자 이상</span></label>
        <label class="pv-field is-success"><span>닉네임</span>
          <input class="pv-input" type="text" value="디자인하는곰">
          <span class="k-field-ok">${icon('check', { size: 13 })} 사용할 수 있는 닉네임입니다</span></label>
        <label class="pv-field"><span>날짜</span><input class="pv-input" type="date" value="2026-12-24"></label>
        <label class="pv-field"><span>비활성</span><input class="pv-input" type="text" value="수정할 수 없음" disabled></label>
        <div class="pv-field"><span>수량</span>
          <div class="k-qty" data-qty><button type="button" data-d="-1" aria-label="줄이기">${icon('minus', { size: 14 })}</button><input type="text" value="1" inputmode="numeric" aria-label="수량"><button type="button" data-d="1" aria-label="늘리기">${icon('plus', { size: 14 })}</button></div></div>
      </div>
      <div class="k-grid k-grid-2" style="margin-top:16px">
        <label class="pv-field"><span>문의 내용 <em class="k-req">필수</em></span>
          <textarea class="k-textarea" rows="4" maxlength="200" placeholder="내용을 입력하세요" data-count></textarea>
          <span class="k-field-help k-row is-between"><span>구체적으로 적을수록 빠르게 답변드립니다</span><span data-count-out>0 / 200</span></span></label>
        <div class="pv-field"><span>파일 첨부</span>
          <div class="k-dropzone">${icon('upload', { size: 22 })}<b>파일을 끌어다 놓거나 클릭해 선택</b><span>JPG · PNG · PDF, 최대 10MB</span></div>
          <div class="k-file">${icon('file', { size: 16 })}<span class="k-grow">견적서_최종.pdf</span><span class="k-meta">1.2MB</span><button type="button" class="k-iconbtn is-plain" style="width:26px;height:26px" title="삭제">${icon('x', { size: 14 })}</button></div></div>
      </div>
      <div class="k-grid k-grid-2" style="margin-top:16px">
        <label class="pv-field"><span>가격 범위 <b data-range-out style="font-weight:600;color:var(--p-primary)">60%</b></span><input class="k-range" type="range" min="0" max="100" value="60" data-range></label>
        <div class="pv-field"><span>인증번호 6자리</span>
          <div class="k-otp"><input value="4" maxlength="1" inputmode="numeric" aria-label="1번째 자리"><input value="8" maxlength="1" inputmode="numeric" aria-label="2번째 자리"><input value="1" maxlength="1" inputmode="numeric" aria-label="3번째 자리"><input maxlength="1" inputmode="numeric" aria-label="4번째 자리"><input maxlength="1" inputmode="numeric" aria-label="5번째 자리"><input maxlength="1" inputmode="numeric" aria-label="6번째 자리"><span class="k-meta">02:41</span></div></div>
      </div>`,
    wire(el) {
      el.querySelector('[data-pw]')?.addEventListener('click', (e) => {
        const inp = e.currentTarget.previousElementSibling;
        inp.type = inp.type === 'password' ? 'text' : 'password';
      });
      const qty = el.querySelector('[data-qty]');
      qty?.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const inp = qty.querySelector('input');
        inp.value = Math.max(1, (parseInt(inp.value, 10) || 1) + Number(b.dataset.d));
      });
      const ta = el.querySelector('[data-count]');
      ta?.addEventListener('input', () => { el.querySelector('[data-count-out]').textContent = `${ta.value.length} / 200`; });
      const range = el.querySelector('[data-range]');
      range?.addEventListener('input', () => { el.querySelector('[data-range-out]').textContent = `${range.value}%`; });
      const otp = [...el.querySelectorAll('.k-otp input')];
      otp.forEach((inp, i) => inp.addEventListener('input', () => { if (inp.value && otp[i + 1]) otp[i + 1].focus(); }));
    },
  },
  {
    id: 'hero', label: '히어로 섹션', title: 'Hero',
    html: () => `
      <div class="k-hero">
        <span class="pv-badge pv-badge-primary">새로운 기능 · 다크모드 토큰</span>
        <h2 class="k-hero-title">브랜드의 첫인상을<br>한 화면에 담으세요</h2>
        <p class="k-hero-desc">히어로는 제목(디스플레이)·설명(본문)·주요 행동 버튼으로 구성됩니다. 제목 크기와 섹션 여백은 타이포·레이아웃 토큰을 그대로 따릅니다.</p>
        <div class="k-row" style="justify-content:center">
          <button type="button" class="pv-btn pv-btn-primary pv-btn-lg">무료로 시작하기</button>
          <button type="button" class="pv-btn pv-btn-outline pv-btn-lg">${icon('play', { size: 15, fill: true })}소개 영상</button>
        </div>
        <div class="k-meta" style="margin-top:14px">카드 등록 없이 14일 무료 · 언제든 해지</div>
      </div>
      <div class="k-hero-split">
        <div>
          <div class="k-eyebrow">분할형 히어로</div>
          <h3 class="k-title is-lg" style="margin:6px 0 8px">텍스트와 이미지를 나란히</h3>
          <p class="k-text" style="margin-bottom:14px">좁은 화면에서는 이미지가 아래로 내려갑니다. 상단의 뷰포트 토글로 확인해 보세요.</p>
          <button type="button" class="pv-btn pv-btn-primary">자세히 보기</button>
        </div>
        <div class="k-thumb is-wide">${ph(0)}</div>
      </div>`,
  },
  {
    id: 'search', label: '검색·자동완성', title: 'Search',
    html: () => `
      <div class="k-search" data-search>
        <div class="k-search-bar">${icon('search')}<input type="search" placeholder="무엇을 찾고 계신가요?" value="디자인" aria-label="검색"><button type="button" class="pv-btn pv-btn-primary pv-btn-sm">검색</button></div>
        <div class="k-search-pop">
          <div class="k-search-group">추천 검색어</div>
          <button type="button" class="k-search-item is-active">${icon('search', { size: 15 })}<span><b>디자인</b> 시스템</span></button>
          <button type="button" class="k-search-item">${icon('search', { size: 15 })}<span><b>디자인</b> 토큰 만들기</span></button>
          <button type="button" class="k-search-item">${icon('search', { size: 15 })}<span>웹<b>디자인</b> 기초 강의</span></button>
          <div class="k-search-group">최근 검색 <a class="k-link" href="#" onclick="return false" style="font-weight:500">전체 삭제</a></div>
          <div class="k-row" style="padding:2px 12px 12px">
            <span class="pv-chip">타이포그래피 <button type="button" class="pv-chip-x" title="제거">✕</button></span>
            <span class="pv-chip">컬러 팔레트 <button type="button" class="pv-chip-x" title="제거">✕</button></span>
            <span class="pv-chip">반응형 <button type="button" class="pv-chip-x" title="제거">✕</button></span>
          </div>
        </div>
      </div>`,
    wire(el) {
      el.querySelectorAll('.pv-chip-x').forEach((b) => b.addEventListener('click', () => b.closest('.pv-chip').remove()));
    },
  },
  {
    id: 'feedback', label: '빈 상태·로딩·토스트', title: 'Empty · Loading · Toast',
    html: () => `
      <div class="k-grid k-grid-2">
        <div class="k-panel k-empty">
          <div class="k-empty-ico">${icon('search', { size: 26 })}</div>
          <div class="k-title">검색 결과가 없습니다</div>
          <p class="k-meta">다른 검색어를 입력하거나 필터를 줄여 보세요.</p>
          <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">필터 초기화</button>
        </div>
        <div class="k-panel">
          <div class="k-row" style="margin-bottom:14px"><span class="k-spinner is-primary"></span><span class="k-meta">불러오는 중…</span></div>
          <div class="k-skel-row"><span class="k-skel is-circle"></span><span class="k-grow k-stack" style="gap:8px"><span class="k-skel" style="width:60%"></span><span class="k-skel" style="width:90%"></span></span></div>
          <div class="k-skel-row"><span class="k-skel is-circle"></span><span class="k-grow k-stack" style="gap:8px"><span class="k-skel" style="width:45%"></span><span class="k-skel" style="width:80%"></span></span></div>
          <div class="k-skel" style="height:64px;margin-top:6px"></div>
        </div>
      </div>
      <div class="k-toasts">
        <div class="k-toast is-success">${icon('check-circle')}<span class="k-grow">장바구니에 담았습니다</span><a class="k-link" href="#" onclick="return false">보러가기</a></div>
        <div class="k-toast is-danger">${icon('alert')}<span class="k-grow">네트워크 연결을 확인해 주세요</span><a class="k-link" href="#" onclick="return false">다시 시도</a></div>
        <div class="k-toast">${icon('info')}<span class="k-grow">링크를 복사했습니다</span><button type="button" class="k-iconbtn is-plain" style="width:24px;height:24px" title="닫기">${icon('x', { size: 14 })}</button></div>
      </div>`,
  },
  {
    id: 'auth', label: '로그인·회원가입', title: 'Auth',
    html: () => `
      <div class="k-grid k-grid-2">
        <form class="k-panel k-auth" onsubmit="return false">
          <div class="k-title is-lg">로그인</div>
          <p class="k-meta" style="margin-bottom:16px">이메일로 계속하거나 간편 로그인을 선택하세요.</p>
          <label class="pv-field"><span>이메일</span><input class="pv-input" type="email" placeholder="name@example.com" autocomplete="off"></label>
          <label class="pv-field"><span>비밀번호</span><input class="pv-input" type="password" placeholder="비밀번호" autocomplete="off"></label>
          <div class="k-row is-between" style="font-size:13px">
            <label class="pv-form-item"><input type="checkbox" class="pv-check" checked>로그인 유지</label>
            <a class="k-link" href="#" onclick="return false">비밀번호 찾기</a>
          </div>
          <button type="button" class="pv-btn pv-btn-primary" style="width:100%">로그인</button>
          <div class="k-or"><span>또는</span></div>
          <button type="button" class="pv-btn k-btn-social">${icon('message', { size: 16 })}메신저 계정으로 계속</button>
          <button type="button" class="pv-btn k-btn-social">${icon('globe', { size: 16 })}포털 계정으로 계속</button>
          <p class="k-meta" style="text-align:center;margin-top:4px">아직 회원이 아니신가요? <a class="k-link" href="#" onclick="return false">회원가입</a></p>
        </form>
        <form class="k-panel k-auth" onsubmit="return false" data-terms>
          <div class="k-title is-lg">약관 동의</div>
          <p class="k-meta" style="margin-bottom:10px">회원가입을 위해 약관에 동의해 주세요.</p>
          <label class="k-term is-all"><input type="checkbox" class="pv-check" data-all>전체 동의</label>
          <label class="k-term"><input type="checkbox" class="pv-check" checked><span class="k-grow">이용약관 동의 <em class="k-req">필수</em></span><a class="k-link" href="#" onclick="return false">보기</a></label>
          <label class="k-term"><input type="checkbox" class="pv-check" checked><span class="k-grow">개인정보 수집·이용 동의 <em class="k-req">필수</em></span><a class="k-link" href="#" onclick="return false">보기</a></label>
          <label class="k-term"><input type="checkbox" class="pv-check"><span class="k-grow">마케팅 정보 수신 동의 <em class="k-opt">선택</em></span><a class="k-link" href="#" onclick="return false">보기</a></label>
          <button type="button" class="pv-btn pv-btn-primary" style="width:100%;margin-top:10px">동의하고 가입하기</button>
          <div class="pv-alert pv-alert-info" style="max-width:none;margin-top:4px"><span>i</span><div>만 14세 미만은 보호자 동의가 필요합니다.</div></div>
        </form>
      </div>`,
    wire(el) {
      const box = el.querySelector('[data-terms]');
      const all = box?.querySelector('[data-all]');
      const items = [...(box?.querySelectorAll('.k-term:not(.is-all) input') || [])];
      all?.addEventListener('change', () => items.forEach((i) => { i.checked = all.checked; }));
      items.forEach((i) => i.addEventListener('change', () => { all.checked = items.every((x) => x.checked); }));
    },
  },
  {
    id: 'media', label: '이미지·비디오·갤러리', title: 'Media',
    html: () => `
      <div class="k-grid k-grid-4" style="align-items:end">
        <figure class="k-figure"><div class="k-thumb is-wide">${ph(0)}</div><figcaption>16 : 9 — 비디오·히어로</figcaption></figure>
        <figure class="k-figure"><div class="k-thumb">${ph(1)}</div><figcaption>4 : 3 — 글 썸네일</figcaption></figure>
        <figure class="k-figure"><div class="k-thumb is-square">${ph(3)}</div><figcaption>1 : 1 — 상품·프로필</figcaption></figure>
        <figure class="k-figure"><div class="k-thumb is-tall">${ph(4)}</div><figcaption>3 : 4 — 인물·포스터</figcaption></figure>
      </div>
      <div class="k-split" style="margin-top:18px">
        <div class="k-thumb is-wide k-video">${ph(2)}<button type="button" class="k-video-play" title="재생">${icon('play', { size: 22, fill: true })}</button><span class="k-video-time">12:48</span></div>
        <div class="k-gallery">
          <div class="k-thumb is-square">${ph(5)}</div><div class="k-thumb is-square">${ph(1)}</div>
          <div class="k-thumb is-square">${ph(0)}</div><div class="k-thumb is-square k-gallery-more">${ph(3)}<span>+12</span></div>
        </div>
      </div>
      <div class="k-row" style="margin-top:16px">
        <div class="k-avatar-stack"><span class="pv-avatar">김</span><span class="pv-avatar">이</span><span class="pv-avatar">박</span><span class="pv-avatar">+5</span></div>
        <span class="k-meta">8명이 함께 보고 있어요</span>
      </div>`,
  },
  {
    id: 'banner', label: '공지 바·쿠키·플로팅', title: 'Banner · Cookie · Floating',
    html: () => `
      <div class="k-topbar" data-dismiss>${icon('gift', { size: 16 })}<span class="k-grow">신규 가입 시 3,000원 쿠폰을 드려요</span><a href="#" onclick="return false">쿠폰 받기</a><button type="button" data-close title="닫기">${icon('x', { size: 15 })}</button></div>
      <div class="k-grid k-grid-2" style="margin-top:16px">
        <div class="k-panel k-cookie" data-dismiss>
          <div class="k-title is-sm">쿠키 사용 안내</div>
          <p class="k-meta">더 나은 서비스를 위해 쿠키를 사용합니다. 자세한 내용은 개인정보처리방침에서 확인하세요.</p>
          <div class="k-row"><button type="button" class="pv-btn pv-btn-primary pv-btn-sm" data-close>모두 허용</button><button type="button" class="pv-btn pv-btn-ghost pv-btn-sm" data-close>필수만</button><a class="k-link" href="#" onclick="return false" style="font-size:13px">설정</a></div>
        </div>
        <div class="k-float-demo">
          <span class="k-meta">화면 구석에 고정되는 요소</span>
          <div class="k-float-stack">
            <button type="button" class="k-fab is-sub" title="맨 위로">${icon('chevron-down', { size: 18, cls: 'k-flip' })}</button>
            <button type="button" class="k-fab" title="채팅 상담">${icon('message', { size: 22 })}<span class="k-fab-dot">1</span></button>
          </div>
        </div>
      </div>`,
    wire(el) {
      el.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => {
        const box = b.closest('[data-dismiss]');
        box.style.opacity = '.35';
        setTimeout(() => { box.style.opacity = ''; }, 900);
      }));
    },
  },
  {
    id: 'footer', label: '푸터', title: 'Footer',
    html: () => `
      <footer class="k-footer">
        <div class="k-footer-top">
          <div class="k-footer-brand">
            <div class="pv-header-logo"><span class="pv-header-logo-mark">D</span>DESIGN</div>
            <p>브랜드를 한 문장으로 소개하는 자리입니다.</p>
            <div class="k-row">
              <button type="button" class="k-iconbtn" title="인스타그램">${icon('image')}</button>
              <button type="button" class="k-iconbtn" title="유튜브">${icon('play')}</button>
              <button type="button" class="k-iconbtn" title="블로그">${icon('edit')}</button>
            </div>
          </div>
          <nav class="k-footer-col"><b>서비스</b><a href="#" onclick="return false">기능 소개</a><a href="#" onclick="return false">요금 안내</a><a href="#" onclick="return false">도입 사례</a></nav>
          <nav class="k-footer-col"><b>고객지원</b><a href="#" onclick="return false">공지사항</a><a href="#" onclick="return false">자주 묻는 질문</a><a href="#" onclick="return false">1:1 문의</a></nav>
          <div class="k-footer-col"><b>고객센터</b><strong>1588-0000</strong><span>평일 10:00 – 18:00</span><span>점심 12:30 – 13:30</span></div>
        </div>
        <div class="k-footer-bottom">
          <div class="k-footer-legal"><a href="#" onclick="return false">이용약관</a><a href="#" onclick="return false"><b>개인정보처리방침</b></a><a href="#" onclick="return false">사업자정보확인</a></div>
          <p>상호 (주)디자인스튜디오 · 대표 홍길동 · 사업자등록번호 000-00-00000 · 통신판매업신고 제0000-서울강남-0000호<br>주소 서울특별시 강남구 테헤란로 000 · 이메일 help@example.com</p>
          <p>© 2026 Design Studio. All rights reserved.</p>
        </div>
      </footer>`,
  },
  {
    id: 'error', label: '404·점검 페이지', title: 'Error Pages',
    html: () => `
      <div class="k-grid k-grid-2">
        <div class="k-panel k-error">
          <div class="k-error-code">404</div>
          <div class="k-title">페이지를 찾을 수 없습니다</div>
          <p class="k-meta">주소가 바뀌었거나 삭제된 페이지입니다.</p>
          <div class="k-row" style="justify-content:center"><button type="button" class="pv-btn pv-btn-primary pv-btn-sm">홈으로</button><button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">이전 페이지</button></div>
        </div>
        <div class="k-panel k-error">
          <div class="k-empty-ico">${icon('settings', { size: 26 })}</div>
          <div class="k-title">서비스 점검 중입니다</div>
          <p class="k-meta">더 안정적인 서비스를 위해 점검하고 있습니다.<br>12월 24일 02:00 – 04:00</p>
          <span class="pv-badge pv-badge-warn">점검 진행 중</span>
        </div>
      </div>`,
  },
  {
    id: 'icons', label: '아이콘 세트', title: 'Icons',
    html: () => `
      <div class="k-icons">${ICON_NAMES.map((n) => `<button type="button" class="k-icon-cell" data-icon="${n}" title="${n} — 클릭하면 SVG 복사">${icon(n, { size: 20 })}<span>${n}</span></button>`).join('')}</div>
      <div class="k-meta" style="margin-top:10px">선 굵기 1.8 · 24px 격자 · <code>currentColor</code>를 따르는 ${ICON_NAMES.length}종. 클릭하면 SVG 코드가 복사됩니다.</div>`,
    wire(el) {
      el.querySelector('.k-icons')?.addEventListener('click', (e) => {
        const cell = e.target.closest('[data-icon]');
        if (!cell) return;
        navigator.clipboard?.writeText(icon(cell.dataset.icon, { size: 24 }).replace(' class="k-ico "', '')).then(() => {
          cell.classList.add('is-copied');
          setTimeout(() => cell.classList.remove('is-copied'), 900);
        }).catch(() => {});
      });
    },
  },
];
