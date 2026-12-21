/* Dot Disco — the dance floor (Canvas 2D).
   One canvas follows the learner from screen to screen, so the same dots keep dancing.
   run({c:'swarm'|'shape'|'split'|'take'|'rings'|'big'|'spiral'|'stomp'|'beam', …}) → Promise */
(function () {
  'use strict';
  const { primeFactors, isPrime, range } = window.DD;
  const INK = '#140C2E', BASE = '#1D1442', PALE = '#EDE7FF';
  const POP = ['#FFD02E', '#FF5C8F', '#2BD4C4', '#FF9040', '#B096FF', '#A6E84F', '#62C6FF'];
  const TAU = Math.PI * 2, GOLD = Math.PI * (3 - Math.sqrt(5));
  const DISPLAY = '"Bagel Fat One", "Arial Rounded MT Bold", system-ui, sans-serif';
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- layouts: every dot has radius 1 in "unit" space ---------- */
  const ringR = (p, sub) => p === 1 ? 0 : (p === 2 ? sub * 1.12 : sub * 1.12 / Math.sin(Math.PI / p));
  function nest(fs, depth) {
    if (!fs.length) return { pts: [{ x: 0, y: 0 }], R: 1 };
    const p = fs[0], sub = nest(fs.slice(1), depth + 1), rad = ringR(p, sub.R), pts = [], cen = [];
    for (let i = 0; i < p; i++) {
      const a = p === 2 ? (depth % 2 ? Math.PI / 2 : 0) + Math.PI * i : (p === 4 ? Math.PI / 4 : -Math.PI / 2) + TAU * i / p;
      const x = Math.cos(a) * rad, y = Math.sin(a) * rad; cen.push({ x, y });
      for (const q of sub.pts) pts.push({ x: x + q.x, y: y + q.y, g: i });
    }
    return { pts, R: rad + sub.R, cen, subR: sub.R };
  }
  function shapeLayout(n) {
    if (n === 1) return { pts: [{ x: 0, y: 0, c: POP[0] }], R: 1.6 };
    const f = primeFactors(n).reverse(), prime = f.length === 1;
    // the outside ring is always a prime; inside it, 2 × 2 dances as a neat square of 4
    const inner = f.slice(1), twos = inner.filter(x => x === 2).length, L = nest([f[0], ...inner.filter(x => x > 2), ...Array(Math.floor(twos / 2)).fill(4), ...(twos % 2 ? [2] : [])], 0);
    L.pts.forEach(p => { p.c = prime ? POP[0] : POP[p.g % POP.length]; });
    if (prime) { if (n >= 5) L.labels = [{ x: 0, y: 0, t: n, r: ringR(n, 1) - 1 }]; }
    else if (f[0] <= 13) L.halos = L.cen.map((c, i) => ({ x: c.x, y: c.y, r: L.subR * 1.06, c: POP[i % POP.length] }));
    return L;
  }
  const pack = (n, k = 1.26) => range(0, n - 1).map(i => { const r = k * Math.sqrt(i + (n < 4 ? 0 : .35)), a = i * GOLD; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; });
  function crew(size) {
    if (size <= 9) return nest([size], 0);
    const pts = pack(size, 1.3); return { pts, R: Math.max(...pts.map(p => Math.hypot(p.x, p.y))) + 1 };
  }
  function splitLayout(n, o, aspect) {
    const count = o.count || Math.floor(n / o.size), size = o.size || Math.floor(n / o.count), left = n - count * size;
    const sub = size ? crew(size) : { pts: [], R: 1.2 }, cell = sub.R * 2 + 1.1, total = count;
    let best = null;
    for (let cols = 1; cols <= total; cols++) {
      const rows = Math.ceil(total / cols), w = cols * cell, h = rows * cell + (left ? 3.4 : 0), s = Math.min(aspect / w, 1 / h);
      if (!best || s > best.s) best = { cols, rows, w, h, s };
    }
    const pts = [], halos = [], top = -best.h / 2;
    for (let i = 0; i < total; i++) {
      const row = Math.floor(i / best.cols), inRow = Math.min(best.cols, total - row * best.cols);
      const x = (i % best.cols - (inRow - 1) / 2) * cell, y = top + (row + .5) * cell, c = POP[i % POP.length];
      halos.push({ x, y, r: sub.R * 1.04 + .25, c });
      for (const q of sub.pts) pts.push({ x: x + q.x, y: y + q.y, c });
    }
    for (let i = 0; i < left; i++) pts.push({ x: (i - (left - 1) / 2) * 2.5, y: best.h / 2 - 1.2, c: PALE, sad: true });
    const w = Math.max(best.w, left * 2.5);
    return { pts, halos, w, h: best.h, left, count, size };
  }
  function ringsLayout(sizes, aspect) {
    const rs = sizes.map(p => ringR(p, 1) + 1), gap = 1.4, tall = aspect < .9 && sizes.length > 1;
    const total = rs.reduce((a, r) => a + 2 * r, 0) + gap * (rs.length - 1), m = Math.max(...rs, 1) * 2, pts = [], labels = [];
    let at = -total / 2;
    sizes.forEach((p, i) => {
      const r = rs[i], cx = tall ? 0 : at + r, cy = tall ? at + r : 0; at += 2 * r + gap;
      for (let k = 0; k < p; k++) { const a = p === 2 ? Math.PI * k : -Math.PI / 2 + TAU * k / p, R = r - 1; pts.push({ x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, c: POP[i % POP.length] }); }
      if (p >= 5) labels.push({ x: cx, y: cy, t: p, r: r - 2 });
    });
    return { pts, labels, w: tall ? m : total, h: tall ? total : m };
  }
  const spiralCache = {};
  function spiralLayout(max) {
    if (spiralCache[max]) return spiralCache[max];
    const pts = {}; let r = .75, a = -Math.PI / 2;
    for (let n = 2; n <= max; n++) { pts[n] = { x: Math.cos(a) * r, y: Math.sin(a) * r }; const da = 1 / Math.max(r, .8); a += da; r += da / TAU; }
    return (spiralCache[max] = { pts, R: r + .5 });
  }

  class Floor {
    constructor() {
      this.cv = document.createElement('canvas'); this.cv.className = 'floor-canvas'; this.cv.setAttribute('role', 'img');
      this.g = this.cv.getContext('2d'); this.W = this.H = 10; this.dots = []; this.parts = []; this.tweens = [];
      this.mode = 'dots'; this.tf = { s: 1 }; this.tok = 0; this.t = 0; this.hud = null; this.bpm = 104; this.onTick = () => {};
      this.L = { pts: [] }; this.last = performance.now();
      new ResizeObserver(() => this.resize()).observe(this.cv);
      this.cv.addEventListener('pointerdown', e => { const b = this.cv.getBoundingClientRect(); this.poke(e.clientX - b.left, e.clientY - b.top); });
      const tick = () => { clearTimeout(this.tm); cancelAnimationFrame(this.raf); this.frame(); this.raf = requestAnimationFrame(tick); this.tm = setTimeout(tick, 300); };
      tick();
    }
    mount(slot) { if (slot && this.cv.parentNode !== slot) { slot.prepend(this.cv); this.resize(); } }
    resize() {
      const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return;
      const d = Math.min(devicePixelRatio || 1, 2);
      if (this.W !== w || this.H !== h || this.d !== d) {
        const sx = w / this.W, sy = h / this.H; this.dots.forEach(p => { p.x *= sx; p.y *= sy; });
        this.W = w; this.H = h; this.d = d; this.cv.width = w * d; this.cv.height = h * d;
        if (this.again) this.L = this.again(); this.assign();
      }
    }
    get beat() { return this.t * this.bpm / 60; }

    /* ---------- commands ---------- */
    run(cmd) {
      if (!cmd) return Promise.resolve();
      this.tok++; this.hud = null; this.tweens = []; const c = cmd.c;
      if (c !== 'stomp') this.sp = null; if (c !== 'beam') this.bm = null; this.text = null;
      this.cv.setAttribute('aria-label', this.describe(cmd));
      if (c === 'swarm') return this.dance(() => ({ pts: pack(cmd.n, 1.5).map((p, i) => ({ ...p, c: POP[i % POP.length] })), R: 1.5 * Math.sqrt(cmd.n) + 1.6, wander: 1 }));
      if (c === 'shape') return this.dance(() => shapeLayout(cmd.n));
      if (c === 'split') return this.dance(() => splitLayout(cmd.n, cmd, this.W / this.H));
      if (c === 'rings') return this.dance(() => ringsLayout(cmd.a, this.W / this.H));
      if (c === 'big') { this.text = cmd.t; return this.dance(() => ({ pts: range(0, 15).map(i => ({ x: Math.cos(TAU * i / 16), y: Math.sin(TAU * i / 16), c: POP[i % POP.length] })), oval: true, wander: .3 })); }
      if (c === 'take') return this.take(cmd);
      if (c === 'spiral') return this.spiral(cmd);
      if (c === 'stomp') return this.stomp(cmd.k);
      if (c === 'beam') { this.mode = 'beam'; this.dots = []; const was = this.bmN || cmd.n; this.bm = { n: cmd.n, at: was, max: cmd.max, lit: !!cmd.lit }; this.bmN = cmd.n; return this.wait(500); }
      return Promise.resolve();
    }
    describe(c) {
      switch (c.c) {
        case 'swarm': return `${c.n} dancing dots`;
        case 'shape': { const f = primeFactors(c.n); return f.length < 2 ? `${c.n} dots in one ring` : `${c.n} dots dancing in ${f[f.length - 1]} groups of ${c.n / f[f.length - 1]}`; }
        case 'split': { const L = splitLayout(c.n, c, 1); return `${c.n} dots in ${L.count} groups of ${L.size}, ${L.left} left over`; }
        case 'rings': return 'Rings of ' + c.a.join(' and ') + ' dots';
        case 'take': return `${c.n} dots, ${c.d} leaving at a time`;
        case 'spiral': return `Spiral of numbered lamps from 2 to ${c.max}` + (c.outs.length ? `, with multiples of ${c.outs.join(', ')} switched off` : ', all lit');
        case 'stomp': return `The ${c.k}-hopper stomping its multiples`;
        case 'beam': return `A beam of light from ${c.n} to ${2 * c.n}` + (c.lit ? `. Primes inside: ${window.DD.primesBetween(c.n, 2 * c.n).join(', ')}` : '');
        default: return String(c.t || '');
      }
    }
    wait(ms) { const k = this.tok; return new Promise((ok, no) => this.tweens.push({ t: 0, d: still() ? Math.min(ms, 60) : ms, ok, k })); }
    tween(ms, fn) { return new Promise(ok => this.tweens.push({ t: 0, d: still() ? 40 : ms, fn, ok, k: this.tok })); }
    dance(make) { this.mode = 'dots'; this.again = make; this.L = make(); this.assign(true); return this.wait(650 + this.L.pts.length * 5); }
    assign(fresh) {
      const P = this.L.pts;
      while (this.dots.length > P.length) this.dots.pop();
      while (this.dots.length < P.length) { const a = Math.random() * TAU, q = this.dots.length ? this.dots[Math.floor(Math.random() * this.dots.length)] : { x: this.W / 2, y: this.H / 2 }; this.dots.push({ x: q.x + Math.cos(a) * 8, y: q.y + Math.sin(a) * 8, vx: 0, vy: 0, r: 0, kick: 0, seed: Math.random() * 9 }); }
      this.dots.forEach((d, i) => { const p = P[i]; d.ux = p.x; d.uy = p.y; d.c = p.c; d.sad = p.sad; d.gone = p.gone; if (fresh) d.hold = still() ? 0 : i * Math.min(7, 400 / P.length); });
      this.fit();
    }
    fit() {
      const L = this.L, pad = Math.min(this.W, this.H) * .07 + (this.hud ? 10 : 0), top = this.hud ? 54 : 0, W = this.W - 2 * pad, H = this.H - 2 * pad - top;
      const w = L.w || 2 * L.R, h = L.h || 2 * L.R;
      this.goal = L.oval ? Math.min(17, this.W / 26) : Math.max(1.2, Math.min(W / w, H / h, Math.min(this.W, this.H) * .085)) * (this.off ? this.off.s : 1); this.top = top;
    }

    /* 12 − 4 − 4 − 4: the same number of dancers leaves each time. With 0 it never ends. */
    async take({ n, d, cap }) {
      const tok = this.tok; let rem = n, trips = 0; this.hud = { trips, rem };
      const show = gone => { const pts = pack(rem, 1.5).map((p, i) => ({ ...p, c: POP[i % POP.length] })); for (let i = 0; i < gone; i++) pts.push({ x: 0, y: 0, c: PALE, gone: true }); this.L = { pts, R: 1.5 * Math.sqrt(n) + 1.6, wander: .6 }; };
      this.mode = 'dots'; show(0); this.assign(true); this.again = () => this.L; await this.wait(700);
      while (tok === this.tok && (d ? rem >= d : trips < (cap || Infinity))) {
        rem -= d; trips++; show(d); this.assign(); this.hud = { trips, rem, zero: !d }; this.onTick('take', trips, d);
        this.dots.forEach(x => { if (!d) x.kick = .7; });
        await this.wait(d ? 720 : Math.max(90, 620 - trips * 45));
        if (tok !== this.tok) return; show(0); this.assign();
      }
    }
    stop() { this.tok++; this.tweens = []; }

    spiral({ max, outs, mark }) {
      this.mode = 'spiral'; this.dots = []; const out = {};
      outs.forEach(k => { for (let m = 2 * k; m <= max; m += k) if (!out[m]) out[m] = k; });
      this.sp = { max, out, kings: new Set(outs), mark, born: this.t }; return this.wait(500);
    }
    async stomp(k) {
      const tok = this.tok; if (!this.sp) { this.spiral({ max: 50, outs: [] }); this.tok = tok; }
      this.mode = 'spiral'; const sp = this.sp, P = spiralLayout(sp.max).pts; sp.kings.add(k); let hop = 0, fresh = 0;
      for (let m = k; m + k <= sp.max; m += k) {
        const A = P[m], B = P[m + k], far = Math.hypot(A.x - B.x, A.y - B.y);
        await this.tween(Math.max(95, 400 - hop * 45), e => { sp.hop = { k, x: A.x + (B.x - A.x) * e, y: A.y + (B.y - A.y) * e, z: Math.sin(Math.PI * e) * Math.min(1.8, .7 + far * .3) }; });
        if (tok !== this.tok) return fresh;
        const isNew = !sp.out[m + k]; if (isNew) { sp.out[m + k] = k; fresh++; this.spark(m + k); } hop++; this.onTick('stomp', m + k, isNew);
      }
      await this.wait(250); if (tok === this.tok) sp.hop = null; return fresh;
    }
    spark(n) { const s = this.spS || 10, p = spiralLayout(this.sp.max).pts[n]; this.burst(this.W / 2 + p.x * s, this.H / 2 + p.y * s, 7, 90); }
    lampAt(x, y) { if (!this.sp) return 0; const P = spiralLayout(this.sp.max).pts, s = this.spS; for (const n in P) if (Math.hypot(this.W / 2 + P[n].x * s - x, this.H / 2 + P[n].y * s - y) < s * .52) return +n; return 0; }
    poke(x, y) {
      const n = this.lampAt(x, y); if (n && this.onLamp) return this.onLamp(n);
      let hit = -1; this.dots.forEach((d, i) => { const q = Math.hypot(d.x - x, d.y - y); if (q < 70) { d.vx += (d.x - x) * 9; d.vy += (d.y - y) * 9 - 60; d.kick = 1; } if (q < Math.max(d.r, 16)) hit = i; });
      if (hit >= 0) this.onTick('poke', hit);
    }
    burst(x, y, n = 26, v = 260) { if (still()) return; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .8); this.parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .4, l: 1, c: POP[i % POP.length], s: 3 + Math.random() * 5 }); } }
    cheer() { this.burst(this.W / 2, this.H / 2, 46, 340); this.dots.forEach(d => { d.kick = 1; }); }

    /* Play a number as a rhythm: one tick per dot, louder at the start of each group. */
    async count(every) {
      const tok = ++this.tok, list = this.dots.filter(d => !d.gone), ms = Math.max(55, Math.min(150, 3400 / list.length)); this.tweens = [];
      for (let i = 0; i < list.length; i++) { const d = list[i]; d.kick = 1; this.onTick('count', i, d.sad ? -1 : (every && i % every === 0 ? 1 : 0)); await this.wait(ms); if (tok !== this.tok) return; }
    }

    /* ---------- frame ---------- */
    frame() {
      const now = performance.now(), dt = Math.min(.034, (now - this.last) / 1000), real = Math.min(.35, (now - this.last) / 1000); this.last = now; this.t += dt;
      if (this.tweens.length) {
        const done = []; for (const w of this.tweens) { w.t += real * 1000; const e = Math.min(1, w.t / w.d); if (w.fn) w.fn(e < .5 ? 2 * e * e : 1 - (2 - 2 * e) ** 2 / 2); if (e >= 1) done.push(w); }
        if (done.length) { this.tweens = this.tweens.filter(w => !done.includes(w)); done.forEach(w => w.ok()); }
      }
      if (!this.cv.isConnected) return;
      const g = this.g; g.setTransform(this.d || 1, 0, 0, this.d || 1, 0, 0); this.stage(g);
      if (this.mode === 'dots') this.drawDots(g, dt); else if (this.mode === 'spiral' && this.sp) this.drawSpiral(g); else if (this.mode === 'beam' && this.bm) this.drawBeam(g, dt);
      if (this.hud) this.drawHud(g); this.drawParts(g, dt);
    }
    stage(g) {
      const { W, H } = this; g.fillStyle = BASE; g.fillRect(0, 0, W, H);
      const q = Math.max(44, Math.min(W, H) / 7), b = still() ? 0 : Math.floor(this.beat), cols = Math.ceil(W / q), rows = Math.ceil(H / q);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const h = ((i * 73856093) ^ (j * 19349663) ^ (b * 83492791)) >>> 0, on = h % 11 === 0;
        g.globalAlpha = on ? .2 : (i + j) % 2 ? .05 : 0; if (!g.globalAlpha) continue; g.fillStyle = on ? POP[h % 7] : '#fff'; g.fillRect(i * q + 2, j * q + 2, q - 4, q - 4);
      }
      g.globalAlpha = .07; for (let i = 0; i < 2; i++) { const s = still() ? 0 : Math.sin(this.t * .6 + i * 2) * W * .2, x = W * (.2 + .6 * i); g.fillStyle = POP[i + 1]; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + s - W * .16, H); g.lineTo(x + s + W * .16, H); g.fill(); }
      g.globalAlpha = 1;
    }
    drawDots(g, dt) {
      const L = this.L, { W, H } = this; this.tf.s += (this.goal - this.tf.s) * Math.min(1, dt * 7); if (still()) this.tf.s = this.goal;
      const s = this.tf.s, cx = W / 2 + (this.off ? this.off.x * W : 0), cy = H / 2 + (this.top || 0) / 2 + (this.off ? this.off.y * H : 0), quiet = still(), rot = quiet || L.w || L.oval ? 0 : Math.sin(this.t * .5) * .1, co = Math.cos(rot), si = Math.sin(rot), pulse = quiet ? 0 : Math.pow(1 - (this.beat % 1), 3);
      const at = (x, y) => [cx + (x * co - y * si) * s, cy + (x * si + y * co) * s];
      if (L.halos) for (const h of L.halos) { const [x, y] = at(h.x, h.y); g.globalAlpha = .17; g.fillStyle = h.c; g.beginPath(); g.arc(x, y, h.r * s * (1 + pulse * .02), 0, TAU); g.fill(); g.globalAlpha = .9; g.lineWidth = 2.5; g.setLineDash([9, 7]); g.strokeStyle = h.c; g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      if (this.text) this.drawText(g, this.text, W / 2, H / 2, W * .8, H * .42);
      for (let i = 0; i < this.dots.length; i++) {
        const d = this.dots[i]; let tx, ty;
        if (d.gone) { tx = W + 80; ty = cy + Math.sin(i) * H * .2; } else if (L.oval) { tx = cx + Math.cos(Math.atan2(d.uy, d.ux) + (quiet ? 0 : this.t * .12)) * (W * .5 - s * 1.7); ty = cy + Math.sin(Math.atan2(d.uy, d.ux) + (quiet ? 0 : this.t * .12)) * (H * .5 - s * 1.7); } else [tx, ty] = at(d.ux, d.uy);
        if (L.wander && !quiet) { const w = s * .42 * L.wander; tx += Math.sin(this.t * 1.7 + d.seed * 4) * w; ty += Math.cos(this.t * 1.4 + d.seed * 7) * w; }
        if (quiet) { d.x = tx; d.y = ty; } else if (d.hold > 0) d.hold -= dt * 1000; else {
          const dx = tx - d.x, dy = ty - d.y, k = d.gone ? 14 : 62, far = Math.min(1, Math.hypot(dx, dy) / 120);
          d.vx += (dx * k - d.vx * 12.5 - dy * 26 * far) * dt; d.vy += (dy * k - d.vy * 12.5 + dx * 26 * far) * dt; d.x += d.vx * dt; d.y += d.vy * dt;
        }
        const tr = L.oval ? s : s * (d.sad ? .95 : .93); d.r += (tr - d.r) * Math.min(1, dt * 9); if (quiet) d.r = tr; d.kick *= Math.exp(-dt * 6);
        const bob = quiet ? 0 : pulse * (d.sad ? .2 : 1) * .07;
        this.dot(g, d.x, d.y - d.kick * d.r * 1.1, d.r * (1 + bob + d.kick * .2), d.c, d.sad);
      }
      if (L.labels) for (const l of L.labels) { const [x, y] = at(l.x, l.y); if (l.r * s > 9) this.drawText(g, String(l.t), x, y, l.r * s * 1.2, l.r * s * 1.2); }
    }
    dot(g, x, y, r, c, sad) {
      if (r < .4) return; const lw = Math.max(1, r * .15);
      g.fillStyle = INK; g.beginPath(); g.arc(x + r * .12, y + r * .18, r, 0, TAU); g.fill();
      g.fillStyle = c; g.beginPath(); g.arc(x, y, r - lw / 2, 0, TAU); g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
      if (r < 6) return;
      g.globalAlpha = .55; g.strokeStyle = '#fff'; g.lineWidth = r * .13; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r * .66, Math.PI * 1.08, Math.PI * 1.42); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = INK; const ey = y - r * .04; g.beginPath(); g.ellipse(x - r * .3, ey, r * .11, r * .17, 0, 0, TAU); g.ellipse(x + r * .3, ey, r * .11, r * .17, 0, 0, TAU); g.fill();
      g.strokeStyle = INK; g.lineWidth = Math.max(1, r * .1); g.beginPath(); if (sad) g.arc(x, y + r * .52, r * .2, Math.PI * 1.15, Math.PI * 1.85); else g.arc(x, y + r * .16, r * .24, Math.PI * .12, Math.PI * .88); g.stroke(); g.lineCap = 'butt';
    }
    drawText(g, t, x, y, w, h) {
      g.font = `100px ${DISPLAY}`; const words = t.split(' '), width = g.measureText(t).width; let lines = [t];
      if (words.length > 2 && w / width * 100 < h * .42) { // too wide for one line: use two
        let best = null; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = Math.max(g.measureText(a).width, g.measureText(b).width); if (!best || m < best.m) best = { m, l: [a, b] }; } lines = best.l;
      }
      const px = Math.min(h / lines.length * .92, 100 * w / Math.max(...lines.map(l => g.measureText(l).width)), 150);
      g.font = `${px}px ${DISPLAY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      lines.forEach((l, i) => { const yy = y + (i - (lines.length - 1) / 2) * px * 1.08 + px * .04; g.strokeStyle = INK; g.lineWidth = px * .2; g.strokeText(l, x + px * .03, yy + px * .05); g.fillStyle = '#fff'; g.fillText(l, x, yy); });
    }
    drawSpiral(g) {
      const sp = this.sp, Y = spiralLayout(sp.max), s = this.spS = Math.min(this.W, this.H) / 2 / (Y.R + .15), cx = this.W / 2, cy = this.H / 2, r = s * .44, quiet = still(), pulse = quiet ? 0 : Math.pow(1 - (this.beat % 1), 3);
      g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = s * .3; g.lineJoin = 'round'; g.beginPath(); for (let n = 2; n <= sp.max; n++) { const p = Y.pts[n]; g[n === 2 ? 'moveTo' : 'lineTo'](cx + p.x * s, cy + p.y * s); } g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let n = 2; n <= sp.max; n++) {
        const p = Y.pts[n], x = cx + p.x * s, y = cy + p.y * s, off = sp.out[n], king = sp.kings.has(n), grow = quiet ? 1 : Math.min(1, Math.max(0, (this.t - sp.born) * 3.2 - n * .03)), R = r * grow * (off ? .94 : 1 + pulse * .05); if (R <= 0) continue;
        if (!off) { g.globalAlpha = .22; g.fillStyle = POP[0]; g.beginPath(); g.arc(x, y, R * 1.32, 0, TAU); g.fill(); g.globalAlpha = 1; }
        g.fillStyle = off ? '#2E2360' : POP[0]; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.lineWidth = Math.max(1.5, r * (king ? .22 : .14)); g.strokeStyle = off ? POP[[2, 3, 5, 7].indexOf(off) + 1] || POP[6] : king ? '#fff' : INK; g.stroke();
        if (n === sp.mark) { g.strokeStyle = '#fff'; g.lineWidth = r * .2; g.setLineDash([r * .5, r * .3]); g.beginPath(); g.arc(x, y, R * 1.3, 0, TAU); g.stroke(); g.setLineDash([]); }
        g.fillStyle = off ? '#CFC6F2' : INK; g.font = `800 ${r * 1.02 * grow}px Lexend, system-ui, sans-serif`; g.fillText(n, x, y + r * .06);
      }
      if (sp.hop) { const h = sp.hop, x = cx + h.x * s, y = cy + h.y * s; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y + r * .5, r * .8, r * .3, 0, 0, TAU); g.fill(); const R = r * 1.25, yy = y - h.z * s * .8 - r * .3; this.dot(g, x, yy, R, POP[1]); }
    }
    drawBeam(g, dt) {
      const b = this.bm, { W, H } = this; b.at += (b.n - b.at) * (still() ? 1 : Math.min(1, dt * 9)); const pad = 22, bw = (W - 2 * pad) / b.max, base = H * .78, X = v => pad + (v - .5) * bw, x1 = X(b.at), x2 = X(b.at * 2), lx = W / 2, pulse = still() ? 0 : Math.abs(Math.sin(this.beat * Math.PI / 2));
      g.fillStyle = 'rgba(255,208,46,.24)'; g.beginPath(); g.moveTo(lx - 12, 0); g.lineTo(lx + 12, 0); g.lineTo(x2, base); g.lineTo(x1, base); g.fill(); g.strokeStyle = POP[0]; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, base); g.lineTo(lx - 12, 0); g.moveTo(x2, base); g.lineTo(lx + 12, 0); g.stroke();
      const rows = []; g.textAlign = 'center'; g.textBaseline = 'middle'; let col = 0;
      for (let i = 1; i <= b.max; i++) {
        const inside = i > b.n && i < 2 * b.n, p = b.lit && isPrime(i), x = X(i), h = p ? H * (inside ? .24 + .015 * pulse : .16) : H * .07;
        g.fillStyle = p ? (inside ? POP[1 + col++ % 6] : '#7A6BB8') : inside ? '#8E80C9' : '#43377A'; const w = Math.max(1.5, bw * .7); g.fillRect(x - w / 2, base - h, w, h);
        if (p && inside) { g.beginPath(); g.arc(x, base - h, Math.max(w * .75, 4), 0, TAU); g.fill(); g.font = '800 17px Lexend, system-ui, sans-serif'; const tw = g.measureText(i).width + 8; let row = 0; while (rows[row] !== undefined && x - tw / 2 < rows[row]) row++; rows[row] = x + tw / 2; const y = base - h - 20 - row * 20; g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeText(i, x, y); g.fillStyle = '#fff'; g.fillText(i, x, y); }
      }
      g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(pad - 6, base + 2); g.lineTo(W - pad + 6, base + 2); g.stroke();
      const tag = (v, x, c) => { g.font = `26px ${DISPLAY}`; const w = g.measureText(v).width + 22; x = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x)); g.fillStyle = INK; this.rr(g, x - w / 2 + 3, base + 17, w, 36, 10); g.fill(); g.fillStyle = c; this.rr(g, x - w / 2, base + 13, w, 36, 10); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.fillText(v, x, base + 32); return w; };
      const near = x2 - x1 < 60; tag(b.n, near ? x1 - 14 : x1, POP[0]); tag(2 * b.n, near ? Math.max(x1 + 42, x2 + 14) : x2, POP[2]);
    }
    rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    drawHud(g) {
      const h = this.hud, big = h.zero && h.trips > 9; g.textBaseline = 'middle'; g.lineJoin = 'round';
      const put = (t, x, al, c, px) => { g.font = `${px}px ${DISPLAY}`; g.textAlign = al; g.strokeStyle = INK; g.lineWidth = px * .22; g.strokeText(t, x, 34); g.fillStyle = c; g.fillText(t, x, 34); };
      const px = Math.min(30, this.W / 13); put(`Trips: ${h.trips}`, 16, 'left', POP[0], big ? px * 1.15 : px); put(`Still here: ${h.rem}`, this.W - 16, 'right', h.zero ? POP[1] : POP[2], px);
    }
    drawParts(g, dt) { this.parts = this.parts.filter(p => (p.l -= dt * 1.3) > 0); for (const p of this.parts) { p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, p.l * 2); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  }
  window.DDFloor = { Floor, shapeLayout, POP, INK };
})();
