// kit/community.js — 커뮤니티·게시판 전용 에셋: 게시판 목록·피드·글 보기·댓글·글쓰기·프로필

import { icon, ph } from './helpers.js';

const av = (ch, size = 32) => `<span class="pv-avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;flex:none">${ch}</span>`;
const lv = (n) => `<span class="k-community-lv">Lv.${n}</span>`;

// 게시판 행: no가 '공지'면 공지 행
const row = (no, head, title, { cmt = 0, isNew = false, file = false, img = false } = {}, author, date, views, likes) => {
  const notice = no === '공지';
  return `
  <tr class="${notice ? 'is-notice' : ''}">
    <td class="c-no">${notice ? '<span class="pv-badge pv-badge-danger k-community-noticebadge">공지</span>' : no}</td>
    <td class="c-title">
      <a href="#" onclick="return false">
        ${head ? `<span class="k-community-head">[${head}]</span>` : ''}<span class="k-community-subject">${title}</span>
        ${img ? `<span class="k-community-attach" title="이미지">${icon('image', { size: 14 })}</span>` : ''}${file ? `<span class="k-community-attach" title="첨부파일">${icon('file', { size: 14 })}</span>` : ''}
        ${cmt ? `<span class="k-community-cmt">[${cmt}]</span>` : ''}${isNew ? '<span class="k-community-new" title="새 글">N</span>' : ''}
      </a>
    </td>
    <td class="c-author">${author}</td>
    <td class="c-date">${date}</td>
    <td class="c-views"><span class="c-lbl">조회 </span>${views}</td>
    <td class="c-likes"><span class="c-lbl">추천 </span>${likes}</td>
  </tr>`;
};

const feed = (ch, name, level, time, board, text, v, likes, cmts, liked = false) => `
  <article class="k-panel k-community-feed">
    <div class="k-row is-nowrap">
      ${av(ch, 40)}
      <div class="k-grow">
        <div class="k-row" style="gap:6px"><b class="k-community-name">${name}</b>${lv(level)}</div>
        <div class="k-meta">${time}<span class="k-dot"></span>${board}</div>
      </div>
      <button type="button" class="k-iconbtn is-plain" title="더보기">${icon('more')}</button>
    </div>
    <p class="k-text">${text}</p>
    ${v != null ? `<div class="k-thumb is-wide">${ph(v)}</div>` : ''}
    <div class="k-community-actions">
      <button type="button" class="k-community-act${liked ? ' is-on' : ''}" data-toggle data-count>${icon('thumbs-up', { size: 17 })}<span data-n>${likes}</span></button>
      <button type="button" class="k-community-act">${icon('message', { size: 17 })}<span>${cmts}</span></button>
      <button type="button" class="k-community-act">${icon('share', { size: 17 })}<span>공유</span></button>
      <button type="button" class="k-community-act is-end" data-toggle title="북마크">${icon('bookmark', { size: 17 })}</button>
    </div>
  </article>`;

const cmt = (ch, name, level, time, text, likes, { reply = false, best = false, op = false } = {}) => `
  <div class="k-community-comment${reply ? ' is-reply' : ''}${best ? ' is-best' : ''}">
    ${reply ? `<span class="k-community-replymark">${icon('arrow-right', { size: 14 })}</span>` : ''}
    ${av(ch, reply ? 28 : 34)}
    <div class="k-grow">
      <div class="k-row" style="gap:6px">
        ${best ? '<span class="pv-badge pv-badge-warn k-community-minibadge">BEST</span>' : ''}
        <b class="k-community-name">${name}</b>${lv(level)}
        ${op ? '<span class="pv-badge pv-badge-primary k-community-minibadge">글쓴이</span>' : ''}
        <span class="k-meta">${time}</span>
      </div>
      <p class="k-text">${text}</p>
      <div class="k-row" style="gap:14px">
        <button type="button" class="k-community-mini" data-toggle data-count>${icon('thumbs-up', { size: 14 })}<span data-n>${likes}</span></button>
        <button type="button" class="k-community-mini">답글</button>
        <button type="button" class="k-community-mini">신고</button>
      </div>
    </div>
  </div>`;

// 토글 + 카운트 증감 공용 배선
function wireToggles(el) {
  el.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('click', () => {
    const on = b.classList.toggle('is-on');
    const n = b.hasAttribute('data-count') ? b.querySelector('[data-n]') : null;
    if (n) n.textContent = String(Number(n.textContent) + (on ? 1 : -1));
  }));
}

export default {
  id: 'community',
  label: '커뮤니티·게시판',
  desc: '게시판 목록·글 보기·댓글·프로필',
  components: [
    {
      id: 'community-board', label: '게시판 목록', title: 'Board List',
      html: () => `
      <div class="k-community-board">
        <div class="k-row is-between k-community-boardbar">
          <div><span class="k-title is-lg">자유게시판</span> <span class="k-meta">전체 1,284개</span></div>
          <div class="k-row k-community-boardtools">
            <select class="pv-select" aria-label="검색 대상"><option>제목+내용</option><option>제목</option><option>글쓴이</option></select>
            <input class="pv-input k-grow" type="search" placeholder="검색어를 입력하세요">
            <button type="button" class="pv-btn pv-btn-secondary" title="검색">${icon('search')}</button>
            <button type="button" class="pv-btn pv-btn-primary">${icon('edit', { size: 16 })} 글쓰기</button>
          </div>
        </div>
        <table class="k-community-table">
          <thead><tr><th class="c-no">번호</th><th>제목</th><th class="c-author">글쓴이</th><th class="c-date">날짜</th><th class="c-views">조회</th><th class="c-likes">추천</th></tr></thead>
          <tbody>
            ${row('공지', '', '커뮤니티 이용 규칙 안내 (2026년 12월 개정)', { cmt: 12 }, '운영자', '12.01', '4,821', 96)}
            ${row('공지', '', '연말 이벤트 — 올해의 게시글을 추천해 주세요', { cmt: 48, img: true }, '운영자', '12.15', '2,310', 154)}
            ${row(1284, '질문', '빌더 글로벌 변수, 다들 이름 규칙 어떻게 정하시나요?', { cmt: 9, isNew: true }, '초록고래', '14:32', 87, 5)}
            ${row(1283, '정보', '무료 한글 웹폰트 가독성 비교해 봤습니다', { cmt: 23, img: true, isNew: true }, '글자덕후', '13:05', 412, 38)}
            ${row(1282, '잡담', '리뉴얼 끝내고 퇴근합니다… 다들 고생 많으셨어요', { cmt: 31 }, '야근요정', '11:48', 655, 61)}
            ${row(1281, '후기', '호스팅 이전 후기 — 속도 측정 결과 첨부', { cmt: 6, file: true }, '서버지기', '12.21', 298, 14)}
            ${row(1280, '질문', '다크 모드에서 테두리 색 기준이 궁금합니다', {}, '밤하늘', '12.21', 143, 2)}
          </tbody>
        </table>
        <div class="k-row is-between k-community-boardfoot">
          <span class="k-meta">1 / 65 페이지</span>
          <div class="pv-pagination">
            <button type="button" class="pv-page" disabled>‹</button>
            <button type="button" class="pv-page is-current">1</button>
            <button type="button" class="pv-page">2</button>
            <button type="button" class="pv-page">3</button>
            <span class="pv-page-ellipsis">…</span>
            <button type="button" class="pv-page">65</button>
            <button type="button" class="pv-page">›</button>
          </div>
        </div>
      </div>`,
    },
    {
      id: 'community-feed', label: '피드 카드', title: 'Feed Cards',
      html: () => `
      <div class="k-grid k-grid-2 k-community-feedgrid">
        ${feed('글', '글자덕후', 27, '25분 전', '정보 공유', '무료 한글 웹폰트 8종을 같은 본문으로 비교해 봤어요. 16px 기준으로는 획 대비가 낮은 쪽이 확실히 편하게 읽힙니다. 자세한 표는 본문에 정리했습니다.', 2, 38, 23, true)}
        ${feed('야', '야근요정', 12, '2시간 전', '자유게시판', '석 달 걸린 리뉴얼이 오늘 드디어 오픈했습니다. 토큰부터 정리하고 들어간 게 신의 한 수였네요. 질문 올릴 때마다 답해 주신 분들 정말 감사합니다 🙏', null, 61, 31)}
      </div>`,
      wire: wireToggles,
    },
    {
      id: 'community-post', label: '글 보기', title: 'Post View',
      html: () => `
      <article class="k-panel k-community-post">
        <header class="k-community-posthead">
          <div class="k-row" style="gap:8px"><span class="pv-badge pv-badge-primary">질문</span><span class="k-meta">자유게시판</span></div>
          <h3 class="k-community-posttitle">빌더 글로벌 변수, 다들 이름 규칙 어떻게 정하시나요?</h3>
          <div class="k-row is-between">
            <div class="k-row" style="gap:8px">${av('초', 32)}<b class="k-community-name">초록고래</b>${lv(8)}</div>
            <div class="k-meta k-row" style="gap:12px">
              <span>${icon('clock', { size: 14 })} 2026.12.22 14:32</span>
              <span>${icon('eye', { size: 14 })} 87</span>
              <span>${icon('message', { size: 14 })} 9</span>
            </div>
          </div>
        </header>
        <div class="k-text k-community-postbody">
          <p>사이트 세 개를 같은 디자인 시스템으로 관리하려고 합니다. 색상 변수를 <b>primary-500</b>처럼 값 기준으로 둘지, <b>text-strong</b>처럼 역할 기준으로 둘지 고민이에요.</p>
          <p>역할 기준이 유지보수에는 좋아 보이는데, 처음 합류한 분들이 헷갈려 하지 않을까 걱정됩니다. 실제로 운영해 보신 분들 경험이 궁금합니다.</p>
        </div>
        <div class="k-community-vote" data-vote>
          <button type="button" class="k-community-votebtn is-up" data-v="up">${icon('thumbs-up', { size: 20 })}<span>추천</span><b data-n>5</b></button>
          <button type="button" class="k-community-votebtn is-down" data-v="down"><span class="k-community-flip">${icon('thumbs-up', { size: 20 })}</span><span>비추천</span><b data-n>0</b></button>
        </div>
        <div class="k-row is-between k-community-postfoot">
          <div class="k-row" style="gap:6px">
            <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">${icon('list', { size: 15 })} 목록</button>
            <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">${icon('edit', { size: 15 })} 수정</button>
            <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">${icon('trash', { size: 15 })} 삭제</button>
          </div>
          <div class="k-row" style="gap:6px">
            <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm">${icon('share', { size: 15 })} 공유</button>
            <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm k-community-report">${icon('alert', { size: 15 })} 신고</button>
          </div>
        </div>
      </article>`,
      wire: (el) => {
        const box = el.querySelector('[data-vote]');
        box?.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-v]');
          if (!btn) return;
          // 한쪽만 선택 — 다시 누르면 취소
          box.querySelectorAll('[data-v]').forEach((b) => {
            const n = b.querySelector('[data-n]');
            const was = b.classList.contains('is-on');
            const now = b === btn ? !was : false;
            b.classList.toggle('is-on', now);
            if (was !== now) n.textContent = String(Number(n.textContent) + (now ? 1 : -1));
          });
        });
      },
    },
    {
      id: 'community-comments', label: '댓글 스레드', title: 'Comment Thread',
      html: () => `
      <div class="k-community-comments">
        <div class="k-row is-between">
          <div class="k-title">댓글 <span style="color:var(--p-primary)">9</span></div>
          <div class="k-community-sort"><button type="button" class="is-active">등록순</button><button type="button">최신순</button><button type="button">추천순</button></div>
        </div>
        ${cmt('글', '글자덕후', 27, '14:40', '역할 기준 추천합니다. 값 스케일은 따로 두고 역할 토큰이 스케일을 참조하게 하면 두 마리 토끼를 다 잡을 수 있어요.', 14, { best: true })}
        ${cmt('초', '초록고래', 8, '14:46', '오, 2단 구조군요. 그럼 다크 모드는 역할 토큰 쪽 값만 바꾸면 되는 건가요?', 2, { reply: true, op: true })}
        ${cmt('글', '글자덕후', 27, '14:51', '네 맞습니다. 스케일은 그대로 두고 참조만 바꾸면 됩니다.', 3, { reply: true })}
        ${cmt('밤', '밤하늘', 3, '15:02', '저희는 문서 첫 장에 이름 규칙 표를 넣어 뒀더니 신규 입사자분들도 금방 적응하시더라고요.', 5)}
        <form class="k-community-cmtform" onsubmit="return false">
          <textarea class="k-community-textarea" rows="3" placeholder="댓글을 입력하세요. 타인을 존중하는 표현을 부탁드립니다."></textarea>
          <div class="k-row is-between">
            <div class="k-row" style="gap:4px">
              <button type="button" class="k-iconbtn is-plain" title="이미지 첨부">${icon('image')}</button>
              <label class="k-community-secret"><input type="checkbox" class="pv-check"> 비밀 댓글</label>
            </div>
            <div class="k-row" style="gap:10px"><span class="k-meta">0 / 500</span><button type="submit" class="pv-btn pv-btn-primary pv-btn-sm">등록</button></div>
          </div>
        </form>
      </div>`,
      wire: (el) => {
        wireToggles(el);
        const sort = el.querySelector('.k-community-sort');
        sort?.addEventListener('click', (e) => {
          const b = e.target.closest('button');
          if (b) sort.querySelectorAll('button').forEach((x) => x.classList.toggle('is-active', x === b));
        });
      },
    },
    {
      id: 'community-editor', label: '글쓰기 에디터', title: 'Write Editor',
      html: () => `
      <form class="k-panel k-community-editor" onsubmit="return false">
        <div class="k-community-editor-top">
          <select class="pv-select" aria-label="말머리"><option>말머리 선택</option><option>질문</option><option>정보</option><option>후기</option><option>잡담</option></select>
          <input class="pv-input" type="text" placeholder="제목을 입력하세요" value="호스팅 이전 후기 — 속도 측정 결과 공유합니다">
        </div>
        <div class="k-community-editbox">
          <div class="k-community-toolbar" data-toolbar>
            <button type="button" class="k-community-tool is-on" title="굵게"><b>B</b></button>
            <button type="button" class="k-community-tool" title="기울임"><i>I</i></button>
            <button type="button" class="k-community-tool" title="밑줄"><u>U</u></button>
            <span class="k-community-toolsep"></span>
            <button type="button" class="k-community-tool" title="링크">${icon('link', { size: 16 })}</button>
            <button type="button" class="k-community-tool" title="이미지">${icon('image', { size: 16 })}</button>
            <button type="button" class="k-community-tool" title="코드">${icon('code', { size: 16 })}</button>
            <button type="button" class="k-community-tool" title="목록">${icon('list', { size: 16 })}</button>
          </div>
          <textarea class="k-community-textarea is-editor" rows="6" placeholder="내용을 입력하세요">지난주에 서버를 옮기고 일주일간 응답 속도를 측정했습니다.
첫 화면 로딩이 평균 1.8초에서 0.9초로 줄었고, 관리자 화면 체감도 확실히 빨라졌습니다.</textarea>
        </div>
        <div class="k-community-files">
          <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">${icon('upload', { size: 15 })} 파일 첨부</button>
          <span class="k-community-file">${icon('file', { size: 14 })} 속도-측정-결과.pdf <span class="k-meta">482KB</span><button type="button" class="k-community-filex" title="삭제">${icon('x', { size: 12 })}</button></span>
          <span class="k-meta">최대 5개 · 개당 10MB</span>
        </div>
        <div class="k-row is-between k-community-editor-foot">
          <span class="k-meta">${icon('check-circle', { size: 14 })} 14:28 자동 저장됨</span>
          <div class="k-row" style="gap:8px">
            <button type="button" class="pv-btn pv-btn-ghost">취소</button>
            <button type="button" class="pv-btn pv-btn-outline">임시저장</button>
            <button type="submit" class="pv-btn pv-btn-primary">등록</button>
          </div>
        </div>
      </form>`,
      wire: (el) => {
        el.querySelector('[data-toolbar]')?.addEventListener('click', (e) => {
          e.target.closest('.k-community-tool')?.classList.toggle('is-on');
        });
      },
    },
    {
      id: 'community-profile', label: '프로필 · 랭킹 · 인기 태그', title: 'Profile · Ranking · Tags',
      html: () => `
      <div class="k-grid k-grid-3 k-community-side">
        <div class="k-panel k-community-profile">
          ${av('글', 64)}
          <div class="k-title">글자덕후</div>
          <div class="k-row" style="gap:6px;justify-content:center"><span class="pv-badge pv-badge-warn">골드 회원</span>${lv(27)}</div>
          <div class="k-meta">가입일 2024.03.11 · 연속 출석 42일</div>
          <div class="k-community-stats">
            <div><b>312</b><span>게시글</span></div>
            <div><b>1,847</b><span>댓글</span></div>
            <div><b>24,560</b><span>포인트</span></div>
          </div>
          <div class="pv-progress" style="max-width:none">
            <div class="pv-progress-label"><span>Lv.28까지</span><span>72%</span></div>
            <div class="pv-progress-track"><div class="pv-progress-bar" style="width:72%"></div></div>
          </div>
          <div class="k-row is-nowrap" style="width:100%">
            <button type="button" class="pv-btn pv-btn-primary pv-btn-sm k-grow">${icon('plus', { size: 15 })} 팔로우</button>
            <button type="button" class="pv-btn pv-btn-outline pv-btn-sm k-grow">${icon('mail', { size: 15 })} 쪽지</button>
          </div>
        </div>
        <div class="k-panel">
          <div class="k-row is-between"><div class="k-title is-sm">${icon('award', { size: 16 })} 주간 활동 랭킹</div><span class="k-meta">TOP 5</span></div>
          <ol class="k-community-rank">
            ${[['글', '글자덕후', '2,480', 'up'], ['서', '서버지기', '2,115', 'up'], ['야', '야근요정', '1,902', 'down'], ['밤', '밤하늘', '1,340', 'same'], ['초', '초록고래', '1,128', 'up']].map(([c, n, p, t], i) => `
            <li><span class="k-community-rank-n${i < 3 ? ' is-top' : ''}">${i + 1}</span>${av(c, 28)}<span class="k-grow k-community-name">${n}</span><span class="k-meta">${p}P</span><span class="k-community-trend is-${t}">${t === 'up' ? '▲' : t === 'down' ? '▼' : '–'}</span></li>`).join('')}
          </ol>
        </div>
        <div class="k-panel">
          <div class="k-title is-sm">${icon('tag', { size: 16 })} 인기 태그</div>
          <div class="k-community-tags">
            ${[['디자인토큰', 128, 1], ['웹폰트', 96, 1], ['다크모드', 84, 0], ['호스팅', 71, 0], ['리뉴얼후기', 65, 0], ['글로벌스타일', 52, 0], ['접근성', 47, 0], ['속도최적화', 39, 0]].map(([t, n, hot]) => `<a href="#" onclick="return false" class="k-community-tag${hot ? ' is-hot' : ''}">#${t}<span>${n}</span></a>`).join('')}
          </div>
        </div>
      </div>`,
    },
  ],
};
