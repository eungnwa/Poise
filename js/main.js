/* POISE — Figma 쇼잉을 그대로 웹으로. 좌표/폰트 값은 data.js (1920px 기준) */
(() => {
const D = window.POISE, page = document.getElementById('page');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const el = (tag, cls, css = {}, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; Object.assign(e.style, css); parent && parent.append(e); return e; };
const px = v => v + 'px';
const FAM = { S: '"SUIT", sans-serif', U: '"Urbanist", "SUIT", sans-serif', A: '"Saira", "SUIT", sans-serif' };

/* ---------- 화면 폭에 맞춰 1920 기준 확대/축소 ---------- */
const fit = () => { page.style.zoom = innerWidth / 1920; };
fit(); addEventListener('resize', fit);
// 클릭한 곳에 글자 커서(캐럿)가 생기지 않게
document.addEventListener('mousedown', e => { if (!e.target.closest('input,textarea,[contenteditable]')) e.preventDefault(); });

/* ---------- 배경 슬라이스 + 텍스트를 구간별로 그리기 ---------- */
function paint(parent, y0, y1) {
  D.slices.forEach(s => {
    if (s.y + s.h <= y0 || s.y >= y1) return;
    const im = el('img', 'slice', { top: px(s.y - y0), height: px(s.h) }, parent);
    im.src = s.src; im.alt = ''; im.decoding = 'async';
  });
  D.texts.forEach(([x, y, w, h, al, op, segs]) => {
    if (y < y0 || y >= y1) return;
    const first = segs[0], size = first[3];
    const full = segs.map(s => s[0]).join('');
    const lines = full.split('\n').length;
    const lh = first[6] ? size * first[6] / 100 : h / lines;
    const t = el('div', 't', { left: px(x), top: px(y - y0), width: px(w), opacity: op, textAlign: { L: 'left', C: 'center', R: 'right' }[al], lineHeight: px(lh) }, parent);
    if (Math.round(h / lh) <= lines) t.classList.add('nowrap');
    segs.forEach(([txt, f, wt, sz, col, ls, l]) => {
      const sp = el('span', '', { fontFamily: FAM[f], fontWeight: wt, fontSize: px(sz), color: col, letterSpacing: (ls / 100) + 'em' }, t);
      if (l) sp.style.lineHeight = px(sz * l / 100);
      sp.textContent = txt;
    });
    if (size >= 22 && parent.closest('.band')) t.classList.add('reveal');
  });
}
const band = (y0, y1) => { const b = el('section', 'band', { height: px(y1 - y0) }, page); paint(b, y0, y1); return b; };

/* ---------- 상태 이미지 묶음 ---------- */
function states(parent, x, y, w, h, srcs, cls = '') {
  const box = el('div', 'states ' + cls, { left: px(x), top: px(y), width: px(w), height: px(h) }, parent);
  const imgs = srcs.map((s, i) => { const im = el('img', i ? '' : 'on', {}, box); im.src = s; im.alt = ''; return im; });
  box.show = i => imgs.forEach((im, j) => im.classList.toggle('on', j === i));
  return box;
}
const onEnter = (node, fn, th = .35) => new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fn(); o.disconnect(); } }), { threshold: th }).observe(node);

/* ================= 1. Hero ~ Background ================= */
const B1 = band(0, 2658);
{ // 히어로: 사진이 어두워지면서 POISE 로고만 떠오름 (Figma 히어로 위치 그대로)
  const h = el('div', 'hero', {}, B1); B1.insertBefore(h, B1.querySelector('.t'));
  h.innerHTML = '<img src="assets/showing/hero.webp" alt=""><i class="dim"></i><h1 class="logo"><img src="assets/showing/hero-wordmark.svg" alt="POISE"></h1>';
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('on')));
  const im = h.querySelector('img'); im.complete ? go() : im.addEventListener('load', go);
}
{ // 카드와 숫자는 고정하고, 두 막대만 함께 차오르게 함.
  const stats = el('button', 'stat-bars abs', { left: px(859), top: px(1856) }, B1);
  stats.type = 'button';
  stats.setAttribute('aria-label', '통계 그래프 다시 재생. 페달 오조작 88.2%, 60세 이상 운전자 70.5%');
  const base = el('img', 'stat-base', {}, stats);
  base.src = 'assets/ui/stats/empty.jpg';
  base.alt = '';
  const bars = [[156, 318.3544], [430, 254.6737]].map(([top, width]) => {
    const bar = el('span', 'stat-bar', { top: px(top), width: px(width) }, stats);
    const fill = el('img', '', { left: px(-32), top: px(-top) }, bar);
    fill.src = 'assets/ui/stats/full.jpg';
    fill.alt = '';
    return bar;
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const play = (delay = 0) => bars.forEach(bar => {
    bar.getAnimations().forEach(animation => animation.cancel());
    bar.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], {
      duration: reducedMotion.matches ? 0 : 1400,
      delay: reducedMotion.matches ? 0 : delay,
      easing: 'cubic-bezier(.16,1,.3,1)',
      fill: 'both'
    });
  });
  let played = false;
  onEnter(stats, () => { if (!played) play(400); }, .16);
  stats.addEventListener('click', () => { played = true; play(); });
}
{ // 의무화 다이얼: 글은 바뀌고, 초록 게이지는 코드로 차오름 (자동 전환 + 클릭)
  const d = states(B1, 1304, 1856, 425, 520, [0, 1, 2].map(i => `assets/ui/dial/b${i}.jpg`));
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 425 520'); svg.setAttribute('class', 'dialsvg'); d.append(svg);
  svg.innerHTML = '<path fill="#56713f"/><rect width="2" height="22" transform="matrix(-0.674,-0.739,0.739,-0.674,289.053,378.022)"/>';
  const arc = svg.firstChild, tick = svg.lastChild, CX = 213, CY = 446, R = 128, r = 110, A0 = Math.PI, TICK = 5.544;
  const P2 = (rad, a) => `${(CX + rad * Math.cos(a)).toFixed(2)} ${(CY + rad * Math.sin(a)).toFixed(2)}`;
  const draw = a => {
    const big = a - A0 > Math.PI ? 1 : 0;
    arc.setAttribute('d', a <= A0 + .001 ? '' : `M${P2(R, A0)}A${R} ${R} 0 ${big} 1 ${P2(R, a)}L${P2(r, a)}A${r} ${r} 0 ${big} 0 ${P2(r, A0)}Z`);
    tick.setAttribute('fill', a >= TICK - .01 ? '#ffffff' : '#b8bdb5');
  };
  const VAL = [A0 + .1, TICK, 2 * Math.PI], ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  let cur = A0, raf; draw(cur);
  const anim = to => { cancelAnimationFrame(raf); const from = cur, t0 = performance.now(), dur = Math.abs(to - from) > 2 ? 1600 : 1200;
    const f = now => { const k = Math.min(1, (now - t0) / dur); cur = from + (to - from) * ease(k); draw(cur); if (k < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  let i = 0, t; const go = n => { i = n % 3; d.show(i); anim(VAL[i]); clearTimeout(t); t = setTimeout(() => go(i + 1), 3400); };
  d.style.cursor = 'pointer';
  d.tabIndex = 0;
  d.setAttribute('role', 'button');
  d.setAttribute('aria-label', '의무화 일정 다음 단계');
  d.addEventListener('click', () => go(i + 1));
  d.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      go(i + 1);
    }
  });
  onEnter(d, () => go(0), .5);
}

/* ================= 2. Problems (스크롤하면 장면이 바뀜) ================= */
const scenesY = [2658, 3738, 4818, 5898];
let pIdx = 0;
const P = el('section', 'sticky-band', { height: px(1080 * scenesY.length) }, page);
const PV = el('div', 'view', {}, P);
const scenes = scenesY.map((y, i) => {
  const scene = el('div', 'scene' + (i ? '' : ' on'), {}, PV);
  const still = el('img', 'pstill' + (i === 3 ? ' pedal' : ''), {}, scene);
  still.src = `assets/showing/problem-${['wall', 'lurch', 'driver', 'pedal'][i]}.webp`;
  still.alt = '';
  el('div', 'pshade', {}, scene);
  paint(scene, y, y + 1080);
  return scene;
});
// 문제 장면 1·2·3은 사진 대신 영상 (어두운 막은 Figma 그라데이션 그대로)
// 1: 주차장 영상 앞부분(벽 앞) · 2: 같은 영상 뒷부분(튀어 나감) · 3: 놀란 운전자 (반복)
const VID = [
  { src: 'drive', from: 0, to: 1.1 },
  { src: 'drive', from: 1.2, to: null },
  { src: 'panic', from: 0, to: null, loop: true }
].map((o, i) => {
  const sc = scenes[i];
  const v = document.createElement('video');
  Object.assign(v, { muted: true, playsInline: true, preload: 'auto', loop: !!o.loop, poster: sc.querySelector('.pstill').src });
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.className = 'pvid'; v.src = `assets/video/${o.src}.mp4`;
  sc.insertBefore(v, sc.querySelector('.pshade'));
  if (o.to) { const chk = () => { if (v.currentTime >= o.to) v.pause(); else if (!v.paused) requestAnimationFrame(chk); }; v.addEventListener('play', () => requestAnimationFrame(chk)); }
  return { v, o };
});
const playScene = n => VID.forEach(({ v, o }, j) => {
  if (j === n) { try { v.currentTime = o.from; } catch (e) {} v.play().catch(() => {}); }
  else v.pause();
});
new IntersectionObserver(es => { if (es[0].isIntersecting) playScene(pIdx); else playScene(-1); }, { threshold: .15 }).observe(P);

/* ================= 3. Persona ~ Style guide ================= */
const B2Y = 6978, B2 = band(B2Y, 13661);
{ // 페르소나 카드: 카드는 그대로, 안의 내용만 바뀜 (자동 · 스와이프 · 클릭)
  const c = el('div', 'carousel', { left: px(1196), top: px(7283 - B2Y), width: px(422), height: px(294) }, B2);
  const ims = ['1', '2'].map((n, k) => { const im = el('img', k ? '' : 'on', {}, c); im.src = `assets/ui/persona/${n}.jpg`; im.alt = ''; return im; });
  let i = 0, t, x0 = null, dx = 0;
  const go = j => { i = (j + 2) % 2; ims.forEach((im, k) => im.classList.toggle('on', k === i)); clearTimeout(t); t = setTimeout(() => go(i + 1), i ? 7000 : 6000); };
  c.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (x0 !== null) dx = (e.clientX - x0) / (parseFloat(page.style.zoom) || 1); });
  const end = () => { if (x0 === null) return; x0 = null; Math.abs(dx) > 40 ? go(i + (dx < 0 ? 1 : -1)) : Math.abs(dx) < 4 && go(i + 1); };
  c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  go(0);
}
{ // The Gap 카드 6개는 Figma와 같은 두 줄 배치로 순차 등장.
  const g = el('div', 'gap abs', { left: px(306), top: px(8656 - B2Y), width: px(1526), height: px(648) }, B2);
  const cards = [
    [0, 0, 'gap-brake', '가속 차단', 'PMSA가 가속을 막는다'],
    [309.2, 0, 'gap-warning', '경고 팝업', '무엇을 밟았는지 알린다'],
    [0, 333.75, 'gap-bell', '경고음', '그 순간, 소리로 알린다'],
    [927.6, 0, 'gap-record', '다시 보기', '무슨 일이 있었는지'],
    [618.4, 333.75, 'gap-check', '차가 한 일', '무엇을 막아 줬는지'],
    [1236.8, 333.75, 'gap-next', '다음 안내', '다시 운전대를 잡기까지']
  ];
  cards.forEach(([x, y, icon, title, description], index) => {
    const isPoise = index >= 3;
    const card = el('article', 'gap-tile' + (isPoise ? ' gapcard' : ''), {
      left: px(x), top: px(y), transitionDelay: isPoise ? `${(index - 3) * .14}s` : ''
    }, g);
    const img = el('img', '', {}, card);
    img.src = `assets/showing/${icon}.svg`;
    img.alt = '';
    const copy = el('div', 'gap-copy', {}, card);
    el('h3', '', {}, copy).textContent = title;
    el('p', '', {}, copy).textContent = description;
    if (isPoise) el('span', 'gap-tag', {}, card).textContent = 'POISE';
  });
  const reveal = () => g.classList.add('in');
  onEnter(g, reveal, .45);
  g.addEventListener('mouseenter', reveal);
}
{ // 로고 모션: 선 → 점 → 채움 → 로고, 끝나면 파동(코드)과 설명이 나타남. 클릭하면 다시 재생
  const top = 9340 - B2Y;
  const L = states(B2, 0, top, 1920, 1080, [1, 2, 3, 4, 5, 6].map(n => `assets/ui/logo/${n}.jpg`), 'fast');
  const R = el('div', 'ripples', { top: px(top), height: px(1800) }, B2);
  // Figma 'Ripple · from symbol'처럼 로고 아래로 퍼지는 반원(그릇 모양) 물결
  const NS = 'http://www.w3.org/2000/svg', N = 9, PERIOD = 10;
  R.innerHTML = `<svg viewBox="0 0 1920 1800" width="1920" height="1800"><defs><filter id="rgBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter><radialGradient id="rgGlow" cx="960" cy="345" r="2500" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#a9b38e" stop-opacity=".14"/><stop offset=".45" stop-color="#a9b38e" stop-opacity=".05"/><stop offset="1" stop-color="#a9b38e" stop-opacity="0"/></radialGradient>${Array.from({ length: N }, (_, k) => `<linearGradient id="rg${k}"><stop offset="0" stop-color="#a9b38e" stop-opacity="0"/><stop offset=".5" stop-color="#a9b38e" stop-opacity=".6"/><stop offset="1" stop-color="#a9b38e" stop-opacity="0"/></linearGradient>`).join('')}</defs><path class="glow" d="M960 345L3225 1401V1800H-1306V1401Z" fill="url(#rgGlow)" opacity=".6" filter="url(#rgBlur)"/>${Array.from({ length: N }, (_, k) => `<path fill="none" stroke="url(#rg${k})"/>`).join('')}</svg>`;
  const arcs = [...R.querySelectorAll('path:not(.glow)')], mids = [...R.querySelectorAll('linearGradient')].map(g => g.children[1]);
  let rt0 = 0, rRaf;
  const rippleFrame = now => {
    const t = (now - rt0) / 1000;
    arcs.forEach((a, k) => {
      const ph = ((t / PERIOD + k / N) % 1 + 1) % 1, sIdx = ph * 17;            // 0 → 17 (Figma ripple 00 → 17)
      const W = 863 * Math.pow(1.1006, sIdx), H = W * .3186, y = 573 + .2332 * (W - 979);
      a.setAttribute('d', `M${960 - W / 2} ${y}A${W / 2} ${H} 0 0 0 ${960 + W / 2} ${y}`);
      a.setAttribute('stroke-width', sIdx < 4 ? 1.5 : 1);
      mids[k].setAttribute('stop-opacity', (Math.max(0, .64 - .038 * sIdx) * Math.min(1, sIdx / 1.2)).toFixed(3));
    });
    rRaf = requestAnimationFrame(rippleFrame);
  };
  const rippleStart = () => { cancelAnimationFrame(rRaf); rt0 = performance.now(); rRaf = requestAnimationFrame(rippleFrame); };
  const txt = el('div', 'naming', { top: px(top + 803) }, B2);
  txt.innerHTML = '<b>Poise는 예상치 못한 상황에서도 침착하게 대처하는 태도를 뜻합니다.</b><span>페달 오조작으로 놀란 운전자가 당시 상황을 이해하고 다시 침착하게 운전대를 잡을 수 있도록, POISE가 돕겠습니다.</span>';
  const T = [0, 500, 950, 1450, 2050, 2650]; let timers = [];
  const play = () => {
    timers.forEach(clearTimeout); R.classList.remove('on'); txt.classList.remove('on'); L.show(0);
    timers = T.map((ms, k) => setTimeout(() => L.show(k), ms + 300));
    timers.push(setTimeout(() => { R.classList.add('on'); txt.classList.add('on'); rippleStart(); }, 3100));
  };
  [L, R, txt].forEach(n => { n.style.cursor = 'pointer'; n.addEventListener('click', play); });
  onEnter(L, play, .5);
}

{ // 콘셉트 원과 스타일 가이드는 실제 HTML 텍스트와 Figma 아이콘으로 구성.
  const concepts = [
    [394, 'Clear', '분명하게', '무엇을 해야 하는지\n한눈에 보여줍니다.'],
    [1112, 'Calm', '차분히', '운전자가 아닌 차를 주어로,\n차가 한 일을 있는 그대로 전합니다.'],
    [755.846, 'Consistent', '같은 자리에', '상황이 바뀌어도 같은 자리에서,\n익숙한 그림과 말로 안내합니다.']
  ];
  concepts.forEach(([x, name, label, body]) => {
    const circle = el('div', 'concept-circle' + (name === 'Consistent' ? ' solid' : ''), {
      left: px(x), top: px(11477 - B2Y)
    }, B2);
    el('h3', '', {}, circle).textContent = name;
    el('strong', '', {}, circle).textContent = label;
    el('p', '', {}, circle).textContent = body;
  });

  const style = el('div', 'style-tiles abs', { left: px(191), top: px(12460 - B2Y) }, B2);
  [
    [0, 0, 371.392, 371.392, '#90A26E', '#0a0d0b'],
    [388.87, 0, 176.957, 176.957, '#A11D26', '#fff'],
    [388.87, 194.434, 176.957, 176.957, '#141414', '#fff', '#DB9B34']
  ].forEach(([x, y, width, height, color, ink, label = color]) => {
    const tile = el('div', 'style-tile swatch', { left: px(x), top: px(y), width: px(width), height: px(height), backgroundColor: color, color: ink }, style);
    tile.textContent = label;
  });

  const icons = el('div', 'style-tile style-icons', {}, style);
  el('p', '', {}, icons).textContent = 'ICON SET';
  const labels = ['홈', '기록', '익히기', '내 정보', '뒤로', '다음', '메뉴', '알림', '다음 안내', '브레이크', '작동 조건', '확인', '속도', '거리', '기어', '방향 · 앞', '전조등', '위치'];
  const grid = el('div', 'style-icon-grid', {}, icons);
  labels.forEach((label, i) => {
    const icon = el('div', '', {}, grid);
    const img = el('img', '', {}, icon);
    img.src = `assets/showing/style-icon-${i}.svg`;
    img.alt = '';
    el('span', '', {}, icon).textContent = label;
  });

  const typeTiles = [
    [0, 'SUIT', 'KR · 모바일 UI  ·  Bold / Medium/Regular'],
    [777.261, 'Saira', 'EN · 클러스터 숫자  ·  Regular']
  ];
  typeTiles.forEach(([x, name, description]) => {
    const tile = el('div', 'style-tile type-tile ' + name.toLowerCase(), { left: px(x) }, style);
    el('h3', '', {}, tile).textContent = name;
    el('p', '', {}, tile).textContent = description;
  });
}

/* ================= 4. Cluster (스크롤로 그 순간을 따라감) ================= */
const CL = [
  { base: 'ready', strips: [] },
  { base: 'approach', strips: [] },
  { base: 'brake', strips: [], blink: 'brake2' },
  { base: 'hold', strips: ['hold0', 'hold25', 'hold50', 'hold75', null] },
  { base: 'calm', strips: ['calm0', null] }
];
const C = el('section', 'sticky-band', { height: px(1080 * CL.length) }, page);
const CV = el('div', 'view', {}, C);
const cBase = states(CV, 0, 0, 1920, 1080, CL.map(s => `assets/ui/cluster/${s.base}.jpg`), 'fast');
const stripNames = ['brake2', 'hold0', 'hold25', 'hold50', 'hold75', 'calm0'];
const cStrip = states(CV, 60, 580, 1800, 275, stripNames.map(n => `assets/ui/cluster/${n}.png`), 'fast');
cStrip.show(-1);
// 화면이 1080보다 낮으면 계기판·탭이 잘리지 않게 고정 위치를 위로 당김 (제목~탭 영역을 화면 가운데에)
const cTop = () => { const z = parseFloat(page.style.zoom) || 1, vh = innerHeight / z; return Math.max(Math.min(0, vh / 2 - 570), vh - 1080); };
const cFit = () => { CV.style.top = cTop() + 'px'; };
cFit(); addEventListener('resize', cFit);

/* ================= 5. Mobile ~ Footer ================= */
const B3Y = 14741, B3 = band(B3Y, D.H);
{
  const tile = el('div', 'bento-driver abs', { left: px(970), top: px(14855 - B3Y) }, B3);
  const photo = el('img', 'bento-photo', {}, tile);
  photo.src = 'assets/showing/bento-driver.webp';
  photo.alt = '';
  const card = el('button', 'bento-notice', {}, tile);
  card.type = 'button';
  card.innerHTML = '<span>지난 PMSA 개입 기록</span><strong>차가 가속을 막았어요</strong><span class="bento-meta"><span>10월 17일 오후 2:32</span><span>주차장</span><img src="assets/showing/bento-arrow.svg" alt=""></span>';
  card.addEventListener('click', () => open('detail'));
}

{ // Record: 토글(기록 / 기록 상세) + 카드 호버
  const R = el('div', 'rec abs', { left: px(81), top: px(17629 - B3Y), width: px(1758), height: px(901) }, B3);
  const views = { list: [0, 1, 2, 3].map(i => `assets/ui/rec/list${i}.jpg`), detail: [0, 1, 2, 3].map(i => `assets/ui/rec/detail${i}.jpg`) };
  const S = states(R, 0, 0, 1758, 901, [...views.list, ...views.detail], 'fast');
  let v = 'list';
  const show = i => { S.show((v === 'list' ? 0 : 4) + i); R.dispatchEvent(new CustomEvent('st', { detail: { v, i } })); };
  [[0, 273, 57.06], [293, 566, 350.72], [587, 860, 644.38]].forEach(([a, b, badgeY], k) => {
    const badge = el('span', 'rec-number', { top: px(badgeY) }, R);
    badge.textContent = `0${k + 1}`;
    const h = el('div', 'hit', { left: px(889), top: px(a), width: px(869), height: px(b - a) }, R);
    h.addEventListener('mouseenter', () => show(k + 1)); h.addEventListener('mouseleave', () => show(0));
    h.addEventListener('click', () => show(k + 1));
  });
  [['list', 347], ['detail', 434]].forEach(([name, x]) => {
    const b = el('div', 'seg', { left: px(x), top: px(753), width: px(87), height: px(53) }, R);
    b.title = name === 'list' ? '기록' : '기록 상세';
    b.addEventListener('click', () => { v = name; show(0); });
  });
  [...views.list, ...views.detail].forEach(s => { const im = new Image(); im.src = s; });
}

/* ---------- 폰 화면 프로토타입 ---------- */
const SCREENS = { // 402px 기준 누르는 영역 [x,y,w,h,이동할 화면]
  home:   { tab: 0, hs: [[24, 207, 354, 160, 'detail'], [24, 423, 266, 290, 'card']] },
  record: { tab: 1, hs: [[20, 633, 362, 104, 'detail'], [20, 800, 362, 104, 'detail'], [24, 1019, 354, 60, 'learn']] },
  detail: { tab: 1, hs: [[8, 44, 56, 56, 'record'], [24, 762, 354, 60, 'record']] },
  learn:  { tab: 2, hs: [[24, 188, 354, 352, 'card']] },
  card:   { tab: 2, light: true, hs: [[8, 44, 56, 56, 'learn'], [20, 1033, 362, 90, 'detail']] },
  my:     { tab: 3, hs: [] }
};
const TAB_ICON = {
  home: '<path d="M4 10.5L12 4L20 10.5V20H4V10.5Z"/><path d="M9.5 16H14.5"/>',
  record: '<path d="M5.5 3H18.5V21H5.5V3Z"/><path d="M9 8H15"/><path d="M9 12H15"/><path d="M9 16H12.5"/>',
  learn: '<path d="M12 6C10 4.8 7 4.5 4 5V18.5C7 18 10 18.3 12 19.8C14 18.3 17 18 20 18.5V5C17 4.5 14 4.8 12 6Z"/><path d="M12 6V19.8"/>',
  my: '<path d="M15.5 8A3.5 3.5 0 1 1 8.5 8A3.5 3.5 0 0 1 15.5 8Z"/><path d="M5 20C5 15.9 8.1 13.5 12 13.5C15.9 13.5 19 15.9 19 20H5Z"/>'
};
const TABS = [['home', '홈'], ['record', '기록'], ['learn', '익히기'], ['my', '내 정보']];
const SB = '<span>10:13</span><svg viewBox="0 0 64 12"><rect x="0" y="7" width="3" height="5" rx="1"/><rect x="5" y="5" width="3" height="7" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="1" width="3" height="11" rx="1"/><path d="M29 3.5a9 9 0 0 1 12 0l-1.5 1.6a7 7 0 0 0-9 0zM31.5 6.3a5.5 5.5 0 0 1 7 0L37 7.9a3.4 3.4 0 0 0-4 0zM35 11.5l-1.8-1.9a2.6 2.6 0 0 1 3.6 0z"/><rect x="45" y="1.5" width="17" height="9" rx="2.5" fill="none" stroke="currentColor"/><rect x="46.8" y="3.3" width="12" height="5.4" rx="1.2"/></svg>';

function proto(scr, start, opt = {}) {
  scr.innerHTML = `<div class="island"></div><div class="sb">${SB}</div><div class="view"></div><nav class="tab">${TABS.map(([k, l]) => `<button data-go="${k}"><svg viewBox="0 0 24 24">${TAB_ICON[k]}</svg><span>${l}</span></button>`).join('')}</nav>`;
  const view = $('.view', scr), sb = $('.sb', scr), tabs = $$('.tab button', scr);
  const render = key => {
    const s = SCREENS[key];
    view.innerHTML = `<div class="content"><img src="assets/app/${key}.jpg" alt="">${s.hs.map(([x, y, w, h, to]) => `<button class="hs" data-go="${to}" style="left:${x / 4.02}%;top:calc(${y}px*var(--s));width:${w / 4.02}%;height:calc(${h}px*var(--s))" aria-label="${to}"></button>`).join('')}</div>`;
    view.scrollTop = 0; scr.restart && scr.restart(); sb.classList.toggle('light', !!s.light);
    tabs.forEach((t, i) => t.classList.toggle('on', i === s.tab)); scr.dataset.screen = key;
  };
  const go = key => {
    if (key === scr.dataset.screen) return;
    view.classList.add('out');
    setTimeout(() => { render(key); view.classList.remove('out'); view.classList.add('in-r'); requestAnimationFrame(() => requestAnimationFrame(() => view.classList.remove('in-r'))); }, 200);
  };
  view.addEventListener('scroll', () => sb.classList.toggle('solid', view.scrollTop > 8), { passive: true });
  if (!opt.noNav) scr.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
  else scr.classList.add('nonav');
  scr.render = render; render(start);
  if (opt.auto) autoScroll(scr, view);
  onEnter(scr, () => scr.classList.add('pulse'), .6);
  return scr;
}
// 화면 안 내용을 천천히 내려 보여주고 다시 위로 (손을 대면 멈췄다가 떼면 다시)
function autoScroll(scr, view) {
  let vis = false, hold = false, ph = 'wait', t0 = performance.now(), from = 0;
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; t0 = performance.now(); }, { threshold: .5 }).observe(scr);
  const pause = () => { hold = true; }, resume = () => { hold = false; ph = 'wait'; t0 = performance.now(); from = view.scrollTop; };
  scr.addEventListener('pointerenter', pause); scr.addEventListener('pointerleave', resume);
  scr.addEventListener('touchstart', pause, { passive: true }); scr.addEventListener('touchend', () => setTimeout(resume, 2500));
  scr.restart = () => { ph = 'wait'; t0 = performance.now(); from = 0; };
  const step = now => {
    requestAnimationFrame(step);
    if (!vis || hold) return;
    const max = view.scrollHeight - view.clientHeight, k = parseFloat(getComputedStyle(scr).getPropertyValue('--s')) || 1;
    if (max <= 2) return;
    const dt = (now - t0) / 1000;
    if (ph === 'wait') { if (dt > (from ? .4 : .8)) { ph = 'down'; t0 = now; from = view.scrollTop; } return; }
    if (ph === 'down') { const d = Math.min(4.5, Math.max(1.6, (max - from) / (320 * k))); const r = Math.min(1, dt / d); view.scrollTop = from + (max - from) * ease(r); if (r >= 1) { ph = 'end'; t0 = now; } return; }
    if (ph === 'end') { if (dt > 1) { ph = 'up'; t0 = now; from = view.scrollTop; } return; }
    if (ph === 'up') { const r = Math.min(1, dt / 1.1); view.scrollTop = from * (1 - ease(r)); if (r >= 1) { ph = 'wait'; t0 = now; from = 0; } }
  };
  requestAnimationFrame(step);
}
{ // 기록 섹션 왼쪽 폰: 기록 / 기록 상세 화면이 알아서 스크롤 (카드 호버 중에는 숨김)
  const R = $('.rec');
  const s = el('div', 'scr recscr', { left: px(287), top: px(69), width: px(294), height: px(637), borderRadius: px(294 * 54 / 402) }, R);
  s.style.setProperty('--s', 294 / 402); proto(s, 'record', { auto: true, noNav: true });
  R.addEventListener('st', e => { const { v, i } = e.detail, key = v === 'list' ? 'record' : 'detail'; s.classList.toggle('off', i !== 0); if (s.dataset.screen !== key) s.render(key); });
}

/* ---------- 모달 프로토타입 (홈 폰 · Screens 갤러리) ---------- */
const modal = $('.modal'), mscr = $('#modalScr');
const mfit = () => {
  const k = Math.min(1, (innerHeight - 60) / 898, (innerWidth - 36) / 426);
  $('.mphone').style.setProperty('--k', k);
  mscr.style.setProperty('--s', k);
};
mfit(); addEventListener('resize', mfit);
proto(mscr, 'home');
const open = key => { modal.hidden = false; mscr.render(key); document.body.style.overflow = 'hidden'; };
const close = () => { modal.hidden = true; document.body.style.overflow = ''; };
$$('[data-close]', modal).forEach(b => b.addEventListener('click', close));
addEventListener('keydown', e => e.key === 'Escape' && close());
const hot = (x, y, w, h, key, label) => { const b = el('button', 'hot', { left: px(x), top: px(y - B3Y), width: px(w), height: px(h) }, B3); b.setAttribute('aria-label', label); b.addEventListener('click', () => open(key)); };
hot(744, 16114, 430, 900, 'home', '홈 화면 프로토타입 열기');
{
  // Learn 모자이크: Figma 이미지 슬롯과 콘텐츠를 각각 배치해 앱을 직접 열 수 있게 함.
  const tileAt = (className, x, y, width, height, parent = B3) =>
    el('div', 'learn-tile abs ' + className, { left: px(x), top: px(y), width: px(width), height: px(height) }, parent);
  const showingImage = (parent, file, className = '') => {
    const image = el('img', className, {}, parent);
    image.src = `assets/showing/${file}.webp`;
    image.alt = '';
    return image;
  };
  const banner = tileAt('learn-hero', 80, 18975 - B3Y, 1760, 870);
  showingImage(banner, 'learn-hero');
  const statement = tileAt('learn-statement', 80, 19893 - B3Y, 870, 471);
  const statementCopy = el('p', '', {}, statement);
  ['Before', 'Your Next Drive,', 'One Card at a Time'].forEach(line => {
    el('span', '', {}, statementCopy).textContent = line;
  });

  const learn = tileAt('learn-overview', 970, 19893 - B3Y, 870, 870);
  const strip = el('div', 'learn-strip', {}, learn);
  [2, 3, 4].forEach((i) => {
    const button = el('button', 'learn-preview-card', {}, strip);
    button.setAttribute('aria-label', '익히기 앱 열기');
    showingImage(button, `learn-card-${i}`);
    button.addEventListener('click', () => open('learn'));
  });
  showingImage(learn, 'learn-screen', 'learn-preview-screen');
  showingImage(learn, 'learn-bezel', 'learn-preview-bezel');
  const learnButton = el('button', 'learn-preview-bezel', {}, learn);
  learnButton.setAttribute('aria-label', '익히기 앱 열기');
  learnButton.addEventListener('click', () => open('learn'));
  el('p', '', {}, learn).textContent = '운전 중 마주치는 상황을 카드로 모았어요.\n카드 한 장에는 운전자가 직접 적용해 볼 수 있는 행동 하나를 담았어요.';

  const detail = tileAt('learn-detail', 80, 20384 - B3Y, 870, 1269);
  const screen = el('div', 'scr learn-detail-screen', {}, detail);
  screen.style.setProperty('--s', 286.48 / 402);
  proto(screen, 'card');
  showingImage(detail, 'learn-bezel', 'learn-detail-bezel');
  const cockpit = tileAt('learn-cockpit', 970, 20783 - B3Y, 870, 870);
  showingImage(cockpit, 'learn-cockpit');

  const footer = el('img', 'footer-wordmark abs', { left: px(173.26), top: px(21807 - B3Y) }, B3);
  footer.src = 'assets/showing/footer-wordmark.svg';
  footer.alt = 'POISE';
}


/* ---------- 등장 ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2 });
$$('.reveal').forEach(n => io.observe(n));

/* ---------- 스크롤 구동 (Problems · Cluster) ---------- */
let cKey = '', blinkT;
function progress(sec, t = 0) { const r = sec.getBoundingClientRect(), z = parseFloat(page.style.zoom) || 1; return clamp((t * z - r.top) / (r.height - 1080 * z)); }
function onScroll() {
  const pk = progress(P), pn = Math.min(scenes.length - 1, Math.floor(pk * scenes.length));
  if (pn !== pIdx) { pIdx = pn; scenes.forEach((s, j) => s.classList.toggle('on', j === pn)); playScene(pn); }

  const ck = progress(C, cTop()) * CL.length, n = Math.min(CL.length - 1, Math.floor(ck)), local = ck - n, st = CL[n];
  let strip = -1;
  if (st.strips.length) { const f = st.strips[Math.min(st.strips.length - 1, Math.floor(clamp(local * 1.3) * st.strips.length))]; strip = f ? stripNames.indexOf(f) : -1; }
  const key = n + ':' + strip;
  if (key === cKey) return; cKey = key;
  cBase.show(n); clearInterval(blinkT);
  if (st.blink) { let b = 0; cStrip.show(-1); blinkT = setInterval(() => cStrip.show((b = !b) ? stripNames.indexOf(st.blink) : -1), 480); }
  else cStrip.show(strip);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
