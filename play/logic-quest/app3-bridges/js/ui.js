/* Shared UI: pictures, saved state, Pon the coach, the island board, the parade, small board pictures, confetti. */
(function () {
  const C = window.Content, L = window.Logic, A = window.Sound;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = html => { const t = document.createElement('div'); t.innerHTML = html.trim(); return t.firstElementChild; }; // built in the live page so loaded pictures never flash blank
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const anim = (el, keys, o) => el && !calm && el.animate ? el.animate(keys, { duration: 450, easing: 'cubic-bezier(.3,1.5,.5,1)', ...o }) : null;
  const img = (n, cls = '') => `<img src="img/${n}.webp" alt="" class="${cls}" draggable="false" decoding="sync">`;
  const I = {
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    map: '<path d="M12 21s7-6.400 7-11.500a7 7 0 0 0-14 0C5 14.600 12 21 12 21z" fill="currentColor"/><circle cx="12" cy="9.500" r="2.800" fill="#fff"/>',
    bulb: '<path d="M12 2.500a7 7 0 0 0-4 12.700V18h8v-2.800a7 7 0 0 0-4-12.700z" fill="currentColor"/><path d="M9 20.500h6" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>',
    undo: '<path d="M8 5 4 9l4 4M4.500 9H14a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
    next: '<path d="M8 4.500 17 12l-9 7.500z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    star: '<path d="m12 2.500 2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.900z" fill="currentColor"/>',
    close: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    x: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/>',
    v: '<path d="m4.500 12.500 5 5.500L19.500 6.500" fill="none" stroke="currentColor" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round"/>',
    book: '<path d="M4 5.500C7 4 10 4.500 12 6c2-1.500 5-2 8-.5v13c-3-1.500-6-1-8 .5-2-1.500-5-2-8-.5z" fill="currentColor"/><path d="M12 6v13" stroke="#fff" stroke-width="1.600"/>',
    flag: '<path d="M6 21V4" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><path d="M7 4.500c4-2 7 2 12 0v8.500c-5 2-8-2-12 0z" fill="currentColor"/>',
    buoy: '<path d="M9.500 4h5l2.500 12H7z" fill="currentColor"/><path d="M4 19.500c2.500-2 5 1.500 8 0s5.500 1.500 8 0" stroke="currentColor" stroke-width="2.600" fill="none" stroke-linecap="round"/>'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- pictures load before play starts and stay in memory ---------- */
  const art = (() => {
    const names = [...['happy', 'talk', 'closed', 'joy', 'think', 'no', 'dance'].map(m => 'pon-' + m), 'isle', 'isledone', 'poppy-happy', 'poppy-joy', 'poppy-think', 'grumble-grumpy', 'grumble-sad', 'grumble-joy', 'bridge', 'planks', 'flag', 'toolbox', 'shell', 'lamp', 'anchor', 'lighthouse', 'hammer', 'buoy'];
    const kept = [], subs = new Set(), tall = innerWidth / innerHeight <= .8 ? '-tall' : ''; let got = 0;
    const load = (n, again) => new Promise(r => { const i = new Image(); kept.push(i); i.decoding = 'sync'; i.onload = r; i.onerror = () => again ? r() : setTimeout(() => load(n, true).then(r), 600); i.src = `img/${n}.webp`; });
    const all = Promise.all(names.map(n => load(n).then(() => { got++; subs.forEach(f => f(got / names.length)); }))).then(() => { ['bay-clear', 'bay-festival'].forEach(n => load(n + tall)); });
    return { names, done: () => got >= names.length, ready: f => { subs.add(f); f(got / names.length); return Promise.race([all, sleep(12000)]).then(() => subs.delete(f)); } };
  })();
  const late = el => $$('img', el).forEach(i => { if (i.complete && i.naturalWidth) return; i.classList.add('late'); i.onload = i.onerror = () => i.classList.remove('late'); });

  /* ---------- saved progress ---------- */
  const KEY = 'lq-app3', fresh = () => ({ name: '', stars: 0, done: {}, pos: {}, best: {}, log: [], review: [], slips: {}, moves: {}, words: {}, seed: 1, timeMs: 0, streak: 0, days: { n: 0, last: '', shield: 1 }, ways: true, even: false });
  let S = fresh(); try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }, reset = () => { Object.assign(S, fresh()); save(); };
  (function days() { const d = k => { const x = new Date(); x.setDate(x.getDate() - k); return x.toLocaleDateString('en-CA'); }, t = S.days; if (t.last === d(0)) return; if (t.last === d(1)) t.n++; else if (t.last === d(2) && t.shield > 0) { t.shield--; t.n++; } else t.n = 1; t.last = d(0); save(); })();
  setInterval(() => { if (!document.hidden) { S.timeMs += 5000; save(); } }, 5000);

  /* ---------- screens ---------- */
  const stage = $('#stage'), coach = { mood: 'happy', timer: 0, text: '' }; let run = 0;
  const alive = t => t === run, newRun = () => { A.hush(); clearInterval(coach.timer); return ++run; };
  function screen(html, cls = '') { stage.className = 'stage ' + cls; stage.innerHTML = ''; const el = h(`<div class="screen ${cls}">${html}</div>`); stage.append(el); late(el); stage.scrollTop = 0; anim(el, [{ opacity: 0, transform: 'translateY(-14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); return el; }
  const scene = (bg, soft) => { document.body.dataset.bg = bg; document.body.classList.toggle('soft', !!soft); };
  const progress = f => { const b = $('#bar'); b.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; b.parentElement.setAttribute('aria-valuenow', Math.round(f * 100)); };
  const stars = n => { if (n) { S.stars += n; save(); anim($('#stars'), [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }]); } $('#starN').textContent = S.stars; };

  /* ---------- Pon, the coach ---------- */
  const sayHTML = '<section class="say"><button class="glim" aria-label="Pon, your guide">' + img('pon-happy') + '</button><div class="bubble" aria-live="polite"><p class="words"></p><button class="round small" data-replay aria-label="Hear it again" title="Hear it again">' + icon('sound') + '</button></div></section>';
  const face = m => $$('.glim img').forEach(i => { i.src = `img/pon-${m}.webp`; });
  function mood(m) {
    coach.mood = m; face(m); const g = $('.glim img');
    if (m === 'joy' || m === 'dance') anim(g, [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-7deg) scale(1.06,.96)' }, { transform: 'translateY(0) rotate(7deg) scale(.96,1.05)' }, { transform: 'none' }], { duration: 620, iterations: m === 'dance' ? 3 : 1 });
    if (m === 'no') anim(g, [{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }]);
  }
  function talk(text, o = {}) {
    clearInterval(coach.timer); let open = false; const spans = o.box ? $$('[data-at]', o.box) : []; spans.forEach(x => x.classList.remove('on')); coach.timer = setInterval(() => { open = !open; face(open ? 'talk' : 'closed'); }, 150);
    const spoken = text.replace(/\b([A-G])(\d)\b/g, '$1 $2'), map = []; for (let i = 0, j = 0; j < spoken.length; j++) { map[j] = i; if (spoken[j] === text[i]) i++; } // "C4" is read as "C 4"
    return new Promise(res => A.speak(spoken, { rate: o.rate, word: at => { let cur = null; spans.forEach(s => { s.classList.remove('on'); if (+s.dataset.at <= (map[at] ?? at)) cur = s; }); if (cur) cur.classList.add('on'); }, end: () => { clearInterval(coach.timer); spans.forEach(s => s.classList.remove('on')); face(coach.mood); res(); } }));
  }
  const pills = text => { let at = 0; return text.split(' ').map(w => { const s = `<span class="w" data-at="${at}">${esc(w)}</span>`; at += w.length + 1; return s; }).join(' '); };
  function say(text, m = 'happy', o = {}) {
    const box = $('.say .words'); if (!box) return Promise.resolve(); coach.text = text; box.innerHTML = pills(text); box.classList.toggle('long', text.length > 100); mood(m);
    const b = $('.say .bubble'); b.classList.toggle('kind', m === 'no' || m === 'think'); b.classList.toggle('yay', m === 'joy'); anim(b, [{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 260 }); return o.quiet ? Promise.resolve() : talk(text, { box });
  }
  document.addEventListener('click', e => {
    const w = e.target.closest('.words .w'); if (w) { A.tap(+w.dataset.at % 6); w.classList.add('on'); A.speak(w.textContent.replace(/[^\w' -]/g, ''), { rate: .8, end: () => w.classList.remove('on') }); clearInterval(coach.timer); face(coach.mood); return; }
    if (e.target.closest('[data-replay]')) { A.click(); talk(coach.text, { box: $('.say .words') }); return; }
    if (e.target.closest('.glim')) { A.whoosh(); mood('dance'); setTimeout(() => mood('happy'), 1500); }
  });
  function comic(text, el, cls = '') { // CLUNK! SPLASH! next to the thing that made the sound
    if (calm || !el) return; const r = el.getBoundingClientRect(), p = h(`<b class="comic ${cls}" aria-hidden="true">${text}</b>`); document.body.append(p); const w = p.offsetWidth; p.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px'; p.style.top = Math.max(60, r.top - 26) + 'px';
    anim(p, [{ transform: 'scale(.2) rotate(-14deg)', opacity: 0 }, { transform: 'scale(1.2) rotate(5deg)', opacity: 1, offset: .25 }, { transform: 'scale(1) rotate(-4deg)', opacity: 1, offset: .7 }, { transform: 'translateY(-22px) scale(.9)', opacity: 0 }], { duration: 850, easing: 'ease' }); setTimeout(() => p.remove(), 840);
  }

  /* ---------- the island board ----------
     Options: st (start position), lock (no building), onLink(e) / onIsle(i) (take over taps), onChange(link, kind), ways() (show open ways). */
  let shown = null; document.addEventListener('ways', () => shown && shown.paint()); // the menu switch acts on the open board
  class Board {
    constructor(rows, o = {}) {
      this.rows = rows; this.o = o; this.S = L.shape(rows); this.st = o.st ? L.copy(o.st) : L.blank(rows); this.past = []; this.sel = -1; this.buoyMode = false; const { W, H, isl, links } = this.S;
      const pos = p => `left:calc(var(--sq)*${p.x});top:calc(var(--sq)*${p.y})`;
      const linkHTML = (l, e) => { const a = isl[l.a]; return `<div class="link ${l.flat ? 'flat' : 'tall'}" data-e="${e}" style="${pos(l.flat ? { x: a.x + 1, y: a.y } : { x: a.x, y: a.y + 1 })};--len:${l.gap.length}"><i class="way"></i><span class="br b1"></span><span class="br b2"></span>${img('buoy', 'buoy')}<em class="most">1 at most</em></div>`; };
      const isleHTML = (p, i) => `<button class="isle" data-i="${i}" style="${pos(p)};--k:${i % 5}"><span class="land">${img('isle', 'l1')}${img('isledone', 'l2')}</span><b>${p.n === null ? '?' : p.n}</b><i class="ok">${icon('v')}</i></button>`;
      this.el = h(`<div class="boardwrap" style="--w:${W};--h:${H}"><div class="cols">${Array.from({ length: W }, (_, c) => `<i>${'ABCDEFG'[c]}</i>`).join('')}</div><div class="nums">${Array.from({ length: H }, (_, r) => `<i>${r + 1}</i>`).join('')}</div><div class="sea" role="group" aria-label="Island board">${links.map(linkHTML).join('')}${isl.map(isleHTML).join('')}<span class="pull"></span></div></div>`);
      this.sea = $('.sea', this.el); this.links = $$('.link', this.el); this.isles = $$('.isle', this.el); this.pull = $('.pull', this.el); this.listen(); this.paint(); shown = this;
    }
    pitch(i) { return 2 + Math.round((this.S.H - 1 - this.S.isl[i].y) * 9 / Math.max(4, this.S.H - 1)); }
    toward(i, dx, dy) { const p = this.S.isl[i]; return p.ways.find(e => { const q = this.S.isl[this.S.other(e, i)]; return Math.abs(dx) > Math.abs(dy) ? q.y === p.y && Math.sign(q.x - p.x) === Math.sign(dx) : q.x === p.x && Math.sign(q.y - p.y) === Math.sign(dy); }); }
    cellAt(e) { const r = this.sea.getBoundingClientRect(), q = r.width / this.S.W, x = (e.clientX - r.left) / q, y = (e.clientY - r.top) / q; return { x, y, cell: Math.floor(y) * this.S.W + Math.floor(x) }; }
    linkAt(e) { // the gap under the pointer. Where two gaps cross, a built bridge wins, then the direction the pointer leans
      const { x, y, cell } = this.cellAt(e), all = this.S.links.map((_, k) => k).filter(k => this.S.links[k].gap.includes(cell)); if (all.length < 2) return all[0];
      const built = all.filter(k => this.st.v[k]); if (built.length === 1) return built[0]; const flat = Math.abs(x % 1 - .5) > Math.abs(y % 1 - .5); return all.find(k => this.S.links[k].flat === flat);
    }
    listen() {
      const sea = this.sea; let from = -1, x0 = 0, y0 = 0, way, held = 0, moved = false, eaten = false;
      const stop = () => { clearTimeout(held); from = -1; this.pull.style.display = 'none'; this.links.forEach(l => l.classList.remove('aim')); };
      sea.addEventListener('pointerdown', e => {
        if (e.button) return; eaten = false; moved = false; x0 = e.clientX; y0 = e.clientY; const b = e.target.closest('.isle');
        if (b && !this.o.lock && !this.o.onIsle) { from = +b.dataset.i; way = undefined; try { sea.setPointerCapture(e.pointerId); } catch (x) { /* a made-up event in tests */ } }
        else if (!b && e.pointerType !== 'mouse') held = setTimeout(() => { const k = this.linkAt(e); if (k !== undefined) { eaten = true; this.buoy(k); } }, 450);
      });
      sea.addEventListener('pointermove', e => {
        const dx = e.clientX - x0, dy = e.clientY - y0, q = sea.clientWidth / this.S.W, far = Math.hypot(dx, dy); if (far > 12) clearTimeout(held); if (from < 0) return;
        if (far < q * .35) { if (moved) { way = undefined; this.links.forEach(l => l.classList.remove('aim')); this.pull.style.display = 'none'; } return; }
        moved = true; way = this.toward(from, dx, dy); this.links.forEach((l, k) => l.classList.toggle('aim', k === way)); const p = this.S.isl[from], flat = Math.abs(dx) > Math.abs(dy), len = Math.abs(flat ? dx : dy);
        Object.assign(this.pull.style, { display: 'block', left: (p.x + .5) * q + 'px', top: (p.y + .5) * q + 'px', width: len + 'px', transform: `rotate(${flat ? (dx > 0 ? 0 : 180) : dy > 0 ? 90 : -90}deg)` });
      });
      sea.addEventListener('pointerup', () => {
        if (from >= 0 && moved) { eaten = true; const b = this.isles[from]; if (way !== undefined) { this.pick(-1); this.hit(way); } else { A.cross(2); anim(b, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 240 }); } } stop();
      });
      sea.addEventListener('pointercancel', stop);
      sea.addEventListener('click', e => {
        if (this.o.onCell) { const k = e.target.closest('.isle'); this.o.onCell(k ? this.S.isl[+k.dataset.i].cell : this.cellAt(e).cell); return; } // Island Maker: add or remove islands
        if (eaten) { eaten = false; return; } let b = e.target.closest('.isle'); if (!b && e.detail) { const t = document.elementFromPoint(e.clientX, e.clientY); b = t && t.closest('.isle'); } // pointer capture sends the click to the sea, so look again
        if (b && this.el.contains(b)) { this.tap(+b.dataset.i); return; } const k = this.linkAt(e); if (k !== undefined) this.hit(k); else if (this.o.onWater) this.o.onWater(this.cellAt(e).cell);
      });
      sea.addEventListener('contextmenu', e => { e.preventDefault(); if (e.target.closest('.isle') || e.pointerType === 'touch') return; const k = this.linkAt(e); if (k !== undefined) this.buoy(k); }); // right-click drops a buoy
      sea.addEventListener('keydown', e => {
        const b = e.target.closest('.isle'), d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!b) return; if (e.key === 'Escape' && this.sel >= 0) { e.stopPropagation(); this.pick(-1); return; }
        if (!d) return; e.preventDefault(); const i = +b.dataset.i, w = this.toward(i, ...d); if (w === undefined) return;
        if (e.shiftKey) this.buoy(w); else if (this.sel === i) { this.hit(w); if (this.el.isConnected) { this.pick(i); this.isles[i].focus(); } } else this.isles[this.S.other(w, i)].focus();
      });
    }
    tap(i) {
      if (this.o.onIsle) { this.o.onIsle(i); return; } if (this.o.lock) { A.note(this.pitch(i)); return; } if (this.sel === i) { this.pick(-1); A.click(); return; }
      if (this.sel >= 0) { const e = this.S.isl[i].ways.find(x => this.S.other(x, i) === this.sel); if (e !== undefined) { this.hit(e); return; } } this.pick(i); A.note(this.pitch(i), .5);
    }
    pick(i) { this.sel = i; this.isles.forEach((b, k) => { b.classList.toggle('sel', k === i); b.classList.toggle('near', i >= 0 && this.S.isl[i].ways.some(e => this.S.other(e, i) === k)); }); this.links.forEach((l, e) => l.classList.toggle('from', i >= 0 && this.S.isl[i].ways.includes(e))); }
    hit(e) { // 0 → 1 → 2 → 0
      if (this.buoyMode && !this.o.onLink) { this.buoy(e); return; } if (this.o.onLink) { this.o.onLink(e); return; } if (this.o.lock) return; const l = this.S.links[e], was = this.st.v[e];
      if (!was && L.crossed(this.S, this.st, e)) { this.bounce(e); this.o.onChange && this.o.onChange(e, 'cross'); return; }
      const low = Math.min(...[l.a, l.b].map(i => this.S.isl[i].n ?? 9)), v = was === 2 || (was === 1 && low === 1 && !this.o.third) ? 0 : was + 1; this.past.push(L.copy(this.st)); this.st.m[e] = 2; this.put(e, v, was); this.o.onChange && this.o.onChange(e, v > was ? 'build' : 'remove');
    }
    put(e, v, was = this.st.v[e]) {
      const l = this.S.links[e], ends = [l.a, l.b], before = ends.map(i => L.need(this.S, this.st, i)), el = this.links[e]; this.st.v[e] = v; this.paint(); if (v === was) return; if (v < was) { A.splash(); comic('SPLASH!', el, 'wet'); return; }
      A.bridge(this.pitch(l.a), this.pitch(l.b), v === 2); anim($$('.br', el)[v - 1], [{ clipPath: l.flat ? 'inset(0 100% 0 0)' : 'inset(0 0 100% 0)' }, { clipPath: 'inset(0)' }], { duration: 260, easing: 'ease-out' }); comic(v === 2 ? 'DOUBLE!' : 'CLUNK!', el);
      ends.forEach((i, k) => { if (this.S.isl[i].n === null || before[k] <= 0 || L.need(this.S, this.st, i)) return; A.settle(this.pitch(i), .16 + k * .12); anim($('.land', this.isles[i]), [{ transform: 'none' }, { transform: 'scale(1.16,.86)' }, { transform: 'scale(.95,1.08)' }, { transform: 'none' }], { duration: 420 }); });
    }
    bounce(e) { A.oops(); this.S.links[e].cross.filter(x => this.st.v[x]).forEach(x => { const el = this.links[x]; el.classList.add('inway'); setTimeout(() => el.classList.remove('inway'), 900); }); comic('BONK!', this.links[e], 'wet'); }
    buoy(e) { if (this.o.lock || this.o.onLink || this.o.noBuoy) return; this.past.push(L.copy(this.st)); this.st.m[e] = this.st.m[e] < 2 ? 2 : this.st.v[e]; A.cross(e % 7); this.paint(); this.o.onChange && this.o.onChange(e, 'buoy'); }
    step(k) { k.put.forEach(([e, n]) => this.put(e, this.st.v[e] + n)); if (k.cap) { this.st.m[k.cap[0]] = k.cap[1]; A.cross(3); this.paint(); } }
    paint() {
      this.view = L.look(this.rows, this.st); const S = this.S, show = !this.o.lock && this.o.ways && this.o.ways();
      this.links.forEach((el, e) => { const b = this.st.v[e], m = this.st.m[e]; el.classList.toggle('v1', b === 1); el.classList.toggle('v2', b === 2); el.classList.toggle('shut', m <= b && m < 2); el.classList.toggle('max1', m === 1 && b === 0); el.classList.toggle('open', !!show && b < 2 && (this.o.making ? !L.crossed(S, this.st, e) : L.room(S, this.st, e) > 0)); });
      this.isles.forEach((b, i) => { const n = S.isl[i].n, k = L.need(S, this.st, i), ok = n !== null && !k && !(this.o.making && !n); b.classList.toggle('good', ok); b.classList.toggle('over', n !== null && k < 0); b.setAttribute('aria-label', `${C.name(this.rows, i)}, number ${n === null ? 'hidden' : n}, has ${C.bridges(L.have(S, this.st, i))}${ok ? ', done' : k < 0 ? ', too many' : ''}`); });
    }
    undo() { if (!this.past.length) return false; this.st = this.past.pop(); this.pick(-1); this.paint(); A.pop(); this.o.onChange && this.o.onChange(-1, 'undo'); return true; }
    clear() { this.past.push(L.copy(this.st)); this.st = this.o.st ? L.copy(this.o.st) : L.blank(this.rows); this.pick(-1); this.paint(); A.whoosh(); this.o.onChange && this.o.onChange(-1, 'clear'); }
    mark(isles = [], links = [], cls = 'glow') { this.unmark(cls); isles.forEach(i => this.isles[i].classList.add(cls)); links.forEach(e => this.links[e].classList.add(cls)); }
    unmark(cls = 'glow') { $$('.' + cls, this.sea).forEach(x => x.classList.remove(cls)); }
    shake(el) { anim(el, [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 280, easing: 'ease' }); }
    /* The parade starts on one island and marches over every bridge it can find, playing each island's note.
       Islands it can't reach wave from across the water. */
    async parade(start = 0) {
      const S = this.S, seen = new Set([start]), gap = calm ? 0 : Math.max(150, 330 - S.N * 9), q = this.sea.clientWidth / S.W; let wave = [start]; this.unmark('wave'); this.unmark('lit');
      const hop = (i, n) => { const b = this.isles[i]; b.classList.add('lit'); A.later(this.pitch(i), n * .05); anim($('.land', b), [{ transform: 'none' }, { transform: 'translateY(-12%) scale(1.06)' }, { transform: 'none' }], { duration: 300 }); };
      const march = (i, j, n) => { if (calm) return; const a = S.isl[i], b = S.isl[j], m = h(`<span class="marcher">${img(n % 2 ? 'poppy-joy' : 'pon-joy')}</span>`), to = p => ({ transform: `translate(${(p.x + .5) * q}px,${(p.y + .4) * q}px)` }); this.sea.append(m); m.animate([to(a), to(b)], { duration: gap, fill: 'forwards' }); setTimeout(() => m.remove(), gap + 40); };
      hop(start, 0); await sleep(gap);
      while (wave.length) { const next = []; wave.forEach(i => S.isl[i].ways.forEach(e => { const j = S.other(e, i); if (!this.st.v[e] || seen.has(j)) return; seen.add(j); next.push(j); march(i, j, next.length); })); if (!next.length) break; await sleep(gap); next.forEach(hop); wave = next; }
      const out = S.isl.map((_, i) => i).filter(i => !seen.has(i)); if (out.length) { this.mark(out, [], 'wave'); A.oops(); } await sleep(calm ? 20 : 260); return out;
    }
  }
  /* Small still picture of a board, used for rules, "two ways" and the teacher view. */
  function mini(rows, st, o = {}) {
    const S = L.shape(rows), u = 24, p = o.coords ? 16 : 3, c = i => [p + S.isl[i].x * u + u / 2, p + S.isl[i].y * u + u / 2], s = st || L.blank(rows), out = [], done = L.look(rows, s);
    S.links.forEach((l, e) => {
      const [x1, y1] = c(l.a), [x2, y2] = c(l.b), n = s.v[e], f = l.flat ? 1 : 0, t = 1 - f;
      if (o.ring === e || (o.rings || []).includes(e)) out.push(`<rect x="${x1 - 5 + f * 14}" y="${y1 - 5 + t * 14}" width="${x2 - x1 + 10 - f * 28}" height="${y2 - y1 + 10 - t * 28}" rx="5" fill="#fff3b0" stroke="#e8304a" stroke-width="2"/>`);
      (n === 1 ? [0] : n === 2 ? [-3, 3] : []).forEach(d => out.push(`<line x1="${x1 + t * d}" y1="${y1 + f * d}" x2="${x2 + t * d}" y2="${y2 + f * d}" stroke="#8a4b1c" stroke-width="3.4"/>`));
    });
    S.isl.forEach((q, i) => { const [x, y] = c(i), far = (o.out || []).includes(i), ok = st && q.n !== null && !done.short.includes(i) && !done.over.includes(i); out.push(`<circle cx="${x}" cy="${y}" r="10.2" fill="${far ? '#ffc2cf' : ok ? '#b9f2a8' : '#fff6dc'}" stroke="${o.isle === i ? '#e8304a' : '#1d3557'}" stroke-width="${o.isle === i ? 2.8 : 1.6}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#14284a">${q.n === null ? '?' : q.n}</text>`); });
    if (o.coords) { for (let k = 0; k < S.W; k++) out.push(`<text x="${p + k * u + 12}" y="12" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14507a">${'ABCDEFG'[k]}</text>`); for (let r = 0; r < S.H; r++) out.push(`<text x="7" y="${p + r * u + 16}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#14507a">${r + 1}</text>`); }
    const text = C.answerText(rows, s.v); return `<svg class="mini" viewBox="0 0 ${p + S.W * u + 3} ${p + S.H * u + 3}" role="img" aria-label="${text ? 'Bridges: ' + text : 'Islands with no bridges yet'}"><rect x="${p - 2}" y="${p - 2}" width="${S.W * u + 4}" height="${S.H * u + 4}" rx="9" fill="#bfe9f6"/>${out.join('')}</svg>`;
  }

  /* ---------- confetti ---------- */
  const cv = $('#confetti'), cx = cv.getContext('2d'); let bits = [], raf = 0; const sweepUp = () => { bits = []; };
  function confetti(n = 80, x = innerWidth / 2, y = innerHeight * .4) { if (calm) return; cv.width = innerWidth; cv.height = innerHeight; const col = ['#FFD23F', '#FF5A6E', '#2FB5D8', '#FFFFFF', '#63D06A', '#A35DF0']; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 4 + Math.random() * 10; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: 7 + Math.random() * 8, c: col[i % 6], s: i % 3, t: a, l: 90 + Math.random() * 50 }); } if (!raf) raf = requestAnimationFrame(step); }
  function step() {
    cx.clearRect(0, 0, cv.width, cv.height); bits = bits.filter(b => b.l-- > 0); bits.forEach(b => { b.vy += .22; b.vx *= .98; b.x += b.vx; b.y += b.vy; b.t += .12; cx.save(); cx.globalAlpha = Math.min(1, b.l / 30); cx.translate(b.x, b.y); cx.rotate(b.t); cx.fillStyle = b.c; cx.strokeStyle = '#14284a'; cx.lineWidth = 1.5; cx.beginPath(); if (b.s) cx.rect(-b.r / 2, -b.r / 3, b.r, b.r * .66); else cx.arc(0, 0, b.r / 2, 0, 6.3); cx.fill(); cx.stroke(); cx.restore(); });
    raf = bits.length ? requestAnimationFrame(step) : (cx.clearRect(0, 0, cv.width, cv.height), 0);
  }

  window.UI = { $, $$, h, esc, sleep, anim, img, icon, art, S, save, reset, alive, newRun, screen, scene, progress, stars, sayHTML, say, talk, mood, coach, comic, Board, mini, confetti, sweepUp, calm, stage };
})();
