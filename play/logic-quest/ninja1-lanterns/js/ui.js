/* Shared UI: pictures, saved state, Kage the coach, the lantern board, small board pictures, confetti. */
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
    book: '<path d="M4 5.500C7 4 10 4.500 12 6c2-1.500 5-2 8-.5v13c-3-1.500-6-1-8 .5-2-1.500-5-2-8-.5z" fill="currentColor"/><path d="M12 6v13" stroke="#fff" stroke-width="1.600"/>'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- pictures load before play starts and stay in memory ---------- */
  const art = (() => {
    const names = [...['happy', 'talk', 'closed', 'joy', 'think', 'no'].map(m => 'kage-' + m), 'lantern', 'lanternoff', 'moa-happy', 'moa-joy', 'moa-think', 'shade-still', 'shade-joy', 'fan', 'scroll', 'star', 'house', 'drum', 'tower', 'mallet'], kept = [], subs = new Set(), tall = innerWidth / innerHeight <= .8 ? '-tall' : ''; let got = 0;
    const load = (n, again) => new Promise(r => { const i = new Image(); kept.push(i); i.decoding = 'sync'; i.onload = r; i.onerror = () => again ? r() : setTimeout(() => load(n, true).then(r), 600); i.src = `img/${n}.webp`; });
    const all = Promise.all(names.map(n => load(n).then(() => { got++; subs.forEach(f => f(got / names.length)); }))).then(() => { ['town-lit', 'town-festival'].forEach(n => load(n + tall)); });
    return { names, done: () => got >= names.length, ready: f => { subs.add(f); f(got / names.length); return Promise.race([all, sleep(12000)]).then(() => subs.delete(f)); } };
  })();
  const late = el => $$('img', el).forEach(i => { if (i.complete && i.naturalWidth) return; i.classList.add('late'); i.onload = i.onerror = () => i.classList.remove('late'); });

  /* ---------- saved progress ---------- */
  const KEY = 'lq-ninja1', fresh = () => ({ name: '', stars: 0, done: {}, pos: {}, best: {}, log: [], review: [], slips: {}, moves: {}, seed: 1, timeMs: 0, streak: 0, days: { n: 0, last: '', shield: 1 }, auto: false });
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

  /* ---------- Kage, the coach ---------- */
  const sayHTML = '<section class="say"><button class="glim" aria-label="Kage, your guide">' + img('kage-happy') + '</button><div class="bubble" aria-live="polite"><p class="words"></p><button class="round small" data-replay aria-label="Hear it again" title="Hear it again">' + icon('sound') + '</button></div></section>';
  const face = m => $$('.glim img').forEach(i => { i.src = `img/kage-${m}.webp`; });
  function mood(m) { coach.mood = m; face(m); const g = $('.glim img'); if (m === 'joy') anim(g, [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-7deg) scale(1.06,.96)' }, { transform: 'translateY(0) rotate(7deg) scale(.96,1.05)' }, { transform: 'none' }], { duration: 620 }); if (m === 'no') anim(g, [{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }]); }
  function talk(text, o = {}) {
    clearInterval(coach.timer); let open = false; const spans = o.box ? $$('[data-at]', o.box) : []; spans.forEach(x => x.classList.remove('on')); coach.timer = setInterval(() => { open = !open; face(open ? 'talk' : 'closed'); }, 150);
    const spoken = text.replace(/\b([A-J])(\d+)\b/g, '$1 $2'), map = []; for (let i = 0, j = 0; j < spoken.length; j++) { map[j] = i; if (spoken[j] === text[i]) i++; } // "C4" is read as "C 4"
    return new Promise(res => A.speak(spoken, { rate: o.rate, word: at => { let cur = null; spans.forEach(s => { s.classList.remove('on'); if (+s.dataset.at <= (map[at] ?? at)) cur = s; }); if (cur) cur.classList.add('on'); }, end: () => { clearInterval(coach.timer); spans.forEach(s => s.classList.remove('on')); face(coach.mood); res(); } }));
  }
  const pills = text => { let at = 0; return text.split(' ').map(w => { const s = `<span class="w" data-at="${at}">${esc(w)}</span>`; at += w.length + 1; return s; }).join(' '); };
  function say(text, m = 'happy', o = {}) {
    const box = $('.say .words'); if (!box) return Promise.resolve(); coach.text = text; box.innerHTML = pills(text); box.classList.toggle('long', text.length > 110); mood(m);
    const b = $('.say .bubble'); b.classList.toggle('kind', m === 'no' || m === 'think'); b.classList.toggle('yay', m === 'joy'); anim(b, [{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 260 }); return o.quiet ? Promise.resolve() : talk(text, { box });
  }
  document.addEventListener('click', e => {
    const w = e.target.closest('.words .w'); if (w) { A.tap(+w.dataset.at % 6); w.classList.add('on'); A.speak(w.textContent.replace(/[^\w' -]/g, ''), { rate: .8, end: () => w.classList.remove('on') }); clearInterval(coach.timer); face(coach.mood); return; }
    if (e.target.closest('[data-replay]')) { A.click(); talk(coach.text, { box: $('.say .words') }); return; }
    if (e.target.closest('.glim')) { A.whoosh(); mood('joy'); setTimeout(() => mood('happy'), 900); }
  });

  /* ---------- the lantern board ---------- */
  class Board {
    constructor(rows, o = {}) {
      this.rows = rows; this.o = o; this.S = L.shape(rows); this.st = o.st ? o.st.slice() : L.blank(rows); this.past = []; this.clashes = 0; const { W, H, N } = this.S;
      this.el = h(`<div class="boardwrap"><div class="board" style="--n:${W}" role="group" aria-label="Lantern board"><i class="co"></i>${Array.from({ length: W }, (_, c) => `<i class="co">${'ABCDEFGHIJ'[c]}</i>`).join('')}${Array.from({ length: H }, (_, r) => `<i class="co">${r + 1}</i>` + Array.from({ length: W }, (_, c) => { const i = r * W + c, ch = rows[r][c]; return ch === '.' ? `<button class="sq" data-i="${i}"><span class="lamp">${img('lantern')}</span><span class="dot"></span></button>` : `<div class="wall" data-i="${i}" role="img" aria-label="${C.name(rows, i)}: ${ch === '#' ? 'wall' : ch === '?' ? 'wall with a hidden number' : 'number wall ' + ch}">${ch === '#' ? '' : `<b>${ch}</b>`}</div>`; }).join('')).join('')}</div></div>`);
      this.cells = Array.from({ length: N }, (_, i) => $(`[data-i="${i}"]`, this.el)); let press = 0, held = false;
      this.el.addEventListener('click', e => { const b = e.target.closest('.sq'); if (held) { held = false; return; } if (b) this.hit(+b.dataset.i); else { const w = e.target.closest('.wall'); if (w && o.onWall) o.onWall(+w.dataset.i); } });
      this.el.addEventListener('contextmenu', e => { e.preventDefault(); const b = e.target.closest('.sq'); if (b && !held) this.dotAt(+b.dataset.i); }); // right-click marks a dot
      this.el.addEventListener('pointerdown', e => { held = false; const b = e.target.closest('.sq'); if (b && e.pointerType !== 'mouse') press = setTimeout(() => { held = true; this.dotAt(+b.dataset.i); }, 420); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => this.el.addEventListener(k, () => clearTimeout(press)));
      this.el.addEventListener('keydown', e => { const b = e.target.closest('.sq'), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -W, ArrowDown: W }[e.key]; if (!b) return; if (/^[.x]$/i.test(e.key)) { this.dotAt(+b.dataset.i); return; } if (!d) return; e.preventDefault(); for (let k = +b.dataset.i + d; k >= 0 && k < N && (Math.abs(d) > 1 || Math.floor(k / W) === Math.floor(+b.dataset.i / W)); k += d) if (this.S.open[k]) { this.cells[k].focus(); break; } });
      this.paint();
    }
    pitch(i) { return 4 + Math.round((this.S.H - 1 - Math.floor(i / this.S.W)) * 9 / Math.max(5, this.S.H - 1)); }
    paint(from) {
      const v = this.view = L.look(this.rows, this.st), near = from >= 0 ? new Map(L.beam(this.rows, from)) : new Map(), red = new Set(), { W, see } = this.S;
      if (!this.o.friendly) v.clash.forEach(a => v.clash.forEach(b => { if (a < b && see[a].includes(b)) { const d = Math.floor(a / W) === Math.floor(b / W) ? 1 : W; for (let k = a; k <= b; k += d) red.add(k); } }));
      this.cells.forEach((b, i) => {
        if (this.S.open[i]) { const lit = v.L[i] > 0, s = this.st[i]; b.style.setProperty('--d', (near.get(i) || 0) * 55 + 'ms'); b.classList.toggle('lit', lit); b.classList.toggle('lamped', s === 1); b.classList.toggle('dotted', s === -1); b.classList.toggle('clash', red.has(i)); b.setAttribute('aria-label', `${C.name(this.rows, i)}: ${s === 1 ? 'lantern' + (red.has(i) ? ', clashing' : '') : (lit ? 'lit' : 'dark') + (s === -1 ? ', dotted' : '')}`); } else if (this.S.num[i] >= 0) { b.classList.toggle('over', v.over.includes(i)); b.classList.toggle('good', !v.over.includes(i) && !v.short.includes(i)); }
      });
    }
    put(i, x) { this.st[i] = x; this.paint(x === 1 ? i : -1); if (x === 1) { A.note(this.pitch(i)); anim($('.lamp', this.cells[i]), [{ transform: 'scale(.2)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 340 }); } else if (x === -1) A.cross(i % 7); else A.pop(); }
    hit(i) {
      if (this.o.onTap) { this.o.onTap(i); return; } if (this.o.locked) return; const s = this.st[i], used = this.st.filter(x => x === 1).length;
      if (s !== 1 && this.o.limit && used >= this.o.limit && s === 0) { A.oops(); this.o.onLimit && this.o.onLimit(); return; }
      this.past.push(this.st.slice()); this.put(i, s === 0 ? 1 : s === 1 ? (this.o.noDots ? 0 : -1) : 0); this.after(i);
    }
    dotAt(i) { if (this.o.locked || this.o.onTap || this.o.noDots) return; this.past.push(this.st.slice()); this.put(i, this.st[i] === -1 ? 0 : -1); this.after(i); }
    after(i) {
      const hitNow = this.st[i] === 1 && this.view.clash.includes(i) && !this.o.friendly; if (hitNow) { this.clashes++; A.oops(); }
      if (this.o.auto && this.o.auto() && this.st[i] === 1 && !hitNow) { let k = 0; this.S.walls.forEach(w => { if (!this.S.side[w].includes(i) || this.view.over.includes(w) || this.view.short.includes(w)) return; this.S.side[w].forEach(j => { if (this.st[j] === 0 && !this.view.L[j]) { this.st[j] = -1; k++; } }); }); if (k) this.paint(); }
      this.o.onChange && this.o.onChange(i, hitNow);
    }
    undo() { if (!this.past.length) return false; this.st = this.past.pop(); this.paint(); A.pop(); this.o.onChange && this.o.onChange(-1, false); return true; }
    clear() { this.past.push(this.st.slice()); this.st = this.o.st ? this.o.st.slice() : L.blank(this.rows); this.paint(); A.whoosh(); this.o.onChange && this.o.onChange(-1, false); }
    mark(list, cls = 'glow') { this.unmark(cls); list.forEach(i => this.cells[i] && this.cells[i].classList.add(cls)); }
    unmark(cls = 'glow') { $$('.' + cls, this.el).forEach(x => x.classList.remove(cls)); }
    shake(i) { anim(this.cells[i], [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 280, easing: 'ease' }); }
    sweep() { // the finished board plays like a music box: columns are time, height is pitch
      const { W } = this.S, gap = 110; this.st.forEach((s, i) => { if (s === 1) { A.later(this.pitch(i), i % W * gap / 1000); setTimeout(() => anim($('.lamp', this.cells[i]), [{ transform: 'none' }, { transform: 'translateY(-22%) scale(1.15)' }, { transform: 'none' }], { duration: 380 }), i % W * gap); } }); return sleep(calm ? 60 : W * gap + 350);
    }
  }
  /* Small still picture of a board, used for examples, "two ways" and the teacher view. */
  function mini(rows, st, o = {}) {
    const S = L.shape(rows), v = L.lit(rows, st), u = 20, p = o.coords ? 16 : 2, out = []; for (let i = 0; i < S.N; i++) {
      const x = p + i % S.W * u, y = p + Math.floor(i / S.W) * u, ch = rows[Math.floor(i / S.W)][i % S.W], wall = ch !== '.'; out.push(`<rect x="${x + .7}" y="${y + .7}" width="${u - 1.4}" height="${u - 1.4}" rx="4" fill="${wall ? '#352c5c' : v[i] ? '#ffd98a' : '#8d93c9'}"${o.ring === i ? ' stroke="#ff4b3e" stroke-width="2.6"' : ''}/>`);
      if (wall && ch !== '#') out.push(`<text x="${x + u / 2}" y="${y + 14.6}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${ch}</text>`); if (st[i] === 1) out.push(`<image href="img/lantern.webp" x="${x - 2.5}" y="${y - 2.5}" width="25" height="25"/>`);
    }
    if (o.coords) { for (let c = 0; c < S.W; c++) out.push(`<text x="${p + c * u + 10}" y="12" text-anchor="middle" font-size="10" font-weight="700" fill="#4a3f7a">${'ABCDEFGHIJ'[c]}</text>`); for (let r = 0; r < S.H; r++) out.push(`<text x="7" y="${p + r * u + 14}" text-anchor="middle" font-size="10" font-weight="700" fill="#4a3f7a">${r + 1}</text>`); }
    return `<svg class="mini" viewBox="0 0 ${p + S.W * u + 2} ${p + S.H * u + 2}" role="img" aria-label="Lanterns at ${C.names(rows, S.cells.filter(i => st[i] === 1)) || 'no squares'}">${out.join('')}</svg>`;
  }

  /* ---------- sparks ---------- */
  const cv = $('#confetti'), cx = cv.getContext('2d'); let bits = [], raf = 0; const sweepUp = () => { bits = []; };
  function confetti(n = 80, x = innerWidth / 2, y = innerHeight * .4) { if (calm) return; cv.width = innerWidth; cv.height = innerHeight; const col = ['#FFD23F', '#FF8A3D', '#FF6F6F', '#FFF3C4', '#C7A6FF', '#8FD3FF']; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 3 + Math.random() * 8; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, r: 3 + Math.random() * 6, c: col[i % 6], l: 80 + Math.random() * 45 }); } if (!raf) raf = requestAnimationFrame(step); }
  function step() { cx.clearRect(0, 0, cv.width, cv.height); bits = bits.filter(b => b.l-- > 0); bits.forEach(b => { b.vy += .06; b.vx *= .98; b.vy *= .985; b.x += b.vx; b.y += b.vy; cx.globalAlpha = Math.min(1, b.l / 35); cx.fillStyle = b.c; cx.shadowColor = b.c; cx.shadowBlur = 12; cx.beginPath(); cx.arc(b.x, b.y, b.r * Math.max(0, Math.min(1, b.l / 60)), 0, 6.3); cx.fill(); }); raf = bits.length ? requestAnimationFrame(step) : (cx.clearRect(0, 0, cv.width, cv.height), 0); }

  window.UI = { $, $$, h, esc, sleep, anim, img, icon, art, S, save, reset, alive, newRun, screen, scene, progress, stars, sayHTML, say, talk, mood, coach, Board, mini, confetti, sweepUp, calm, stage };
})();
