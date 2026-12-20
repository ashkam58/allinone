// Balance scale, mystery box, function machine, algebra tiles, coordinate plane, powers
import { h, s, C, A, frame, svgRoot, ctl, stepper, t, clear, token, drawPath, sfx, svgPoint, drag, clamp, fmtN, wait } from './common.js';
import { rich } from '../core/rich.js';

const poly = (x, c, v = 'x') => { const p = []; if (x) p.push((x < 0 ? '−' : '') + (Math.abs(x) === 1 ? '' : Math.abs(x)) + v); if (c || !p.length) p.push(p.length ? (c < 0 ? `− ${Math.abs(c)}` : `+ ${c}`) : fmtN(c)); return p.join(' '); };

// ---------------- balance scale ----------------
export function balance(spec, opts = {}) {
  const explore = opts.mode === 'explore'; const xv = spec.xValue ?? 1;
  const init = { L: { x: spec.left?.x ?? 1, u: spec.left?.units ?? 0 }, R: { x: spec.right?.x ?? 0, u: spec.right?.units ?? 0 } };
  let st = structuredClone(init); let revealed = false; let msg = '';
  const f = frame('viz-balance'); const W = 860, H = 380, PX = [210, 650];
  const weight = (side) => side.x * xv + side.u;
  function render() {
    clear(f.stage); const svg = svgRoot(W, H, 'Balance scale'); f.stage.append(svg);
    const diff = weight(st.R) - weight(st.L); const ang = clamp(diff * 2.2, -12, 12);
    svg.append(s('path', { d: `M${W / 2 - 70} ${H - 18} L${W / 2} ${H - 120} L${W / 2 + 70} ${H - 18}Z`, fill: C.purple, stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    svg.append(s('rect', { x: W / 2 - 110, y: H - 26, width: 220, height: 18, rx: 9, fill: C.navy }));
    const beam = s('g', { transform: `rotate(${ang} ${W / 2} 112)` }); svg.append(beam);
    beam.append(s('rect', { x: PX[0] - 30, y: 104, width: PX[1] - PX[0] + 60, height: 16, rx: 8, fill: '#FFB020', stroke: C.navy, 'stroke-width': 3.5 }), s('circle', { cx: W / 2, cy: 112, r: 12, fill: C.lemon, stroke: C.navy, 'stroke-width': 3.5 }));
    [st.L, st.R].forEach((side, i) => {
      const rad = (ang * Math.PI) / 180, dx = PX[i] - W / 2; const px = W / 2 + dx * Math.cos(rad), py = 112 + dx * Math.sin(rad);
      svg.append(s('line', { x1: px, y1: py, x2: px - 110, y2: py + 120, stroke: C.navy, 'stroke-width': 2.5 }), s('line', { x1: px, y1: py, x2: px + 110, y2: py + 120, stroke: C.navy, 'stroke-width': 2.5 }));
      svg.append(s('path', { d: `M${px - 150} ${py + 120} Q${px} ${py + 180} ${px + 150} ${py + 120}Z`, fill: '#E0F5FF', stroke: C.navy, 'stroke-width': 3.5 }));
      const items = [...Array(side.x).fill('x'), ...Array(side.u).fill('u')]; const per = 6;
      items.forEach((it, k) => {
        const row = Math.floor(k / per), col = k % per, n = Math.min(per, items.length - row * per); const x = px - (n * 42) / 2 + col * 42 + 21, y = py + 110 - row * 42;
        if (it === 'x') { const g = s('g', { class: 'bx' }, s('rect', { x: x - 18, y: y - 40, width: 36, height: 44, rx: 7, fill: C.purple, stroke: C.navy, 'stroke-width': 3 }), t(x, y - 17, revealed ? String(xv) : 'x', { 'font-size': revealed ? 20 : 26, fill: '#fff', 'font-weight': 800 })); svg.append(g); }
        else { const g = s('g', { class: 'bu clickable' }, s('rect', { x: x - 16, y: y - 32, width: 32, height: 32, rx: 6, fill: C.lemon, stroke: C.navy, 'stroke-width': 3 }), t(x, y - 15, '1', { 'font-size': 18, fill: C.navy, 'font-weight': 800 })); g.addEventListener('click', () => { side.u--; msg = weight(st.L) === weight(st.R) ? 'Balanced again!' : 'Uh-oh, it tipped! Do the same to the other side.'; sfx(weight(st.L) === weight(st.R) ? 'pop' : 'tap'); render(); }); svg.append(g); }
      });
    });
    if (msg) svg.append(s('rect', { x: W / 2 - 200, y: 14, width: 400, height: 40, rx: 20, fill: msg.startsWith('Uh') ? C.coral : C.mint }), t(W / 2, 35, msg, { 'font-size': 18, fill: '#fff', 'font-weight': 800 }));
    f.readout.innerHTML = `${poly(st.L.x, st.L.u)} = ${poly(st.R.x, st.R.u)}${revealed ? `  →  <strong>x = ${xv}</strong>` : ''}`;
    canSplit = st.L.u === 0 && st.R.x === 0 && st.L.x > 1 && st.R.u % st.L.x === 0;
    if (splitBtn) splitBtn.disabled = !canSplit;
    if (takeBtn) takeBtn.disabled = !(st.L.u > 0 && st.R.u > 0);
  }
  let canSplit = false, splitBtn = null, takeBtn = null;
  const takeBoth = async () => { if (st.L.u > 0 && st.R.u > 0) { st.L.u--; st.R.u--; msg = 'Still balanced!'; sfx('pop', st.L.u); render(); } };
  const split = () => { if (!canSplit) return; const k = st.L.x; st.R.u /= k; st.L.x = 1; msg = `Split both sides into ${k} equal groups`; sfx('levelup'); render(); };
  async function demo() {
    st = structuredClone(init); revealed = false; msg = ''; render(); await wait(400);
    while (st.L.u > 0 && st.R.u > 0) { await takeBoth(); await wait(260); }
    if (canSplit) { await wait(300); split(); await wait(700); }
    revealed = true; msg = `x = ${xv}`; sfx('correct'); render();
  }
  if (!spec.noSolve) {
    takeBtn = ctl('Take 1 from both sides', 'minus', takeBoth); splitBtn = ctl('Split into equal groups', 'divide', split);
    f.controls.append(takeBtn, splitBtn, ctl('Reset', 'rotate-left', () => { st = structuredClone(init); revealed = false; msg = ''; render(); }));
    if (explore) f.controls.append(ctl('Reveal x', 'box-open', () => { revealed = true; render(); }));
  }
  render();
  return { el: f.root, demo };
}

// ---------------- mystery box ----------------
export function mystery(spec) {
  const f = frame('viz-mystery'); let open = false;
  function render() {
    clear(f.stage); const svg = svgRoot(700, 260, 'Mystery box'); f.stage.append(svg);
    const g = s('g', { transform: 'translate(150 130)' });
    g.append(s('rect', { x: -70, y: -40, width: 140, height: 110, rx: 12, fill: C.purple, stroke: C.navy, 'stroke-width': 4 }), s('rect', { x: -12, y: -40, width: 24, height: 110, fill: C.lemon }));
    const lid = s('g', { transform: open ? 'translate(-40 -70) rotate(-28)' : '' }, s('rect', { x: -80, y: -66, width: 160, height: 30, rx: 8, fill: '#9B78FF', stroke: C.navy, 'stroke-width': 4 }), s('rect', { x: -12, y: -66, width: 24, height: 30, fill: C.lemon }));
    g.append(lid);
    g.append(open ? s('g', {}, s('circle', { cx: 0, cy: -62, r: 34, fill: '#fff', stroke: C.navy, 'stroke-width': 4 }), t(0, -60, String(spec.value), { 'font-size': 34, 'font-weight': 800, fill: C.navy })) : t(0, 16, spec.letter || '?', { 'font-size': 48, 'font-weight': 800, fill: '#fff' }));
    svg.append(g);
    const expr = h('div', { class: 'mystery-expr', html: rich(open ? `${spec.expr.replace(/\[\[box\]\]/g, String(spec.value)).replace(new RegExp(`(\\d*)${spec.letter || '§'}`, 'g'), (m, k) => (k ? `${k} × ${spec.value}` : String(spec.value)))}${spec.hidden ? '' : ` = ${spec.result}`}` : spec.expr) });
    f.stage.append(expr);
  }
  async function demo() { open = true; render(); sfx('levelup'); A.from(f.stage.querySelector('circle'), { scale: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(2)' }); }
  render(); return { el: f.root, demo };
}

// ---------------- function machine ----------------
const OPS = { '+': (x, n) => x + n, '−': (x, n) => x - n, '×': (x, n) => x * n, '÷': (x, n) => x / n };
export function machine(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let input = spec.input ?? 3; const rule = spec.rule || [['×', 2]];
  let table = (spec.table || []).map((r) => [...r]); let showRule = !!spec.showRule; let busy = false; let out = null; let showIn = !spec.hideInput;
  const f = frame('viz-machine'); let svg, ball, gears;
  const ruleTxt = () => rule.map(([o, n]) => `${o} ${n}`).join('  then  ');
  function render(panel = null) {
    clear(f.stage); svg = svgRoot(820, 260, 'Function machine'); f.stage.append(svg);
    svg.append(s('path', { d: 'M40 60 L150 60 L130 120 L60 120Z', fill: '#E0F5FF', stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round' }), t(95, 40, spec.varName ? `${spec.varName} =` : 'IN', { 'font-size': 18, fill: C.blue, 'font-weight': 800 }));
    svg.append(s('rect', { x: 200, y: 40, width: 420, height: 170, rx: 30, fill: C.mint, stroke: C.navy, 'stroke-width': 4 }));
    gears = s('g'); [[260, 180, 22], [560, 70, 18], [585, 180, 14]].forEach(([x, y, r]) => { const g2 = s('g', { transform: `translate(${x} ${y})` }); g2.innerHTML = `<g class="gear"><circle r="${r}" fill="#FFD93D" stroke="${C.navy}" stroke-width="3"/>${Array.from({ length: 8 }, (_, i) => `<rect x="-4" y="${-r - 7}" width="8" height="10" rx="2" fill="#FFD93D" stroke="${C.navy}" stroke-width="2.5" transform="rotate(${i * 45})"/>`).join('')}<circle r="${r * 0.35}" fill="${C.navy}"/></g>`; gears.append(g2); }); svg.append(gears);
    svg.append(s('rect', { x: 280, y: 78, width: 260, height: 90, rx: 16, fill: C.navy }));
    svg.append(t(410, 123, panel ?? (showRule ? ruleTxt() : '? ? ?'), { 'font-size': panel || showRule ? (ruleTxt().length > 16 ? 26 : 32) : 34, fill: '#7CF7FF', 'font-weight': 800, class: 'mach-panel' }));
    svg.append(s('path', { d: 'M670 140 L780 140 L780 200 L670 200', fill: 'none', stroke: C.navy, 'stroke-width': 4 }), t(725, 120, 'OUT', { 'font-size': 18, fill: C.green, 'font-weight': 800 }));
    ball = s('g', { transform: 'translate(95 90)' }, s('circle', { r: 30, fill: C.lemon, stroke: C.navy, 'stroke-width': 4 }), t(0, 1, showIn ? fmtN(input) : '?', { 'font-size': String(input).length > 3 ? 20 : 26, 'font-weight': 800, fill: C.navy, class: 'ball-n' }));
    svg.append(ball);
    if (out != null) svg.append(s('g', { transform: 'translate(725 170)' }, s('circle', { r: 30, fill: C.coral, stroke: C.navy, 'stroke-width': 4 }), t(0, 1, fmtN(out), { 'font-size': String(out).length > 3 ? 20 : 26, 'font-weight': 800, fill: '#fff' })));
    if (table.length) { const tb = h('table', { class: 'io-table' }, h('thead', {}, h('tr', {}, h('th', { text: spec.varName ? spec.varName : 'In' }), h('th', { text: 'Out' }))), h('tbody', {}, ...table.map(([a, b]) => h('tr', {}, h('td', { text: fmtN(a) }), h('td', { text: fmtN(b) }))))); f.stage.append(tb); }
    f.readout.textContent = explore ? `Rule: ${ruleTxt()}` : '';
  }
  async function run(x) {
    if (busy) return; busy = true; showIn = true; out = null; input = x; render();
    await A.to(ball, { attr: { transform: 'translate(260 125)' }, duration: 0.6, ease: 'power2.in' }); ball.setAttribute('opacity', '0');
    svg.querySelectorAll('.gear').forEach((g) => g.classList.add('spin'));
    let v = x;
    for (const [o, n] of rule) { const nv = OPS[o](v, n); svg.querySelector('.mach-panel').textContent = `${fmtN(v)} ${o} ${n} = ${fmtN(nv)}`; sfx('pop'); v = nv; await wait(900); }
    out = v; if (!table.some(([a]) => a === x)) table.push([x, v]); busy = false; render(showRule ? null : `${fmtN(x)} → ${fmtN(v)}`); sfx('correct');
  }
  async function demo() { showRule = true; if (spec.table && !spec.input) { render(); return; } await run(input); }
  if (explore) f.controls.append(stepper(spec.varName ? `${spec.varName}` : 'Input', () => input, (v) => { input = v; out = null; render(); }, { min: -20, max: 50 }), ctl('Run', 'play', () => run(input)), ctl('Clear table', 'eraser', () => { table = []; out = null; render(); }));
  render(); return { el: f.root, demo };
}

// ---------------- algebra tiles ----------------
export function algtiles(spec, opts = {}) {
  const explore = opts.mode === 'explore';
  let terms = Array.isArray(spec.terms) ? spec.terms.map((o) => ({ ...o })) : spec.terms ? Object.entries(spec.terms).map(([k, v]) => ({ [k]: v })) : [];
  let tidy = false; const f = frame('viz-algtiles');
  const tot = (k) => (spec.rows ? spec.rows * (spec.inner[k] || 0) : terms.reduce((a, o) => a + (o[k] || 0), 0));
  const letters = () => [...new Set(terms.flatMap((o) => Object.keys(o)).concat(spec.inner ? Object.keys(spec.inner) : []).filter((k) => k !== 'c'))];
  function tile(svg, kind, sign, x, y, v = 'x') {
    const pos = sign > 0; const col = kind === 'c' ? (pos ? C.lemon : C.coral) : pos ? (v === 'y' ? C.sky : C.mint) : C.coral;
    const w = kind === 'c' ? 30 : 30, hh = kind === 'c' ? 30 : 88;
    svg.append(s('rect', { x, y: y + (kind === 'c' ? 58 : 0), width: w, height: hh, rx: 6, fill: col, stroke: C.navy, 'stroke-width': 2.5, 'stroke-dasharray': pos ? null : '5 3' }), t(x + w / 2, y + (kind === 'c' ? 73 : 44), `${pos ? '' : '−'}${kind === 'c' ? '1' : v}`, { 'font-size': 15, fill: C.navy, 'font-weight': 800 }));
    return w + 8;
  }
  function render() {
    clear(f.stage);
    const groups = [];
    if (spec.rows) for (let r = 0; r < spec.rows; r++) groups.push(Object.entries(spec.inner));
    else if (tidy) { for (const k of letters()) if (tot(k)) groups.push([[k, tot(k)]]); if (tot('c')) groups.push([['c', tot('c')]]); }
    else terms.forEach((o) => groups.push(Object.entries(o)));
    const widths = groups.map((g) => g.reduce((a, [, n]) => a + Math.abs(n) * 38, 0) + 30);
    const W = Math.max(spec.rows ? Math.max(...widths) + 60 : widths.reduce((a, b) => a + b, 0) + 40, 300), H = spec.rows ? spec.rows * 108 + 20 : 130;
    const svg = svgRoot(W, H, 'Algebra tiles'); f.stage.append(svg);
    let x = 20;
    groups.forEach((g, gi) => {
      const y = spec.rows ? 10 + gi * 108 : 20; if (spec.rows) x = 40;
      if (spec.rows) svg.append(s('rect', { x: 14, y: y - 4, width: widths[gi] + 30, height: 102, rx: 14, fill: 'none', stroke: C.grey, 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }));
      for (const [k, n] of g) for (let i = 0; i < Math.abs(n); i++) x += tile(svg, k === 'c' ? 'c' : 'x', Math.sign(n), x, y, k);
      if (!spec.rows) x += 24;
    });
    const L = letters(); const expr = [...L.map((k) => [k, tot(k)]), ['c', tot('c')]].filter(([, n]) => n);
    const txt = expr.map(([k, n], i) => `${i ? (n < 0 ? ' − ' : ' + ') : n < 0 ? '−' : ''}${k === 'c' ? Math.abs(n) : (Math.abs(n) === 1 ? '' : Math.abs(n)) + k}`).join('') || '0';
    f.readout.textContent = tidy || explore || spec.rows ? `Simplified: ${txt}` : '';
  }
  async function demo() { if (spec.rows) { render(); f.readout.textContent = `${spec.rows} groups of (${poly(spec.inner.x || 0, spec.inner.c || 0)}) = ${poly((spec.inner.x || 0) * spec.rows, (spec.inner.c || 0) * spec.rows)}`; return; } tidy = true; render(); A.from(f.stage.querySelectorAll('rect'), { opacity: 0, y: -14, duration: 0.3, stagger: 0.02 }); sfx('levelup'); }
  if (explore) {
    f.controls.append(stepper('x tiles', () => tot('x'), (v) => { const d = v - tot('x'); terms.push({ x: d }); tidy = true; render(); }, { min: -8, max: 8 }), stepper('1 tiles', () => tot('c'), (v) => { const d = v - tot('c'); terms.push({ c: d }); tidy = true; render(); }, { min: -10, max: 10 }), ctl('Tidy up', 'wand-magic-sparkles', demo));
  }
  render(); return { el: f.root, demo };
}

// ---------------- coordinate plane ----------------
export function coord(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore' ? spec.explore || 'point' : null;
  let xmin = spec.xmin ?? spec.min ?? -6, xmax = spec.xmax ?? spec.max ?? 6, ymin = spec.ymin ?? spec.min ?? -6, ymax = spec.ymax ?? spec.max ?? 6;
  const S = 600, M = 40; const u = Math.min((S - 2 * M) / (xmax - xmin), (S - 2 * M) / (ymax - ymin));
  const W = (xmax - xmin) * u + 2 * M, H = (ymax - ymin) * u + 2 * M;
  const X = (x) => M + (x - xmin) * u, Y = (y) => M + (ymax - y) * u;
  let pick = null; let lines = (spec.lines || []).map((l) => ({ ...l })); let para = spec.parabola ? { ...spec.parabola } : null;
  let pts = (spec.points || []).map((p) => ({ ...p })); let hidden = !!spec.hideUntilDemo; let revealed = false;
  const f = frame('viz-coord'); let svg, over;
  const step = xmax - xmin > 14 ? 2 : 1;
  function grid() {
    svg.append(s('rect', { x: M, y: M, width: (xmax - xmin) * u, height: (ymax - ymin) * u, fill: '#fff', rx: 6 }));
    if (spec.quadrants) [['II', -1, 1], ['I', 1, 1], ['III', -1, -1], ['IV', 1, -1]].forEach(([q, sx, sy]) => svg.append(t(X(sx * (xmax / 2)), Y(sy * (ymax / 2)), q, { 'font-size': 44, fill: '#EDE7FF', 'font-weight': 800 })));
    for (let x = Math.ceil(xmin); x <= xmax; x++) svg.append(s('line', { x1: X(x), x2: X(x), y1: Y(ymin), y2: Y(ymax), stroke: x === 0 ? C.navy : '#E3E0F2', 'stroke-width': x === 0 ? 3.5 : 1.5 }));
    for (let y = Math.ceil(ymin); y <= ymax; y++) svg.append(s('line', { x1: X(xmin), x2: X(xmax), y1: Y(y), y2: Y(y), stroke: y === 0 ? C.navy : '#E3E0F2', 'stroke-width': y === 0 ? 3.5 : 1.5 }));
    if (spec.mirrorAxis) { const ax = spec.mirrorAxis; svg.append(ax === 'x' ? s('line', { x1: X(xmin), x2: X(xmax), y1: Y(0), y2: Y(0), stroke: C.pink, 'stroke-width': 6, opacity: 0.6 }) : s('line', { x1: X(0), x2: X(0), y1: Y(ymin), y2: Y(ymax), stroke: C.pink, 'stroke-width': 6, opacity: 0.6 })); }
    for (let x = Math.ceil(xmin / step) * step; x <= xmax; x += step) if (x) svg.append(t(X(x), Y(0) + 18 > H - 8 ? H - 10 : Y(0) + 18, fmtN(x), { 'font-size': u < 30 ? 12 : 15, fill: x < 0 ? C.red : C.blue }));
    for (let y = Math.ceil(ymin / step) * step; y <= ymax; y += step) if (y) svg.append(t(X(0) - 16 < 10 ? 14 : X(0) - 16, Y(y), fmtN(y), { 'font-size': u < 30 ? 12 : 15, fill: y < 0 ? C.red : C.blue }));
    if (xmin <= 0 && ymin <= 0) svg.append(t(X(0) - 12, Y(0) + 16, '0', { 'font-size': 14, fill: C.navy }));
    svg.append(t(X(xmax) - 10, Y(0) - 14, 'x', { 'font-size': 20, 'font-style': 'italic', fill: C.navy, 'font-weight': 700 }), t(X(0) + 16, Y(ymax) + 12, 'y', { 'font-size': 20, 'font-style': 'italic', fill: C.navy, 'font-weight': 700 }));
  }
  const clipLine = (m, b) => { const xs = [xmin, xmax]; return xs.map((x) => [x, m * x + b]); };
  function render() {
    clear(f.stage); svg = svgRoot(W, H, 'Coordinate plane', answer || explore ? 'is-interactive' : ''); f.stage.append(svg);
    svg.append(s('defs', {}, s('clipPath', { id: 'cpclip' }, s('rect', { x: M, y: M, width: (xmax - xmin) * u, height: (ymax - ymin) * u }))));
    grid();
    const plot = s('g', { 'clip-path': 'url(#cpclip)' }); svg.append(plot);
    if (!hidden) {
      lines.forEach((l, i) => { const [[x1, y1], [x2, y2]] = clipLine(l.m, l.b); plot.append(s('line', { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), stroke: l.color || C.purple, 'stroke-width': 4.5, 'stroke-linecap': 'round' })); if (explore === 'line' || spec.labelLines) { const lx = clamp(xmax - 1.5, xmin, xmax); plot.append(t(X(lx), Y(l.m * lx + l.b) - 16, `y = ${poly(l.m, l.b)}`, { 'font-size': 16, fill: l.color || C.purple, 'font-weight': 800 })); } });
      if (para) { let d = ''; for (let x = xmin; x <= xmax + 1e-9; x += 0.1) { const y = para.a * x * x + para.b * x + para.c; d += `${d ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; } plot.append(s('path', { d, fill: 'none', stroke: C.purple, 'stroke-width': 4.5 })); }
      if (spec.polygon) plot.append(s('polygon', { points: spec.polygon.map(([x, y]) => `${X(x)},${Y(y)}`).join(' '), fill: 'rgba(123,77,255,.18)', stroke: C.purple, 'stroke-width': 4 }));
    }
    if (spec.segment && pts.length >= 2) svg.append(s('line', { x1: X(pts[0].x), y1: Y(pts[0].y), x2: X(pts[1].x), y2: Y(pts[1].y), stroke: C.coral, 'stroke-width': 4, 'stroke-dasharray': '8 6' }));
    pts.forEach((p, i) => { const g = s('g', { class: explore === 'points' ? 'cp-drag' : '' }, s('circle', { cx: X(p.x), cy: Y(p.y), r: 10, fill: p.color || C.coral, stroke: C.navy, 'stroke-width': 3 }), p.label ? t(X(p.x) + 16, Y(p.y) - 16, p.label, { 'font-size': 20, 'font-weight': 800, fill: C.navy }) : null); svg.append(g); if (explore === 'points') drag(g, { move: (e) => { const q = svgPoint(svg, e); p.x = clamp(Math.round(xmin + (q.x - M) / u), xmin, xmax); p.y = clamp(Math.round(ymax - (q.y - M) / u), ymin, ymax); render(); } }); });
    if (revealed && spec.reveal) spec.reveal.forEach((p) => svg.append(s('circle', { cx: X(p.x), cy: Y(p.y), r: 11, fill: C.mint, stroke: C.navy, 'stroke-width': 3 }), t(X(p.x) + 30, Y(p.y) - 16, `(${fmtN(p.x)}, ${fmtN(p.y)})`, { 'font-size': 16, 'font-weight': 800, fill: C.green })));
    over = s('g'); svg.append(over);
    if (pick) drawPick();
    readout();
  }
  function drawPick() {
    const { x, y } = pick;
    over.append(s('line', { x1: X(0), y1: Y(y), x2: X(x), y2: Y(y), stroke: C.sky, 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }), s('line', { x1: X(x), y1: Y(0), x2: X(x), y2: Y(y), stroke: C.sky, 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }));
    const g = s('g', { class: 'cp-pick' }, s('circle', { cx: X(x), cy: Y(y), r: 13, fill: C.sky, stroke: C.navy, 'stroke-width': 3.5 }), t(X(x) + (x > xmax - 2 ? -46 : 46), Y(y) + (y > ymax - 1 ? 26 : -22), `(${fmtN(x)}, ${fmtN(y)})`, { 'font-size': 18, 'font-weight': 800, fill: C.blue }));
    over.append(g);
  }
  function readout() {
    if (explore === 'line') { const l = lines[0]; f.readout.textContent = `y = ${poly(l.m, l.b)}  ·  slope ${fmtN(l.m)}  ·  crosses the y-axis at ${fmtN(l.b)}${lines[1] && lines[0].m !== lines[1].m ? `  ·  lines meet at (${fmtN((lines[1].b - l.b) / (l.m - lines[1].m))}, ${fmtN(l.m * ((lines[1].b - l.b) / (l.m - lines[1].m)) + l.b)})` : ''}`; return; }
    if (explore === 'parabola') { const r = roots(); f.readout.textContent = `y = x² ${para.b < 0 ? '−' : '+'} ${Math.abs(para.b)}x ${para.c < 0 ? '−' : '+'} ${Math.abs(para.c)}  ·  ${r.length ? `crosses x-axis at x = ${r.map(fmtN).join(' and ')}` : 'does not cross the x-axis'}`; return; }
    if (explore === 'points' && pts.length >= 2) { const [a, b] = pts; const dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy); f.readout.textContent = `A(${fmtN(a.x)}, ${fmtN(a.y)})  B(${fmtN(b.x)}, ${fmtN(b.y)})  ·  distance ${Number.isInteger(d) ? d : '√' + (dx * dx + dy * dy) + ' ≈ ' + d.toFixed(2)}  ·  midpoint (${fmtN((a.x + b.x) / 2)}, ${fmtN((a.y + b.y) / 2)})`; return; }
    if (pick) f.readout.textContent = `${answer ? 'Your point' : 'Point'}: (${fmtN(pick.x)}, ${fmtN(pick.y)})${explore && pick.x && pick.y ? `  ·  quadrant ${pick.x > 0 ? (pick.y > 0 ? 'I' : 'IV') : pick.y > 0 ? 'II' : 'III'}` : ''}`;
    else f.readout.textContent = answer ? 'Tap the grid to place your point.' : explore === 'point' ? 'Tap anywhere on the grid.' : '';
  }
  const roots = () => { const { a, b, c } = para; const D = b * b - 4 * a * c; if (D < 0) return []; if (D === 0) return [-b / (2 * a)]; return [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)].map((v) => Number(v.toFixed(2))); };
  if (answer || explore === 'point') {
    f.stage.addEventListener('pointerdown', (e) => {
      if (!svg) return; const q = svgPoint(svg, e); const x = clamp(Math.round(xmin + (q.x - M) / u), xmin, xmax), y = clamp(Math.round(ymax - (q.y - M) / u), ymin, ymax);
      pick = { x, y }; sfx('pop'); render(); opts.onChange?.(pick);
      const mv = (ev) => { const p2 = svgPoint(svg, ev); const nx = clamp(Math.round(xmin + (p2.x - M) / u), xmin, xmax), ny = clamp(Math.round(ymax - (p2.y - M) / u), ymin, ymax); if (nx !== pick.x || ny !== pick.y) { pick = { x: nx, y: ny }; render(); opts.onChange?.(pick); } };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
  }
  if (explore === 'line') { const l = lines[0]; f.controls.append(stepper('Slope m', () => l.m, (v) => { l.m = v; render(); }, { min: -4, max: 4, step: 0.5, fmt: fmtN }), stepper('Intercept c', () => l.b, (v) => { l.b = v; render(); }, { min: -6, max: 6, fmt: fmtN }), ctl('Rise / run', 'stairs', () => slopeTri(0, 1))); }
  if (explore === 'parabola') { const vh = { h: 1, k: -4 }; const sync = () => { para = { a: 1, b: -2 * vh.h, c: vh.h * vh.h + vh.k }; render(); }; f.controls.append(stepper('Move left/right', () => vh.h, (v) => { vh.h = v; sync(); }, { min: -4, max: 4 }), stepper('Move up/down', () => vh.k, (v) => { vh.k = v; sync(); }, { min: -6, max: 4 })); sync(); }
  async function slopeTri(x0 = 0, run = 1) {
    const l = lines[0]; if (!l) return; const y0 = l.m * x0 + l.b, x1 = x0 + run, y1 = l.m * x1 + l.b;
    const p1 = s('path', { d: `M${X(x0)} ${Y(y0)} H${X(x1)}`, stroke: C.coral, 'stroke-width': 5, fill: 'none' }), p2 = s('path', { d: `M${X(x1)} ${Y(y0)} V${Y(y1)}`, stroke: C.green, 'stroke-width': 5, fill: 'none' });
    over.append(p1); await drawPath(p1, 0.4); over.append(t((X(x0) + X(x1)) / 2, Y(y0) + (l.m > 0 ? 20 : -16), `run ${run}`, { 'font-size': 16, fill: C.red, 'font-weight': 800 }));
    over.append(p2); await drawPath(p2, 0.4); over.append(t(X(x1) + 46, (Y(y0) + Y(y1)) / 2, `rise ${fmtN(y1 - y0)}`, { 'font-size': 16, fill: C.green, 'font-weight': 800 }));
    sfx('pop');
  }
  async function walkTo(x, y) {
    const tk = token('alien', 0.75); over.append(tk); tk.setAttribute('transform', `translate(${X(0)} ${Y(0)}) scale(.75)`);
    await A.tweenValue(0, x, { duration: 0.5 + Math.abs(x) * 0.08, onUpdate: (v) => tk.setAttribute('transform', `translate(${X(v)} ${Y(0)}) scale(.75)`) }); sfx('jump');
    await A.tweenValue(0, y, { duration: 0.5 + Math.abs(y) * 0.08, onUpdate: (v) => tk.setAttribute('transform', `translate(${X(x)} ${Y(v)}) scale(.75)`) }); sfx('jump', 4);
  }
  async function demo() {
    hidden = false; revealed = true; render();
    if (spec.slopeTri) { if (spec.slopeTri.from) { const [x0, y0] = spec.slopeTri.from, [x1, y1] = spec.slopeTri.to; const p1 = s('path', { d: `M${X(x0)} ${Y(y0)} H${X(x1)} V${Y(y1)}`, stroke: C.green, 'stroke-width': 5, fill: 'none' }); over.append(p1); await drawPath(p1, 0.8); over.append(t((X(x0) + X(x1)) / 2, Y(y0) + 22, `${Math.abs(x1 - x0)}`, { 'font-size': 18, fill: C.red, 'font-weight': 800 }), t(X(x1) + 26, (Y(y0) + Y(y1)) / 2, `${Math.abs(y1 - y0)}`, { 'font-size': 18, fill: C.green, 'font-weight': 800 })); }
      else await slopeTri(spec.slopeTri.x ?? 0, spec.slopeTri.run ?? 1); }
    if (para) for (const r of roots()) over.append(s('circle', { cx: X(r), cy: Y(0), r: 12, fill: C.mint, stroke: C.navy, 'stroke-width': 3, class: 'pulse-ring' }));
    if (lines.length === 2 && lines[0].m !== lines[1].m) { const x = (lines[1].b - lines[0].b) / (lines[0].m - lines[1].m), y = lines[0].m * x + lines[0].b; over.append(s('circle', { cx: X(x), cy: Y(y), r: 14, fill: 'none', stroke: C.mint, 'stroke-width': 5, class: 'pulse-ring' })); }
    if (spec.reveal?.length === 1 && !spec.slopeTri) await walkTo(spec.reveal[0].x, spec.reveal[0].y);
    sfx('pop');
  }
  render();
  return { el: f.root, demo, getValue: () => pick, setValue: async (v) => { pick = null; render(); await walkTo(v.x, v.y); pick = v; render(); opts.onChange?.(pick); } };
}

// ---------------- powers ----------------
export function power(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let base = spec.base ?? 3, exp = spec.exp ?? 2; let shown = explore ? 99 : 0; const f = frame('viz-power');
  function render() {
    clear(f.stage); const svg = svgRoot(820, 330, 'Powers'); f.stage.append(svg);
    const chips = Array.from({ length: exp }, () => base); let x = 30;
    svg.append(t(60, 46, `${base}`, { 'font-size': 52, 'font-weight': 800, fill: C.purple }), t(96, 22, `${exp}`, { 'font-size': 30, 'font-weight': 800, fill: C.coral }), t(132, 46, '=', { 'font-size': 40, fill: C.navy }));
    x = 160; let run = 1;
    chips.forEach((b, i) => { if (i >= shown) return; run *= b; svg.append(s('rect', { x, y: 12, width: 64, height: 64, rx: 16, fill: C.soft, stroke: C.purple, 'stroke-width': 3.5 }), t(x + 32, 45, String(b), { 'font-size': 32, 'font-weight': 800, fill: C.navy }), t(x + 32, 98, fmtN(run), { 'font-size': 20, fill: C.green, 'font-weight': 800 })); x += 70; if (i < exp - 1) { svg.append(t(x + 8, 45, '×', { 'font-size': 30, fill: C.navy })); x += 26; } });
    if (shown >= exp) svg.append(t(Math.min(x + 70, 740), 45, `= ${fmtN(base ** exp)}`, { 'font-size': 36, 'font-weight': 800, fill: C.green }));
    if (exp === 0) svg.append(t(300, 41, '= 1 (anything to the power 0 is 1)', { 'font-size': 22, fill: C.green, 'font-weight': 700 }));
    // dot model
    const k = Math.min(shown, exp);
    if (base <= 6 && exp <= 3 && k >= 1) {
      const d = 22; const ox = 60, oy = 120;
      for (let layer = 0; layer < (k >= 3 ? base : 1); layer++) for (let r = 0; r < (k >= 2 ? base : 1); r++) for (let c = 0; c < base; c++) svg.append(s('circle', { cx: ox + c * d + layer * 10, cy: oy + r * d - layer * 10 + (k >= 3 ? 40 : 0), r: 8, fill: [C.purple, C.coral, C.sky, C.mint, C.pink, '#FFB020'][layer % 6], stroke: C.navy, 'stroke-width': 1.5 }));
      svg.append(t(ox + 120, 310, k === 1 ? 'a line' : k === 2 ? 'a square' : 'a cube of layers', { 'font-size': 16, fill: '#6B6790' }));
    }
    // growth bars
    const vals = Array.from({ length: Math.max(exp, 1) }, (_, i) => base ** (i + 1)); const mx = Math.max(...vals);
    vals.forEach((v, i) => { if (i >= Math.max(1, k)) return; const bh = Math.max(4, (v / mx) * 190); const bx = 430 + i * Math.min(60, 360 / vals.length); svg.append(s('rect', { x: bx, y: 310 - bh, width: Math.min(46, 330 / vals.length), height: bh, rx: 6, fill: C.mint, stroke: C.navy, 'stroke-width': 2 }), t(bx + Math.min(46, 330 / vals.length) / 2, 300 - bh, fmtN(v), { 'font-size': 13, fill: C.navy, 'font-weight': 700 })); });
    f.readout.textContent = explore ? `${base} to the power ${exp} = ${exp ? Array(exp).fill(base).join(' × ') : '1'} = ${fmtN(base ** exp)}` : '';
  }
  async function demo() { for (shown = 1; shown <= exp; shown++) { render(); sfx('pop', shown * 2); await wait(550); } shown = exp; render(); }
  if (explore) f.controls.append(stepper('Base', () => base, (v) => { base = v; render(); }, { min: 1, max: 10 }), stepper('Exponent', () => exp, (v) => { exp = v; render(); }, { min: 0, max: 6 }));
  render(); return { el: f.root, demo };
}
