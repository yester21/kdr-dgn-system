// kit/blog.js — 블로그·매거진 전용 에셋: 글 카드·리스트·본문 타이포·목차·작성자·댓글·사이드바

import { icon, ph } from './helpers.js';

const av = (ch, size = 28) => `<span class="pv-avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;flex:none">${ch}</span>`;

const byline = (ch, name, date, read) => `
  <div class="k-blog-byline">${av(ch, 24)}<span class="k-blog-byline-name">${name}</span><span class="k-meta">${date}<span class="k-dot"></span>${read} 읽기</span></div>`;

const card = (v, cat, title, excerpt, ch, name, date, read) => `
  <article class="k-blog-card">
    <a class="k-thumb is-wide" href="#" onclick="return false">${ph(v)}</a>
    <div class="k-blog-card-body">
      <span class="k-eyebrow">${cat}</span>
      <a class="k-title k-clamp-2 k-blog-card-title" href="#" onclick="return false">${title}</a>
      <p class="k-text k-clamp-2">${excerpt}</p>
      ${byline(ch, name, date, read)}
    </div>
  </article>`;

const listItem = (v, cat, title, excerpt, meta) => `
  <article class="k-blog-listitem">
    <div class="k-grow">
      <span class="k-eyebrow">${cat}</span>
      <a class="k-title k-clamp-2 k-blog-card-title" href="#" onclick="return false">${title}</a>
      <p class="k-text k-clamp-2">${excerpt}</p>
      <div class="k-meta">${meta}</div>
    </div>
    <a class="k-thumb k-blog-listitem-thumb" href="#" onclick="return false">${ph(v)}</a>
  </article>`;

const comment = (ch, name, time, text, likes, { reply = false, author = false } = {}) => `
  <div class="k-blog-comment${reply ? ' is-reply' : ''}">
    ${av(ch, reply ? 30 : 36)}
    <div class="k-grow">
      <div class="k-row" style="gap:6px">
        <b class="k-blog-comment-name">${name}</b>
        ${author ? '<span class="pv-badge pv-badge-primary" style="height:20px;padding:0 8px;font-size:11px">작성자</span>' : ''}
        <span class="k-meta">${time}</span>
      </div>
      <p class="k-text">${text}</p>
      <div class="k-row" style="gap:14px">
        <button type="button" class="k-blog-comment-act" data-like aria-pressed="false">${icon('thumbs-up', { size: 15 })}<span data-like-n>${likes}</span></button>
        <button type="button" class="k-blog-comment-act">${icon('message', { size: 15 })}답글</button>
      </div>
    </div>
  </div>`;

export default {
  id: 'blog',
  label: '블로그·매거진',
  desc: '글 목록부터 본문·댓글까지',
  components: [
    {
      id: 'blog-post-card', label: '글 카드 (피처드 + 그리드)', title: 'Post Cards',
      html: () => `
      <article class="k-blog-featured">
        <a class="k-thumb is-wide k-blog-featured-thumb" href="#" onclick="return false">${ph(0)}</a>
        <div class="k-blog-featured-body">
          <div class="k-row" style="gap:8px"><span class="pv-badge pv-badge-primary">에디터 추천</span><span class="k-eyebrow">디자인 시스템</span></div>
          <a class="k-blog-featured-title" href="#" onclick="return false">토큰 하나로 브랜드 전체를 바꾸는 법 — 작은 팀을 위한 디자인 시스템 입문</a>
          <p class="k-text k-clamp-2">컬러와 타이포, 간격을 변수로 묶어 두면 리뉴얼이 하루 만에 끝납니다. 실제 운영 사이트에 적용하며 겪은 시행착오와 체크리스트를 정리했습니다.</p>
          ${byline('한', '한지우', '2026.12.18', '8분')}
        </div>
      </article>
      <div class="k-grid k-grid-3" style="margin-top:var(--p-widget-gap)">
        ${card(1, '타이포그래피', '본문 16px는 정말 정답일까? 한글 가독성 실험 기록', '행간 1.6과 1.75, 자간 0과 -0.01em을 바꿔 가며 체류 시간을 비교했습니다.', '윤', '윤서아', '12.15', '6분')}
        ${card(2, '컬러', '다크 모드 팔레트, 반전이 아니라 재설계입니다', '명도만 뒤집으면 왜 탁해 보이는지, 표면 단계를 어떻게 나누는지 살펴봅니다.', '박', '박도현', '12.11', '5분')}
        ${card(4, '워드프레스', '빌더를 바꿔도 살아남는 글로벌 스타일 설계', '테마와 빌더에 묶이지 않는 변수 이름 규칙과 내보내기 흐름을 소개합니다.', '이', '이하람', '12.07', '7분')}
      </div>`,
    },
    {
      id: 'blog-post-list', label: '글 리스트 + 카테고리 탭', title: 'Post List',
      html: () => `
      <div class="k-blog-cats" data-cats>
        <button type="button" class="k-blog-cat is-active">전체</button>
        <button type="button" class="k-blog-cat">디자인 시스템</button>
        <button type="button" class="k-blog-cat">타이포그래피</button>
        <button type="button" class="k-blog-cat">컬러</button>
        <button type="button" class="k-blog-cat">워드프레스</button>
        <button type="button" class="k-blog-cat">회고</button>
      </div>
      <div class="k-blog-list">
        ${listItem(3, '회고', '1년간 뉴스레터를 보내며 배운 것들', '구독자 0명에서 시작해 매주 한 통씩 보냈습니다. 오픈율보다 중요했던 지표와 꾸준히 쓰는 루틴을 공유합니다.', '한지우<span class="k-dot"></span>2026.12.20<span class="k-dot"></span>댓글 24')}
        ${listItem(5, '디자인 시스템', '버튼 높이 40px의 근거를 찾아서', '터치 영역, 폼 요소와의 정렬, 폰트 크기와의 비례까지. 숫자 하나에 담긴 결정 과정을 풀어 봅니다.', '윤서아<span class="k-dot"></span>2026.12.16<span class="k-dot"></span>댓글 11')}
        ${listItem(1, '컬러', '프라이머리 컬러 하나로 11단계 스케일 만들기', '감으로 고르던 연한 배경색과 호버 색을 지각 균등 색 공간에서 계산해 봅니다.', '박도현<span class="k-dot"></span>2026.12.09<span class="k-dot"></span>댓글 7')}
      </div>`,
      wire: (el) => {
        const wrap = el.querySelector('[data-cats]');
        wrap?.addEventListener('click', (e) => {
          const b = e.target.closest('.k-blog-cat');
          if (!b) return;
          wrap.querySelectorAll('.k-blog-cat').forEach((x) => x.classList.toggle('is-active', x === b));
        });
      },
    },
    {
      id: 'blog-article', label: '글 본문 (헤더 + 본문 타이포)', title: 'Article',
      html: () => `
      <article class="k-blog-article">
        <header class="k-blog-article-head">
          <a class="k-eyebrow" href="#" onclick="return false">디자인 시스템</a>
          <h1 class="k-blog-article-title">토큰 하나로 브랜드 전체를 바꾸는 법</h1>
          <p class="k-blog-article-sub">작은 팀이 디자인 시스템을 시작할 때 꼭 정해야 하는 다섯 가지</p>
          <div class="k-row is-between">
            <div class="k-row" style="gap:10px">
              ${av('한', 40)}
              <div><div class="k-blog-byline-name">한지우</div><div class="k-meta">2026년 12월 18일<span class="k-dot"></span>8분 읽기</div></div>
            </div>
            <div class="k-row" style="gap:6px">
              <button type="button" class="k-iconbtn" title="링크 복사">${icon('link')}</button>
              <button type="button" class="k-iconbtn" title="공유">${icon('share')}</button>
              <button type="button" class="k-iconbtn" title="북마크">${icon('bookmark')}</button>
            </div>
          </div>
        </header>
        <div class="k-blog-prose">
          <p>디자인 시스템이라고 하면 거창하게 들리지만, 시작은 <strong>반복해서 쓰는 값에 이름을 붙이는 일</strong>입니다. 색상 코드를 복사해 붙이는 대신 <code>--primary</code>라는 이름을 쓰기 시작하는 순간부터 시스템은 이미 만들어지고 있습니다. 자세한 배경은 <a href="#" onclick="return false">지난 글</a>에서 다뤘습니다.</p>
          <h2>왜 토큰부터 정해야 할까</h2>
          <p>컴포넌트는 시간이 지나면 바뀌지만 토큰은 오래 남습니다. 버튼 모양이 달라져도 브랜드 색과 본문 크기는 그대로이기 때문입니다. 그래서 <em>무엇을 만들지</em>보다 <em>무엇으로 만들지</em>를 먼저 합의하는 편이 안전합니다.</p>
          <blockquote>좋은 토큰 이름은 값을 설명하지 않고 쓰임을 설명한다. <cite>— 팀 내부 가이드에서</cite></blockquote>
          <h3>처음에 필요한 최소 구성</h3>
          <ul>
            <li>컬러: 브랜드·텍스트·표면·테두리·상태 다섯 묶음</li>
            <li>타이포그래피: 제목 여섯 단계와 본문·캡션</li>
            <li>간격과 모서리: 4의 배수 스케일, 라디우스 세 단계</li>
          </ul>
          <h3>적용 순서</h3>
          <ol>
            <li>기존 사이트에서 실제로 쓰이는 값을 추출합니다.</li>
            <li>비슷한 값을 하나로 합치고 이름을 붙입니다.</li>
            <li>빌더의 글로벌 스타일에 등록한 뒤 페이지를 점검합니다.</li>
          </ol>
          <figure>
            <div class="k-thumb is-wide">${ph(2)}</div>
            <figcaption>그림 1. 추출한 토큰을 단계별로 정리한 모습</figcaption>
          </figure>
          <p>CSS에서는 아래처럼 한곳에 모아 두면 됩니다.</p>
          <pre><code>:root {
  --primary: #3182f6;
  --text-body: #333d4b;
  --radius-md: 12px;
}</code></pre>
          <table>
            <thead><tr><th>토큰</th><th>용도</th><th>값</th></tr></thead>
            <tbody>
              <tr><td><code>--primary</code></td><td>주요 버튼·링크</td><td>#3182F6</td></tr>
              <tr><td><code>--text-body</code></td><td>본문 텍스트</td><td>#333D4B</td></tr>
              <tr><td><code>--radius-md</code></td><td>카드·입력창 모서리</td><td>12px</td></tr>
            </tbody>
          </table>
        </div>
      </article>`,
    },
    {
      id: 'blog-toc', label: '목차 · 태그 · 읽기 진행 바', title: 'TOC · Tags · Reading Progress',
      html: () => `
      <div class="k-blog-readbar"><div class="k-blog-readbar-fill" style="width:42%"></div></div>
      <div class="k-meta" style="margin:6px 0 16px">읽기 진행률 42% — 상단 고정 바로 쓰입니다</div>
      <div class="k-grid k-grid-2">
        <nav class="k-panel k-blog-toc" data-toc aria-label="목차">
          <div class="k-title is-sm">${icon('list', { size: 16 })} 목차</div>
          <a href="#" onclick="return false" class="k-blog-toc-link">왜 토큰부터 정해야 할까</a>
          <a href="#" onclick="return false" class="k-blog-toc-link is-active">처음에 필요한 최소 구성</a>
          <a href="#" onclick="return false" class="k-blog-toc-link is-sub">컬러 다섯 묶음</a>
          <a href="#" onclick="return false" class="k-blog-toc-link is-sub">타이포그래피 단계</a>
          <a href="#" onclick="return false" class="k-blog-toc-link">적용 순서</a>
          <a href="#" onclick="return false" class="k-blog-toc-link">마치며</a>
        </nav>
        <div class="k-panel">
          <div class="k-title is-sm">${icon('tag', { size: 16 })} 태그</div>
          <div class="k-blog-tags">
            <a class="k-blog-tag" href="#" onclick="return false">#디자인시스템</a>
            <a class="k-blog-tag" href="#" onclick="return false">#디자인토큰</a>
            <a class="k-blog-tag" href="#" onclick="return false">#CSS변수</a>
            <a class="k-blog-tag" href="#" onclick="return false">#타이포그래피</a>
            <a class="k-blog-tag" href="#" onclick="return false">#다크모드</a>
            <a class="k-blog-tag" href="#" onclick="return false">#워드프레스</a>
            <a class="k-blog-tag" href="#" onclick="return false">#글로벌스타일</a>
          </div>
        </div>
      </div>`,
      wire: (el) => {
        const toc = el.querySelector('[data-toc]');
        toc?.addEventListener('click', (e) => {
          const a = e.target.closest('.k-blog-toc-link');
          if (!a) return;
          toc.querySelectorAll('.k-blog-toc-link').forEach((x) => x.classList.toggle('is-active', x === a));
        });
      },
    },
    {
      id: 'blog-author', label: '작성자 박스 · 이전/다음 글 · 관련 글', title: 'Author · Post Nav · Related',
      html: () => `
      <div class="k-panel is-soft k-blog-author">
        ${av('한', 64)}
        <div class="k-grow">
          <div class="k-meta">글쓴이</div>
          <div class="k-title">한지우</div>
          <p class="k-text">작은 팀의 프로덕트 디자이너. 디자인 시스템과 글쓰기에 관심이 많고, 매주 목요일에 새 글을 올립니다.</p>
        </div>
        <button type="button" class="pv-btn pv-btn-outline pv-btn-sm" data-follow>팔로우</button>
      </div>
      <div class="k-blog-postnav">
        <a class="k-blog-postnav-item" href="#" onclick="return false">
          <span class="k-meta">${icon('chevron-left', { size: 14 })} 이전 글</span>
          <span class="k-title is-sm k-clamp-2">다크 모드 팔레트, 반전이 아니라 재설계입니다</span>
        </a>
        <a class="k-blog-postnav-item is-next" href="#" onclick="return false">
          <span class="k-meta">다음 글 ${icon('chevron-right', { size: 14 })}</span>
          <span class="k-title is-sm k-clamp-2">버튼 높이 40px의 근거를 찾아서</span>
        </a>
      </div>
      <div class="k-title is-sm" style="margin:22px 0 12px">함께 읽으면 좋은 글</div>
      <div class="k-grid k-grid-3">
        ${[[3, '본문 16px는 정말 정답일까?', '12.15'], [5, '프라이머리 컬러로 11단계 스케일 만들기', '12.09'], [0, '빌더를 바꿔도 살아남는 글로벌 스타일', '12.07']].map(([v, t, d]) => `
        <a class="k-blog-related" href="#" onclick="return false">
          <span class="k-thumb is-square k-blog-related-thumb">${ph(v)}</span>
          <span class="k-grow"><span class="k-title is-sm k-clamp-2">${t}</span><span class="k-meta">2026.${d}</span></span>
        </a>`).join('')}
      </div>`,
      wire: (el) => {
        el.querySelector('[data-follow]')?.addEventListener('click', (e) => {
          const b = e.currentTarget;
          const on = b.classList.toggle('pv-btn-primary');
          b.classList.toggle('pv-btn-outline', !on);
          b.textContent = on ? '팔로잉' : '팔로우';
        });
      },
    },
    {
      id: 'blog-comments', label: '댓글 (작성 폼 + 스레드)', title: 'Comments',
      html: () => `
      <div class="k-blog-comments">
        <div class="k-title">댓글 <span style="color:var(--p-primary)">3</span></div>
        <form class="k-blog-commentform" onsubmit="return false">
          ${av('나', 36)}
          <div class="k-grow">
            <textarea class="k-blog-textarea" rows="3" placeholder="생각을 남겨 주세요. 서로 존중하는 댓글 문화를 함께 만들어요."></textarea>
            <div class="k-row is-between" style="margin-top:8px">
              <span class="k-meta">0 / 1,000</span>
              <button type="submit" class="pv-btn pv-btn-primary pv-btn-sm">등록</button>
            </div>
          </div>
        </form>
        ${comment('민', '민서준', '2시간 전', '토큰 이름을 쓰임 기준으로 짓는다는 부분이 와닿았어요. 저희 팀은 blue-500 같은 이름을 쓰다가 리브랜딩 때 고생했거든요.', 12)}
        ${comment('한', '한지우', '1시간 전', '맞아요, 값 이름은 스케일에만 두고 실제 사용처에서는 역할 이름을 참조하게 하면 훨씬 편해집니다.', 4, { reply: true, author: true })}
        ${comment('소', '소예린', '어제', '적용 순서 체크리스트 그대로 따라 해 봤는데 하루 만에 정리됐습니다. 다음 글도 기대할게요!', 7)}
        <button type="button" class="pv-btn pv-btn-ghost pv-btn-sm" style="align-self:center">댓글 더 보기 ${icon('chevron-down', { size: 15 })}</button>
      </div>`,
      wire: (el) => {
        el.querySelectorAll('[data-like]').forEach((b) => b.addEventListener('click', () => {
          const on = b.classList.toggle('is-on');
          b.setAttribute('aria-pressed', String(on));
          const n = b.querySelector('[data-like-n]');
          n.textContent = String(Number(n.textContent) + (on ? 1 : -1));
        }));
      },
    },
    {
      id: 'blog-sidebar', label: '사이드바 위젯', title: 'Sidebar Widgets',
      html: () => `
      <div class="k-grid k-grid-2 k-blog-sidebar">
        <div class="k-stack" style="gap:var(--p-widget-gap)">
          <div class="k-panel">
            <div class="k-title is-sm">검색</div>
            <div class="k-blog-search">
              <input class="pv-input" type="search" placeholder="글 제목, 태그 검색">
              <button type="button" class="pv-btn pv-btn-primary" title="검색">${icon('search')}</button>
            </div>
          </div>
          <div class="k-panel">
            <div class="k-title is-sm">카테고리</div>
            <ul class="k-blog-catlist">
              <li><a href="#" onclick="return false" class="is-active"><span>디자인 시스템</span><span class="k-blog-count">24</span></a></li>
              <li><a href="#" onclick="return false"><span>타이포그래피</span><span class="k-blog-count">17</span></a></li>
              <li><a href="#" onclick="return false"><span>컬러</span><span class="k-blog-count">12</span></a></li>
              <li><a href="#" onclick="return false"><span>워드프레스</span><span class="k-blog-count">31</span></a></li>
              <li><a href="#" onclick="return false"><span>회고</span><span class="k-blog-count">8</span></a></li>
            </ul>
          </div>
        </div>
        <div class="k-stack" style="gap:var(--p-widget-gap)">
          <div class="k-panel">
            <div class="k-title is-sm">인기 글</div>
            <ol class="k-blog-rank">
              <li><span class="k-blog-rank-n is-top">1</span><a href="#" onclick="return false" class="k-clamp-2">토큰 하나로 브랜드 전체를 바꾸는 법</a></li>
              <li><span class="k-blog-rank-n is-top">2</span><a href="#" onclick="return false" class="k-clamp-2">본문 16px는 정말 정답일까?</a></li>
              <li><span class="k-blog-rank-n is-top">3</span><a href="#" onclick="return false" class="k-clamp-2">다크 모드 팔레트, 반전이 아니라 재설계입니다</a></li>
              <li><span class="k-blog-rank-n">4</span><a href="#" onclick="return false" class="k-clamp-2">1년간 뉴스레터를 보내며 배운 것들</a></li>
            </ol>
          </div>
          <div class="k-panel is-flat" data-sub>
            <div class="k-title is-sm">${icon('mail', { size: 16 })} 뉴스레터</div>
            <p class="k-meta" style="margin:4px 0 10px">매주 목요일, 새 글을 메일로 보내 드립니다.</p>
            <form class="k-blog-search" onsubmit="return false">
              <input class="pv-input" type="email" placeholder="name@example.com">
              <button type="submit" class="pv-btn pv-btn-primary">구독</button>
            </form>
          </div>
        </div>
      </div>`,
    },
  ],
};
