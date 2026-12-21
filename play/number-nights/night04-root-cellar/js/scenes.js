/* Root Cellar — the lantern-lit chamber (SVG, hand-inked lines).
   run({c:'bed'|'crops'|'line'|'zoom'|'wheel'|'tilt'|'fold'|'strings'|'big', …}) → Promise */
(function () {
  'use strict';
  const { range, flr, divide, rootDigits } = window.RC;
  const K = '#2A0B26', RED = '#E5263F', PINK = '#FF6A8E', ORG = '#FF8A3D', GRN = '#3DAA4B', LEAF = '#BFEBA6', BLU = '#1C7FD6', SUN = '#FFCB2E', TAU = Math.PI * 2;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const f1 = x => Math.round(x * 10) / 10;

  /* a pen line with a little wobble, the same wobble every time */
  function ink(x1, y1, x2, y2, seed = 1, w = 1.6) { const j = k => (rnd(seed * 7 + k) - .5) * 2 * w; return `M${f1(x1 + j(1))} ${f1(y1 + j(2))}C${f1(lerp(x1, x2, .33) + j(3))} ${f1(lerp(y1, y2, .33) + j(4))} ${f1(lerp(x1, x2, .66) + j(5))} ${f1(lerp(y1, y2, .66) + j(6))} ${f1(x2 + j(7))} ${f1(y2 + j(8))}`; }
  const poly = (pts, seed = 1) => pts.map((p, i) => { const q = pts[(i + 1) % pts.length], s = ink(p[0], p[1], q[0], q[1], seed + i * 3); return i ? s.replace(/^M[^C]+/, '') : s; }).join('') + 'Z';
  const txt = (x, y, t, size, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(size)}" text-anchor="${o.a || 'middle'}" dominant-baseline="central" fill="${o.f || K}" class="${o.b ? 'tb' : 'td'}" ${o.o !== undefined ? `opacity="${o.o}"` : ''}>${t}</text>`;
  const sign = (x, y, t, size, fill = SUN) => { const w = Math.max(size * 1.5, String(t).length * size * .56 + size * .8), h = size * 1.5; return `<path d="${poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2 + 2], [x + w / 2 - 2, y + h / 2], [x - w / 2 + 2, y + h / 2]], Math.round(x + y))}" fill="${fill}" stroke="${K}" stroke-width="3.5"/>${txt(x, y + size * .04, t, size)}`; };

  /* vegetables, drawn in a 40 × 40 box */
  const VEG = {
    carrot: `<path d="M20 12C17 4 12 3 9 4M20 12C20 4 21 2 22 1M20 12C23 5 28 4 31 5" stroke="${GRN}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M11 13C14 9 27 9 29 13C29 22 24 33 20 38C16 33 11 22 11 13Z" fill="#FF7A1A" stroke="${K}" stroke-width="2.8"/><path d="M12 19h6M28 23h-5M16 28h4" stroke="${K}" stroke-width="2" stroke-linecap="round"/>`,
    beet: `<path d="M20 14C16 6 11 5 8 7M20 14C20 6 21 3 22 2M20 14C24 6 29 5 32 7" stroke="${GRN}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 12C31 11 34 20 30 26C27 30 22 31 20 38C18 31 13 30 10 26C6 20 9 11 20 12Z" fill="#C61E66" stroke="${K}" stroke-width="2.8"/><path d="M13 19q2-4 6-4" stroke="#FF9CC0" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    radish: `<path d="M20 13C17 5 13 4 10 6M20 13C22 5 27 3 30 6" stroke="${GRN}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M20 12C30 12 31 22 27 27C25 30 21 31 20 38C19 31 15 30 13 27C9 22 10 12 20 12Z" fill="#FF4F7B" stroke="${K}" stroke-width="2.8"/><path d="M13.5 27C17 25 23 25 26.5 27C25 30 21 31 20 36C19 31 15 30 13.5 27Z" fill="#fff"/>`,
    onion: `<path d="M20 12C19 7 17 4 15 2M20 12C21 7 24 5 26 3" stroke="${GRN}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M20 9C22 14 33 16 33 25C33 32 27 35 20 35C13 35 7 32 7 25C7 16 18 14 20 9Z" fill="#FFC21F" stroke="${K}" stroke-width="2.8"/><path d="M20 14C15 19 14 27 17 33M20 14C25 19 26 27 23 33" stroke="${K}" stroke-width="1.8" fill="none"/>`,
    leek: `<path d="M20 18C12 13 9 6 10 2C15 5 18 9 20 14C22 9 25 5 30 2C31 6 28 13 20 18Z" fill="${GRN}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><path d="M15 15C18 18 22 18 25 15L24 34Q20 38 16 34Z" fill="#F4FFE3" stroke="${K}" stroke-width="2.8"/>`,
    potato: `<path d="M9 16C13 6 28 8 32 17C36 27 27 35 19 34C9 33 5 25 9 16Z" fill="#C98A4B" stroke="${K}" stroke-width="2.8"/><path d="M15 17h.1M25 16h.1M21 25h.1M14 27h.1" stroke="${K}" stroke-width="3.6" stroke-linecap="round"/>`
  };
  const KINDS = Object.keys(VEG);
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${KINDS.map(k => `<symbol id="veg-${k}" viewBox="0 0 40 40">${VEG[k]}</symbol>`).join('')}</defs></svg>`;
  const veg = (k, x, y, s, rot = 0, extra = '') => `<use href="#veg-${k}" x="${f1(x - s / 2)}" y="${f1(y - s / 2)}" width="${f1(s)}" height="${f1(s)}" ${rot ? `transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})"` : ''} ${extra}/>`;

  class Chamber {
    constructor(crop) {
      if (!document.getElementById('veg-carrot')) document.body.insertAdjacentHTML('beforeend', defs);
      this.el = document.createElement('div'); this.el.className = 'chamber'; this.el.innerHTML = '<svg class="cv" role="img"></svg>'; this.svg = this.el.firstChild;
      this.crop = crop || 'carrot'; this.s = { c: 'none' }; this.tok = 0; this.W = 300; this.H = 200; this.onTick = () => {};
      new ResizeObserver(() => { this.W = this.svg.clientWidth || 300; this.H = this.svg.clientHeight || 200; this.draw(); }).observe(this.svg);
      this.svg.addEventListener('pointerdown', e => this.down(e)); this.svg.addEventListener('pointermove', e => this.move(e)); ['pointerup', 'pointercancel'].forEach(k => this.svg.addEventListener(k, () => { if (this.drag) { this.drag = false; this.svg.classList.remove('grab'); this.onDrop && this.onDrop(this.value()); } }));
    }
    mount(slot) { if (this.el.parentNode !== slot) slot.append(this.el); this.W = this.svg.clientWidth || this.W; this.H = this.svg.clientHeight || this.H; this.draw(); return this; }
    /* frame loop that still finishes if the tab is hidden */
    anim(ms, fn) {
      const k = this.tok; if (still()) ms = 1;
      return new Promise(ok => { const t0 = performance.now(); let done = false; const step = () => { if (done) return; if (k !== this.tok) { done = true; return ok(false); } const t = Math.min(1, (performance.now() - t0) / ms); fn(t); this.draw(); if (t >= 1) { done = true; return ok(true); } requestAnimationFrame(step); clearTimeout(this.tm); this.tm = setTimeout(step, 120); }; step(); });
    }
    wait(ms) { const k = this.tok; return new Promise(ok => setTimeout(() => ok(k === this.tok), still() ? Math.min(ms, 80) : ms)); }
    stop() { this.tok++; this.drag = false; }

    async run(cmd) {
      if (!cmd) return; const old = this.s, n = this.tok = this.tok + 1; this.drag = false; this.say(cmd); const c = cmd.c;
      if (c === 'bed') { const from = old.c === 'bed' ? old.side : Math.max(.3, cmd.side - 1), M0 = old.c === 'bed' ? old.M : cmd.M; this.s = { ...cmd, side: from, M: M0 }; let last = Math.floor(from); return this.anim(420, t => { this.s.side = lerp(from, cmd.side, ease(t)); this.s.M = lerp(M0, cmd.M, ease(t)); const k = Math.floor(this.s.side + 1e-6); if (k > last) { last = k; this.onTick('grow', k); } }).then(ok => { if (ok) { this.s.side = cmd.side; this.s.M = cmd.M; } this.draw(); }); }
      if (c === 'crops') { const was = old.c === 'crops' && old.n === cmd.n ? old.t : 0; this.s = { ...cmd, t: was }; const to = cmd.square ? 1 : 0; if (was === to) { this.s.pop = 0; return this.anim(500, t => { this.s.pop = 1 - t; }); } this.onTick('rustle', cmd.n); return this.anim(900, t => { this.s.t = lerp(was, to, t); }); }
      if (c === 'line') { const same = old.c === 'line' && old.min === cmd.min && old.max === cmd.max; this.s = { flag: same && cmd.drag ? old.flag : undefined, ...cmd }; if (cmd.flag === undefined && same && old.flag !== undefined && cmd.drag) this.s.flag = old.flag; if (cmd.drag && this.s.flag === undefined) this.s.flag = (cmd.min + cmd.max) / 2; this.s.t = 0; if (cmd.root) this.onTick('slide', 1); return this.anim(cmd.root ? 1100 : 300, t => { this.s.t = ease(t); }); }
      if (c === 'wheel') { const d = divide(cmd.a, cmd.b), total = d.pre.length + d.loop.length; this.s = { ...cmd, d, k: 0 }; const ms = Math.min(520, 4200 / total); for (let k = 0; k < total; k++) { if (!await this.anim(ms, t => { this.s.k = k + ease(t); })) return; this.onTick('step', (d.pre.concat(d.loop))[k], k); } this.s.k = total; this.s.end = true; this.draw(); this.onTick(d.loop.length ? 'loop' : 'stop'); return; }
      if (c === 'tilt') { const A = old.c === 'tilt' ? [old.a, old.b] : [1, 0]; this.s = { ...cmd, a: A[0], b: A[1], boxT: 0 }; await this.anim(480, t => { const e = back(t); this.s.a = lerp(A[0], cmd.a, e); this.s.b = lerp(A[1], cmd.b, e); }); if (n !== this.tok) return; this.s.a = cmd.a; this.s.b = cmd.b; if (cmd.box) await this.anim(500, t => { this.s.boxT = ease(t); }); this.draw(); return; }
      if (c === 'fold') { this.s = { c, p: [0, 0, 0, 0], done: 0 }; this.draw(); return; }
      if (c === 'strings') { this.s = { c, v: [0, 0, 0] }; this.draw(); if (cmd.play) for (const i of [0, 1, 2]) { await this.wait(i ? 650 : 250); if (n !== this.tok) return; this.pluck(i); } return; }
      if (c === 'zoom') { this.s = { tested: {}, ...cmd, z: 0 }; this.draw(); return; }
      this.s = { ...cmd, grow: 0 }; return this.anim(340, t => { this.s.grow = back(t); });
    }
    say(c) {
      const t = { bed: `A square bed ${f1(c.side)} wide`, crops: `${c.n} crops` + (c.square ? ' arranged in the biggest square' : ' in a heap'), line: `Number line from ${c.min} to ${c.max}` + (c.root ? `, with the root of ${c.root} marked` : ''), wheel: `${c.a} divided by ${c.b}, remainders going round a wheel`, tilt: `Square bed on pegs, ${c.a} across and ${c.b} up`, fold: 'Two small squares, each cut into two triangles', strings: 'Three strings: one, root two, and two', zoom: `Number line zoomed in near ${c.lo}`, big: c.t }[c.c];
      this.svg.setAttribute('aria-label', t || '');
    }
    draw() {
      const f = this['d_' + this.s.c]; this.svg.setAttribute('viewBox', `0 0 ${this.W} ${this.H}`); this.svg.innerHTML = f ? f.call(this, this.s, this.W, this.H) : '';
    }
    value() { const s = this.s; return s.c === 'line' ? s.flag : s.c === 'tilt' ? [s.a, s.b] : s.side; }

    /* ---------- dragging ---------- */
    at(e) { const b = this.svg.getBoundingClientRect(); return [(e.clientX - b.left) * this.W / b.width, (e.clientY - b.top) * this.H / b.height]; }
    down(e) {
      const s = this.s, [x, y] = this.at(e), key = e.target.closest('[data-k]');
      if (s.c === 'strings') { const i = range(0, 2).find(j => Math.abs(y - this.H * (.26 + .25 * j)) < this.H * .12); if (i !== undefined) this.pluck(i); return; }
      if (key && this.onKey) return this.onKey(+key.dataset.k);
      if ((s.c === 'bed' && s.handle) || (s.c === 'line' && s.drag) || (s.c === 'tilt' && s.drag)) { this.tok++; this.drag = true; this.svg.setPointerCapture(e.pointerId); this.svg.classList.add('grab'); this.move(e); }
    }
    move(e) {
      if (!this.drag) return; const s = this.s, [x, y] = this.at(e), G = this.G; let v;
      if (s.c === 'bed') { v = Math.max(1, Math.min(s.M, Math.max((x - G.x) / G.u, (G.y - y) / G.u))); v = s.step ? Math.round(v / s.step) * s.step : Math.round(v); v = f1(v); if (v !== s.side) { s.side = v; this.draw(); this.onDrag && this.onDrag(v); } }
      else if (s.c === 'line') { const st = s.fine ? .01 : .1; v = Math.max(s.min, Math.min(s.max, s.min + (x - G.x) / G.u)); v = Math.round(v / st) * st; if (Math.abs(v - s.flag) > 1e-6) { s.flag = Math.round(v * 100) / 100; this.draw(); this.onDrag && this.onDrag(s.flag); } }
      else if (s.c === 'tilt') { const a = Math.max(0, Math.min(4, Math.round((x - G.x) / G.u - 3))), b = Math.max(0, Math.min(3, Math.round((G.y - y) / G.u))); if ((a || b) && (a !== s.a || b !== s.b)) { s.a = a; s.b = b; this.draw(); this.onDrag && this.onDrag([a, b]); } }
    }
    pluck(i) { const s = this.s; this.onTick('string', i); const k = this.tok, t0 = performance.now(), go = () => { if (this.s !== s || k !== this.tok) return; const t = (performance.now() - t0) / 1000; s.v[i] = still() ? 0 : Math.exp(-t * 2.2) * Math.sin(t * (46 + i * 22)); this.draw(); if (t < 2) requestAnimationFrame(go); else { s.v[i] = 0; this.draw(); } }; go(); }

    /* ---------- pictures ---------- */
    d_big(s, W, H) {
      const w = String(s.t).split(' '), m = Math.ceil(w.length / 2), long = String(s.t).length * .5 * H * .4 > W * .9 && w.length > 2, lines = long ? [w.slice(0, m).join(' '), w.slice(m).join(' ')] : [String(s.t)];
      const z = Math.min(H * (long ? .34 : .5), W * .9 / (Math.max(...lines.map(l => l.length)) * .5), 260) * Math.max(.1, s.grow === undefined ? 1 : s.grow);
      return lines.map((l, i) => txt(W / 2, H / 2 + (i - (lines.length - 1) / 2) * z * 1.05, l, z)).join('');
    }

    d_bed(s, W, H) {
      const M = s.M, g = Math.max(.85, Math.min(1.7, H / 400)), z = 26 * g, wide = W > H * 1.5, u = Math.min((H - z * 1.6 - 22) / M, (W - (wide ? 190 * g : z * 1.7 + 28)) / M), x = (W - M * u) / 2 + (wide ? -20 : z * .7), y = H - z * 1.55, k = Math.floor(s.side + 1e-6), fr = s.side - k, S = s.side * u; this.G = { x, y, u }; let o = '';
      for (let i = 0; i <= M; i++) o += `<path d="${ink(x + i * u, y, x + i * u, y - M * u, i, 1)}${ink(x, y - i * u, x + M * u, y - i * u, i + 40, 1)}" class="grid"/>`;
      if (s.old) o += `<path d="${poly([[x, y], [x + s.old * u, y], [x + s.old * u, y - s.old * u], [x, y - s.old * u]], 3)}" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="7 6"/>`;
      o += `<path d="${poly([[x, y], [x + S, y], [x + S, y - S], [x, y - S]], 5)}" fill="${LEAF}"/>`; if (fr > .02) o += `<path d="M${x + k * u} ${y}V${y - k * u}H${x}V${y - S}H${x + S}V${y}Z" fill="${SUN}" opacity=".75"/>`;
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) o += veg(this.crop, x + (i + .5) * u, y - (j + .5) * u, u * .84, (rnd(i * 9 + j) - .5) * 16);
      if (u > 12) for (let i = 1; i <= k; i++) o += `<path d="${ink(x + i * u, y, x + i * u, y - S, i)}${ink(x, y - i * u, x + S, y - i * u, i + 9)}" stroke="${K}" stroke-width="1.2" opacity=".35" fill="none"/>`;
      o += `<path d="${poly([[x, y], [x + S, y], [x + S, y - S], [x, y - S]], 5)}" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
      const lab = f1(s.side); o += txt(x + S / 2, y + z * .85, lab, z) + txt(x - z * .85, y - S / 2, lab, z);
      if (wide) { const A = Math.round(s.side * s.side * 100) / 100; o += sign(x + M * u + Math.min(90, (W - x - M * u) / 2), y - M * u / 2, A, Math.min(44, H * .14)) + txt(x + M * u + Math.min(90, (W - x - M * u) / 2), y - M * u / 2 - Math.min(52, H * .18), 'area', 20, { b: 1 }); }
      if (s.handle) o += `<circle cx="${x + S}" cy="${y - S}" r="${32 * g}" fill="${PINK}" opacity=".25"/><circle cx="${x + S}" cy="${y - S}" r="${20 * g}" fill="${PINK}" stroke="${K}" stroke-width="4"/><path d="M${x + S - 7} ${y - S + 7}l14-14m-9 0h9v9" stroke="${K}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      return o;
    }
    d_crops(s, W, H) {
      const n = s.n, k = flr(n), left = n - k * k, extra = left ? Math.ceil(left / k) + .8 : 0, u = Math.min((H - 44) / k, (W - 40) / (k + extra), H * .34), x0 = (W - (k + extra) * u) / 2, y0 = (H + k * u) / 2 + 4; let o = '';
      const box = Math.max(0, (s.t - .7) / .3); if (box) o += `<path d="${poly([[x0, y0], [x0 + k * u, y0], [x0 + k * u, y0 - k * u], [x0, y0 - k * u]], 5)}" fill="${LEAF}" stroke="${K}" stroke-width="5" opacity="${f1(box)}"/>`;
      const hs = Math.min(H * .2, Math.sqrt(W * .8 * H * .62 / n)), cols = Math.max(1, Math.floor(W * .84 / hs));
      for (let i = 0; i < n; i++) {
        const rows = Math.ceil(n / cols), r = Math.floor(i / cols), inR = Math.min(cols, n - r * cols), hx = W / 2 + ((i % cols) - (inR - 1) / 2) * hs + (rnd(i) - .5) * hs * .6, hy = H / 2 + (r - (rows - 1) / 2) * hs + (rnd(i + 50) - .5) * hs * .5;
        const L = i - k * k, sx = L < 0 ? x0 + (i % k + .5) * u : x0 + (k + .8 + Math.floor(L / k) + .5) * u, sy = L < 0 ? y0 - (Math.floor(i / k) + .5) * u : y0 - (L % k + .5) * u, t = ease(Math.max(0, Math.min(1, s.t * 1.6 - .6 * i / n)));
        o += veg(s.mix ? s.mix[i] : this.crop, lerp(hx, sx, t), lerp(hy, sy, t) - Math.sin(t * Math.PI) * 24, lerp(hs, u, t) * .9 * (1 + (s.pop || 0) * .15 * Math.sin(i)), lerp((rnd(i + 9) - .5) * 80, L < 0 ? 0 : 14, t));
      }
      return o;
    }
    d_line(s, W, H) {
      const g = Math.max(.8, Math.min(1.7, W / 620, H / 300)), px = 34 * Math.min(g, 1.2), u = (W - 2 * px) / (s.max - s.min), x = v => px + (v - s.min) * u, y = H * .64; this.G = { x: px, u }; let o = `<path d="${ink(px - 14, y, W - px + 14, y, 4, 2)}" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      const st = s.fine ? .1 : 1, z = Math.min(40, u * st * .6 + (s.fine ? 4 : 0), H * .1 + 4), small = W < 520 && s.fine;
      for (let i = 0; i <= Math.round((s.max - s.min) / st); i++) { const v = s.min + i * st, whole = Math.abs(v - Math.round(v)) < 1e-6; o += `<path d="${ink(x(v), y - (whole ? 13 : 8) * g, x(v), y + (whole ? 13 : 8) * g, i)}" stroke="${K}" stroke-width="${whole ? 5 : 3}" stroke-linecap="round"/>`; if (!small || i % 5 === 0) o += txt(x(v), y + 34 * g, s.fine && !whole ? v.toFixed(1) : Math.round(v), s.fine && !whole ? Math.min(z, 26) : Math.min(44, z + 5), { b: s.fine && !whole }); }
      if (s.squares) for (let v = Math.ceil(s.min); v <= s.max; v++) { const q = Math.min(38, u * .42, H * .1) + (s.fine ? 4 : 0), up = H * .2 + (u < 46 && v % 2 ? q * 1.5 : 0); if (v || s.max <= 4) o += `<path d="${ink(x(v), y - 14, x(v), y - up, v + 3)}" stroke="${K}" stroke-width="3"/>` + sign(x(v), y - up, v * v, Math.max(13, q), '#fff'); }
      if (s.root) { const r = Math.sqrt(s.root), X = x(r), t = s.t, pts = range(0, 24).map(i => { const q = i / 24; return [X + Math.sin(q * 9) * 16 * (1 - q) * (1 - q * .3), lerp(6, y - 4, q)]; }), m = Math.max(1, Math.round(t * 24)); o += `<path d="M${pts.slice(0, m + 1).map(p => p.map(f1).join(' ')).join('L')}" stroke="${RED}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; if (t > .95) o += `<circle cx="${X}" cy="${y}" r="9" fill="${RED}" stroke="${K}" stroke-width="4"/>` + sign(Math.max(50 * g, Math.min(W - 50 * g, X)), Math.max(24, H * .12), '√' + s.root, Math.min(52, H * .11 + 4), PINK); }
      if (s.drag) { const X = x(s.flag); o += `<g transform="translate(${f1(X)} ${f1(y)}) scale(${f1(g * 1.15)}) translate(${f1(-X)} ${f1(-y)})"><circle cx="${X}" cy="${y - 4}" r="34" fill="${PINK}" opacity=".28"/><path d="M${X} ${y}V${y - 64}" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M${X} ${y - 66}q18-9 40 0l-9 13 9 14q-20-8-40 0Z" fill="${PINK}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="${X}" cy="${y}" r="12" fill="${PINK}" stroke="${K}" stroke-width="4"/></g>`; }
      return o;
    }
    /* the never-ending zoom: ten ticks, pick one, dive in */
    d_zoom(s, W, H) {
      const px = Math.max(24, W * .05), w = W - 2 * px, y = H * (H > W * .7 ? .56 : .6), z = ease(s.z || 0), i0 = s.into || 0, D = s.lo.split('.')[1] || '', loN = s.lo; let o = '';
      const X = v => { const a = v / 10, f = (v - i0) ; return px + w * lerp(a, f, z); }, R = Math.min(w / 10 * .46, 46, H * .13), full = i => { const n = BigInt(loN.replace('.', '') + '0') + BigInt(i), q = n.toString().padStart(D.length + 2, '0'); return q.slice(0, q.length - D.length - 1) + '.' + q.slice(q.length - D.length - 1); };
      o += `<path d="${ink(px - 14, y, W - px + 14, y, 4, 2)}" stroke="${K}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      const r = s.frac, rx = X(r); if (s.show || z) { const pts = range(0, 24).map(i => { const q = i / 24; return [rx + Math.sin(q * 10 + (s.z || 0) * 4) * 18 * (1 - q), lerp(0, y - 3, q)]; }); o += `<path d="M${pts.map(p => p.map(f1).join(' ')).join('L')}" stroke="${RED}" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="${rx}" cy="${y}" r="8" fill="${RED}" stroke="${K}" stroke-width="3.5"/>`; }
      for (let i = 0; i <= 10; i++) { const x = X(i); if (x < -60 || x > W + 60) continue; const t = s.tested[i], fill = t === -1 ? BLU : t === 1 ? RED : '#fff', lab = i === 10 ? '0' : i; o += `<g data-k="${i}" class="key"><path d="M${f1(x)} ${y - 12}V${y + 12}" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${y + 20 + R}" r="${f1(R)}" fill="${fill}" stroke="${K}" stroke-width="3.5"/>${txt(x, y + 21 + R, lab, R * 1.25, { f: t ? '#fff' : K })}${t && w > 520 ? txt(x + (t < 0 ? -9 : 9), y - 32, t < 0 ? 'small' : 'big', Math.min(24, w / 34), { b: 1, a: t < 0 ? 'end' : 'start', f: t < 0 ? '#0F5CA3' : '#B3142C' }) : ''}</g>`; }
      if (!z && s.eq && H > 320) o += txt(W / 2, (y + 20 + 2 * R + H) / 2, s.eq, Math.min(H * .13, W * .9 / (s.eq.length * .5)), { f: s.eqc < 0 ? '#0F5CA3' : '#B3142C' });
      if (!z) { const fs = Math.min(44, H * .12, W / (full(10).length * 1.7)); o += sign(Math.max(px, full(0).length * fs * .3 + 18), H * .17, full(0), fs, '#fff') + sign(Math.min(W - px, W - full(10).length * fs * .3 - 18), H * .17, full(10), fs, '#fff'); }
      return o;
    }
    /* long division as a walk around the remainders */
    d_wheel(s, W, H) {
      const { a, b, d, k } = s, wide = W > H * 1.25, R = wide ? Math.min(H * .41, W * .23) : Math.min(H * .33, W * .38), cx = wide ? Math.max(R + 46, W * .27) : W / 2, cy = wide ? H / 2 : R + Math.max(26, R * .24), P = r => { const A = -Math.PI / 2 + TAU * r / b; return [cx + Math.cos(A) * R, cy + Math.sin(A) * R]; }, n = Math.floor(k), dig = d.pre.concat(d.loop); let o = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="${K}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`;
      for (let i = 0; i < dig.length && i < k; i++) { const A = P(d.rem[i]), B = P(i + 1 < d.rem.length ? d.rem[i + 1] : d.rem[d.back]), t = Math.min(1, k - i), same = d.rem[i] === d.rem[i + 1], col = i >= d.pre.length && s.end && d.loop.length ? RED : BLU; if (same) { if (t >= 1) { const q = P(d.rem[i]), ox = (q[0] - cx) * .34, oy = (q[1] - cy) * .34; o += `<circle cx="${f1(q[0] - ox * .9)}" cy="${f1(q[1] - oy * .9)}" r="${f1(R * .26)}" fill="none" stroke="${col}" stroke-width="5"/>`; } } else o += `<path d="${ink(A[0], A[1], lerp(A[0], B[0], t), lerp(A[1], B[1], t), i + 2, 3)}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }
      const q = Math.max(9, Math.min(30, R * 2.2 / b * 1.25, R * .17)), now = d.rem[Math.min(n, d.rem.length - 1)]; for (let r = 0; r < b; r++) { const [x, y] = P(r), on = r === now; o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${on ? q * 1.25 : q}" fill="${on ? SUN : r === 0 ? LEAF : '#fff'}" stroke="${K}" stroke-width="3"/>`; if (q > 9.5) o += txt(x, y + 1, r, q * 1.15); }
      const shown = dig.slice(0, n), lx = wide ? (cx + R + 30 + W) / 2 : W / 2, lw = wide ? W - cx - R - 60 : W * .92, str = `${d.whole}.${shown.join('')}${s.end && d.loop.length ? (d.loop.length < 4 ? d.loop.join('').repeat(2) : '') + '…' : ''}`, per = wide ? 12 : 18, rows = []; for (let i = 0; i < str.length; i += per) rows.push(str.slice(i, i + per)); const ds = Math.min(wide ? 70 : H * .1, lw / (Math.min(per, Math.max(str.length, 6)) * .56)), top = wide ? cy - (rows.length - 1) * ds * .5 : cy + R + q + 10 + ds * .5;
      if (wide) o += txt(lx, Math.max(26, top - ds * 1.35), `${a} ÷ ${b}`, Math.min(34, ds)); rows.forEach((l, i) => { o += txt(lx, top + i * ds, l, ds); });
      if (s.end) o += sign(lx, Math.min(H - 24, top + rows.length * ds + 12), d.loop.length ? `loop of ${d.loop.length}` : 'it stops!', Math.min(34, H * .06 + 4), d.loop.length ? PINK : LEAF);
      return o;
    }
    d_tilt(s, W, H) {
      const M = 7, u = Math.min((H - 34) / M, (W - 36) / M), x = (W - M * u) / 2, y = H - 17, X = v => x + v * u, Y = v => y - v * u, { a, b } = s; this.G = { x, y, u }; let o = '';
      for (let i = 0; i <= M; i++) o += `<path d="M${f1(X(i))} ${y}V${Y(M)}M${x} ${f1(Y(i))}H${X(M)}" class="grid"/>`;
      const P = [[3, 0], [3 + a, b], [3 + a - b, b + a], [3 - b, a]].map(p => [X(p[0]), Y(p[1])]);
      if (s.boxT) { const C = [[3 - b, 0], [3 + a, 0], [3 + a, a + b], [3 - b, a + b]].map(p => [X(p[0]), Y(p[1])]); o += `<g opacity="${f1(s.boxT)}"><path d="${poly(C, 2)}" fill="${SUN}" opacity=".7"/><path d="${poly(C, 2)}" fill="none" stroke="${K}" stroke-width="3" stroke-dasharray="8 7"/></g>`; }
      o += `<path d="${poly(P, 5)}" fill="${LEAF}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
      for (let i = 0; i < M; i++) o += `<path d="M${f1(X(i))} ${y}V${Y(M)}M${x} ${f1(Y(i))}H${X(M)}" stroke="${K}" stroke-width="1" opacity=".16"/>`;
      for (let i = 0; i <= M; i++) for (let j = 0; j <= M; j++) o += `<circle cx="${f1(X(i))}" cy="${f1(Y(j))}" r="${Math.max(2.6, u * .07)}" fill="${K}"/>`;
      const step = `M${X(3)} ${Y(0)}H${f1(X(3 + a))}V${f1(Y(b))}`; if (s.drag || s.boxT) o += `<path d="${step}" stroke="${RED}" stroke-width="${f1(Math.max(5, u * .09))}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (s.drag) o += `<circle cx="${f1(P[1][0])}" cy="${f1(P[1][1])}" r="${Math.max(27, u * .42)}" fill="${PINK}" opacity=".3"/><circle cx="${f1(P[1][0])}" cy="${f1(P[1][1])}" r="${Math.max(15, u * .24)}" fill="${PINK}" stroke="${K}" stroke-width="4"/>`;
      return o;
    }
    /* two 1 × 1 squares, cut corner to corner, become one square with area 2 */
    d_fold(s, W, H) {
      const uT = Math.min((H - 92) / 2.55, (W - 50) / 2.4), uW = Math.min((H - 50) / 1.75, (W - 50) / 4.6), tall = uT > uW, u = Math.max(uT, uW), q = Math.SQRT2 / 2, x0 = tall ? W / 2 - u * 1.125 : (W - 4.4 * u) / 2, yB = tall ? 18 + u : H / 2 + u * .55, cx = tall ? W / 2 : x0 + 3.5 * u, cy = tall ? yB + 46 + q * u : H / 2, C = [ORG, '#FFB27A', '#57C7FF', '#A9E2FF'], src = [[0, 0, 0], [1, 1, 180], [1.25, 0, 0], [2.25, 1, 180]]; let o = `<path d="${poly([[cx - q * u, cy - q * u], [cx + q * u, cy - q * u], [cx + q * u, cy + q * u], [cx - q * u, cy + q * u]], 3)}" fill="#fff" stroke="${K}" stroke-width="3" stroke-dasharray="8 7"/>`;
      o += txt(x0 + u * .5, yB + 20, '1 × 1', 24) + txt(x0 + u * 1.75, yB + 20, '1 × 1', 24);
      s.p.forEach((p, i) => { const e = ease(p), to = 45 + 90 * i, from = src[i][2], rot = lerp(from, from + ((to - from + 540) % 360) - 180, e), px = lerp(x0 + src[i][0] * u, cx, e), py = lerp(yB - src[i][1] * u, cy, e) - Math.sin(e * Math.PI) * 30, g = p < 1 ? 1.5 : .5; o += `<g data-k="${i}" class="key" transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(-rot)})"><path d="M${g} ${-g}H${u - g * 2}L${g} ${-u + g * 2}Z" fill="${C[i]}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>`; });
      if (s.done) o += txt(cx + q * u + 26, cy, '√2', 34) + sign(cx, cy, 'area 2', Math.min(48, u * .24));
      return o;
    }
    async fold(i) { const s = this.s; if (s.c !== 'fold' || s.p[i]) return false; s.p[i] = .001; const t0 = performance.now(); return new Promise(ok => { const go = () => { if (this.s !== s) return ok(false); const t = still() ? 1 : Math.min(1, (performance.now() - t0) / 700); s.p[i] = Math.max(.001, t); this.draw(); if (t < 1) { let hit = false; const n = () => { if (!hit) { hit = true; go(); } }; requestAnimationFrame(n); setTimeout(n, 120); } else { if (s.p.every(p => p === 1)) s.done = 1; this.draw(); ok(true); } }; go(); }); }
    d_strings(s, W, H) {
      const L = ['1', '√2', '2'], T = ['start', 'halfway', 'octave'], C = [BLU, RED, GRN], x1 = Math.max(64, W * .14), x2 = W - Math.max(84, W * .16); return L.map((l, i) => { const y = H * (.26 + .25 * i), a = s.v[i] * H * .12; return `<g class="key"><rect x="0" y="${y - H * .11}" width="${W}" height="${H * .22}" fill="transparent"/><path d="M${x1} ${y}Q${(x1 + x2) / 2} ${f1(y + a)} ${x2} ${y}" stroke="${C[i]}" stroke-width="${f1((8 - i * 1.6) * Math.max(1, H / 330))}" fill="none" stroke-linecap="round"/><circle cx="${x1}" cy="${y}" r="9" fill="${K}"/><circle cx="${x2}" cy="${y}" r="9" fill="${K}"/>${txt(x1 - 34, y, l, Math.min(34, H * .14))}${txt(x2 + 18, y, T[i], Math.min(19, W * .04), { a: 'start', b: 1 })}</g>`; }).join('');
    }
    /* set up the next zoom level for √n: frac says where the root sits between the ten ticks */
    static zoomAt(n, depth) { const d = rootDigits(n, depth + 12), p = d.indexOf('.') + 1; return { c: 'zoom', n, depth, lo: d.slice(0, p) + d.slice(p, p + depth), frac: +(d[p + depth] + '.' + d.slice(p + depth + 1)), digit: +d[p + depth] }; }
  }
  window.RCScenes = { Chamber, veg, VEG, KINDS, ink, poly, rnd, K, colors: { RED, PINK, ORG, GRN, LEAF, BLU, SUN } };
})();
