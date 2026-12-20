// Number line (with drag, tap, jumps, zoom, pan), thermometer and zero-pair counters
import { h, s, C, A, frame, svgRoot, ctl, stepper, t, fracSvg, clear, token, drawPath, qBez, sfx, vnote, note, isTool, isLive, svgPoint, drag, clamp, fmtN, wait } from './common.js';

let W = 960; const H = 250, PAD = 46, AY = 178;

export function numberline(spec, opts = {}) {
  W = window.innerWidth < 640 ? 620 : 960;
  const interactive = isLive(opts); const tool = isTool(opts); let moved = false;
  const step = spec.step || 1;
  const dp = spec.decimals ?? (step < 1 && !spec.fracDen ? Math.max(0, -Math.floor(Math.log10(step) + 1e-9)) : 0);
  const fmt = (v) => fmtN(v, dp);
  const snap = (v) => Number((Math.round(v / step) * step).toFixed(6));
  let view = { min: spec.min ?? -10, max: spec.max ?? 10 };
  const home = { ...view };
  let marker = spec.marker ?? (interactive && opts.mode === 'answer' ? snap((view.min + view.max) / 2) : null);
  const startMarker = marker;
  let revealed = !spec.reveal;
  let jumpSize = step;
  const f = frame('viz-numberline');
  const svg = svgRoot(W, H, 'Number line');
  f.stage.append(svg);
  const gAxis = s('g'), gOver = s('g', { class: 'nl-over' }), gPts = s('g'), gTok = s('g', { class: 'nl-token', tabindex: interactive ? 0 : null, role: interactive ? 'slider' : null, 'aria-label': 'Number line marker' });
  svg.append(gAxis, gOver, gPts, gTok);
  const X = (v) => PAD + ((v - view.min) / (view.max - view.min)) * (W - 2 * PAD);
  const V = (x) => view.min + ((x - PAD) / (W - 2 * PAD)) * (view.max - view.min);

  function tickStep() {
    let ts = step; const px = (W - 2 * PAD) / ((view.max - view.min) / ts);
    if (px < 9) { const mul = [2, 5, 10, 20, 50, 100, 200, 500, 1000].find((m) => ((W - 2 * PAD) / ((view.max - view.min) / (step * m))) >= 9) || 1000; ts = step * mul; }
    return ts;
  }
  function labelStep(ts) {
    let le = spec.labelEvery || 1; let ls = step * le;
    if (ls < ts) ls = ts;
    while ((W - 2 * PAD) / ((view.max - view.min) / ls) < 42) { const m = [2, 2.5, 2][0]; ls *= m; }
    return ls;
  }
  function labelFor(v) {
    if (spec.fracDen) { const k = Math.round(v * spec.fracDen); if (k % spec.fracDen === 0) return null; return k; }
    return fmt(v);
  }
  function draw() {
    clear(gAxis); clear(gPts);
    const ts = tickStep(), ls = labelStep(ts);
    gAxis.append(s('line', { x1: PAD - 30, x2: W - PAD + 30, y1: AY, y2: AY, stroke: C.navy, 'stroke-width': 5, 'stroke-linecap': 'round' }));
    gAxis.append(s('path', { d: `M${W - PAD + 38} ${AY} l-16 -10 v20z`, fill: C.navy }), s('path', { d: `M${PAD - 38} ${AY} l16 -10 v20z`, fill: C.navy }));
    if (spec.roundTo) {
      const lo = Math.floor(view.min / spec.roundTo) * spec.roundTo;
      for (let m = lo; m <= view.max + 1e-9; m += spec.roundTo) if (m >= view.min - 1e-9) {
        const half = m + spec.roundTo / 2; if (half <= view.max) gAxis.append(s('line', { x1: X(half), x2: X(half), y1: AY - 34, y2: AY + 6, stroke: C.pink, 'stroke-width': 3, 'stroke-dasharray': '6 5' }), t(X(half), AY - 44, 'halfway', { 'font-size': 15, fill: C.pink }));
      }
    }
    const first = Math.ceil((view.min - 1e-9) / ts) * ts;
    for (let v = first; v <= view.max + 1e-9; v = Number((v + ts).toFixed(9))) {
      const x = X(v); const isLab = Math.abs(v / ls - Math.round(v / ls)) < 1e-6; const zero = Math.abs(v) < 1e-9;
      const only = spec.labelOnly; const showLab = only ? only.some((o) => Math.abs(o - v) < 1e-9) : isLab;
      gAxis.append(s('line', { x1: x, x2: x, y1: AY - (showLab || zero ? 16 : 9), y2: AY + (showLab || zero ? 16 : 9), stroke: C.navy, 'stroke-width': zero ? 5 : showLab ? 3.5 : 2.5, 'stroke-linecap': 'round' }));
      if (spec.evens && Number.isInteger(v) && v % 2 === 0) gAxis.append(s('circle', { cx: x, cy: AY, r: 6, fill: C.mint }));
      if (showLab) {
        const col = zero ? C.navy : v < 0 ? C.red : spec.min < 0 ? C.blue : C.navy;
        if (spec.fracDen) { const k = labelFor(v); gAxis.append(k == null ? t(x, AY + 38, fmt(v), { 'font-size': 26, fill: col, class: 'vt nl-lab' }) : fracSvg(x, AY + 44, k, spec.fracDen, 17, col)); }
        else gAxis.append(t(x, AY + 38, fmt(v), { 'font-size': Math.abs(v) >= 10000 ? 18 : 24, fill: col, 'font-weight': zero ? 800 : 600, class: 'vt nl-lab' }));
        if (interactive) { const hit = s('rect', { x: x - 20, y: AY + 16, width: 40, height: 40, fill: 'transparent', class: 'nl-hit' }); hit.addEventListener('click', () => moveTo(v, true)); gAxis.append(hit); }
      }
    }
    for (const p of spec.points || []) addPoint(p.v, p.label, p.color);
    if (revealed && spec.reveal) for (const v of spec.reveal) addPoint(v, null, C.mint);
    placeToken(false);
  }
  function addPoint(v, label, color = C.coral) {
    if (v < view.min - 1e-9 || v > view.max + 1e-9) return;
    gPts.append(s('circle', { cx: X(v), cy: AY, r: 11, fill: color, stroke: C.navy, 'stroke-width': 3 }));
    if (label) gPts.append(t(X(v), AY - 30, label, { 'font-size': 20, fill: C.navy, 'font-weight': 700 }));
  }
  function placeToken(anim) {
    clear(gTok);
    if (marker == null) return;
    const tok = token(spec.char || opts.char || 'captain'); gTok.append(tok);
    const x = clamp(X(marker), PAD - 20, W - PAD + 20);
    if (anim) A.to(gTok, { attr: { transform: `translate(${x} ${AY})` }, duration: 0.35, ease: 'back.out(1.6)' }); else gTok.setAttribute('transform', `translate(${x} ${AY})`);
    gTok.setAttribute('aria-valuenow', marker); gTok.setAttribute('aria-valuetext', fmt(marker));
    update();
  }
  function update() {
    if (marker == null) { f.readout.textContent = tool ? 'Tap the number line to put Captain on it, then drag or jump.' : ''; return; }
    if (tool && !moved) { f.readout.textContent = 'Drag Captain, tap a number, or use the jump buttons.'; return; }
    let txt = `${opts.mode === 'answer' ? 'Your answer: ' : tool ? 'Captain is on ' : 'Standing on '}${fmt(marker)}`;
    if (spec.roundTo && opts.mode === 'explore') txt += `  →  rounds to ${fmtN(Math.round(marker / spec.roundTo) * spec.roundTo)}`;
    if (opts.mode === 'explore' && view.min < 0) txt += marker < 0 ? '  (negative)' : marker > 0 ? '  (positive)' : '  (zero)';
    f.readout.textContent = txt;
  }
  function ensureVisible(vals) {
    const lo = Math.min(...vals), hi = Math.max(...vals);
    if (lo >= view.min && hi <= view.max) return;
    const w = Math.max(view.max - view.min, hi - lo + 4 * step);
    const mid = (lo + hi) / 2; view = { min: snap(mid - w / 2), max: snap(mid + w / 2) }; draw();
  }
  function moveTo(v, sound) {
    v = clamp(snap(v), view.min, view.max); if (v === marker) return;
    marker = v; moved = true; placeToken(true); if (sound) vnote(v, view.min, view.max, 'marimba'); opts.onChange?.(marker);
  }
  async function hop(from, by, i = 0) {
    const to = Number((from + by).toFixed(6));
    ensureVisible([from, to]);
    const x0 = X(from), x1 = X(to), hgt = clamp(Math.abs(x1 - x0) * 0.6, 34, 120);
    const p0 = { x: x0, y: AY - 6 }, p2 = { x: x1, y: AY - 6 }, p1 = { x: (x0 + x1) / 2, y: AY - 6 - hgt * 2 };
    const arc = s('path', { d: `M${p0.x} ${p0.y} Q${p1.x} ${p1.y} ${p2.x} ${p2.y}`, fill: 'none', stroke: by > 0 ? C.sky : C.coral, 'stroke-width': 4, 'stroke-dasharray': '7 6', 'stroke-linecap': 'round' });
    gOver.append(arc);
    const lab = Math.abs(by) === step ? String(i + 1) : (by > 0 ? '+' : '−') + fmt(Math.abs(by));
    const bub = s('g', { opacity: 0 }, s('circle', { cx: p1.x, cy: AY - 6 - hgt - 14, r: 17, fill: '#fff', stroke: by > 0 ? C.sky : C.coral, 'stroke-width': 3 }), t(p1.x, AY - 6 - hgt - 13, lab, { 'font-size': lab.length > 2 ? 13 : 17, fill: C.navy, 'font-weight': 800 }));
    gOver.append(bub);
    vnote(to, view.min, view.max, 'marimba');
    marker = from; placeToken(false);
    await Promise.all([A.tweenValue(0, 1, { duration: 0.42, ease: 'power1.inOut', onUpdate: (tt) => { const p = qBez(p0, p1, p2, tt); gTok.setAttribute('transform', `translate(${p.x} ${p.y + 6})`); } }), A.to(bub, { opacity: 1, duration: 0.2, delay: 0.15 })]);
    marker = to; placeToken(false);
  }
  async function playJumps(list) {
    clear(gOver);
    for (const j of list) { marker = j.from; for (let i = 0; i < j.count; i++) { await hop(Number((j.from + j.by * i).toFixed(6)), j.by, i); await wait(90); } }
    const land = list.length ? Number((list.at(-1).from + list.at(-1).by * list.at(-1).count).toFixed(6)) : marker;
    gOver.append(s('circle', { cx: X(land), cy: AY, r: 18, fill: 'none', stroke: C.mint, 'stroke-width': 5, class: 'pulse-ring' }));
    opts.onChange?.(marker);
  }
  async function showDistance(a, b) {
    ensureVisible([a, b]);
    const x0 = X(Math.min(a, b)), x1 = X(Math.max(a, b)), y = AY - 70;
    const br = s('path', { d: `M${x0} ${AY - 20} V${y} H${x1} V${AY - 20}`, fill: 'none', stroke: C.purple, 'stroke-width': 4, 'stroke-linejoin': 'round' });
    gOver.append(br); await drawPath(br, 0.6);
    const d = Math.abs(b - a);
    const lab = s('g', {}, s('rect', { x: (x0 + x1) / 2 - 56, y: y - 34, width: 112, height: 30, rx: 15, fill: C.purple }), t((x0 + x1) / 2, y - 19, `${fmt(d)} unit${d === 1 ? '' : 's'}`, { 'font-size': 18, fill: '#fff', 'font-weight': 700 }));
    gOver.append(lab); A.from(lab, { opacity: 0, y: 10, duration: 0.3 });
  }
  async function demo() {
    clear(gOver);
    if (spec.reveal && !revealed) { revealed = true; ensureVisible(spec.reveal); draw(); sfx('pop'); }
    if (spec.jumps?.length) await playJumps(spec.jumps);
    else if (spec.demoJumps?.length) await playJumps(spec.demoJumps);
    if (spec.distance) await showDistance(spec.distance[0], spec.distance[1]);
    if (spec.mirror && spec.distance) await showDistance(0, -spec.distance[1]);
    if (spec.roundTo && (spec.points?.[0] || marker != null)) {
      const v = spec.points?.[0]?.v ?? marker; const r = Math.round(v / spec.roundTo) * spec.roundTo;
      ensureVisible([v, r]);
      const arr = s('path', { d: `M${X(v)} ${AY - 18} Q${(X(v) + X(r)) / 2} ${AY - 90} ${X(r)} ${AY - 18}`, fill: 'none', stroke: C.mint, 'stroke-width': 5, 'marker-end': '' });
      gOver.append(arr); await drawPath(arr, 0.6);
      gOver.append(s('circle', { cx: X(r), cy: AY, r: 16, fill: 'none', stroke: C.mint, 'stroke-width': 5 }));
    }
  }
  // interactions
  if (interactive) {
    svg.classList.add('is-interactive');
    let dragging = false;
    drag(gTok, { start: () => { dragging = true; gTok.classList.add('dragging'); }, move: (e) => { const p = svgPoint(svg, e); const v = clamp(snap(V(p.x)), view.min, view.max); if (v !== marker) { marker = v; moved = true; placeToken(false); vnote(v, view.min, view.max); } }, end: () => { dragging = false; gTok.classList.remove('dragging'); opts.onChange?.(marker); } });
    svg.addEventListener('click', (e) => { if (dragging || e.target.closest('.nl-token') || e.target.classList.contains('nl-hit')) return; const p = svgPoint(svg, e); if (p.y > AY - 60 && p.y < AY + 60) moveTo(V(p.x), true); });
    gTok.addEventListener('keydown', (e) => { const k = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step }[e.key]; if (k) { e.preventDefault(); moveTo((marker ?? 0) + k, true); } if (e.key === 'Home') moveTo(view.min, true); if (e.key === 'End') moveTo(view.max, true); });
    const zoom = (fct) => { const c = marker ?? (view.min + view.max) / 2; const w = clamp((view.max - view.min) * fct, step * 6, step * 400); view = { min: snap(c - w / 2), max: snap(c + w / 2) }; draw(); };
    const pan = (d) => { const w = view.max - view.min; const sh = snap(w * d / 2) || step * Math.sign(d); view = { min: view.min + sh, max: view.max + sh }; draw(); };
    const jump = async (dir) => { if (marker == null) marker = snap(clamp(0, view.min, view.max)); moved = true; clear(gOver); await hop(marker, dir * jumpSize, 0); opts.onChange?.(marker); };
    f.controls.append(
      ctl('Jump left', 'arrow-left', () => jump(-1), { aria: 'Jump left' }), ctl('Jump right', 'arrow-right', () => jump(1), { aria: 'Jump right' }),
      ctl('', 'magnifying-glass-minus', () => zoom(1.6), { aria: 'Zoom out' }), ctl('', 'magnifying-glass-plus', () => zoom(0.6), { aria: 'Zoom in' }),
      ctl('', 'angles-left', () => pan(-1), { aria: 'Show smaller numbers' }), ctl('', 'angles-right', () => pan(1), { aria: 'Show bigger numbers' }),
    );
    if (opts.mode === 'explore' || tool) {
      const sizes = [step, step * 2, step * 5, step * 10];
      const jsBtn = ctl(`Jump size: ${fmt(jumpSize)}`, 'shoe-prints', () => { jumpSize = sizes[(sizes.indexOf(jumpSize) + 1) % sizes.length]; jsBtn.querySelector('span').textContent = `Jump size: ${fmt(jumpSize)}`; });
      f.controls.append(jsBtn, ctl('Reset', 'rotate-left', () => { view = { ...home }; marker = startMarker ?? (tool ? null : 0); moved = false; clear(gOver); draw(); }));
    }
  }
  draw();
  return {
    el: f.root, demo,
    getValue: () => marker,
    setValue: async (v) => { if (spec.jumps?.length && opts.mode === 'answer') { await playJumps(spec.jumps); } else { ensureVisible([v]); moveTo(v, true); } },
    reset: () => { view = { ...home }; marker = startMarker; clear(gOver); draw(); },
    describe: () => (marker == null ? '' : fmt(marker)),
  };
}

export function thermo(spec, opts = {}) {
  const interactive = isLive(opts) || spec.editable;
  const { min = -20, max = 30 } = spec; let value = spec.value ?? 0;
  const W2 = 300, H2 = 460, top = 34, bot = 360, tx = 150;
  const Y = (v) => bot - ((v - min) / (max - min)) * (bot - top);
  const f = frame('viz-thermo'); const svg = svgRoot(W2, H2, 'Thermometer'); f.stage.append(svg);
  const g = s('g'); const liq = s('rect', { x: tx - 11, width: 22, fill: '#FF5A5A', rx: 6 }); const lvl = s('g', { class: 'thermo-level' }); const over = s('g');
  g.append(s('rect', { x: tx - 22, y: top - 18, width: 44, height: bot - top + 40, rx: 22, fill: '#fff', stroke: C.navy, 'stroke-width': 4 }));
  for (let v = min; v <= max; v++) {
    const y = Y(v), major = v % 5 === 0;
    g.append(s('line', { x1: tx + 22, x2: tx + 22 + (major ? 22 : 11), y1: y, y2: y, stroke: C.navy, 'stroke-width': v === 0 ? 4 : major ? 2.5 : 1.5 }));
    if (major) g.append(t(tx + 72, y, fmtN(v), { 'font-size': v === 0 ? 22 : 19, fill: v < 0 ? C.blue : v > 0 ? C.red : C.navy, 'font-weight': v === 0 ? 800 : 600 }));
  }
  g.append(s('rect', { x: tx - 120, y: Y(0), width: 90, height: bot - Y(0) + 4, fill: '#DDF1FF', rx: 8 }), t(tx - 75, bot - 8, 'below 0', { 'font-size': 15, fill: C.blue }));
  g.append(s('circle', { cx: tx, cy: bot + 42, r: 34, fill: '#FF5A5A', stroke: C.navy, 'stroke-width': 4 }));
  svg.append(g, liq, s('rect', { x: tx - 11, y: bot, width: 22, height: 30, fill: '#FF5A5A' }), lvl, over);
  const lab = t(tx - 76, 0, '', { 'font-size': 26, 'font-weight': 800, fill: C.navy });
  lvl.append(s('line', { x1: tx - 30, x2: tx + 22, y1: 0, y2: 0, stroke: C.navy, 'stroke-width': 3, 'stroke-dasharray': '4 4' }), lab);
  function render() { const y = Y(value); liq.setAttribute('y', y); liq.setAttribute('height', bot - y + 6); lvl.setAttribute('transform', `translate(0 ${y})`); lab.textContent = interactive || spec.showValue ? `${fmtN(value)}°` : ''; f.readout.textContent = interactive ? `${fmtN(value)}°C` : ''; }
  const setV = (v, sound) => { v = clamp(Math.round(v), min, max); if (v === value) return; value = v; render(); if (sound) vnote(v, min, max); opts.onChange?.(value); };
  if (interactive) {
    svg.classList.add('is-interactive');
    drag(svg, { start: (e) => setV(min + ((bot - svgPoint(svg, e).y) / (bot - top)) * (max - min)), move: (e) => setV(min + ((bot - svgPoint(svg, e).y) / (bot - top)) * (max - min), true) });
    f.controls.append(ctl('Colder', 'snowflake', () => setV(value - 1, true)), ctl('Warmer', 'sun', () => setV(value + 1, true)));
  }
  render();
  return { el: f.root, getValue: () => value, setValue: (v) => setV(v, true),
    demo: async () => {
      if (spec.change) {
        const start = spec.value; value = start; render(); await wait(200);
        const end = clamp(start + spec.change, min, max);
        const tag = s('g', {}, s('rect', { x: tx + 30, y: Y(end) - 18, width: 84, height: 34, rx: 17, fill: spec.change > 0 ? C.red : C.blue }), t(tx + 72, Y(end) - 1, `${spec.change > 0 ? '+' : '−'}${Math.abs(spec.change)}°`, { 'font-size': 18, fill: '#fff', 'font-weight': 800 }));
        await A.tweenValue(start, end, { duration: Math.min(2, 0.12 * Math.abs(spec.change)), onUpdate: (v) => { value = Math.round(v); render(); } });
        over.append(tag); sfx('pop');
      } else { const r = s('circle', { cx: tx, cy: Y(value), r: 26, fill: 'none', stroke: C.mint, 'stroke-width': 5, class: 'pulse-ring' }); over.append(r); }
    } };
}

export function zeropairs(spec, opts = {}) {
  const live = isLive(opts), tool = isTool(opts), explore = opts.mode === 'explore';
  const W2 = 760, H2 = 330, R = 24, MAT = { x: 20, y: 20, w: 720, h: 240 };
  const f = frame('viz-zeropairs'); const svg = svgRoot(W2, H2, 'Positive and negative counters', live ? 'is-interactive' : ''); f.stage.append(svg);
  const gMat = s('g'), gC = s('g'), over = s('g'); svg.append(gMat, gC, over);
  let list = [], uid = 0, pairsMade = 0, removed = { pos: 0, neg: 0 };
  const a0 = spec.a ?? 3, b0 = spec.b ?? -2;
  function layoutRow(n, row) { const k = Math.abs(n); const per = 12; const out = []; for (let i = 0; i < k; i++) { const r = row * 2 + Math.floor(i / per); out.push({ id: ++uid, sign: Math.sign(n), x: MAT.x + 50 + (i % per) * 56, y: MAT.y + 46 + r * 58 }); } return out; }
  function reset() { uid = 0; pairsMade = 0; removed = { pos: 0, neg: 0 }; list = [...layoutRow(a0, 0), ...(spec.sub ? [] : layoutRow(b0, 1))]; draw(); }
  function counterEl(c) {
    const g = s('g', { class: 'counter zp', transform: `translate(${c.x} ${c.y})`, 'data-id': c.id, role: live ? 'button' : null, 'aria-label': c.sign > 0 ? 'plus counter' : 'minus counter' });
    g.append(s('circle', { r: R, fill: c.sign > 0 ? C.lemon : C.coral, stroke: C.navy, 'stroke-width': 3 }), s('circle', { r: R - 7, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: 0.5 }), t(0, 1, c.sign > 0 ? '+' : '−', { 'font-size': 30, 'font-weight': 800 }));
    if (live) {
      let start = null, moved = false;
      drag(g, { start: (e) => { const p = svgPoint(svg, e); start = { px: p.x, py: p.y, x: c.x, y: c.y }; moved = false; gC.append(g); g.classList.add('dragging'); },
        move: (e) => { const p = svgPoint(svg, e); const dx = p.x - start.px, dy = p.y - start.py; if (Math.hypot(dx, dy) > 6) moved = true; c.x = clamp(start.x + dx, MAT.x + R, MAT.x + MAT.w - R); c.y = clamp(start.y + dy, MAT.y + R, MAT.y + MAT.h - R); g.setAttribute('transform', `translate(${c.x} ${c.y})`); },
        end: () => {
          g.classList.remove('dragging');
          if (!moved) { takeAway(c); return; }
          const hit = list.find((o) => o !== c && o.sign === -c.sign && Math.hypot(o.x - c.x, o.y - c.y) < R * 2.1);
          if (hit) cancel(c, hit); else note(c.sign > 0 ? 9 : 5, { inst: 'marimba', vel: 0.4 });
        } });
    }
    return g;
  }
  function cancel(c1, c2) {
    pairsMade++; sfx('cancel');
    const mx = (c1.x + c2.x) / 2, my = (c1.y + c2.y) / 2; const flash = s('g', {}, s('circle', { cx: mx, cy: my, r: 30, fill: '#fff', stroke: C.purple, 'stroke-width': 4 }), t(mx, my + 1, '0', { 'font-size': 26, 'font-weight': 800, fill: C.purple }));
    over.append(flash); A.to(flash, { opacity: 0, duration: 0.9, delay: 0.4, onComplete: () => flash.remove() });
    list = list.filter((o) => o !== c1 && o !== c2); draw();
  }
  function takeAway(c) {
    if (!live) return;
    removed[c.sign > 0 ? 'pos' : 'neg']++; note(c.sign > 0 ? 2 : 0, { inst: 'piano', vel: 0.45 });
    list = list.filter((o) => o !== c); draw();
  }
  function add(sign, n = 1) { for (let i = 0; i < n; i++) { const free = findSpot(); list.push({ id: ++uid, sign, ...free }); } note(sign > 0 ? 9 : 4, { inst: 'marimba' }); draw(); }
  function findSpot() { for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) { const x = MAT.x + 50 + i * 56, y = MAT.y + 46 + r * 58; if (!list.some((o) => Math.hypot(o.x - x, o.y - y) < R * 1.6)) return { x, y }; } return { x: MAT.x + 40 + Math.random() * 640, y: MAT.y + 40 + Math.random() * 160 }; }
  function draw() {
    clear(gMat); clear(gC);
    gMat.append(s('rect', { x: MAT.x, y: MAT.y, width: MAT.w, height: MAT.h, rx: 22, fill: '#F3EEFF', stroke: C.navy, 'stroke-width': 3, 'stroke-dasharray': '10 8' }));
    for (const c of list) gC.append(counterEl(c));
    const pos = list.filter((c) => c.sign > 0).length, neg = list.length - pos;
    svg.append(over);
    const info = s('g', {}, s('rect', { x: 20, y: 272, width: 720, height: 46, rx: 23, fill: '#fff', stroke: C.grey, 'stroke-width': 2 }),
      t(130, 296, `+ yellow: ${pos}`, { 'font-size': 20, 'font-weight': 800, fill: '#B08800' }), t(330, 296, `− red: ${neg}`, { 'font-size': 20, 'font-weight': 800, fill: C.red }),
      t(560, 296, `zero pairs made: ${pairsMade}`, { 'font-size': 18, 'font-weight': 700, fill: C.purple }));
    gMat.append(info);
    if (explore) f.readout.textContent = `${pos} − ${neg} = ${fmtN(pos - neg)}`;
    else if (!live) f.readout.textContent = '';
    else if (spec.sub && tool) f.readout.textContent = `Take away ${fmtN(Math.abs(b0))} ${b0 >= 0 ? 'yellow (+)' : 'red (−)'} counter${Math.abs(b0) === 1 ? '' : 's'}: tap to remove. Not enough? Press "Add a zero pair". Then count what is left.`;
    else if (tool) f.readout.textContent = 'Drag a + onto a − to make a zero pair. Count what is left!';
  }
  async function demo() {
    reset(); await wait(300);
    if (spec.sub) {
      const want = Math.abs(b0), sign = Math.sign(b0) || 1;
      for (let i = 0; i < want; i++) { let c = list.find((o) => o.sign === sign); if (!c) { add(1); add(-1); await wait(250); c = list.find((o) => o.sign === sign); } removed[sign > 0 ? 'pos' : 'neg']++; list = list.filter((o) => o !== c); note(i, { inst: 'piano', gap: 0 }); draw(); await wait(260); }
    }
    while (true) { const p = list.find((o) => o.sign > 0), n = list.find((o) => o.sign < 0); if (!p || !n) break; await A.to([gC.querySelector(`[data-id="${p.id}"]`), gC.querySelector(`[data-id="${n.id}"]`)], { scale: 0.6, duration: 0.18 }); cancel(p, n); await wait(220); }
    const v = list.reduce((a, c) => a + c.sign, 0);
    f.readout.textContent = `Left over: ${fmtN(v)}${spec.sub ? '' : ` → ${fmtN(a0)} + (${fmtN(b0)}) = ${fmtN(v)}`}`;
  }
  if (live) f.controls.append(ctl('Add +', 'plus', () => add(1)), ctl('Add −', 'minus', () => add(-1)), ctl('Add a zero pair', 'link', () => { add(1); add(-1); }), ctl('Start again', 'rotate-left', reset));
  if (explore) f.controls.append(ctl('Cancel pairs', 'wand-magic-sparkles', demo));
  reset();
  return { el: f.root, demo, hint: () => { f.readout.textContent = 'Each + and − together make 0. Pair them up, then count the counters left over.'; return true; } };
}
