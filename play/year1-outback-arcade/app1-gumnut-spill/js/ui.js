/* Shared screens: saved state, Pip the coach, tappable words, and the gumnut models (pods, ten frame, wall, rope). */
(function () {
  const C = window.Content, A = window.Sound, { T, O } = C;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = html => { const t = document.createElement('div'); t.innerHTML = html.trim(); return t.firstElementChild; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const anim = (el, keys, o) => el && !calm && el.animate ? el.animate(keys, { duration: 450, easing: 'cubic-bezier(.3,1.5,.5,1)', ...o }) : null;
  const img = (n, cls = '') => `<img src="img/${n}.webp" alt="" class="${cls}" draggable="false" decoding="sync">`;
  const bump = (el, k = 1.25) => anim(el, [{ transform: 'scale(1)' }, { transform: `scale(${k})` }, { transform: 'scale(1)' }], { duration: 320 });

  const I = {
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    map: '<path d="M12 21s7-6.400 7-11.500a7 7 0 0 0-14 0C5 14.600 12 21 12 21z" fill="currentColor"/><circle cx="12" cy="9.500" r="2.800" fill="#fff"/>',
    bulb: '<path d="M12 2.500a7 7 0 0 0-4 12.700V18h8v-2.800a7 7 0 0 0-4-12.700z" fill="currentColor"/><path d="M9 20.500h6" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>',
    undo: '<path d="M8 5 4 9l4 4M4.500 9H14a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
    next: '<path d="M8 4.500 17 12l-9 7.500z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    star: '<path d="m12 2.500 2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.900z" fill="currentColor"/>',
    close: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    v: '<path d="m4.500 12.500 5 5.500L19.500 6.500" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    back: '<path d="M9 5 3 12l6 7h11V5z" fill="currentColor"/><path d="m11.500 9.500 5 5m0-5-5 5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
    left: '<path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>', right: '<path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>',
    up: '<path d="m5 15 7-7 7 7" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>', down: '<path d="m5 9 7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const button = (id, ic, text, cls = '') => `<button class="btn ${cls}" data-${id}>${ic ? icon(ic) : ''}<span>${text}</span></button>`;

  /* ---------- pictures load before play starts ---------- */
  const art = (() => {
    const names = ['happy', 'talk', 'closed', 'joy', 'think', 'no'].map(m => 'pip-' + m).concat('nut', 'pod', 'kev-joy', 'kev-no', 'kev-happy', 'cart', 'spillcart', 'basket', 'frame', 'wall', 'lantern', 'lanternb', 'scroll'), kept = [], subs = new Set(); let got = 0;
    const load = (n, again) => new Promise(r => { const i = new Image(); kept.push(i); i.onload = r; i.onerror = () => again ? r() : setTimeout(() => load(n, true).then(r), 600); i.src = `img/${n}.webp`; });
    const all = Promise.all(names.map(n => load(n).then(() => { got++; subs.forEach(f => f(got / names.length)); }))).then(() => ['bush-dusk', 'bush-fest'].forEach(n => { const i = new Image(); kept.push(i); i.src = `img/${n}${innerWidth / innerHeight <= .8 ? '-tall' : ''}.webp`; }));
    return { names, done: () => got >= names.length, ready: f => { subs.add(f); f(got / names.length); return Promise.race([all, sleep(12000)]).then(() => subs.delete(f)); } };
  })();

  /* ---------- saved progress ---------- */
  const KEY = 'y1-app1', blank = () => ({ name: '', stars: 0, done: {}, pos: {}, log: [], review: [], slips: {}, words: {}, made: [], timeMs: 0, streak: 0, best: 0, guess: 0, days: { n: 0, last: '', shield: 1 }, seenIntro: false, focus: false });
  let S = blank(); try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }, reset = () => { Object.assign(S, blank()); save(); };
  (function days() {
    const d = k => { const x = new Date(); x.setDate(x.getDate() - k); return x.toLocaleDateString('en-CA'); }, t = S.days;
    if (t.last === d(0)) return; if (t.last === d(1)) t.n++; else if (t.last === d(2) && t.shield > 0) { t.shield--; t.n++; } else t.n = 1; t.last = d(0); save();
  })();
  setInterval(() => { if (!document.hidden) { S.timeMs += 5000; save(); } }, 5000);

  /* ---------- screens: a run number stops old screens from acting after you leave them ---------- */
  const stage = $('#stage'); let run = 0; const watchers = new Set();
  const alive = t => t === run, newRun = () => { A.hush(); clearInterval(coach.timer); return ++run; };
  const onSize = f => { watchers.add(f); f(); }, refit = () => watchers.forEach(f => f()), boards = new ResizeObserver(() => requestAnimationFrame(refit)); addEventListener('resize', refit); // models refit when Pip's words change the board size
  function screen(html, cls = '') { watchers.clear(); stage.className = 'stage ' + cls; stage.innerHTML = ''; const el = h(`<div class="screen ${cls}">${html}</div>`); stage.append(el); stage.scrollTop = 0; boards.disconnect(); $$('.board', el).forEach(b => boards.observe(b)); anim(el, [{ opacity: 0, transform: 'translateY(-12px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 340 }); return el; }
  const scene = (bg, soft) => { document.body.dataset.bg = bg; document.body.classList.toggle('soft', !!soft); };
  const progress = f => { const b = $('#bar'); b.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; b.parentElement.setAttribute('aria-valuenow', Math.round(f * 100)); };
  const stars = n => { if (n) { S.stars += n; save(); bump($('#stars')); } $('#starN').textContent = S.stars; };
  function sfx(text, cls = '') { const e = h(`<div class="sfx ${cls}" aria-hidden="true">${text}</div>`); document.body.append(e); anim(e, [{ transform: 'translate(-50%,-50%) scale(.2) rotate(-14deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(-6deg)', opacity: 1, offset: .35 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-6deg)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-70%) scale(1.05) rotate(-6deg)', opacity: 0 }], { duration: 1000, easing: 'ease-out' }); setTimeout(() => e.remove(), calm ? 800 : 980); }

  /* ---------- Pip, the coach ---------- */
  const sayHTML = `<section class="say"><button class="pip" aria-label="Pip, your guide">${img('pip-happy')}</button><div class="bubble" aria-live="polite"><p class="words"></p><button class="round small" data-replay aria-label="Hear it again" title="Hear it again">${icon('sound')}</button></div></section>`;
  const coach = { mood: 'happy', timer: 0, text: '', said: '' };
  const face = m => $$('.pip img').forEach(i => { i.src = `img/pip-${m}.webp`; });
  function mood(m) { coach.mood = m; face(m); const g = $('.pip img'); if (m === 'joy') anim(g, [{ transform: 'none' }, { transform: 'translateY(-18px) rotate(-7deg) scale(1.06,.96)' }, { transform: 'translateY(0) rotate(7deg) scale(.96,1.05)' }, { transform: 'none' }], { duration: 620 }); if (m === 'no' || m === 'think') anim(g, [{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }]); }
  function talk(text, o = {}) {
    clearInterval(coach.timer); let open = false; const box = o.box; if (box) $$('.on', box).forEach(x => x.classList.remove('on'));
    coach.timer = setInterval(() => { open = !open; face(open ? 'talk' : 'closed'); }, 160); const spans = box && !o.other ? $$('[data-at]', box) : [];
    return new Promise(res => A.speak(text, { rate: o.rate, word: at => { let cur = null; spans.forEach(s => { s.classList.remove('on'); if (+s.dataset.at <= at) cur = s; }); if (cur) cur.classList.add('on'); }, end: () => { clearInterval(coach.timer); spans.forEach(s => s.classList.remove('on')); face(coach.mood); res(); } }));
  }
  const pills = text => { let at = 0; return text.split(' ').map(w => { const s = `<span class="w${/\d/.test(w) ? ' n' : ''}" role="button" tabindex="-1" data-at="${at}">${esc(w)}</span>`; at += w.length + 1; return s; }).join(' '); };
  /* say(shown text, mood, words to speak if they differ) */
  function say(text, m = 'happy', said) {
    const box = $('.say .words'); if (!box) return Promise.resolve(); coach.text = text; coach.said = said || ''; box.innerHTML = pills(text); mood(m);
    const b = $('.say .bubble'); b.classList.toggle('kind', m === 'no' || m === 'think'); b.classList.toggle('yay', m === 'joy'); anim(b, [{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 260 });
    refit(); return talk(said || text, { box, other: !!said });
  }
  document.addEventListener('click', e => {
    const w = e.target.closest('.words .w'); if (w) { A.tap(+w.dataset.at % 6); w.classList.add('on'); clearInterval(coach.timer); face(coach.mood); A.speak(w.textContent.replace(/[^\w' -]/g, ''), { rate: .75, end: () => w.classList.remove('on') }); return; }
    if (e.target.closest('[data-replay]')) { A.click(); talk(coach.said || coach.text, { box: $('.say .words'), other: !!coach.said }); return; }
    if (e.target.closest('.pip')) { A.whoosh(); mood('joy'); setTimeout(() => mood('happy'), 900); }
  });

  /* ---------- layout maths: the biggest tile that fits n tiles in a box ---------- */
  function fit(n, W, H, ratio, gap = 6, max = 999) { // ratio = width / height; returns the tile height and the columns
    let best = { h: 0, cols: 1 }; for (let r = 1; r <= Math.max(1, n); r++) { const cols = Math.ceil(n / r), hh = Math.min((H - gap * (r - 1)) / r, (W - gap * (cols - 1)) / cols / ratio); if (hh > best.h + .5) best = { h: hh, cols }; } best.h = Math.max(8, Math.min(best.h, max)); return best;
  }

  /* ---------- the tray: pods on the left, loose ones on the right. Ten loose ones take the same space as one pod. ---------- */
  const RATIO = .45;
  class Tray {
    constructor(box, o = {}) { this.o = o; this.t = o.t || 0; this.n1 = o.o || 0; this.el = h('<div class="tray" role="img"></div>'); box.append(this.el); this.draw(); onSize(() => this.size()); }
    get n() { return this.t * 10 + this.n1; }
    label() { return `${this.t} ${this.t === 1 ? 'pod' : 'pods'} and ${this.n1} loose ${this.n1 === 1 ? 'gumnut' : 'gumnuts'}`; }
    draw(fx) {
      const clusters = Math.ceil(this.n1 / 10), live = this.o.onPod, pods = Array.from({ length: this.t }, (_, i) => live ? `<button class="slot pod" data-pod="${i}" aria-label="Pod of ten">${img('pod')}</button>` : `<span class="slot pod">${img('pod')}</span>`), ones = Array.from({ length: clusters }, (_, c) => `<span class="slot ones">${Array.from({ length: Math.min(10, this.n1 - c * 10) }, (_, i) => `<i class="nut" data-k="${c * 10 + i}">${img('nut')}</i>`).join('')}</span>`);
      this.el.innerHTML = pods.join('') + ones.join(''); this.el.setAttribute('role', live ? 'group' : 'img'); this.el.setAttribute('aria-label', this.label()); this.size();
      if (live) $$('[data-pod]', this.el).forEach(b => b.onclick = () => live(+b.dataset.pod));
      const nuts = $$('.nut', this.el), ps = $$('.pod', this.el);
      if (fx === 'one') anim(nuts[nuts.length - 1], [{ transform: 'translateY(-60px) scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300 });
      if (fx === 'ten') anim(ps[ps.length - 1], [{ transform: 'translateY(-80px) scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340 });
      if (fx === 'burst') nuts.slice(-10).forEach((x, i) => anim(x, [{ transform: `translate(${-60 - i * 6}px,${(i % 5 - 2) * 26}px) scale(1.5)`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 360 + i * 25 }));
    }
    size() { const b = this.el.parentElement; if (!b || !this.el.isConnected) return; const cs = getComputedStyle(b), W = b.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), sib = [...b.children].filter(x => x !== this.el && getComputedStyle(x).position !== 'absolute').reduce((a, x) => a + x.offsetHeight + 8, 0), H = this.o.h || Math.max(70, b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - sib), k = this.t + Math.ceil(this.n1 / 10), f = fit(k, W - 4, H - 4, RATIO, 8, this.o.max || 310); this.el.style.setProperty('--ph', f.h + 'px'); this.el.style.setProperty('--cols', Math.min(f.cols, k || 1)); }
    set(t, o, fx) { this.t = t; this.n1 = o; this.draw(fx); }
    addTen() { A.ten(this.t); this.set(this.t + 1, this.n1, 'ten'); } addOne() { A.one(this.n1); this.set(this.t, this.n1 + 1, 'one'); }
    burst() { if (!this.t) return; A.burst(); sfx('POP!'); this.set(this.t - 1, this.n1 + 10, 'burst'); }
    pack() { if (this.n1 < 10) return; A.snap(); sfx('SNAP!'); this.set(this.t + 1, this.n1 - 10, 'ten'); }
    /* counts out loud: pods by tens, then the loose ones */
    async count(show, live, speed = 1) { let n = 0; for (const [i, p] of $$('.pod', this.el).entries()) { if (!live()) return; n += 10; p.classList.add('lit'); A.ten(i); show(n); bump(p, 1.08); await sleep(420 * speed); } for (const [i, p] of $$('.nut', this.el).entries()) { if (!live()) return; n++; p.classList.add('lit'); A.one(i); show(n); bump(p, 1.3); await sleep((this.n1 > 10 ? 130 : 260) * speed); } }
  }

  /* ---------- scattered gumnuts: even spread with a small wobble, never touching ---------- */
  function scatter(n, W, H, seed = 3, max = 92) {
    let sd = seed * 7919 % 2147483647 || 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; let best = null;
    for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), s = Math.min(W / c, H / r); if (!best || s > best.s) best = { c, r, s }; } if (best.c * best.r === n && n > 4) { const c = best.c + (W >= H ? 1 : 0), r = best.r + (W >= H ? 0 : 1); best = { c, r, s: Math.min(W / c, H / r) }; }
    const cw = W / best.c, ch = H / best.r, size = Math.min(max, Math.min(cw, ch) * .8), free = C.mix.length ? Array.from({ length: best.c * best.r }, (_, i) => i) : []; while (free.length > n) free.splice(Math.floor(rnd() * free.length), 1);
    return { size, at: free.map(i => ({ x: (i % best.c + .5) * cw + (rnd() - .5) * (cw - size) * .9 - size / 2, y: (Math.floor(i / best.c) + .5) * ch + (rnd() - .5) * (ch - size) * .9 - size / 2, r: (rnd() - .5) * 40 })) };
  }

  /* ---------- the ten frame: two columns of five, the same shape as a pod ---------- */
  const frameHTML = k => `<div class="frame" data-n="${k}" role="img" aria-label="Ten frame with ${k}">${Array.from({ length: 10 }, (_, i) => `<i>${i < k ? img('nut') : ''}</i>`).join('')}</div>`;

  /* ---------- the 120 wall ---------- */
  class Wall {
    constructor(box, o) { // o: r0, r1 rows, blank(n) hides a number, onTap(n)
      this.o = o; const nums = []; for (let r = o.r0; r <= o.r1; r++) for (let c = 1; c <= 10; c++) nums.push(r * 10 + c);
      this.el = h(`<div class="wall" style="--rows:${o.r1 - o.r0 + 1}" role="group" aria-label="Number wall">${nums.map(n => { const b = o.blank && o.blank(n); return `<button class="win${b ? ' hid' : ''}" data-n="${n}" aria-label="${b ? 'hidden window' : n}">${b ? '' : n}</button>`; }).join('')}<i class="hopper" hidden>${img('pip-happy')}</i></div>`);
      box.append(this.el); box.classList.toggle('tall', o.r1 - o.r0 > 6); this.el.onclick = e => { const b = e.target.closest('.win'); if (b && o.onTap) o.onTap(+b.dataset.n, b); };
      this.el.onkeydown = e => { const b = e.target.closest('.win'), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -10, ArrowDown: 10 }[e.key]; if (!b || !d) return; e.preventDefault(); e.stopPropagation(); const x = this.win(+b.dataset.n + d); if (x) x.focus(); };
      onSize(() => { const b = box, W = b.clientWidth - 16, H = b.clientHeight - 16, rows = o.r1 - o.r0 + 1, gap = W < 480 ? 3 : 6, w = Math.min(92, (W - gap * 9 - 12) / 10), hh = Math.min(76, w * 1.4, Math.max(30, (H - gap * (rows - 1) - 12) / rows)); this.el.style.setProperty('--w', w + 'px'); this.el.style.setProperty('--h', hh + 'px'); this.el.style.setProperty('--g', gap + 'px'); if (this.at) this.put(this.at, true); });
    }
    win(n) { return $(`.win[data-n="${n}"]`, this.el); }
    show(n) { const w = this.win(n); if (w) { w.classList.remove('hid'); w.textContent = n; w.setAttribute('aria-label', n); } return w; }
    mark(n, cls = 'on') { const w = this.win(n); if (w) w.classList.add(cls); return w; }
    put(n, quiet) { const w = this.win(n), p = $('.hopper', this.el); if (!w) return; p.hidden = false; const to = `translate(${w.offsetLeft + w.offsetWidth / 2}px,${w.offsetTop + w.offsetHeight / 2}px)`, from = p.style.transform; p.style.transform = to; if (!quiet && from && this.at) { const a = this.win(this.at), dx = (a.offsetLeft + w.offsetLeft) / 2 + w.offsetWidth / 2, dy = (a.offsetTop + w.offsetTop) / 2 - 18; anim(p, [{ transform: from }, { transform: `translate(${dx}px,${dy}px) scale(1.25)` }, { transform: to }], { duration: 380, easing: 'ease-in-out' }); } this.at = n; }
    async hop(path, live, gap = 620) { for (const [i, n] of path.entries()) { if (!live()) return; if (i) { const d = Math.abs(n - path[i - 1]); d === 10 ? A.ten(T(n)) : A.one(O(n)); } this.put(n); this.show(n); this.mark(n, 'step'); await sleep(gap); } }
  }

  /* ---------- drag with a tap version. drop(target) is called with the place under the pointer. ---------- */
  function draggable(b, where, drop, tap) {
    let d = null, moved = false;
    b.onclick = () => { if (moved) { moved = false; return; } tap(b); };
    b.onpointerdown = e => { if (b.disabled) return; d = [e.clientX, e.clientY]; moved = false; b.setPointerCapture(e.pointerId); };
    b.onpointermove = e => { if (!d) return; const x = e.clientX - d[0], y = e.clientY - d[1]; if (!moved && Math.hypot(x, y) < 8) return; if (!moved) { moved = true; A.pop(); b.classList.add('drag'); } b.style.transform = `translate(${x}px,${y}px) scale(1.1)`; const u = over(e); $$(where).forEach(z => z.classList.toggle('over', z === u)); };
    const over = e => document.elementsFromPoint(e.clientX, e.clientY).map(z => z.closest(where)).find(Boolean);
    b.onpointerup = b.onpointercancel = e => { if (!d) return; d = null; b.classList.remove('drag'); b.style.transform = ''; $$(where).forEach(z => z.classList.remove('over')); if (!moved || e.type === 'pointercancel') return; const u = over(e); if (u) drop(b, u); setTimeout(() => { moved = false; }, 60); };
  }
  function flyTo(src, dst, ms = 240) { if (calm || !src || !dst) return; const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect(), f = h(`<i class="flyer">${img('nut')}</i>`); Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(f); const go = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width || 1})`; if (window.gsap) window.gsap.to(f, { duration: ms / 1000, motionPath: undefined, x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, scale: b.width / a.width || 1, rotation: 200, ease: 'power2.in' }); else anim(f, [{ transform: 'none' }, { transform: go }], { duration: ms, easing: 'ease-in', fill: 'forwards' }); setTimeout(() => f.remove(), ms); }

  /* ---------- confetti ---------- */
  const cv = $('#confetti'), cx = cv.getContext('2d'); let bits = [], raf = 0;
  function confetti(n = 90, x = innerWidth / 2, y = innerHeight * .4) {
    if (calm) return; cv.width = innerWidth; cv.height = innerHeight; const col = ['#FFC02E', '#FF6B3D', '#2AA5EE', '#37B56A', '#FFF3C4', '#FF7DA8'];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 4 + Math.random() * 9; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: 5 + Math.random() * 7, a: Math.random() * 6, s: (Math.random() - .5) * .3, c: col[i % 6], l: 90 + Math.random() * 40, star: i % 2 }); }
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step() {
    cx.clearRect(0, 0, cv.width, cv.height); bits = bits.filter(b => b.l-- > 0 && b.y < cv.height + 20); cx.lineWidth = 2; cx.strokeStyle = '#2b1a12';
    bits.forEach(b => { b.vy += .22; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.a += b.s; cx.save(); cx.globalAlpha = Math.min(1, b.l / 30); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.beginPath(); if (b.star) for (let i = 0; i < 10; i++) { const r = i % 2 ? b.r * .45 : b.r, t = i * .628; cx[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } else cx.arc(0, 0, b.r * .6, 0, 6.3); cx.closePath(); cx.fill(); cx.stroke(); cx.restore(); });
    raf = bits.length ? requestAnimationFrame(step) : (cx.clearRect(0, 0, cv.width, cv.height), 0);
  }

  window.UI = { art, $, $$, h, esc, sleep, anim, bump, img, icon, button, S, save, reset, alive, newRun, onSize, refit, screen, scene, progress, stars, sfx, sayHTML, say, talk, mood, coach, fit, Tray, Wall, scatter, frameHTML, draggable, flyTo, confetti, calm, stage };
})();
