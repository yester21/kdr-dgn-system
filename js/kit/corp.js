// kit/corp.js — 기업·랜딩: 회사 소개·서비스 랜딩 페이지 섹션

import { icon, ph, stars } from './helpers.js';

const logo = (shape, name) => `<div class="k-corp-logo"><span class="k-corp-logo-mark is-${shape}"></span>${name}</div>`;

const check = (text) => `<li>${icon('check-circle', { size: 18 })}<span>${text}</span></li>`;

const review = (score, quote, initial, name, role) => `
        <figure class="k-panel k-corp-review">
          ${stars(score)}
          <blockquote class="k-text">${quote}</blockquote>
          <figcaption class="k-row is-nowrap">
            <span class="pv-avatar k-corp-avatar">${initial}</span>
            <span class="k-grow"><span class="k-title is-sm">${name}</span><br><span class="k-meta">${role}</span></span>
          </figcaption>
        </figure>`;

const member = (variant, name, role) => `
        <div class="k-corp-member">
          <div class="k-thumb is-square">${ph(variant)}</div>
          <div class="k-title is-sm">${name}</div>
          <div class="k-meta">${role}</div>
          <div class="k-corp-member-social">
            <a href="#" onclick="return false" aria-label="${name} 링크">${icon('link', { size: 15 })}</a>
            <a href="#" onclick="return false" aria-label="${name} 메일">${icon('mail', { size: 15 })}</a>
            <a href="#" onclick="return false" aria-label="${name} 웹사이트">${icon('globe', { size: 15 })}</a>
          </div>
        </div>`;

const step = (n, title, desc) => `
        <li class="k-corp-step">
          <span class="k-corp-step-num">${n}</span>
          <div class="k-title is-sm">${title}</div>
          <p class="k-meta">${desc}</p>
        </li>`;

const info = (name, label, value) => `
          <li>${icon(name, { size: 18 })}<span><span class="k-meta">${label}</span><br><span class="k-corp-info-value">${value}</span></span></li>`;

export default {
  id: 'corp', label: '기업·랜딩', desc: '회사 소개·서비스 랜딩 페이지 섹션',
  components: [
    {
      id: 'corp-logos', label: '신뢰 로고 클라우드', title: 'Logo Cloud',
      html: () => `
      <div class="k-corp-logos">
        <p class="k-corp-logos-lead"><b>1,200개 팀</b>이 매일 사용합니다</p>
        <div class="k-corp-logos-row">
          ${logo('circle', '모아랩')}
          ${logo('square', 'NORTHBAY')}
          ${logo('diamond', '한결물산')}
          ${logo('ring', 'Lumen')}
          ${logo('half', '새봄스튜디오')}
          ${logo('bars', 'ORBIT')}
        </div>
      </div>`,
    },
    {
      id: 'corp-feature-split', label: '기능 소개 (좌우 교차)', title: 'Feature Split',
      html: () => `
      <div class="k-corp-split">
        <div class="k-corp-split-text">
          <span class="k-eyebrow">업무 자동화</span>
          <h3 class="k-title is-lg">반복 업무는 맡기고, 중요한 일에 집중하세요</h3>
          <p class="k-text">견적 요청부터 계약서 발송까지 흩어져 있던 절차를 하나의 흐름으로 묶어 드립니다.</p>
          <ul class="k-corp-checks">
            ${check('요청 접수 즉시 담당자 자동 배정')}
            ${check('승인 단계별 알림과 기한 관리')}
            ${check('기존 메신저·메일과 그대로 연동')}
          </ul>
          <div class="k-row"><button type="button" class="pv-btn pv-btn-primary">도입 상담 신청</button><a class="k-link" href="#" onclick="return false">기능 자세히 보기 ${icon('arrow-right', { size: 15 })}</a></div>
        </div>
        <div class="k-thumb">${ph(2)}</div>
      </div>
      <div class="k-corp-split is-reverse">
        <div class="k-corp-split-text">
          <span class="k-eyebrow">데이터 리포트</span>
          <h3 class="k-title is-lg">한눈에 보이는 성과, 근거 있는 의사결정</h3>
          <p class="k-text">팀별 처리 현황과 병목 구간을 실시간 대시보드로 확인하고 주간 리포트로 받아보세요.</p>
          <ul class="k-corp-checks">
            ${check('맞춤 지표로 구성하는 대시보드')}
            ${check('매주 월요일 자동 발송되는 요약 리포트')}
          </ul>
          <div class="k-row"><button type="button" class="pv-btn pv-btn-outline">샘플 리포트 보기</button></div>
        </div>
        <div class="k-thumb">${ph(0)}</div>
      </div>`,
    },
    {
      id: 'corp-testimonial', label: '고객 후기', title: 'Testimonials',
      html: () => `
      <figure class="k-corp-quote">
        <span class="k-corp-quote-mark" aria-hidden="true">“</span>
        <blockquote>도입 석 달 만에 견적 회신 시간이 절반으로 줄었습니다. 무엇보다 누가 무엇을 하고 있는지 묻지 않아도 되는 점이 가장 큰 변화였어요.</blockquote>
        <figcaption class="k-row is-nowrap">
          <span class="pv-avatar k-corp-avatar is-lg">정</span>
          <span class="k-grow"><span class="k-title">정하윤</span><br><span class="k-meta">한결물산 운영본부장</span></span>
        </figcaption>
      </figure>
      <div class="k-grid k-grid-3 k-corp-reviews">
        ${review(5, '설정이 어렵지 않아 별도 교육 없이 전사에 적용했습니다. 지원팀 응대도 빨랐어요.', '김', '김도현', '모아랩 · 대표')}
        ${review(5, '승인 흐름이 눈에 보이니 결재가 밀리는 일이 확실히 줄었습니다.', '이', '이서연', '새봄스튜디오 · PM')}
        ${review(4, '리포트 기능 덕분에 월간 회의 자료 준비 시간이 크게 줄었습니다.', '박', '박준영', '노스베이 · 재무팀장')}
      </div>`,
    },
    {
      id: 'corp-team', label: '팀 소개', title: 'Team',
      html: () => `
      <div class="k-grid k-grid-4">
        ${member(3, '최민서', '대표이사 · CEO')}
        ${member(4, '강지호', '기술이사 · CTO')}
        ${member(5, '윤채원', '디자인 리드')}
        ${member(1, '한승우', '고객 성공 매니저')}
      </div>`,
    },
    {
      id: 'corp-process', label: '진행 절차·연혁', title: 'Process · History',
      html: () => `
      <ol class="k-corp-steps">
        ${step(1, '상담 신청', '현재 업무 방식과 필요한 점을 30분간 듣습니다.')}
        ${step(2, '맞춤 제안', '팀 규모에 맞는 구성과 견적을 보내 드립니다.')}
        ${step(3, '도입·이전', '기존 데이터를 옮기고 권한을 설정합니다.')}
        ${step(4, '운영 지원', '전담 매니저가 정착할 때까지 함께합니다.')}
      </ol>
      <ul class="k-corp-history">
        <li><span class="k-corp-year">2026</span><div><div class="k-title is-sm">누적 고객사 1,200곳 돌파</div><p class="k-meta">일본·동남아 서비스 지역 확대</p></div></li>
        <li><span class="k-corp-year">2024</span><div><div class="k-title is-sm">시리즈 A 투자 유치</div><p class="k-meta">판교 사옥 이전, 연구소 설립</p></div></li>
        <li><span class="k-corp-year">2021</span><div><div class="k-title is-sm">법인 설립 및 정식 서비스 출시</div><p class="k-meta">창업 멤버 5명으로 시작</p></div></li>
      </ul>`,
    },
    {
      id: 'corp-contact', label: '문의 폼·오시는 길', title: 'Contact',
      html: () => `
      <div class="k-split k-corp-contact">
        <form class="k-panel k-corp-form" data-corp-form>
          <div class="k-grid k-grid-2 k-corp-form-grid">
            <label class="k-corp-field"><span>이름 <em>*</em></span><input class="pv-input" type="text" placeholder="홍길동" required></label>
            <label class="k-corp-field"><span>이메일 <em>*</em></span><input class="pv-input" type="email" placeholder="name@company.com" required></label>
            <label class="k-corp-field"><span>연락처</span><input class="pv-input" type="tel" placeholder="010-0000-0000"></label>
            <label class="k-corp-field"><span>문의 유형</span>
              <select class="pv-select"><option>도입 상담</option><option>견적 요청</option><option>제휴 제안</option><option>기타</option></select></label>
          </div>
          <label class="k-corp-field"><span>문의 내용 <em>*</em></span><textarea class="k-corp-textarea" rows="4" placeholder="궁금하신 내용을 자유롭게 적어 주세요." required></textarea></label>
          <label class="k-corp-agree"><input type="checkbox" class="pv-check" required><span>개인정보 수집·이용에 동의합니다. <a class="k-link" href="#" onclick="return false">내용 보기</a></span></label>
          <div class="k-row is-between">
            <span class="k-meta">영업일 기준 1일 이내에 답변드립니다.</span>
            <button type="submit" class="pv-btn pv-btn-primary">${icon('send', { size: 16 })} 문의 보내기</button>
          </div>
          <div class="k-corp-form-ok">${icon('check-circle', { size: 18 })} 문의가 접수되었습니다. 곧 연락드리겠습니다.</div>
        </form>
        <div class="k-stack">
          <ul class="k-corp-info">
            ${info('map-pin', '주소', '경기도 성남시 분당구 판교로 000, 7층')}
            ${info('phone', '전화', '031-000-0000')}
            ${info('mail', '이메일', 'hello@example.com')}
            ${info('clock', '운영시간', '평일 09:30 – 18:00 (점심 12–13시)')}
          </ul>
          <div class="k-thumb is-wide k-corp-map">${ph(5)}<span class="k-corp-map-pin">${icon('map-pin', { size: 22, fill: true })}</span><span class="k-corp-map-label">지도 영역</span></div>
        </div>
      </div>`,
      wire: (el) => {
        const form = el.querySelector('[data-corp-form]');
        form?.addEventListener('submit', (e) => { e.preventDefault(); form.classList.add('is-done'); });
      },
    },
    {
      id: 'corp-cta', label: 'CTA 밴드', title: 'CTA Band',
      html: () => `
      <div class="k-corp-cta">
        <div class="k-grow">
          <h3>우리 팀에 맞는지, 14일 동안 직접 확인해 보세요</h3>
          <p>카드 등록 없이 모든 기능을 무료로 체험할 수 있습니다.</p>
        </div>
        <div class="k-row">
          <button type="button" class="pv-btn pv-btn-lg k-corp-cta-main">무료로 시작하기</button>
          <button type="button" class="pv-btn pv-btn-lg k-corp-cta-sub">도입 상담 ${icon('arrow-right', { size: 16 })}</button>
        </div>
      </div>`,
    },
  ],
};
