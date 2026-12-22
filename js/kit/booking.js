// kit/booking.js — 예약·매장 킷: 달력·시간 슬롯, 서비스 선택, 예약 요약, 매장 정보, 메뉴판, 내 예약

import { icon, ph, stars, won } from './helpers.js';

// 2026년 12월 달력 (1일 = 화요일). 상태: off=휴무, few=마감 임박, today, sel
function calendarDays() {
  const off = new Set([6, 13, 20, 25, 27]);
  const few = new Set([19, 24, 26, 31]);
  let out = '<span class="k-booking-day is-blank"></span>'.repeat(2);
  for (let d = 1; d <= 31; d++) {
    const past = d < 22;
    const cls = [
      'k-booking-day',
      d === 22 ? 'is-today' : '',
      d === 23 ? 'is-selected' : '',
      few.has(d) && !past ? 'is-few' : '',
    ].filter(Boolean).join(' ');
    const disabled = past || off.has(d) ? ' disabled' : '';
    out += `<button type="button" class="${cls}"${disabled} data-day="${d}"><span>${d}</span></button>`;
  }
  return out;
}

const slot = (t, state = '') =>
  `<button type="button" class="k-booking-slot${state === 'sel' ? ' is-selected' : ''}"${state === 'off' ? ' disabled' : ''}>${t}</button>`;

const service = (v, name, desc, min, price, sel = false, badge = '') => `
  <label class="k-booking-svc${sel ? ' is-selected' : ''}">
    <input type="radio" name="k-booking-svc"${sel ? ' checked' : ''}>
    <span class="k-thumb is-square k-booking-svc-thumb">${ph(v)}</span>
    <span class="k-grow">
      <span class="k-row" style="gap:6px"><span class="k-title is-sm">${name}</span>${badge}</span>
      <span class="k-meta k-clamp-2">${desc}</span>
      <span class="k-meta">${icon('clock', { size: 13 })} ${min}분</span>
    </span>
    <span class="k-booking-svc-price">${won(price)}</span>
    <span class="k-booking-svc-check">${icon('check', { size: 14 })}</span>
  </label>`;

const staff = (initial, name, role, sel = false) => `
  <button type="button" class="k-booking-staff${sel ? ' is-selected' : ''}">
    <span class="pv-avatar" style="width:36px;height:36px">${initial}</span>
    <span><b>${name}</b><small>${role}</small></span>
  </button>`;

const menuItem = (name, desc, price, badge = '') => `
  <div class="k-booking-menu-item">
    <div class="k-booking-menu-line">
      <span class="k-title is-sm">${name}</span>${badge}
      <span class="k-booking-menu-dots"></span>
      <span class="k-booking-menu-price">${won(price)}</span>
    </div>
    <div class="k-meta">${desc}</div>
  </div>`;

const myCard = (v, badge, title, when, place, actions, muted = false) => `
  <div class="k-booking-my${muted ? ' is-muted' : ''}">
    <span class="k-thumb is-square k-booking-my-thumb">${ph(v)}</span>
    <div class="k-grow">
      <div class="k-row" style="gap:8px">${badge}<span class="k-meta">예약번호 ${place.no}</span></div>
      <div class="k-title is-sm" style="margin-top:4px">${title}</div>
      <div class="k-meta">${icon('calendar', { size: 13 })} ${when}</div>
      <div class="k-meta">${icon('map-pin', { size: 13 })} ${place.name}</div>
    </div>
    <div class="k-booking-my-actions">${actions}</div>
  </div>`;

function wireTabs(el, tabSel, panelSel) {
  const tabs = [...el.querySelectorAll(tabSel)];
  const panels = [...el.querySelectorAll(panelSel)];
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    tabs.forEach((t, j) => t.classList.toggle('is-active', i === j));
    panels.forEach((p, j) => { p.hidden = i !== j; });
  }));
}

function wireSelect(el, itemSel) {
  el.querySelectorAll(itemSel).forEach((item) => item.addEventListener('click', () => {
    if (item.disabled) return;
    const group = item.parentElement;
    group.querySelectorAll(itemSel).forEach((x) => x.classList.toggle('is-selected', x === item));
  }));
}

export default {
  id: 'booking',
  label: '예약·매장',
  desc: '병원·미용실·식당·숙소 예약과 매장 안내',
  components: [
    {
      id: 'booking-calendar', label: '예약 달력·시간 슬롯', title: 'Date & Time Picker',
      html: () => `
      <div class="k-booking-picker">
        <div class="k-panel k-booking-cal">
          <div class="k-row is-between is-nowrap" style="margin-bottom:12px">
            <button type="button" class="k-iconbtn is-plain" title="이전 달">${icon('chevron-left')}</button>
            <span class="k-title">2026년 12월</span>
            <button type="button" class="k-iconbtn is-plain" title="다음 달">${icon('chevron-right')}</button>
          </div>
          <div class="k-booking-week"><span class="is-sun">일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span class="is-sat">토</span></div>
          <div class="k-booking-days">${calendarDays()}</div>
          <div class="k-booking-legend">
            <span><i class="is-today"></i>오늘</span><span><i class="is-selected"></i>선택</span><span><i class="is-few"></i>마감 임박</span><span><i class="is-off"></i>예약 불가</span>
          </div>
        </div>
        <div class="k-panel k-booking-times">
          <div class="k-row is-between" style="margin-bottom:14px">
            <span class="k-title" data-date-label>12월 23일 (수)</span>
            <span class="k-meta">예약 가능 9개</span>
          </div>
          <div class="k-booking-slot-label">오전</div>
          <div class="k-booking-slots">${slot('10:00', 'off')}${slot('10:30')}${slot('11:00')}${slot('11:30', 'off')}</div>
          <div class="k-booking-slot-label">오후</div>
          <div class="k-booking-slots">${slot('13:00')}${slot('13:30')}${slot('14:00', 'sel')}${slot('14:30')}${slot('15:00', 'off')}${slot('16:00')}${slot('17:00')}${slot('18:30')}</div>
          <div class="k-meta" style="margin-top:14px">${icon('info', { size: 13 })} 예약 시간 10분 전까지 도착해 주세요.</div>
        </div>
      </div>`,
      wire(el) {
        const label = el.querySelector('[data-date-label]');
        const wd = ['일', '월', '화', '수', '목', '금', '토'];
        el.querySelectorAll('.k-booking-day[data-day]').forEach((day) => day.addEventListener('click', () => {
          el.querySelectorAll('.k-booking-day').forEach((d) => d.classList.toggle('is-selected', d === day));
          const n = Number(day.dataset.day);
          label.textContent = `12월 ${n}일 (${wd[(n + 1) % 7]})`;
        }));
        wireSelectAll(el, '.k-booking-slot');
      },
    },
    {
      id: 'booking-service', label: '서비스·담당자 선택', title: 'Service & Staff',
      html: () => `
      <div class="k-booking-svc-list">
        ${service(3, '커트 + 스타일링', '얼굴형 상담 후 맞춤 커트와 드라이 마무리', 50, 28000, true, '<span class="pv-badge pv-badge-primary">인기</span>')}
        ${service(1, '뿌리 염색', '자라난 뿌리 3cm 이내 톤 맞춤 염색', 80, 55000)}
        ${service(4, '볼륨 펌', '손상을 줄인 저온 열펌, 커트 포함', 150, 120000, false, '<span class="pv-badge pv-badge-success">첫 방문 20%</span>')}
        ${service(5, '두피 케어', '스케일링과 앰플 마사지로 두피 진정', 40, 45000)}
      </div>
      <div class="k-booking-slot-label" style="margin-top:20px">담당자 선택</div>
      <div class="k-booking-staffs">
        ${staff('무', '지정 안 함', '가장 빠른 시간', false)}
        ${staff('서', '서윤 원장', '경력 12년', true)}
        ${staff('도', '도현 디자이너', '경력 6년')}
        ${staff('하', '하린 디자이너', '경력 4년')}
      </div>`,
      wire(el) {
        el.querySelectorAll('.k-booking-svc input').forEach((input) => input.addEventListener('change', () => {
          el.querySelectorAll('.k-booking-svc').forEach((c) => c.classList.toggle('is-selected', c.contains(input)));
        }));
        wireSelect(el, '.k-booking-staff');
      },
    },
    {
      id: 'booking-summary', label: '예약 요약·완료', title: 'Booking Summary',
      html: () => `
      <div class="k-grid k-grid-2">
        <div class="k-panel">
          <div class="k-title" style="margin-bottom:14px">예약 내용 확인</div>
          <dl class="k-booking-dl">
            <div><dt>서비스</dt><dd>커트 + 스타일링 <span class="k-meta">50분</span></dd></div>
            <div><dt>일시</dt><dd>12월 23일 (수) 오후 2:00</dd></div>
            <div><dt>담당자</dt><dd>서윤 원장</dd></div>
            <div><dt>인원</dt><dd>
              <span class="k-booking-stepper" data-stepper>
                <button type="button" data-step="-1" aria-label="인원 줄이기">${icon('minus', { size: 14 })}</button>
                <output>1</output>
                <button type="button" data-step="1" aria-label="인원 늘리기">${icon('plus', { size: 14 })}</button>
              </span>
            </dd></div>
          </dl>
          <label class="k-booking-field"><span>요청사항</span>
            <textarea class="k-booking-textarea" rows="2" placeholder="알레르기, 원하는 스타일 등을 적어 주세요"></textarea>
          </label>
          <hr class="k-hr">
          <div class="k-row is-between"><span class="k-text">예상 금액</span><span class="k-price" data-total>${won(28000)}</span></div>
          <div class="k-booking-deposit">${icon('card', { size: 15 })}<span>예약금 <b>${won(5000)}</b>은 방문 시 결제 금액에서 차감됩니다. 전날까지 취소하면 전액 환불됩니다.</span></div>
          <button type="button" class="pv-btn pv-btn-primary pv-btn-lg" style="width:100%">예약하기</button>
        </div>
        <div class="k-panel is-soft k-booking-done">
          <span class="k-booking-done-ico">${icon('check', { size: 28 })}</span>
          <div class="k-title is-lg">예약이 확정되었습니다</div>
          <div class="k-meta">예약번호 <b class="k-booking-code">R-2612-0483</b></div>
          <div class="k-booking-done-box">
            <div>${icon('calendar', { size: 15 })} 12월 23일 (수) 오후 2:00</div>
            <div>${icon('user', { size: 15 })} 서윤 원장 · 커트 + 스타일링</div>
            <div>${icon('map-pin', { size: 15 })} 살롱 모아 성수점</div>
          </div>
          <button type="button" class="pv-btn pv-btn-outline" style="width:100%">${icon('calendar', { size: 16 })} 캘린더에 추가</button>
          <div class="k-row is-nowrap" style="width:100%">
            <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm k-grow">예약 변경</button>
            <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm k-grow k-booking-danger">예약 취소</button>
          </div>
        </div>
      </div>`,
      wire(el) {
        const stepper = el.querySelector('[data-stepper]');
        const out = stepper.querySelector('output');
        const total = el.querySelector('[data-total]');
        stepper.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-step]');
          if (!btn) return;
          const n = Math.min(6, Math.max(1, Number(out.textContent) + Number(btn.dataset.step)));
          out.textContent = String(n);
          total.textContent = won(28000 * n);
        });
      },
    },
    {
      id: 'booking-store', label: '매장 정보·영업시간', title: 'Store Info',
      html: () => `
      <div class="k-split">
        <div class="k-stack">
          <div class="k-booking-map">
            <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <rect width="400" height="220" fill="var(--p-surface-2)"/>
              <path d="M-10 70h420M-10 150h420M90-10v240M250-10v240" stroke="var(--p-bg)" stroke-width="14"/>
              <path d="M-10 200 180-10M330 230 420 120" stroke="var(--p-bg)" stroke-width="8"/>
              <rect x="110" y="86" width="120" height="50" rx="6" fill="var(--p-primary-soft)"/>
              <rect x="270" y="20" width="90" height="36" rx="6" fill="var(--p-border)"/>
              <rect x="20" y="166" width="54" height="40" rx="6" fill="var(--p-border)"/>
            </svg>
            <span class="k-booking-pin">${icon('map-pin', { size: 34, fill: true })}<span class="k-booking-map-label">살롱 모아 성수점</span></span>
          </div>
          <div class="k-row is-between">
            <div>
              <div class="k-row" style="gap:8px"><span class="k-title is-lg">살롱 모아 성수점</span><span class="pv-badge pv-badge-success">영업 중</span></div>
              <div class="k-row" style="gap:4px;margin-top:4px">${stars(4.8, 1284)}</div>
            </div>
          </div>
          <div class="k-booking-info">
            <div>${icon('map-pin', { size: 16 })}<span>서울 성동구 연무장길 00, 2층 <span class="k-meta">성수역 3번 출구 도보 4분</span></span></div>
            <div>${icon('phone', { size: 16 })}<span>02-000-0000</span></div>
            <div>${icon('truck', { size: 16 })}<span>건물 뒤 주차장 2시간 무료 <span class="k-meta">발렛 불가</span></span></div>
          </div>
          <div class="k-booking-actions">
            <button type="button" class="pv-btn pv-btn-primary">${icon('map-pin', { size: 16 })} 길찾기</button>
            <button type="button" class="pv-btn pv-btn-outline">${icon('phone', { size: 16 })} 전화</button>
            <button type="button" class="pv-btn pv-btn-ghost">${icon('share', { size: 16 })} 공유</button>
          </div>
        </div>
        <div class="k-panel">
          <div class="k-row is-between" style="margin-bottom:10px"><span class="k-title">영업시간</span><span class="k-meta">오후 8:00에 영업 종료</span></div>
          <table class="k-booking-hours">
            <tr><th>월</th><td>10:00 – 20:00</td></tr>
            <tr class="is-today"><th>화 <span class="pv-badge pv-badge-primary">오늘</span></th><td>10:00 – 20:00</td></tr>
            <tr><th>수</th><td>10:00 – 20:00</td></tr>
            <tr><th>목</th><td>10:00 – 21:00</td></tr>
            <tr><th>금</th><td>10:00 – 21:00</td></tr>
            <tr><th>토</th><td>11:00 – 19:00</td></tr>
            <tr class="is-off"><th>일</th><td>정기 휴무</td></tr>
          </table>
          <div class="k-meta" style="margin-top:10px">${icon('info', { size: 13 })} 브레이크 타임 14:00 – 15:00 · 공휴일은 단축 영업</div>
        </div>
      </div>`,
    },
    {
      id: 'booking-menu', label: '메뉴판·가격표', title: 'Menu & Price List',
      html: () => `
      <div class="k-booking-tabs" role="tablist">
        <button type="button" class="k-booking-tab is-active">대표 메뉴</button>
        <button type="button" class="k-booking-tab">식사</button>
        <button type="button" class="k-booking-tab">음료·디저트</button>
      </div>
      <div class="k-booking-menu" data-menu-panel>
        ${menuItem('한우 들기름 막국수', '직접 짠 들기름과 구운 김, 한우 수육 세 점', 14000, '<span class="pv-badge pv-badge-primary">대표</span>')}
        ${menuItem('명란 솥밥', '저염 명란과 버터, 쪽파를 올린 1인 솥밥', 16000, '<span class="pv-badge pv-badge-warn">인기</span>')}
        ${menuItem('제철 나물 비빔밥', '다섯 가지 나물과 약고추장', 12000)}
        ${menuItem('수제 감자전', '강원도 감자를 갈아 바삭하게 부친 전', 11000)}
        ${menuItem('된장 수육 정식', '48시간 숙성 된장에 삶은 수육과 쌈 채소', 19000, '<span class="pv-badge pv-badge-primary">대표</span>')}
        ${menuItem('계절 과일 화채', '식사 후 가볍게 즐기는 디저트', 6000)}
      </div>
      <div class="k-booking-menu" data-menu-panel hidden>
        ${menuItem('명란 솥밥', '저염 명란과 버터, 쪽파를 올린 1인 솥밥', 16000, '<span class="pv-badge pv-badge-warn">인기</span>')}
        ${menuItem('전복 솥밥', '완도 전복 두 미와 내장 소스', 22000)}
        ${menuItem('제철 나물 비빔밥', '다섯 가지 나물과 약고추장', 12000)}
        ${menuItem('차돌 된장찌개', '차돌박이와 두부를 넣은 뚝배기', 10000)}
      </div>
      <div class="k-booking-menu" data-menu-panel hidden>
        ${menuItem('식혜', '매일 아침 직접 만든 전통 식혜', 4000)}
        ${menuItem('오미자 에이드', '문경 오미자청과 탄산수', 6000, '<span class="pv-badge pv-badge-warn">인기</span>')}
        ${menuItem('계절 과일 화채', '식사 후 가볍게 즐기는 디저트', 6000)}
        ${menuItem('흑임자 아이스크림', '국산 흑임자를 볶아 만든 수제 아이스크림', 5500)}
      </div>
      <div class="k-meta" style="margin-top:12px">가격은 부가세 포함입니다 · 원산지: 쌀·김치·소고기 국내산</div>`,
      wire(el) { wireTabs(el, '.k-booking-tab', '[data-menu-panel]'); },
    },
    {
      id: 'booking-mybooking', label: '내 예약 목록', title: 'My Bookings',
      html: () => `
      <div class="k-booking-tabs" role="tablist">
        <button type="button" class="k-booking-tab is-active">예정된 예약 <b>2</b></button>
        <button type="button" class="k-booking-tab">지난 예약 <b>1</b></button>
      </div>
      <div class="k-stack" data-my-panel>
        ${myCard(3, '<span class="pv-badge pv-badge-success">예약 확정</span>', '커트 + 스타일링 · 서윤 원장', '12월 23일 (수) 오후 2:00', { no: 'R-2612-0483', name: '살롱 모아 성수점' },
          '<button type="button" class="pv-btn pv-btn-outline pv-btn-sm">예약 변경</button><button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">취소</button>')}
        ${myCard(0, '<span class="pv-badge pv-badge-warn">승인 대기</span>', '오션뷰 디럭스 더블 · 2박', '1월 9일 (금) 체크인 15:00', { no: 'R-2701-0117', name: '스테이 파도 강릉' },
          '<button type="button" class="pv-btn pv-btn-outline pv-btn-sm">상세 보기</button><button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">취소</button>')}
      </div>
      <div class="k-stack" data-my-panel hidden>
        ${myCard(5, '<span class="pv-badge pv-badge-neutral">이용 완료</span>', '저녁 코스 2인', '12월 5일 (토) 오후 6:30', { no: 'R-2612-0091', name: '한식당 솥' },
          '<button type="button" class="pv-btn pv-btn-primary pv-btn-sm">리뷰 쓰기</button><button type="button" class="pv-btn pv-btn-outline pv-btn-sm">재예약</button>')}
        ${myCard(4, '<span class="pv-badge pv-badge-danger">취소됨</span>', '스케일링 · 정기 검진', '11월 18일 (수) 오전 11:00', { no: 'R-2611-0762', name: '바른이 치과의원' },
          '<button type="button" class="pv-btn pv-btn-outline pv-btn-sm">재예약</button>', true)}
      </div>`,
      wire(el) { wireTabs(el, '.k-booking-tab', '[data-my-panel]'); },
    },
  ],
};

// 시간 슬롯은 두 그룹(오전/오후)에 걸쳐 하나만 선택
function wireSelectAll(el, itemSel) {
  const items = [...el.querySelectorAll(itemSel)];
  items.forEach((item) => item.addEventListener('click', () => {
    items.forEach((x) => x.classList.toggle('is-selected', x === item));
  }));
}
