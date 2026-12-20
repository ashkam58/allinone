// Counting objects, sequences, pairs, place value, comparing digits, column arithmetic, arrays, area models, sharing, step-by-step
import { h, s, C, A, frame, svgRoot, ctl, stepper, t, clear, sfx, note, vnote, isTool, isLive, svgPoint, drag, clamp, fmtN, wait } from './common.js';
import { iconSVG, shapeSVG } from './shapelib.js';
import { rich } from '../core/rich.js';

const svgG = (x, y, inner, cls) => { const g = s('g', { transform: `translate(${x} ${y})`, class: cls }); g.innerHTML = inner; return g; };
const badge = (x, y, n, col = C.navy) => s('g', { class: 'badge-n' }, s('circle', { cx: x + 14, cy: y - 14, r: 11, fill: col }), t(x + 14, y - 13, n, { 'font-size': 13, fill: '#fff', 'font-weight': 800 }));

// ---------------- objects (counting / ten frames / add & take away) ----------------
export function objects(spec, opts = {}) {
  const explore = opts.mode === 'explore', tool = isTool(opts), free = !!spec.free;
  let groups = spec.groups.map((g) => ({ ...g }));
  const f = frame('viz-objects'); let svg;
  let items = []; let counted = 0; let crossed = new Set(); let action = spec.crossOut ? 'away' : 'count';
  function layout() {
    const all = []; groups.forEach((g, gi) => { for (let i = 0; i < g.count; i++) all.push({ gi, icon: g.icon || 'star', color: g.color, ghost: g.ghost }); });
    const pos = []; let W, H;
    if (spec.frames || free) {
      const frames = Math.max(free ? 2 : 1, Math.ceil(all.length / 10)); const perRow = Math.min(frames, 2);
      W = perRow * 300 + 40; H = Math.ceil(frames / perRow) * 140 + 30;
      all.forEach((it, i) => { const fi = Math.floor(i / 10), k = i % 10; pos.push({ ...it, x: 50 + (fi % perRow) * 300 + (k % 5) * 54, y: 50 + Math.floor(fi / perRow) * 140 + Math.floor(k / 5) * 54, fi }); });
      return { pos, W, H, frames, perRow };
    }
    if (spec.side && groups.length === 2) {
      const per = 5; let maxRows = 1;
      groups.forEach((g, gi) => { let k = 0; for (const it of all.filter((a) => a.gi === gi)) { pos.push({ ...it, x: 50 + gi * 330 + (k % per) * 54, y: 54 + Math.floor(k / per) * 54 }); k++; } maxRows = Math.max(maxRows, Math.ceil(g.count / per)); });
      W = 640; H = maxRows * 54 + 60; return { pos, W, H };
    }
    const per = Math.min(10, Math.max(5, all.length <= 12 ? 6 : 10));
    all.forEach((it, i) => pos.push({ ...it, x: 44 + (i % per) * 54, y: 46 + Math.floor(i / per) * 54 }));
    W = Math.max(per * 54 + 40, 200); H = Math.ceil(all.length / per) * 54 + 40; return { pos, W, H };
  }
  const crossMark = (x, y) => s('g', { class: 'cross', 'pointer-events': 'none' }, s('line', { x1: x - 16, y1: y - 16, x2: x + 16, y2: y + 16, stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' }), s('line', { x1: x + 16, y1: y - 16, x2: x - 16, y2: y + 16, stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' }));
  function render() {
    clear(f.stage); counted = 0; items = [];
    const L = layout(); svg = svgRoot(L.W, L.H, 'Objects to count'); f.stage.append(svg);
    if (spec.frames || free) for (let fi = 0; fi < L.frames; fi++) { const x = 22 + (fi % L.perRow) * 300, y = 22 + Math.floor(fi / L.perRow) * 140; svg.append(s('rect', { x, y, width: 270, height: 112, rx: 14, fill: '#fff', stroke: C.navy, 'stroke-width': 3 })); for (let k = 1; k < 5; k++) svg.append(s('line', { x1: x + k * 54, x2: x + k * 54, y1: y, y2: y + 112, stroke: C.grey, 'stroke-width': 2 })); svg.append(s('line', { x1: x, x2: x + 270, y1: y + 56, y2: y + 56, stroke: C.grey, 'stroke-width': 2 })); }
    if (spec.side && groups.length === 2 && !free) svg.append(s('line', { x1: 320, x2: 320, y1: 10, y2: L.H - 10, stroke: C.grey, 'stroke-width': 3, 'stroke-dasharray': '6 6' }));
    L.pos.forEach((p, idx) => {
      const g = p.ghost ? svgG(p.x, p.y, `<circle r="15" fill="none" stroke="#B9B3D9" stroke-width="2.5" stroke-dasharray="4 4"/>`, 'obj ghost') : svgG(p.x, p.y, iconSVG(p.icon, p.color), 'obj');
      g.dataset.x = p.x; g.dataset.y = p.y; g.dataset.i = idx; svg.append(g);
      if (p.ghost) return; items.push(g);
      if (crossed.has(idx)) { g.style.opacity = 0.35; svg.append(crossMark(p.x, p.y)); }
      const tappable = spec.countable || tool || explore;
      if (tappable) { g.style.cursor = 'pointer'; g.addEventListener('click', () => tapItem(g, p, idx)); }
    });
    if (spec.crossOut && explore) crossOut(false);
    readout();
  }
  function tapItem(g, p, idx) {
    if (action === 'away') { if (crossed.has(idx)) crossed.delete(idx); else crossed.add(idx); note(crossed.has(idx) ? 2 : 6, { inst: 'piano', vel: 0.45 }); render(); return; }
    if (g.dataset.n) return; counted++; g.dataset.n = counted; svg.append(badge(p.x, p.y, counted)); sfx('count', counted - 1); A.pop(g); readout();
  }
  function readout() {
    const left = items.length - crossed.size;
    if (explore && spec.sum && !free) { const [a, b] = [groups[0].count, groups[1]?.count ?? spec.crossOut ?? 0]; f.readout.textContent = spec.sum === '+' ? `${a} + ${b} = ${a + b}` : `${a} − ${spec.crossOut} = ${a - spec.crossOut}`; return; }
    if (tool || free) { f.readout.textContent = action === 'away' ? (crossed.size ? `You took away ${crossed.size}. Tap "Count" to count what is left.` : 'Tap things to take them away.') : counted ? `You counted ${counted}` : free ? 'Add counters, then tap each one to count it.' : 'Tap each one to count it.'; return; }
    f.readout.textContent = spec.countable && counted ? `You counted ${counted}` : '';
  }
  function crossOut(animate = true) {
    const n = Math.min(spec.crossOut, items.length); const tgt = items.slice(items.length - n);
    tgt.forEach((g, i) => { const x = +g.dataset.x, y = +g.dataset.y; const xg = crossMark(x, y); svg.append(xg); g.style.opacity = 0.35; if (animate) A.from(xg, { opacity: 0, scale: 0.3, transformOrigin: `${x}px ${y}px`, duration: 0.25, delay: i * 0.12 }); });
    return items.slice(0, items.length - n);
  }
  async function demo() {
    crossed = new Set(); render();
    let list = items;
    if (spec.crossOut) { list = crossOut(true); await wait(spec.crossOut * 120 + 300); }
    let n = 0; for (const g of list) { n++; svg.append(badge(+g.dataset.x, +g.dataset.y, n, C.purple)); sfx('count', n - 1); A.pop(g); await wait(Math.max(90, 420 - list.length * 12)); }
    f.readout.textContent = spec.crossOut ? `${items.length} take away ${spec.crossOut} leaves ${n}` : spec.sum === '+' ? `${groups[0].count} + ${groups[1].count} = ${n}` : `Total: ${n}`;
  }
  if (explore && !free) groups.forEach((g, gi) => f.controls.append(stepper(groups.length > 1 ? `Group ${gi + 1}` : 'How many', () => groups[gi].count, (v) => { groups[gi].count = v; render(); }, { min: 0, max: 20 })));
  if (explore && spec.crossOut) f.controls.append(stepper('Take away', () => spec.crossOut, (v) => { spec.crossOut = Math.min(v, groups[0].count); render(); }, { min: 0, max: 20 }));
  if (free) groups.forEach((g, gi) => f.controls.append(ctl(`Add ${gi ? 'orange' : 'purple'}`, 'plus', () => { if (groups.reduce((a, x) => a + x.count, 0) < 40) { groups[gi].count++; note(gi ? 4 + groups[gi].count % 8 : 7 + groups[gi].count % 8); render(); } })));
  if (tool || free) {
    const modeBtn = (m, label, ic) => { const b = ctl(label, ic, () => { action = m; f.controls.querySelectorAll('.vbtn.mode').forEach((x) => x.classList.toggle('on', x === b)); readout(); }, { cls: `mode ${action === m ? 'on' : ''}` }); return b; };
    f.controls.append(modeBtn('count', 'Count', 'hand-pointer'), modeBtn('away', 'Take away', 'xmark'));
  }
  if (spec.countable || tool || free) f.controls.append(ctl('Start again', 'rotate-left', () => { crossed = new Set(); if (free) groups.forEach((g, i) => (g.count = spec.groups[i].count)); render(); }));
  render();
  return { el: f.root, demo };
}

// ---------------- sequence (number patterns) ----------------
export function sequence(spec, opts = {}) {
  const editable = opts.mode === 'explore';
  let start = spec.start ?? 3, step = spec.step ?? 4; const count = spec.count ?? 6;
  let items = spec.items || Array.from({ length: count }, (_, i) => start + i * step);
  let revealed = editable;
  const f = frame('viz-sequence'); const TW = 104, GAP = 34;
  function render() {
    clear(f.stage);
    if (editable) items = Array.from({ length: count }, (_, i) => start + i * step);
    const n = items.length, W = n * (TW + GAP) + 20, H = 210;
    const svg = svgRoot(W, H, 'Number pattern'); f.stage.append(svg);
    items.forEach((it, i) => {
      const x = 20 + i * (TW + GAP), y = 100; const miss = i === spec.missing && !revealed;
      svg.append(s('rect', { x, y, width: TW, height: 80, rx: 18, fill: miss ? '#fff' : i === spec.missing ? '#DFFBEF' : C.soft, stroke: miss ? C.purple : C.navy, 'stroke-width': 3.5, 'stroke-dasharray': miss ? '8 6' : null }));
      if (typeof it === 'object') { if (!miss) svg.append(svgG(x + TW / 2, y + 40, shapeSVG(it.shape, it.color, { size: 0.6 }))); else svg.append(t(x + TW / 2, y + 42, '?', { 'font-size': 40, fill: C.purple, 'font-weight': 800 })); }
      else svg.append(t(x + TW / 2, y + 42, miss ? '?' : fmtN(it), { 'font-size': String(it).length > 4 ? 24 : 32, fill: miss ? C.purple : C.navy, 'font-weight': 800 }));
      if (i > 0 && typeof it !== 'object' && (revealed || editable) && typeof items[i - 1] === 'number') {
        const d = it - items[i - 1]; const x0 = x - GAP - TW / 2, x1 = x + TW / 2;
        svg.append(s('path', { d: `M${x0} ${y - 6} Q${(x0 + x1) / 2} ${y - 60} ${x1} ${y - 6}`, fill: 'none', stroke: d >= 0 ? C.sky : C.coral, 'stroke-width': 3.5, 'stroke-dasharray': '6 5', class: 'seq-arc' }));
        svg.append(t((x0 + x1) / 2, y - 54, (d >= 0 ? '+' : '−') + fmtN(Math.abs(d)), { 'font-size': 26, fill: d >= 0 ? C.blue : C.red, 'font-weight': 800, class: 'seq-lab' }));
      }
    });
    if (editable) f.readout.textContent = `Rule: start at ${start}, ${step >= 0 ? 'add' : 'subtract'} ${Math.abs(step)} each time`;
  }
  async function demo() { revealed = true; render(); const arcs = f.stage.querySelectorAll('.seq-arc, .seq-lab'); A.from(arcs, { opacity: 0, y: 10, duration: 0.35, stagger: 0.12 }); sfx('pop'); }
  if (editable) f.controls.append(stepper('Start', () => start, (v) => { start = v; render(); }, { min: -20, max: 100 }), stepper('Jump', () => step, (v) => { step = v; render(); }, { min: -10, max: 25 }));
  render();
  return { el: f.root, demo };
}

// ---------------- pairs (even / odd) ----------------
export function pairs(spec, opts = {}) {
  let n = spec.n ?? 7; const explore = opts.mode === 'explore', live = isLive(opts); const f = frame('viz-pairs'); let svg; let made = 0;
  function render() {
    clear(f.stage); made = 0; const cols = Math.ceil(n / 2); const W = Math.max(cols * 64 + 60, 240), H = 200;
    svg = svgRoot(W, H, `${n} dots`, live ? 'is-interactive' : ''); f.stage.append(svg);
    for (let i = 0; i < n; i++) { const c = Math.floor(i / 2), r = i % 2; const g = svgG(40 + c * 64, 60 + r * 70, iconSVG('ball', r ? C.coral : C.sky)); if (live) { g.style.cursor = 'pointer'; g.addEventListener('click', () => pairUp(true)); } svg.append(g); }
    f.readout.textContent = explore ? `${n} is ${n % 2 ? 'odd — one is left without a partner' : 'even — every dot has a partner'}` : live ? 'Tap the dots to put them in pairs.' : '';
  }
  function pairUp(byTap) {
    const cols = Math.floor(n / 2);
    if (made < cols) { const r = s('rect', { x: 14 + made * 64, y: 30, width: 52, height: 130, rx: 24, fill: 'none', stroke: C.mint, 'stroke-width': 4 }); svg.append(r); A.from(r, { opacity: 0, duration: 0.25 }); sfx('count', made); made++; }
    if (made >= cols && (byTap || made === cols)) {
      if (n % 2 && !svg.querySelector('.left')) { const x = 40 + cols * 64; svg.append(s('circle', { cx: x, cy: 60, r: 24, fill: 'none', stroke: C.coral, 'stroke-width': 4, class: 'pulse-ring left' }), t(x, 120, 'no partner', { 'font-size': 15, fill: C.red, 'font-weight': 700 })); }
      if (!explore && live) f.readout.textContent = `${made} pairs made${n % 2 ? ' — and one dot has no partner.' : ' — every dot has a partner.'}`;
    }
  }
  async function demo() { render(); const cols = Math.floor(n / 2); for (let c = 0; c < cols; c++) { pairUp(false); await wait(160); } pairUp(true); f.readout.textContent = `${n} → ${Math.floor(n / 2)} pairs${n % 2 ? ' + 1 left over = ODD' : ', none left over = EVEN'}`; }
  if (explore) f.controls.append(stepper('Dots', () => n, (v) => { n = v; render(); }, { min: 1, max: 20 }), ctl('Make pairs', 'people-arrows', demo));
  else if (live) f.controls.append(ctl('Start again', 'rotate-left', render));
  render(); return { el: f.root, demo };
}

// ---------------- place value ----------------
const PNAMES = ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten thousands', 'Hundred thousands', 'Millions'];
const DNAMES = ['Tenths', 'Hundredths', 'Thousandths'];
const PCOL = [C.coral, C.sky, C.mint, C.purple, C.pink, '#FFB020', C.navy];
const single = (i) => PNAMES[i].toLowerCase().replace(/s$/, '');
export function placevalue(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore', tool = isTool(opts), live = isLive(opts);
  const dp = spec.decimals || 0;
  const valueToCounts = (v, n) => String(Math.round(Math.abs(v))).padStart(n, '0').split('').reverse().map(Number).slice(0, n);
  const cols = Math.max(spec.cols || String(Math.floor(Math.abs(spec.value || 0))).length, 1);
  const blocks = (spec.mode || 'blocks') === 'blocks' && cols <= 4 && !dp;
  let counts = spec.counts ? [...spec.counts] : valueToCounts(spec.value || 0, cols);
  while (counts.length < cols) counts.push(0);
  let hidden = !!spec.hideUntilDemo; let msg = '';
  const f = frame('viz-placevalue');
  const value = () => counts.reduce((s2, c, i) => s2 + c * 10 ** i, 0);
  const CW = [150, 230, 210, 210];
  let svg, colLeft = [];
  function renderBlocks() {
    clear(f.stage);
    const W = counts.slice(0, cols).reduce((a, _, i) => a + CW[i], 0) + 20, H = 400;
    svg = svgRoot(W, H, 'Place value blocks', live ? 'is-interactive' : ''); f.stage.append(svg);
    let x = 10; colLeft = [];
    for (let i = cols - 1; i >= 0; i--) {
      const w = CW[i]; const hl = spec.highlight === i; colLeft[i] = [x, x + w];
      svg.append(s('rect', { x: x + 4, y: 6, width: w - 8, height: H - 12, rx: 18, fill: hl ? '#FFF3C4' : '#fff', stroke: hl ? '#FFB020' : C.grey, 'stroke-width': hl ? 4 : 3, class: 'pv-colbg', 'data-col': i }));
      svg.append(s('rect', { x: x + 4, y: 6, width: w - 8, height: 40, rx: 18, fill: PCOL[i] }), t(x + w / 2, 27, PNAMES[i], { 'font-size': 19, fill: '#fff', 'font-weight': 800 }));
      const n = counts[i]; const g = s('g', { class: `pv-col pv-${i}` }); svg.append(g);
      if (hidden) g.append(t(x + w / 2, 200, '?', { 'font-size': 60, fill: C.grey, 'font-weight': 800 }));
      else for (let k = 0; k < Math.min(n, i === 2 ? 15 : 30); k++) { const b = blockShape(i, x, w, k, n); if (live) makeDraggable(b, i); g.append(b); }
      if (live || spec.showCounts) svg.append(t(x + w / 2, H - 28, hidden ? '?' : String(n), { 'font-size': 32, 'font-weight': 800, fill: n >= 10 ? C.red : C.navy }));
      if (live && n >= 10 && i < cols - 1) { const tb = s('g', { class: 'clickable pv-trade', role: 'button', 'aria-label': `Trade 10 ${PNAMES[i].toLowerCase()} for 1 ${single(i + 1)}` }, s('rect', { x: x + w / 2 - 62, y: H - 82, width: 124, height: 34, rx: 17, fill: C.lemon, stroke: C.navy, 'stroke-width': 2.5 }), t(x + w / 2, H - 64, 'Trade 10 →', { 'font-size': 16, 'font-weight': 800 })); tb.addEventListener('click', () => regroupAt(i)); svg.append(tb); }
      x += w;
    }
    if (msg) { const m = s('g', { class: 'pv-msg', 'pointer-events': 'none' }, s('rect', { x: W / 2 - 160, y: 160, width: 320, height: 50, rx: 25, fill: C.purple }), t(W / 2, 186, msg, { 'font-size': 20, fill: '#fff', 'font-weight': 800 })); svg.append(m); }
    readout();
  }
  function blockShape(i, x, w, k, n) {
    const cx = x + w / 2;
    if (i === 0) { const per = 5, r = Math.floor(k / per), c = k % per; return s('rect', { x: cx - 62 + c * 25, y: 62 + r * 25, width: 21, height: 21, rx: 4, fill: C.coral, stroke: C.navy, 'stroke-width': 2, class: 'pv-block' }); }
    if (i === 1) { const per = 10, r = Math.floor(k / per), c = k % per; const g = s('g', { class: 'pv-block' }); const rx = cx - 100 + c * 20, ry = 62 + r * 118; g.append(s('rect', { x: rx, y: ry, width: 16, height: 110, rx: 3, fill: C.sky, stroke: C.navy, 'stroke-width': 2 })); for (let j = 1; j < 10; j++) g.append(s('line', { x1: rx, x2: rx + 16, y1: ry + j * 11, y2: ry + j * 11, stroke: C.navy, 'stroke-width': 0.8, opacity: 0.5 })); return g; }
    if (i === 2) { const g = s('g', { class: 'pv-block' }); const ox = cx - 70 + (k % 5) * 10, oy = 62 + Math.floor(k / 5) * 104 + (k % 5) * 10; g.append(s('rect', { x: ox, y: oy, width: 100, height: 100, rx: 4, fill: C.mint, stroke: C.navy, 'stroke-width': 2 })); for (let j = 1; j < 10; j++) g.append(s('line', { x1: ox + j * 10, x2: ox + j * 10, y1: oy, y2: oy + 100, stroke: C.navy, 'stroke-width': 0.6, opacity: 0.45 }), s('line', { x1: ox, x2: ox + 100, y1: oy + j * 10, y2: oy + j * 10, stroke: C.navy, 'stroke-width': 0.6, opacity: 0.45 })); return g; }
    const g = s('g', { class: 'pv-block' }); const ox = cx - 60 + (k % 5) * 12, oy = 76 + Math.floor(k / 5) * 128 + (k % 5) * 14, sz = 80, d = 26;
    g.innerHTML = `<g stroke="${C.navy}" stroke-width="2.5" stroke-linejoin="round"><path d="M${ox} ${oy + d} L${ox + d} ${oy} L${ox + sz + d} ${oy} L${ox + sz} ${oy + d}Z" fill="#B49BFF"/><path d="M${ox + sz} ${oy + d} L${ox + sz + d} ${oy} L${ox + sz + d} ${oy + sz} L${ox + sz} ${oy + sz + d}Z" fill="#5B32D6"/><rect x="${ox}" y="${oy + d}" width="${sz}" height="${sz}" fill="${C.purple}"/></g>`; return g;
  }
  const colAt = (px) => colLeft.findIndex((r) => r && px >= r[0] && px <= r[1]);
  function makeDraggable(b, i) {
    b.style.cursor = 'grab'; let start = null, moved = false;
    drag(b, { start: (e) => { start = svgPoint(svg, e); moved = false; svg.append(b); b.classList.add('dragging'); },
      move: (e) => { const p = svgPoint(svg, e); if (Math.hypot(p.x - start.x, p.y - start.y) > 5) moved = true; b.setAttribute('transform', `translate(${p.x - start.x} ${p.y - start.y})`); },
      end: (e) => {
        b.classList.remove('dragging'); const p = svgPoint(svg, e); const j = colAt(p.x);
        if (!moved) { note(3 + i * 3, { inst: 'marimba' }); renderBlocks(); return; }
        if (j === i - 1) { counts[i]--; counts[j] += 10; flash(`1 ${single(i)} = 10 ${PNAMES[j].toLowerCase()}!`); sfx('snap', 4); note(9, { inst: 'bell', when: 0.1, gap: 0 }); }
        else if (j === i + 1 && counts[i] >= 10) { regroupAt(i); return; }
        else if (j === i + 1) { flash(`You need 10 ${PNAMES[i].toLowerCase()} to trade for 1 ${single(i + 1)}`); sfx('wrong'); }
        renderBlocks(); opts.onChange?.(value());
      } });
  }
  function flash(text) { msg = text; clearTimeout(flash.t); flash.t = setTimeout(() => { msg = ''; if (blocks && svg?.isConnected) renderBlocks(); }, 1700); }
  function renderChart() {
    clear(f.stage);
    const v = Math.abs(spec.value || 0); const intStr = String(Math.floor(v + 1e-9)); const decStr = dp ? (v.toFixed(dp).split('.')[1]) : '';
    const ncols = Math.max(cols, intStr.length); const cells = [];
    for (let i = ncols - 1; i >= 0; i--) cells.push({ name: PNAMES[i], d: intStr.padStart(ncols, '0')[ncols - 1 - i], p: i });
    if (dp) { cells.push({ dot: true }); for (let k = 0; k < dp; k++) cells.push({ name: DNAMES[k], d: decStr[k], p: -(k + 1) }); }
    const cw = 118, W = cells.reduce((a, c) => a + (c.dot ? 30 : cw), 0) + 20, H = 190;
    svg = svgRoot(W, H, 'Place value chart'); f.stage.append(svg);
    let x = 10;
    for (const c of cells) {
      if (c.dot) { svg.append(s('circle', { cx: x + 15, cy: 140, r: 7, fill: C.navy })); x += 30; continue; }
      const hl = spec.highlight === c.p; const col = c.p >= 0 ? PCOL[c.p] : [C.pink, '#FFB020', C.purple][-c.p - 1];
      svg.append(s('rect', { x: x + 3, y: 10, width: cw - 6, height: 62, rx: 14, fill: col }), t(x + cw / 2, 41, c.name, { 'font-size': c.name.length > 10 ? 13 : 16, fill: '#fff', 'font-weight': 800 }));
      const box = s('rect', { x: x + 3, y: 86, width: cw - 6, height: 92, rx: 16, fill: hl ? '#FFF3C4' : '#fff', stroke: hl ? '#FFB020' : C.navy, 'stroke-width': hl ? 5 : 3, class: hl ? 'pv-hl' : live ? 'clickable' : '' });
      svg.append(box, t(x + cw / 2, 134, hidden ? '?' : c.d, { 'font-size': 48, 'font-weight': 800, fill: hidden ? C.grey : C.navy }));
      if (live && !hidden) box.addEventListener('click', () => { const p = c.p; f.readout.textContent = `${c.d} in the ${c.name.toLowerCase()} place is worth ${fmtN(+c.d * 10 ** p)}`; note(5 + Math.max(p, -3), { inst: 'marimba' }); });
      x += cw;
    }
    f.readout.textContent = live ? 'Tap a digit to see what it is worth.' : '';
  }
  function readout() {
    const v = value();
    if (answer) f.readout.textContent = `Your number: ${fmtN(v)}`;
    else if (explore) f.readout.textContent = `${fmtN(v)} = ${counts.map((c, i) => [c, PNAMES[i].toLowerCase()]).reverse().filter(([c]) => c).map(([c, n]) => `${c} ${c === 1 ? n.replace(/s$/, '') : n}`).join(' + ') || '0'}`;
    else if (tool) f.readout.textContent = counts.some((c) => c >= 10) ? 'A column has 10 or more — drag 10 of them to the next column (or press "Trade 10").' : 'Use + and −, or drag a block to the column on its right to break it into 10 smaller blocks.';
    else f.readout.textContent = '';
  }
  const render = () => (blocks ? renderBlocks() : renderChart());
  async function regroupAt(i) {
    if (i >= cols - 1 || counts[i] < 10) return false;
    const g = f.stage.querySelector(`.pv-${i}`); if (g) { const kids = [...g.children].slice(-10); A.to(kids, { scale: 0.2, opacity: 0, duration: 0.35, stagger: 0.02, transformOrigin: '50% 50%' }); }
    for (let k = 0; k < 10; k++) note(2 + k, { inst: 'marimba', when: k * 0.03, gap: 0, vel: 0.4 });
    await wait(480); counts[i] -= 10; counts[i + 1] += 1; flash(`10 ${PNAMES[i].toLowerCase()} = 1 ${single(i + 1)}!`); sfx('snap', 12); renderBlocks(); opts.onChange?.(value());
    return true;
  }
  async function change(i, d) {
    if (d > 0) { counts[i]++; note(Math.min(16, counts[i] + i * 2), { inst: 'marimba' }); renderBlocks(); if (counts[i] >= 10 && answer) await regroupAt(i); }
    else if (counts[i] > 0) { counts[i]--; note(Math.max(0, counts[i] + i * 2), { inst: 'piano', vel: 0.4 }); renderBlocks(); }
    else if (i < cols - 1 && counts[i + 1] > 0) { counts[i + 1]--; counts[i] += 9; flash(`1 ${single(i + 1)} = 10 ${PNAMES[i].toLowerCase()}`); sfx('whoosh'); renderBlocks(); }
    opts.onChange?.(value());
  }
  if (blocks && live) {
    const row = h('div', { class: 'pv-buttons' });
    for (let i = cols - 1; i >= 0; i--) row.append(h('div', { class: 'pv-btn' }, h('button', { class: 'vbtn round', type: 'button', 'aria-label': `Remove one ${single(i)}`, onClick: () => change(i, -1) }, h('i', { class: 'fa-solid fa-minus' })), h('span', { text: PNAMES[i] }), h('button', { class: 'vbtn round', type: 'button', 'aria-label': `Add one ${single(i)}`, onClick: () => change(i, 1) }, h('i', { class: 'fa-solid fa-plus' }))));
    f.controls.append(row);
    if (tool || explore) f.controls.append(ctl('Start again', 'rotate-left', () => { counts = spec.counts ? [...spec.counts] : valueToCounts(spec.value || 0, cols); renderBlocks(); }));
  }
  async function demo() {
    hidden = false;
    if (!blocks) { render(); A.pop(f.stage.querySelector('.pv-hl'), 1.08); return; }
    if (counts.some((c) => c >= 10)) { renderBlocks(); await wait(400); for (let i = 0; i < cols - 1; i++) while (counts[i] >= 10) await regroupAt(i); return; }
    const target = [...counts]; counts = counts.map(() => 0); renderBlocks();
    for (let i = cols - 1; i >= 0; i--) for (let k = 0; k < target[i]; k++) { counts[i]++; renderBlocks(); sfx('count', k + i * 2); await wait(140); }
  }
  render();
  return { el: f.root, demo, getValue: value, setValue: async (v) => { counts = valueToCounts(v, cols); hidden = false; render(); opts.onChange?.(value()); } };
}

// ---------------- compare (place-aligned digits) ----------------
export function compare(spec, opts = {}) {
  const editable = opts.mode === 'explore';
  let nums = [...(spec.nums || [347, 374])]; const dp = spec.decimals ?? Math.max(0, ...nums.map((n) => (String(n).split('.')[1] || '').length));
  let shown = !spec.hideUntilDemo; const f = frame('viz-compare');
  function cellsOf(n) { const [i, d = ''] = Math.abs(n).toFixed(dp).split('.'); return { i, d }; }
  function render(hl = -1, diffAt = -1) {
    clear(f.stage);
    const parts = nums.map(cellsOf); const iw = Math.max(...parts.map((p) => p.i.length));
    const ncell = iw + (dp ? dp + 1 : 0), cw = 62, W = ncell * cw + 140, H = nums.length * 78 + 30;
    const svg = svgRoot(W, H, 'Digits lined up by place value'); f.stage.append(svg);
    if (hl >= 0) svg.append(s('rect', { x: 20 + hl * cw - 3, y: 8, width: cw, height: H - 16, rx: 12, fill: '#FFF3C4' }));
    parts.forEach((p, r) => {
      const row = (' '.repeat(iw - p.i.length) + p.i + (dp ? '.' + p.d : '')).split('');
      row.forEach((ch, c) => {
        if (ch === ' ') return; const x = 20 + c * cw, y = 20 + r * 78;
        if (ch === '.') { svg.append(s('circle', { cx: x + cw / 2, cy: y + 52, r: 6, fill: C.navy })); return; }
        let fill = '#fff'; if (c === diffAt) fill = nums[r] === Math.max(...nums) ? '#C8F7E4' : '#FFE0D6';
        svg.append(s('rect', { x: x + 4, y, width: cw - 8, height: 64, rx: 12, fill, stroke: C.navy, 'stroke-width': 3 }), t(x + cw / 2, y + 34, shown ? ch : '?', { 'font-size': 34, 'font-weight': 800, fill: shown ? C.navy : C.grey }));
      });
      if (nums[r] < 0) svg.append(t(8, 54 + r * 78, '−', { 'font-size': 30 }));
    });
    if (nums.length === 2 && (editable || diffAt >= 0 || (hl < 0 && diffAt === -2))) { const sym = nums[0] < nums[1] ? '<' : nums[0] > nums[1] ? '>' : '='; svg.append(s('circle', { cx: W - 56, cy: H / 2, r: 34, fill: C.purple }), t(W - 56, H / 2 + 2, sym, { 'font-size': 44, fill: '#fff', 'font-weight': 800 })); }
    if (editable) f.readout.textContent = `${fmtN(nums[0])} ${nums[0] < nums[1] ? 'is less than' : nums[0] > nums[1] ? 'is greater than' : 'equals'} ${fmtN(nums[1])}`;
  }
  async function demo() {
    shown = true; const parts = nums.map(cellsOf); const iw = Math.max(...parts.map((p) => p.i.length));
    const rows = parts.map((p) => (' '.repeat(iw - p.i.length) + p.i + (dp ? '.' + p.d : '')).split(''));
    for (let c = 0; c < rows[0].length; c++) { if (rows[0][c] === '.') continue; render(c); sfx('tap'); await wait(380); const col = rows.map((r) => r[c]); if (new Set(col).size > 1) { render(c, c); sfx('pop'); return; } }
    render(-1, -2);
  }
  if (editable) f.controls.append(stepper('Top', () => nums[0], (v) => { nums[0] = v; render(); }, { min: 0, max: 9999, fmt: fmtN }), stepper('Bottom', () => nums[1], (v) => { nums[1] = v; render(); }, { min: 0, max: 9999, fmt: fmtN }), ctl('New pair', 'shuffle', () => { const a = 100 + Math.floor(Math.random() * 900); const sw = String(a).split(''); [sw[1], sw[2]] = [sw[2], sw[1]]; nums = [a, Number(sw.join(''))]; render(); }), ctl('Compare', 'magnifying-glass', demo));
  render();
  return { el: f.root, demo };
}

// ---------------- column arithmetic (with a tap-to-write scratchpad in tool mode) ----------------
export function column(spec, opts = {}) {
  const { a, b, op } = spec; const tool = isTool(opts) || opts.mode === 'explore';
  const dp = spec.decimals ? Math.max(...[a, b].map((n) => (String(n).split('.')[1] || '').length), 0) : 0;
  const S = 10 ** dp; const A1 = Math.round(a * S), B1 = Math.round(b * S); const R1 = op === '+' ? A1 + B1 : A1 - B1;
  const n = Math.max(String(A1).length, String(B1).length, String(R1).length, dp + 1);
  const digs = (v) => String(v).padStart(n, ' ').split('');
  const f = frame('viz-column'); let svg; const cw = 62;
  const W = (n + 1) * cw + (dp ? 24 : 0) + 40, H = 330;
  const colX = (i) => 30 + cw + i * cw + (dp && i >= n - dp ? 24 : 0);
  const scratch = { res: Array(n).fill(''), carry: Array(n).fill('') };
  function base(resultDigits = [], marks = {}, hl = -1) {
    clear(f.stage); svg = svgRoot(W, H, 'Column method', tool ? 'is-interactive' : ''); f.stage.append(svg);
    if (hl >= 0) svg.append(s('rect', { x: colX(hl) - 4, y: 10, width: cw, height: H - 20, rx: 12, fill: '#FFF3C4' }));
    const top = digs(A1).map((ch, i) => (marks.top?.[i] != null ? String(marks.top[i]) : ch));
    digs(A1).forEach((ch, i) => { if (ch.trim()) { svg.append(t(colX(i) + cw / 2 - 4, 110, ch, { 'font-size': 44, 'font-weight': 700, fill: marks.top?.[i] != null ? C.grey : C.navy })); if (marks.top?.[i] != null) { svg.append(s('line', { x1: colX(i) + 10, x2: colX(i) + cw - 18, y1: 120, y2: 96, stroke: C.red, 'stroke-width': 3 })); svg.append(t(colX(i) + cw / 2 - 4, 62, top[i], { 'font-size': 24, fill: C.red, 'font-weight': 800 })); } } });
    digs(B1).forEach((ch, i) => { if (ch.trim()) svg.append(t(colX(i) + cw / 2 - 4, 178, ch, { 'font-size': 44, 'font-weight': 700 })); });
    svg.append(t(40, 178, op, { 'font-size': 44, 'font-weight': 700, fill: C.purple }));
    svg.append(s('line', { x1: 30, x2: W - 20, y1: 214, y2: 214, stroke: C.navy, 'stroke-width': 5, 'stroke-linecap': 'round' }));
    for (let i = 0; i < n; i++) {
      const d = resultDigits[i];
      if (d != null) { svg.append(t(colX(i) + cw / 2 - 4, 262, d, { 'font-size': 44, 'font-weight': 800, fill: C.green })); continue; }
      const box = s('rect', { x: colX(i) + 6, y: 232, width: cw - 20, height: 54, rx: 10, fill: tool ? '#fff' : 'none', stroke: tool ? C.purple : C.grey, 'stroke-width': 2.5, 'stroke-dasharray': '5 5', class: tool ? 'clickable' : '' });
      svg.append(box);
      if (tool) { svg.append(t(colX(i) + cw / 2 - 4, 262, scratch.res[i], { 'font-size': 40, 'font-weight': 800, fill: C.purple })); box.addEventListener('click', () => { const cur = scratch.res[i]; scratch.res[i] = cur === '' ? '0' : cur === '9' ? '' : String(+cur + 1); if (scratch.res[i] !== '') note(+scratch.res[i], { inst: 'marimba', gap: 0 }); base(); }); }
      if (tool && i > 0) { const cx = colX(i - 1) + cw / 2 - 4; const slot = s('circle', { cx, cy: 56, r: 15, fill: scratch.carry[i - 1] ? C.lemon : '#fff', stroke: C.grey, 'stroke-width': 2, 'stroke-dasharray': '3 3', class: 'clickable' }); svg.append(slot, t(cx, 57, scratch.carry[i - 1], { 'font-size': 18, 'font-weight': 800 })); slot.addEventListener('click', () => { const c = scratch.carry[i - 1]; scratch.carry[i - 1] = c === '' ? '1' : c === '1' && op === '−' ? '10' : ''; note(scratch.carry[i - 1] ? 12 : 8, { inst: 'bell', gap: 0 }); base(); }); }
    }
    for (const [i, v] of Object.entries(marks.carry || {})) svg.append(s('circle', { cx: colX(+i) + cw / 2 - 4, cy: 56, r: 15, fill: C.lemon }), t(colX(+i) + cw / 2 - 4, 57, v, { 'font-size': 20, 'font-weight': 800 }));
    if (dp) for (const y of [110, 178, 262]) svg.append(s('circle', { cx: colX(n - dp) - 12, cy: y + 14, r: 5, fill: C.navy }));
    if (tool) f.readout.textContent = `Work right to left. Tap a box to write a digit; tap a small circle to ${op === '+' ? 'carry 1' : 'mark a regroup'}.`;
  }
  async function demo() {
    const res = Array(n).fill(null); const marks = { carry: {}, top: {} };
    const ta = String(A1).padStart(n, '0').split('').map(Number), tb = String(B1).padStart(n, '0').split('').map(Number); const rs = String(Math.abs(R1)).padStart(n, ' ').split('');
    let carry = 0; const top = [...ta];
    for (let i = n - 1; i >= 0; i--) {
      base(res, marks, i); await wait(300);
      if (op === '+') { const sm = ta[i] + tb[i] + carry; carry = sm >= 10 ? 1 : 0; if (carry && i > 0) marks.carry[i - 1] = 1; }
      else if (top[i] < tb[i]) { let j = i - 1; while (j >= 0 && top[j] === 0) j--; if (j >= 0) { top[j]--; marks.top[j] = top[j]; for (let k = j + 1; k < i; k++) { top[k] = 9; marks.top[k] = 9; } top[i] += 10; marks.top[i] = top[i]; } }
      res[i] = rs[i] && rs[i].trim() ? rs[i] : null;
      base(res, marks, i); sfx('count', n - i); await wait(450);
    }
    base(res, marks, -1); f.readout.textContent = '';
  }
  base();
  return { el: f.root, demo };
}

// ---------------- arrays (drag the corner to build; tap rows to skip count) ----------------
export function array(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore', tool = isTool(opts), live = isLive(opts);
  let rows = spec.rows ?? 3, cols = spec.cols ?? 4; let hidden = !!spec.hideUntilDemo; let tapped = [];
  const f = frame('viz-array'); let svg; const G = 44, X0 = 20, Y0 = 20;
  const max = { r: spec.maxRows || 10, c: spec.maxCols || 12 };
  function render(demoRows = -1) {
    clear(f.stage); const showR = live ? Math.min(max.r, rows + 1) : rows, showC = live ? Math.min(max.c, cols + 1) : cols;
    const W = Math.max(showC * G + 150, 320), H = showR * G + 40;
    svg = svgRoot(W, H, `${rows} by ${cols} array`, live ? 'is-interactive' : ''); f.stage.append(svg);
    if (live) for (let r = 0; r < showR; r++) for (let c = 0; c < showC; c++) if (r >= rows || c >= cols) svg.append(s('circle', { cx: X0 + 14 + c * G, cy: Y0 + 14 + r * G, r: 6, fill: C.grey }));
    for (let r = 0; r < rows; r++) {
      const k = tapped.indexOf(r); const on = k >= 0 || r <= demoRows;
      const band = s('rect', { x: X0 - 6, y: Y0 - 6 + r * G, width: cols * G + 4, height: 40, rx: 20, fill: on ? '#E9E1FF' : 'transparent', class: tool || explore ? 'clickable' : '' });
      svg.append(band);
      if (tool || explore) band.addEventListener('click', () => { if (tapped.includes(r)) return; tapped.push(r); sfx('count', tapped.length - 1); render(); });
      for (let c = 0; c < cols; c++) svg.append(s('circle', { cx: X0 + 14 + c * G, cy: Y0 + 14 + r * G, r: 15, fill: hidden ? C.grey : r % 2 ? C.pink : C.purple, stroke: C.navy, 'stroke-width': 2.5, 'pointer-events': 'none' }));
      if (k >= 0) svg.append(t(X0 + cols * G + 34, Y0 + 15 + r * G, String((k + 1) * cols), { 'font-size': 22, 'font-weight': 800, fill: C.purple }));
      else if (r <= demoRows) svg.append(t(X0 + cols * G + 34, Y0 + 15 + r * G, String((r + 1) * cols), { 'font-size': 22, 'font-weight': 800, fill: C.purple }));
    }
    if (live) { const hd = s('g', { class: 'array-handle', role: 'slider', 'aria-label': 'Drag to change rows and columns' }, s('circle', { cx: X0 + cols * G - 4, cy: Y0 + rows * G - 4, r: 16, fill: C.coral, stroke: C.navy, 'stroke-width': 3.5 }), t(X0 + cols * G - 4, Y0 + rows * G - 3, '⤡', { 'font-size': 16, fill: '#fff', 'font-weight': 800 })); svg.append(hd);
      drag(hd, { move: (e) => { const p = svgPoint(svg, e); const nc = clamp(Math.round((p.x - X0 + 8) / G), 1, max.c), nr = clamp(Math.round((p.y - Y0 + 8) / G), 1, max.r); if (nc !== cols || nr !== rows) { cols = nc; rows = nr; tapped = []; note(Math.min(16, Math.round((rows * cols) / 8)), { inst: 'pluck' }); render(); syncSteppers(); opts.onChange?.({ rows, cols }); } } }); }
    f.readout.textContent = answer ? `${rows} row${rows > 1 ? 's' : ''} of ${cols}` : explore ? `${rows} rows × ${cols} columns = ${rows * cols}` : tool ? (tapped.length ? `${tapped.length} row${tapped.length > 1 ? 's' : ''} counted: ${tapped.length * cols}` : `${rows} rows of ${cols}. Drag the orange corner to resize; tap each row to skip count.`) : '';
  }
  const syncSteppers = () => f.controls.querySelectorAll('.stepper').forEach((st) => st.refresh?.());
  async function demo() { hidden = false; tapped = []; for (let r = 0; r < rows; r++) { render(r); sfx('count', r); await wait(Math.max(160, 500 - rows * 30)); } f.readout.textContent = `${Array(rows).fill(cols).join(' + ')} = ${rows * cols}  →  ${rows} × ${cols} = ${rows * cols}`; }
  if (live) f.controls.append(stepper('Rows', () => rows, (v) => { rows = v; tapped = []; render(); opts.onChange?.({ rows, cols }); }, { min: 1, max: max.r }), stepper('Columns', () => cols, (v) => { cols = v; tapped = []; render(); opts.onChange?.({ rows, cols }); }, { min: 1, max: max.c }));
  if (explore) f.controls.append(ctl('Count rows', 'list-ol', demo));
  if (tool) f.controls.append(ctl('Clear counting', 'eraser', () => { tapped = []; render(); }));
  render();
  return { el: f.root, demo, getValue: () => ({ rows, cols }), setValue: (v) => { rows = v.rows; cols = v.cols; tapped = []; render(); syncSteppers(); opts.onChange?.({ rows, cols }); } };
}

// ---------------- area model ----------------
export function areamodel(spec) {
  const split = (n) => String(n).split('').map((d, i, a) => +d * 10 ** (a.length - 1 - i)).filter(Boolean);
  const A1 = split(spec.a), B1 = spec.b >= 10 ? split(spec.b) : [spec.b];
  const f = frame('viz-areamodel'); const W = 760, H = 360, X0 = 90, Y0 = 60, AW = W - X0 - 30, AH = H - Y0 - 60;
  const wOf = (arr, total, i) => Math.max(70, (arr[i] / arr.reduce((a, b) => a + b, 0)) * total);
  const ws = A1.map((_, i) => wOf(A1, AW, i)), hs = B1.map((_, i) => wOf(B1, AH, i));
  const sw = ws.reduce((a, b) => a + b), sh = hs.reduce((a, b) => a + b); const kx = AW / sw, ky = AH / sh;
  let svg; const cells = [];
  function render(show = -1) {
    clear(f.stage); svg = svgRoot(W, H, 'Area model'); f.stage.append(svg); cells.length = 0;
    let y = Y0; const cols = [C.soft, '#E0F5FF', '#DFFBEF', '#FFF3C4'];
    B1.forEach((b, j) => { let x = X0; svg.append(t(X0 - 40, y + (hs[j] * ky) / 2, fmtN(b), { 'font-size': 24, 'font-weight': 800, fill: C.coral }));
      A1.forEach((a, i) => { const w = ws[i] * kx, hh = hs[j] * ky; const k = j * A1.length + i;
        svg.append(s('rect', { x, y, width: w, height: hh, fill: cols[(i + j) % 4], stroke: C.navy, 'stroke-width': 3 }));
        svg.append(t(x + w / 2, y + hh / 2 - (k <= show ? 14 : 0), `${fmtN(a)} × ${fmtN(b)}`, { 'font-size': 18, fill: C.navy }));
        if (k <= show) svg.append(t(x + w / 2, y + hh / 2 + 16, fmtN(a * b), { 'font-size': 24, fill: C.green, 'font-weight': 800 }));
        if (j === 0) svg.append(t(x + w / 2, Y0 - 24, fmtN(a), { 'font-size': 24, 'font-weight': 800, fill: C.purple }));
        cells.push(a * b); x += w; });
      y += hs[j] * ky; });
    if (show >= A1.length * B1.length - 1) svg.append(t(W / 2, H - 22, `${cells.map(fmtN).join(' + ')} = ${fmtN(spec.a * spec.b)}`, { 'font-size': 22, 'font-weight': 800, fill: C.navy }));
  }
  async function demo() { for (let k = 0; k < A1.length * B1.length; k++) { render(k); sfx('pop', k); await wait(450); } }
  render(); return { el: f.root, demo };
}

// ---------------- sharing (division) ----------------
export function share(spec, opts = {}) {
  const editable = opts.mode === 'explore'; const interactive = spec.interactive || isLive(opts);
  let total = spec.total ?? 12, groups = spec.groups ?? 3; const icon = spec.icon || 'candy';
  let plates = []; let pile = 0;
  const f = frame('viz-share'); let svg, W, H;
  const reset = () => { plates = Array(groups).fill(0); pile = total; };
  function render() {
    clear(f.stage);
    const perRow = Math.min(12, Math.max(6, Math.ceil(total / 3)));
    W = Math.max(groups * 170 + 40, perRow * 58 + 60); H = 140 + Math.ceil(total / perRow) * 54 + 150;
    svg = svgRoot(W, H, `Share ${total} between ${groups}`); f.stage.append(svg);
    svg.append(s('rect', { x: 14, y: 12, width: W - 28, height: Math.ceil(total / perRow) * 54 + 30, rx: 22, fill: '#FFF3E8', stroke: C.coral, 'stroke-width': 3, 'stroke-dasharray': '8 6' }));
    const ox = (W - perRow * 58) / 2 + 29; for (let i = 0; i < pile; i++) { const g = svgG(ox + (i % perRow) * 58, 44 + Math.floor(i / perRow) * 54, `<g transform="scale(1.15)">${iconSVG(icon)}</g>`, 'share-item'); if (interactive) makeDraggable(g); svg.append(g); }
    const py = H - 90; const pw = (W - 40) / groups;
    for (let p = 0; p < groups; p++) {
      const cx = 20 + pw * p + pw / 2; const plate = s('g', { class: 'plate', 'data-p': p });
      plate.append(s('ellipse', { cx, cy: py + 30, rx: Math.min(76, pw / 2 - 6), ry: 40, fill: '#fff', stroke: C.navy, 'stroke-width': 3.5 }));
      const n = plates[p]; for (let k = 0; k < n; k++) plate.append(svgG(cx - 40 + (k % 4) * 27, py + 16 + Math.floor(k / 4) * 22, `<g transform="scale(.62)">${iconSVG(icon)}</g>`));
      plate.append(s('circle', { cx: cx + Math.min(76, pw / 2 - 6) - 6, cy: py - 4, r: 17, fill: C.purple }), t(cx + Math.min(76, pw / 2 - 6) - 6, py - 3, String(n), { 'font-size': 18, fill: '#fff', 'font-weight': 800 }));
      if (interactive) plate.addEventListener('click', () => { if (pile > 0) { pile--; plates[p]++; sfx('pop', p); render(); emit(); } });
      svg.append(plate);
    }
    f.readout.textContent = `Plates: ${plates.join(', ')}${pile ? `  ·  Left in the pile: ${pile}` : '  ·  Pile empty!'}${!pile && plates.every((x) => x === plates[0]) ? `  →  ${total} ÷ ${groups} = ${plates[0]}` : ''}`;
  }
  const emit = () => opts.onChange?.(plates.slice());
  function makeDraggable(g) {
    g.style.cursor = 'grab'; let start = null;
    drag(g, { start: (e) => { start = svgPoint(svg, e); g.classList.add('dragging'); }, move: (e) => { const p = svgPoint(svg, e); g.setAttribute('transform', `translate(${p.x} ${p.y})`); },
      end: (e) => { const p = svgPoint(svg, e); const pw = (W - 40) / groups; const idx = Math.floor((p.x - 20) / pw); if (p.y > H - 160 && idx >= 0 && idx < groups && pile > 0) { pile--; plates[idx]++; sfx('pop', idx); emit(); } render(); } });
  }
  async function dealRound() { if (pile < groups && pile > 0 && !spec.allowPartial) { for (let p = 0; p < groups && pile > 0; p++) { pile--; plates[p]++; render(); sfx('pop', p); await wait(160); } emit(); return; } for (let p = 0; p < groups && pile > 0; p++) { pile--; plates[p]++; render(); sfx('pop', p); await wait(160); } emit(); }
  async function demo() {
    if (spec.mode === 'groups') { // make groups of perGroup
      groups = Math.ceil(total / spec.perGroup); reset(); render();
      for (let p = 0; p < groups; p++) for (let k = 0; k < spec.perGroup && pile > 0; k++) { pile--; plates[p]++; render(); sfx('pop', p); await wait(90); }
      f.readout.textContent = `${groups - 1} full group${groups > 2 ? 's' : ''} of ${spec.perGroup}, and ${plates.at(-1)} in the last group`; return;
    }
    reset(); render(); await wait(300);
    while (pile >= groups) { for (let p = 0; p < groups; p++) { pile--; plates[p]++; render(); sfx('pop', p); await wait(Math.max(60, 260 - total * 4)); } }
    if (pile) f.readout.textContent = `Each plate gets ${plates[0]}, with ${pile} left over (the remainder)`;
  }
  if (interactive) f.controls.append(ctl('Deal one each', 'hand-holding-heart', dealRound), ctl('Start again', 'rotate-left', () => { reset(); render(); emit(); }));
  if (editable) f.controls.append(stepper('Items', () => total, (v) => { total = v; reset(); render(); }, { min: 1, max: 40 }), stepper('Plates', () => groups, (v) => { groups = v; reset(); render(); }, { min: 1, max: 8 }));
  reset(); render();
  return { el: f.root, demo, getValue: () => plates.slice() };
}

// ---------------- steps (worked reasoning) ----------------
export function steps(spec, opts = {}) {
  const lines = spec.lines || []; const notes = spec.notes || [];
  let shown = spec.hideUntilDemo ? 0 : Math.min(lines.length, spec.start ?? 1);
  const f = frame('viz-steps');
  const list = h('ol', { class: 'steps-list' }); f.stage.append(list);
  const next = ctl('Next step', 'forward-step', () => { if (shown < lines.length) { shown++; render(true); } });
  function render(animate) {
    list.innerHTML = '';
    lines.forEach((ln, i) => { if (i >= shown) return; const li = h('li', { class: `step-line ${i === shown - 1 && animate ? 'is-new' : ''}`, html: rich(ln) }); list.append(li); if (i === shown - 1 && animate) { A.from(li, { opacity: 0, x: -20, duration: 0.35 }); sfx('pop', i); } });
    if (!shown) list.append(h('li', { class: 'step-line muted', text: 'Tap "Show me" to see it worked out step by step.' }));
    f.readout.innerHTML = notes.length && shown > 1 ? rich(notes[Math.min(notes.length - 1, shown - 2)]) : '';
    next.disabled = shown >= lines.length;
  }
  if (lines.length > 1 && opts.mode === 'explore') f.controls.append(next);
  async function demo() { while (shown < lines.length) { shown++; render(true); await wait(650); } }
  render(false);
  // a hint reveals one more line, but never the final answer line
  const hint = () => { if (shown < lines.length - 1) { shown++; render(true); return true; } return false; };
  return { el: f.root, demo, hint };
}
