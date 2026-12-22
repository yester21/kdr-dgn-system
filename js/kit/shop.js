// kit/shop.js — 쇼핑몰 전용 에셋: 상품 카드 · 필터 · 구매 박스 · 장바구니 · 리뷰 · 주문 상태 · 혜택

import { icon, ph, stars, won } from './helpers.js';

const productCard = ({ v, badge, badgeCls, brand, name, off, price, old, score, count, free, soldout }) => `
  <article class="k-shop-card${soldout ? ' is-soldout' : ''}">
    <div class="k-thumb is-square">${ph(v)}
      ${badge ? `<span class="pv-badge ${badgeCls} k-shop-card-badge">${badge}</span>` : ''}
      <button type="button" class="k-iconbtn k-shop-wish" data-wish aria-label="찜하기" aria-pressed="false">${icon('heart', { size: 16 })}</button>
      ${soldout ? '<span class="k-shop-soldout">일시 품절</span>' : ''}
    </div>
    <div class="k-shop-card-body">
      <div class="k-meta">${brand}</div>
      <a href="#" onclick="return false" class="k-title is-sm k-clamp-2">${name}</a>
      <div class="k-row k-shop-card-price">
        ${off ? `<span class="k-price-off">${off}%</span>` : ''}
        <span class="k-price">${won(price)}</span>
        ${old ? `<span class="k-price-old">${won(old)}</span>` : ''}
      </div>
      ${stars(score, count)}
      ${free ? `<div><span class="k-shop-tag">${icon('truck', { size: 13 })} 무료배송</span></div>` : ''}
    </div>
  </article>`;

const qty = (n = 1) => `
  <div class="k-shop-qty" data-qty>
    <button type="button" data-qty-minus aria-label="수량 줄이기">${icon('minus', { size: 14 })}</button>
    <output data-qty-val>${n}</output>
    <button type="button" data-qty-plus aria-label="수량 늘리기">${icon('plus', { size: 14 })}</button>
  </div>`;

const cartItem = ({ v, name, opt, price, n }) => `
  <li class="k-shop-cart-item" data-item data-unit="${price}">
    <input type="checkbox" class="pv-check" checked aria-label="${name} 선택">
    <div class="k-thumb is-square k-shop-cart-thumb">${ph(v)}</div>
    <div class="k-grow">
      <div class="k-title is-sm k-clamp-2">${name}</div>
      <div class="k-meta">${opt}</div>
      <div class="k-row is-between k-shop-cart-foot">
        ${qty(n)}
        <span class="k-price" data-line>${won(price * n)}</span>
      </div>
    </div>
    <button type="button" class="k-iconbtn is-plain" data-remove aria-label="삭제">${icon('x', { size: 16 })}</button>
  </li>`;

const reviewBar = (star, pct) => `
  <div class="k-shop-dist-row"><span>${star}점</span>
    <div class="pv-progress-track k-grow"><div class="pv-progress-bar" style="width:${pct}%"></div></div>
    <span>${pct}%</span></div>`;

const reviewCard = ({ who, date, score, opt, text, photos, helpful }) => `
  <article class="k-shop-review">
    <div class="k-row is-between">
      <div class="k-row"><span class="pv-avatar k-shop-avatar">${who[0]}</span>
        <div><div class="k-title is-sm">${who}</div><div class="k-meta">${date}<span class="k-dot"></span>${opt}</div></div></div>
      ${stars(score)}
    </div>
    <p class="k-text">${text}</p>
    ${photos ? `<div class="k-row k-shop-review-photos">${photos.map((v) => `<div class="k-thumb is-square">${ph(v)}</div>`).join('')}</div>` : ''}
    <button type="button" class="pv-btn pv-btn-outline pv-btn-sm" data-helpful data-n="${helpful}">${icon('thumbs-up', { size: 14 })} 도움돼요 <b>${helpful}</b></button>
  </article>`;

const coupon = ({ amount, title, cond, until, done }) => `
  <div class="k-shop-coupon${done ? ' is-done' : ''}">
    <div class="k-shop-coupon-main">
      <div class="k-shop-coupon-amount">${amount}</div>
      <div class="k-title is-sm">${title}</div>
      <div class="k-meta">${cond}<span class="k-dot"></span>${until}</div>
    </div>
    <button type="button" class="k-shop-coupon-get" data-coupon ${done ? 'disabled' : ''}>${done ? `${icon('check', { size: 18 })}<span>받기 완료</span>` : `${icon('download', { size: 18 })}<span>쿠폰 받기</span>`}</button>
  </div>`;

export default {
  id: 'shop', label: '쇼핑몰', desc: '상품 탐색부터 주문·리뷰까지',
  components: [
    {
      id: 'shop-product-card', label: '상품 카드', title: 'Product Cards',
      html: () => `
      <div class="k-grid k-grid-4">
        ${productCard({ v: 3, badge: 'NEW', badgeCls: 'pv-badge-primary', brand: '모노리빙', name: '세라믹 핸드드립 커피 세트 2인용', price: 38000, score: 4.8, count: 214, free: true })}
        ${productCard({ v: 4, badge: 'SALE', badgeCls: 'pv-badge-danger', brand: '데일리웨어', name: '오버핏 코튼 스웨트셔츠 (5 colors)', off: 30, price: 27300, old: 39000, score: 4.6, count: 1832, free: true })}
        ${productCard({ v: 5, brand: '트레일웍스', name: '경량 방수 하이킹 백팩 22L', off: 15, price: 67150, old: 79000, score: 4.9, count: 96 })}
        ${productCard({ v: 2, badge: '품절', badgeCls: 'pv-badge-neutral', brand: '루미에르', name: '무드 테이블 램프 — 웜 화이트', price: 54000, score: 4.4, count: 58, soldout: true })}
      </div>`,
      wire: (el) => {
        el.querySelectorAll('[data-wish]').forEach((b) => b.addEventListener('click', () => {
          const on = b.classList.toggle('is-on');
          b.setAttribute('aria-pressed', String(on));
        }));
      },
    },
    {
      id: 'shop-filter', label: '필터·정렬 바', title: 'Filter & Sort',
      html: () => `
      <div class="k-shop-filter">
        <div class="k-shop-cats" data-cats>
          <button type="button" class="k-shop-cat is-active">전체</button>
          <button type="button" class="k-shop-cat">아우터</button>
          <button type="button" class="k-shop-cat">상의</button>
          <button type="button" class="k-shop-cat">하의</button>
          <button type="button" class="k-shop-cat">신발</button>
          <button type="button" class="k-shop-cat">가방·잡화</button>
        </div>
        <div class="k-row is-between">
          <div class="k-row">
            <span class="k-text">총 <b>128</b>개 상품</span>
            <span class="pv-chip">3~5만원 <button type="button" class="pv-chip-x" aria-label="필터 제거">✕</button></span>
            <span class="pv-chip">무료배송 <button type="button" class="pv-chip-x" aria-label="필터 제거">✕</button></span>
            <a href="#" onclick="return false" class="k-link k-meta">${icon('refresh', { size: 13 })} 초기화</a>
          </div>
          <div class="k-row is-nowrap">
            <button type="button" class="pv-btn pv-btn-outline pv-btn-sm">${icon('filter', { size: 14 })} 필터</button>
            <select class="pv-select" aria-label="정렬"><option>추천순</option><option>신상품순</option><option>낮은 가격순</option><option>리뷰 많은순</option></select>
            <div class="k-shop-view" data-view>
              <button type="button" class="is-active" aria-label="그리드 보기">${icon('grid', { size: 16 })}</button>
              <button type="button" aria-label="리스트 보기">${icon('list', { size: 16 })}</button>
            </div>
          </div>
        </div>
      </div>`,
      wire: (el) => {
        for (const group of el.querySelectorAll('[data-cats], [data-view]')) {
          group.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            for (const b of group.children) b.classList.toggle('is-active', b === btn);
          });
        }
        el.querySelectorAll('.pv-chip-x').forEach((x) => x.addEventListener('click', () => x.closest('.pv-chip').remove()));
      },
    },
    {
      id: 'shop-buybox', label: '상품 상세 구매 박스', title: 'Product Buy Box',
      html: () => `
      <div class="k-shop-buy" data-unit="27300">
        <div class="k-shop-gallery">
          <div class="k-thumb is-square" data-main>${ph(4)}</div>
          <div class="k-shop-thumbs" data-thumbs>
            ${[4, 0, 3, 5].map((v, i) => `<button type="button" class="k-thumb is-square${i === 0 ? ' is-active' : ''}" data-v="${v}" aria-label="이미지 ${i + 1}">${ph(v)}</button>`).join('')}
          </div>
        </div>
        <div class="k-stack k-shop-buy-info">
          <div class="k-eyebrow">데일리웨어</div>
          <div class="k-title is-lg">오버핏 코튼 스웨트셔츠</div>
          ${stars(4.6, 1832)}
          <div class="k-row"><span class="k-price-off k-shop-big">30%</span><span class="k-price k-shop-big">${won(27300)}</span><span class="k-price-old">${won(39000)}</span></div>
          <hr class="k-hr">
          <div><div class="k-shop-opt-label">색상 <b data-color-name>차콜</b></div>
            <div class="k-row" data-colors>
              <button type="button" class="k-shop-color is-active" style="background:#3d434d" data-name="차콜" aria-label="차콜"></button>
              <button type="button" class="k-shop-color" style="background:#e9e4da" data-name="오트밀" aria-label="오트밀"></button>
              <button type="button" class="k-shop-color" style="background:#2f4a7a" data-name="네이비" aria-label="네이비"></button>
              <button type="button" class="k-shop-color" style="background:#7a8f6a" data-name="세이지" aria-label="세이지"></button>
            </div></div>
          <div><div class="k-shop-opt-label">사이즈</div>
            <div class="k-row" data-sizes>
              <button type="button" class="k-shop-size">S</button><button type="button" class="k-shop-size is-active">M</button>
              <button type="button" class="k-shop-size">L</button><button type="button" class="k-shop-size" disabled>XL</button>
            </div></div>
          <div class="k-row is-between k-shop-total">${qty(1)}<div><span class="k-meta">총 상품금액</span> <span class="k-price k-shop-big" data-total>${won(27300)}</span></div></div>
          <div class="k-row is-nowrap">
            <button type="button" class="k-iconbtn k-shop-buy-wish" data-wish aria-label="찜하기">${icon('heart')}</button>
            <button type="button" class="pv-btn pv-btn-outline pv-btn-lg k-grow">${icon('cart', { size: 16 })} 장바구니</button>
            <button type="button" class="pv-btn pv-btn-primary pv-btn-lg k-grow">바로 구매</button>
          </div>
          <ul class="k-shop-info">
            <li>${icon('truck', { size: 15 })} 오늘 14시 전 주문 시 <b>내일 도착</b> · 3만원 이상 무료배송</li>
            <li>${icon('gift', { size: 15 })} 구매 시 <b>273P</b> 적립 (1%)</li>
            <li>${icon('shield', { size: 15 })} 7일 이내 무료 교환·반품</li>
          </ul>
        </div>
      </div>`,
      wire: (el) => {
        const root = el.querySelector('.k-shop-buy');
        const unit = Number(root.dataset.unit);
        const pick = (group, btn) => { for (const b of group.querySelectorAll('button')) b.classList.toggle('is-active', b === btn); };
        root.querySelector('[data-thumbs]').addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b) return;
          pick(b.parentElement, b);
          root.querySelector('[data-main]').innerHTML = ph(Number(b.dataset.v));
        });
        root.querySelector('[data-colors]').addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b) return;
          pick(b.parentElement, b);
          root.querySelector('[data-color-name]').textContent = b.dataset.name;
        });
        root.querySelector('[data-sizes]').addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b || b.disabled) return;
          pick(b.parentElement, b);
        });
        root.querySelector('[data-wish]').addEventListener('click', (e) => e.currentTarget.classList.toggle('is-on'));
        wireQty(root, (n) => { root.querySelector('[data-total]').textContent = won(unit * n); });
      },
    },
    {
      id: 'shop-cart', label: '장바구니·주문 요약', title: 'Cart & Order Summary',
      html: () => `
      <div class="k-split k-shop-cartwrap">
        <div class="k-panel">
          <div class="k-row is-between"><label class="k-row k-text"><input type="checkbox" class="pv-check" checked> 전체 선택 (<span data-count>3</span>)</label><a href="#" onclick="return false" class="k-meta k-link">선택 삭제</a></div>
          <hr class="k-hr">
          <ul class="k-shop-cart-list">
            ${cartItem({ v: 4, name: '오버핏 코튼 스웨트셔츠', opt: '차콜 / M', price: 27300, n: 1 })}
            ${cartItem({ v: 3, name: '세라믹 핸드드립 커피 세트 2인용', opt: '아이보리', price: 38000, n: 2 })}
            ${cartItem({ v: 5, name: '경량 방수 하이킹 백팩 22L', opt: '블랙', price: 67150, n: 1 })}
          </ul>
        </div>
        <aside class="k-panel is-soft k-stack">
          <div class="k-title">주문 요약</div>
          <div class="k-row is-nowrap"><input class="pv-input k-grow" type="text" placeholder="쿠폰 코드 입력" aria-label="쿠폰 코드"><button type="button" class="pv-btn pv-btn-secondary">적용</button></div>
          <dl class="k-shop-sum">
            <div><dt>상품금액</dt><dd data-sub></dd></div>
            <div><dt>배송비</dt><dd data-ship></dd></div>
            <div><dt>쿠폰 할인</dt><dd class="k-shop-minus" data-disc></dd></div>
            <div class="k-shop-sum-total"><dt>총 결제금액</dt><dd data-grand></dd></div>
          </dl>
          <button type="button" class="pv-btn pv-btn-primary pv-btn-lg" data-pay>주문하기</button>
          <div class="k-meta k-row">${icon('lock', { size: 13 })} 안전 결제 · 카드 / 간편결제 / 무통장</div>
        </aside>
      </div>`,
      wire: (el) => {
        const recalc = () => {
          const items = [...el.querySelectorAll('[data-item]')];
          let sub = 0;
          for (const it of items) {
            const n = Number(it.querySelector('[data-qty-val]').textContent);
            const line = Number(it.dataset.unit) * n;
            it.querySelector('[data-line]').textContent = won(line);
            if (it.querySelector('.pv-check').checked) sub += line;
          }
          const ship = sub === 0 || sub >= 30000 ? 0 : 3000;
          const disc = sub >= 50000 ? 5000 : 0;
          el.querySelector('[data-count]').textContent = items.length;
          el.querySelector('[data-sub]').textContent = won(sub);
          el.querySelector('[data-ship]').textContent = ship ? won(ship) : '무료';
          el.querySelector('[data-disc]').textContent = disc ? `-${won(disc)}` : won(0);
          el.querySelector('[data-grand]').textContent = won(sub + ship - disc);
          el.querySelector('[data-pay]').disabled = sub === 0;
        };
        el.querySelectorAll('[data-item]').forEach((it) => {
          wireQty(it, recalc);
          it.querySelector('.pv-check').addEventListener('change', recalc);
          it.querySelector('[data-remove]').addEventListener('click', () => { it.remove(); recalc(); });
        });
        recalc();
      },
    },
    {
      id: 'shop-review', label: '리뷰·평점', title: 'Reviews',
      html: () => `
      <div class="k-shop-reviews">
        <div class="k-panel is-soft k-shop-review-sum">
          <div class="k-shop-score"><b>4.6</b>${stars(4.6)}<span class="k-meta">리뷰 1,832개</span></div>
          <div class="k-grow k-shop-dist">${reviewBar(5, 72)}${reviewBar(4, 18)}${reviewBar(3, 6)}${reviewBar(2, 3)}${reviewBar(1, 1)}</div>
        </div>
        <div class="k-grid k-grid-2">
          ${reviewCard({ who: '김*연', date: '2026.11.28', score: 5, opt: '차콜 / M', text: '원단이 도톰하고 핏이 예뻐요. 세탁 후에도 늘어남이 없어서 색상별로 재구매했습니다.', photos: [4, 0, 3], helpful: 24 })}
          ${reviewCard({ who: '박*호', date: '2026.11.19', score: 4, opt: '네이비 / L', text: '배송 빠르고 마감도 깔끔합니다. 소매가 조금 긴 편이라 한 치수 작게 사도 괜찮을 것 같아요.', helpful: 7 })}
        </div>
      </div>`,
      wire: (el) => {
        el.querySelectorAll('[data-helpful]').forEach((b) => b.addEventListener('click', () => {
          const on = b.classList.toggle('is-on');
          b.querySelector('b').textContent = Number(b.dataset.n) + (on ? 1 : 0);
        }));
      },
    },
    {
      id: 'shop-order', label: '주문·배송 상태', title: 'Order Status',
      html: () => `
      <div class="k-panel k-stack k-shop-order">
        <div class="k-row is-between">
          <div><div class="k-title">주문번호 20261203-004182</div><div class="k-meta">2026.12.03 주문<span class="k-dot"></span>총 2건</div></div>
          <span class="pv-badge pv-badge-primary">배송중</span>
        </div>
        <ol class="k-shop-steps">
          <li class="is-done"><span class="k-shop-step-dot">${icon('check', { size: 14 })}</span><b>결제완료</b><small>12.03 10:24</small></li>
          <li class="is-done"><span class="k-shop-step-dot">${icon('check', { size: 14 })}</span><b>상품준비</b><small>12.03 15:10</small></li>
          <li class="is-active"><span class="k-shop-step-dot">${icon('truck', { size: 14 })}</span><b>배송중</b><small>12.04 08:32</small></li>
          <li><span class="k-shop-step-dot">4</span><b>배송완료</b><small>12.05 예정</small></li>
        </ol>
        <div class="k-shop-order-item">
          <div class="k-thumb is-square k-shop-cart-thumb">${ph(4)}</div>
          <div class="k-grow"><div class="k-title is-sm">오버핏 코튼 스웨트셔츠 외 1건</div><div class="k-meta">한빛택배<span class="k-dot"></span>운송장 5512-3408-7719</div><div class="k-price">${won(65300)}</div></div>
          <div class="k-row"><button type="button" class="pv-btn pv-btn-primary pv-btn-sm">배송 조회</button><button type="button" class="pv-btn pv-btn-outline pv-btn-sm">주문 상세</button></div>
        </div>
      </div>`,
    },
    {
      id: 'shop-benefit', label: '쿠폰·혜택', title: 'Coupons & Benefits',
      html: () => `
      <div class="k-grid k-grid-3">
        ${coupon({ amount: '5,000원', title: '신규 회원 웰컴 쿠폰', cond: '3만원 이상 구매 시', until: '12.31까지' })}
        ${coupon({ amount: '10%', title: '겨울 시즌 아우터 할인', cond: '최대 2만원 할인', until: '12.15까지' })}
        ${coupon({ amount: '무료배송', title: '첫 구매 배송비 쿠폰', cond: '금액 제한 없음', until: '발급 후 7일', done: true })}
      </div>
      <div class="k-shop-grade">
        <div class="k-shop-grade-ico">${icon('award', { size: 22 })}</div>
        <div class="k-grow"><div class="k-title">GOLD 등급 혜택 — 적립 3% · 매월 무료배송 쿠폰 2장</div>
          <div class="k-meta">보유 적립금 <b>12,480P</b><span class="k-dot"></span>다음 등급(VIP)까지 86,000원 남았어요</div>
          <div class="pv-progress-track k-shop-grade-bar"><div class="pv-progress-bar" style="width:71%"></div></div></div>
        <button type="button" class="pv-btn pv-btn-primary pv-btn-sm">혜택 전체 보기</button>
      </div>`,
      wire: (el) => {
        el.querySelectorAll('[data-coupon]:not([disabled])').forEach((b) => b.addEventListener('click', () => {
          b.disabled = true;
          b.closest('.k-shop-coupon').classList.add('is-done');
          b.innerHTML = `${icon('check', { size: 18 })}<span>받기 완료</span>`;
        }));
      },
    },
  ],
};

// 수량 스테퍼 (1~99) — scope 안의 첫 [data-qty]
function wireQty(scope, onChange) {
  const box = scope.querySelector('[data-qty]');
  const out = box.querySelector('[data-qty-val]');
  const set = (n) => {
    const v = Math.min(99, Math.max(1, n));
    out.textContent = v;
    box.querySelector('[data-qty-minus]').disabled = v <= 1;
    onChange?.(v);
  };
  box.querySelector('[data-qty-minus]').addEventListener('click', () => set(Number(out.textContent) - 1));
  box.querySelector('[data-qty-plus]').addEventListener('click', () => set(Number(out.textContent) + 1));
  box.querySelector('[data-qty-minus]').disabled = Number(out.textContent) <= 1;
}
