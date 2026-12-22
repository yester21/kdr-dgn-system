// kit/lms.js — 강의·LMS 전용 에셋: 강좌 카드 · 커리큘럼 · 학습 플레이어 · 수강 신청 · 퀴즈 · 내 학습 · 과제/Q&A

import { icon, ph, stars, won } from './helpers.js';

const courseCard = ({ v, time, level, levelCls, name, teacher, score, students, price, old, progress }) => `
  <article class="k-lms-course">
    <div class="k-thumb is-wide">${ph(v)}
      <span class="k-lms-play">${icon('play', { size: 18, fill: true })}</span>
      <span class="k-lms-time">${icon('clock', { size: 12 })} ${time}</span>
    </div>
    <div class="k-lms-course-body">
      <div class="k-row"><span class="pv-badge ${levelCls}">${level}</span>${progress != null ? '<span class="pv-badge pv-badge-success">수강중</span>' : ''}</div>
      <a href="#" onclick="return false" class="k-title k-clamp-2">${name}</a>
      <div class="k-meta">${teacher}</div>
      <div class="k-row k-lms-course-stat">${stars(score)}<span class="k-meta"><b>${score.toFixed(1)}</b><span class="k-dot"></span>${icon('users', { size: 13 })} ${students.toLocaleString('ko-KR')}명</span></div>
      ${progress != null
        ? `<div class="k-lms-course-foot"><div class="pv-progress-label"><span>진도율</span><span>${progress}%</span></div><div class="pv-progress-track"><div class="pv-progress-bar" style="width:${progress}%"></div></div></div>`
        : `<div class="k-row k-lms-course-foot"><span class="k-price">${won(price)}</span>${old ? `<span class="k-price-old">${won(old)}</span>` : ''}</div>`}
    </div>
  </article>`;

const lesson = ({ state, title, time, preview }) => {
  const ico = { done: 'check-circle', now: 'play', lock: 'lock', open: 'play' }[state];
  return `
    <li class="k-lms-lesson is-${state}">
      <span class="k-lms-lesson-ico">${icon(ico, { size: 16, fill: state === 'now' })}</span>
      <span class="k-grow k-lms-lesson-title">${title}</span>
      ${preview ? '<span class="pv-badge pv-badge-primary">미리보기</span>' : ''}
      <span class="k-meta">${time}</span>
    </li>`;
};

const chapter = ({ open, no, title, meta, lessons }) => `
  <div class="k-lms-chapter${open ? ' is-open' : ''}">
    <button type="button" class="k-lms-chapter-head" data-chapter aria-expanded="${open ? 'true' : 'false'}">
      <span class="k-lms-chapter-no">${no}</span>
      <span class="k-grow"><span class="k-title is-sm">${title}</span><span class="k-meta">${meta}</span></span>
      ${icon('chevron-down', { size: 18, cls: 'k-lms-chev' })}
    </button>
    <ul class="k-lms-lessons">${lessons.map(lesson).join('')}</ul>
  </div>`;

const playlistItem = ({ state, no, title, time }) => `
  <li class="k-lms-pl-item is-${state}">
    <span class="k-lms-pl-no">${state === 'done' ? icon('check', { size: 13 }) : state === 'now' ? icon('play', { size: 12, fill: true }) : no}</span>
    <span class="k-grow k-clamp-2">${title}</span><span class="k-meta">${time}</span>
  </li>`;

const qna = ({ who, title, text, when, answers, solved }) => `
  <li class="k-lms-qna">
    <span class="pv-avatar k-lms-avatar">${who[0]}</span>
    <div class="k-grow">
      <div class="k-row"><span class="pv-badge ${solved ? 'pv-badge-success' : 'pv-badge-warn'}">${solved ? '답변완료' : '답변대기'}</span><span class="k-title is-sm">${title}</span></div>
      <p class="k-meta k-clamp-2">${text}</p>
      <div class="k-meta">${who}<span class="k-dot"></span>${when}<span class="k-dot"></span>${icon('message', { size: 13 })} 답변 ${answers}</div>
    </div>
  </li>`;

export default {
  id: 'lms', label: '강의·LMS', desc: '강좌 목록부터 수강·퀴즈·수료까지',
  components: [
    {
      id: 'lms-course-card', label: '강좌 카드', title: 'Course Cards',
      html: () => `
      <div class="k-grid k-grid-3">
        ${courseCard({ v: 2, time: '12시간 40분', level: '입문', levelCls: 'pv-badge-primary', name: '처음 시작하는 워드프레스 — 테마부터 배포까지', teacher: '한서윤 강사', score: 4.9, students: 3284, price: 77000, old: 110000 })}
        ${courseCard({ v: 0, time: '8시간 15분', level: '중급', levelCls: 'pv-badge-warn', name: '실무 UI 디자인 시스템 구축: 토큰과 컴포넌트', teacher: '오지훈 강사', score: 4.7, students: 1420, progress: 64 })}
        ${courseCard({ v: 5, time: '21시간 5분', level: '고급', levelCls: 'pv-badge-danger', name: '데이터로 설득하는 마케팅 분석 마스터 클래스', teacher: '윤하린 강사', score: 4.8, students: 876, price: 149000 })}
      </div>`,
    },
    {
      id: 'lms-curriculum', label: '커리큘럼', title: 'Curriculum',
      html: () => `
      <div class="k-lms-curri">
        <div class="k-row is-between k-lms-curri-head">
          <div class="k-title">커리큘럼</div>
          <div class="k-meta">${icon('layers', { size: 13 })} 3개 섹션<span class="k-dot"></span>${icon('book', { size: 13 })} 강의 11개<span class="k-dot"></span>${icon('clock', { size: 13 })} 총 2시간 48분</div>
        </div>
        ${chapter({ open: true, no: 1, title: '시작하기', meta: '강의 4개 · 42분', lessons: [
          { state: 'done', title: '강의 소개와 학습 로드맵', time: '06:12', preview: true },
          { state: 'done', title: '개발 환경 준비하기', time: '11:40', preview: true },
          { state: 'now', title: '첫 번째 사이트 만들기', time: '14:25' },
          { state: 'open', title: '관리자 화면 둘러보기', time: '09:48' },
        ] })}
        ${chapter({ open: false, no: 2, title: '테마와 디자인 토큰', meta: '강의 4개 · 1시간 12분', lessons: [
          { state: 'lock', title: '테마 구조 이해하기', time: '18:02' },
          { state: 'lock', title: '컬러·타이포 토큰 설계', time: '22:30' },
          { state: 'lock', title: '반응형 레이아웃 잡기', time: '16:44' },
          { state: 'lock', title: '실습: 랜딩 페이지 완성', time: '15:10' },
        ] })}
        ${chapter({ open: false, no: 3, title: '배포와 운영', meta: '강의 3개 · 54분', lessons: [
          { state: 'lock', title: '호스팅과 도메인 연결', time: '19:20' },
          { state: 'lock', title: '성능·보안 기본 점검', time: '21:05' },
          { state: 'lock', title: '수료 과제 안내', time: '13:35' },
        ] })}
      </div>`,
      wire: (el) => {
        el.querySelectorAll('[data-chapter]').forEach((head) => head.addEventListener('click', () => {
          const open = head.parentElement.classList.toggle('is-open');
          head.setAttribute('aria-expanded', String(open));
        }));
      },
    },
    {
      id: 'lms-player', label: '학습 플레이어', title: 'Lesson Player',
      html: () => `
      <div class="k-lms-player">
        <div class="k-lms-player-main">
          <div class="k-lms-video" data-video>
            <div class="k-lms-video-art">${ph(1)}</div>
            <button type="button" class="k-lms-video-big" data-toggle aria-label="재생">${icon('play', { size: 30, fill: true })}</button>
            <div class="k-lms-video-ctrl">
              <div class="k-lms-video-bar"><span style="width:38%"></span></div>
              <div class="k-row is-between is-nowrap">
                <div class="k-row is-nowrap"><button type="button" data-toggle aria-label="재생/일시정지">${icon('play', { size: 16, fill: true })}</button><span>05:28 / 14:25</span></div>
                <div class="k-row is-nowrap"><button type="button" data-speed aria-label="재생 속도">1.0x</button><button type="button" aria-label="자막">자막</button><button type="button" aria-label="설정">${icon('settings', { size: 16 })}</button></div>
              </div>
            </div>
          </div>
          <div class="k-row is-between k-lms-player-foot">
            <div class="k-grow"><div class="k-meta">섹션 1 · 3강</div><div class="k-title">첫 번째 사이트 만들기</div></div>
            <label class="k-row k-text k-lms-done"><input type="checkbox" class="pv-check"> 수강 완료</label>
          </div>
          <div class="k-row is-between is-nowrap">
            <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">${icon('chevron-left', { size: 14 })} 이전 강의</button>
            <button type="button" class="pv-btn pv-btn-primary pv-btn-sm">다음 강의 ${icon('chevron-right', { size: 14 })}</button>
          </div>
        </div>
        <aside class="k-lms-playlist">
          <div class="k-lms-playlist-head"><div class="k-title is-sm">시작하기</div><div class="k-meta">2 / 4 완료</div>
            <div class="pv-progress-track"><div class="pv-progress-bar" style="width:50%"></div></div></div>
          <ol>
            ${playlistItem({ state: 'done', no: 1, title: '강의 소개와 학습 로드맵', time: '06:12' })}
            ${playlistItem({ state: 'done', no: 2, title: '개발 환경 준비하기', time: '11:40' })}
            ${playlistItem({ state: 'now', no: 3, title: '첫 번째 사이트 만들기', time: '14:25' })}
            ${playlistItem({ state: 'todo', no: 4, title: '관리자 화면 둘러보기', time: '09:48' })}
          </ol>
        </aside>
      </div>`,
      wire: (el) => {
        const video = el.querySelector('[data-video]');
        video.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('click', () => {
          const playing = video.classList.toggle('is-playing');
          video.querySelectorAll('[data-toggle]').forEach((t) => {
            t.innerHTML = icon(playing ? 'pause' : 'play', { size: t.classList.contains('k-lms-video-big') ? 30 : 16, fill: !playing });
          });
        }));
        const speeds = ['1.0x', '1.25x', '1.5x', '2.0x'];
        const sp = video.querySelector('[data-speed]');
        sp.addEventListener('click', () => { sp.textContent = speeds[(speeds.indexOf(sp.textContent) + 1) % speeds.length]; });
      },
    },
    {
      id: 'lms-enroll', label: '수강 신청·강사 소개', title: 'Enroll Box & Instructor',
      html: () => `
      <div class="k-grid k-grid-2 k-lms-enrollwrap">
        <div class="k-panel k-stack k-lms-enroll">
          <div class="k-row"><span class="pv-badge pv-badge-danger">얼리버드 30%</span><span class="k-meta">${icon('clock', { size: 13 })} 3일 뒤 종료</span></div>
          <div class="k-row"><span class="k-price-off k-lms-big">30%</span><span class="k-price k-lms-big">${won(77000)}</span><span class="k-price-old">${won(110000)}</span></div>
          <div class="k-meta">12개월 무이자 할부 시 월 6,416원</div>
          <ul class="k-lms-includes">
            <li>${icon('check', { size: 15 })} 동영상 강의 38개 (12시간 40분)</li>
            <li>${icon('check', { size: 15 })} 실습 예제 파일·템플릿 제공</li>
            <li>${icon('check', { size: 15 })} 무제한 수강 + 질문 답변</li>
            <li>${icon('check', { size: 15 })} 수료증 발급</li>
          </ul>
          <button type="button" class="pv-btn pv-btn-primary pv-btn-lg">수강 신청하기</button>
          <div class="k-row is-nowrap"><button type="button" class="pv-btn pv-btn-outline k-grow">${icon('cart', { size: 15 })} 장바구니</button><button type="button" class="k-iconbtn k-lms-sq" aria-label="찜하기">${icon('heart')}</button><button type="button" class="k-iconbtn k-lms-sq" aria-label="공유">${icon('share')}</button></div>
          <div class="k-meta k-lms-refund">${icon('shield', { size: 13 })} 수강 시작 전 7일 이내 100% 환불</div>
        </div>
        <div class="k-panel is-soft k-stack">
          <div class="k-row is-nowrap"><span class="pv-avatar k-lms-avatar is-lg">한</span>
            <div class="k-grow"><div class="k-eyebrow">강사 소개</div><div class="k-title">한서윤</div><div class="k-meta">웹 퍼블리셔 · 12년차</div></div></div>
          <div class="k-lms-teacher-stats">
            <div><b>4.9</b><span>평균 평점</span></div><div><b>12,840</b><span>수강생</span></div><div><b>6</b><span>강좌</span></div>
          </div>
          <p class="k-text">에이전시와 인하우스에서 200개 이상의 사이트를 만들었습니다. 처음 배우는 분도 끝까지 완주할 수 있도록 실습 중심으로 안내합니다.</p>
          <div class="k-row"><button type="button" class="pv-btn pv-btn-outline pv-btn-sm">강사 프로필</button><a href="#" onclick="return false" class="k-link k-meta">다른 강좌 5개 ${icon('arrow-right', { size: 13 })}</a></div>
        </div>
      </div>`,
    },
    {
      id: 'lms-quiz', label: '퀴즈', title: 'Quiz',
      html: () => `
      <div class="k-panel k-stack k-lms-quiz" data-quiz data-answer="2">
        <div class="k-row is-between"><span class="k-eyebrow">섹션 1 확인 문제</span><span class="k-meta">3 / 10</span></div>
        <div class="pv-progress-track"><div class="pv-progress-bar" style="width:30%"></div></div>
        <div class="k-title is-lg">디자인 토큰을 사용하는 가장 큰 이유는 무엇인가요?</div>
        <div class="k-lms-options" role="radiogroup">
          <button type="button" class="k-lms-option" role="radio" aria-checked="false"><span class="k-lms-option-key">A</span><span class="k-grow">페이지 로딩 속도를 높이기 위해</span></button>
          <button type="button" class="k-lms-option" role="radio" aria-checked="false"><span class="k-lms-option-key">B</span><span class="k-grow">이미지 용량을 줄이기 위해</span></button>
          <button type="button" class="k-lms-option" role="radio" aria-checked="false"><span class="k-lms-option-key">C</span><span class="k-grow">색·간격 같은 디자인 결정을 한곳에서 일관되게 관리하기 위해</span></button>
          <button type="button" class="k-lms-option" role="radio" aria-checked="false"><span class="k-lms-option-key">D</span><span class="k-grow">검색 엔진 노출 순위를 올리기 위해</span></button>
        </div>
        <div class="k-lms-explain" data-explain hidden>
          <b data-result></b>
          <span>토큰은 디자인 결정을 이름 붙여 저장한 값입니다. 한 번 바꾸면 사이트 전체에 같은 값이 반영됩니다.</span>
        </div>
        <div class="k-row is-between">
          <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm" data-reset>다시 풀기</button>
          <button type="button" class="pv-btn pv-btn-primary" data-submit disabled>정답 확인</button>
        </div>
      </div>`,
      wire: (el) => {
        const quiz = el.querySelector('[data-quiz]');
        const opts = [...quiz.querySelectorAll('.k-lms-option')];
        const submit = quiz.querySelector('[data-submit]');
        const explain = quiz.querySelector('[data-explain]');
        const answer = Number(quiz.dataset.answer);
        let picked = -1;
        let locked = false;
        opts.forEach((o, i) => o.addEventListener('click', () => {
          if (locked) return;
          picked = i;
          opts.forEach((x, j) => { x.classList.toggle('is-picked', j === i); x.setAttribute('aria-checked', String(j === i)); });
          submit.disabled = false;
        }));
        submit.addEventListener('click', () => {
          if (picked < 0) return;
          locked = true;
          const ok = picked === answer;
          opts[answer].classList.add('is-correct');
          if (!ok) opts[picked].classList.add('is-wrong');
          explain.hidden = false;
          explain.classList.toggle('is-wrong', !ok);
          explain.querySelector('[data-result]').textContent = ok ? '정답입니다!' : '아쉬워요, 정답은 C입니다.';
          submit.disabled = true;
        });
        quiz.querySelector('[data-reset]').addEventListener('click', () => {
          locked = false; picked = -1;
          opts.forEach((x) => { x.classList.remove('is-picked', 'is-correct', 'is-wrong'); x.setAttribute('aria-checked', 'false'); });
          explain.hidden = true; submit.disabled = true;
        });
      },
    },
    {
      id: 'lms-dashboard', label: '내 학습 대시보드', title: 'My Learning',
      html: () => `
      <div class="k-lms-dash">
        <div class="k-panel k-lms-dash-top">
          <div class="k-lms-ring" style="--k-lms-pct:64" role="img" aria-label="전체 진도율 64%"><div><b>64%</b><span>전체 진도율</span></div></div>
          <div class="k-grow k-stack">
            <div><div class="k-title is-lg">서연 님, 이번 주 3일 연속 학습 중이에요</div><div class="k-meta">주간 목표 5시간 중 3시간 20분 달성</div></div>
            <div class="k-lms-stats">
              <div><span class="k-lms-stat-ico">${icon('book', { size: 16 })}</span><b>4</b><span>수강 중</span></div>
              <div><span class="k-lms-stat-ico">${icon('check-circle', { size: 16 })}</span><b>2</b><span>완강</span></div>
              <div><span class="k-lms-stat-ico">${icon('clock', { size: 16 })}</span><b>38h</b><span>누적 학습</span></div>
            </div>
          </div>
        </div>
        <div class="k-grid k-grid-2">
          <div class="k-panel k-lms-resume">
            <div class="k-thumb is-wide k-lms-resume-thumb">${ph(0)}<span class="k-lms-play">${icon('play', { size: 16, fill: true })}</span></div>
            <div class="k-grow k-stack">
              <div><div class="k-eyebrow">이어보기</div><div class="k-title is-sm k-clamp-2">실무 UI 디자인 시스템 구축</div><div class="k-meta">섹션 3 · 컴포넌트 상태 설계</div></div>
              <div class="pv-progress-track"><div class="pv-progress-bar" style="width:64%"></div></div>
              <button type="button" class="pv-btn pv-btn-primary pv-btn-sm">이어서 학습</button>
            </div>
          </div>
          <div class="k-panel k-lms-cert">
            <div class="k-lms-cert-ico">${icon('award', { size: 26 })}</div>
            <div class="k-grow k-stack">
              <div><div class="k-eyebrow">수료증</div><div class="k-title is-sm">처음 시작하는 워드프레스</div><div class="k-meta">2026.11.20 수료 · No. KR-2611-0482</div></div>
              <div class="k-row"><button type="button" class="pv-btn pv-btn-outline pv-btn-sm">${icon('download', { size: 14 })} PDF 다운로드</button><button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">${icon('share', { size: 14 })} 공유</button></div>
            </div>
          </div>
        </div>
      </div>`,
    },
    {
      id: 'lms-notice', label: '과제 제출·Q&A', title: 'Assignment & Q&A',
      html: () => `
      <div class="k-grid k-grid-2">
        <div class="k-panel k-stack">
          <div class="k-row is-between"><div class="k-title">과제 2 — 랜딩 페이지 시안 제출</div><span class="pv-badge pv-badge-warn">마감 D-3</span></div>
          <div class="k-meta">${icon('calendar', { size: 13 })} 12월 8일(화) 23:59까지<span class="k-dot"></span>배점 20점</div>
          <label class="k-lms-drop" data-drop>
            <input type="file" hidden>
            <span class="k-lms-drop-ico">${icon('upload', { size: 22 })}</span>
            <b data-drop-text>파일을 끌어다 놓거나 클릭해서 선택</b>
            <span class="k-meta">PDF·ZIP·PNG, 최대 50MB</span>
          </label>
          <div class="k-lms-file">${icon('file', { size: 16 })}<span class="k-grow">landing-draft-v2.pdf</span><span class="k-meta">2.4MB</span><button type="button" class="k-iconbtn is-plain k-lms-file-x" aria-label="파일 삭제">${icon('x', { size: 14 })}</button></div>
          <div class="k-row is-between"><span class="k-meta">제출 후에도 마감 전까지 수정할 수 있어요</span><button type="button" class="pv-btn pv-btn-primary pv-btn-sm">${icon('send', { size: 14 })} 제출하기</button></div>
        </div>
        <div class="k-panel k-stack">
          <div class="k-row is-between"><div class="k-title">수강생 Q&amp;A</div><button type="button" class="pv-btn pv-btn-outline pv-btn-sm">${icon('edit', { size: 14 })} 질문하기</button></div>
          <ul class="k-lms-qnas">
            ${qna({ who: '이도현', title: '로컬 환경에서 플러그인이 설치되지 않아요', text: '3강을 따라 하는데 권한 오류가 납니다. 폴더 권한을 어떻게 바꿔야 할까요?', when: '2시간 전', answers: 2, solved: true })}
            ${qna({ who: '정유나', title: '토큰 이름은 어떤 규칙으로 짓나요?', text: 'primary-500처럼 숫자를 붙이는 방식과 역할 이름 방식 중 무엇을 추천하시나요?', when: '어제', answers: 0, solved: false })}
          </ul>
          <a href="#" onclick="return false" class="k-link k-meta">질문 전체 보기 (128) ${icon('arrow-right', { size: 13 })}</a>
        </div>
      </div>`,
      wire: (el) => {
        const drop = el.querySelector('[data-drop]');
        const text = drop.querySelector('[data-drop-text]');
        const input = drop.querySelector('input');
        input.addEventListener('change', () => { if (input.files?.[0]) text.textContent = `${input.files.length}개 파일 선택됨`; });
        for (const ev of ['dragenter', 'dragover']) drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); });
        for (const ev of ['dragleave', 'drop']) drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('is-over'); });
        el.querySelector('.k-lms-file-x').addEventListener('click', (e) => e.currentTarget.closest('.k-lms-file').remove());
      },
    },
  ],
};
