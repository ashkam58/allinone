// Shapes, angles, triangles, lines, area/perimeter grid, symmetry, right triangles, circles
import { h, s, C, A, frame, svgRoot, ctl, stepper, t, clear, drawPath, sfx, svgPoint, drag, clamp, fmtN, wait } from './common.js';
import { shapeSVG, polyPoints, linePairSVG, solidSVG } from './shapelib.js';

const gwrap = (x, y, inner, cls = '') => { const g = s('g', { transform: `translate(${x} ${y})`, class: cls }); g.innerHTML = inner; return g; };
const SHAPE_CYCLE = ['triangle', 'square', 'rectangle', 'rhombus', 'trapezoid', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'circle'];
const SIDES = { triangle: 3, square: 4, rectangle: 4, rhombus: 4, trapezoid: 4, parallelogram: 4, kite: 4, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8, circle: 0 };

// ---------------- shapes ----------------
export function shapes(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let list = spec.shapes.map((x) => ({ ...x })); let hidden = !!spec.hideUntilDemo; let idx = SHAPE_CYCLE.indexOf(list[0]?.kind);
  const f = frame('viz-shapes'); let svg;
  const sc = 2.6;
  function render() {
    clear(f.stage); const n = list.length; const W = n * 300, H = 300; svg = svgRoot(W, H, list.map((x) => x.kind).join(', ')); f.stage.append(svg);
    list.forEach((sh, i) => {
      const cx = 150 + i * 300, cy = 150;
      if (hidden) { svg.append(t(cx, cy, '?', { 'font-size': 90, fill: C.grey, 'font-weight': 800 })); return; }
      svg.append(gwrap(cx, cy, shapeSVG(sh.kind, sh.color || C.purple, { size: sc * (sh.size || 1), rot: sh.rot || 0, stroke: C.navy })));
      if (spec.labels) { const pts = polyPoints(sh.kind === 'quadrilateral' ? 'trapezoid' : sh.kind); if (pts) pts.forEach((p, k) => { const q = pts[(k + 1) % pts.length]; const mx = cx + ((p[0] + q[0]) / 2) * sc, my = cy + ((p[1] + q[1]) / 2) * sc; const ox = (mx - cx) * 0.22, oy = (my - cy) * 0.22; if (spec.labels[k]) svg.append(s('rect', { x: mx + ox - 40, y: my + oy - 15, width: 80, height: 30, rx: 15, fill: '#fff', stroke: C.navy, 'stroke-width': 2 }), t(mx + ox, my + oy + 1, spec.labels[k], { 'font-size': 16, 'font-weight': 800, fill: C.navy })); }); }
    });
    f.readout.textContent = explore ? `${list[0].kind}: ${SIDES[list[0].kind] ?? '?'} sides, ${SIDES[list[0].kind] ?? '?'} corners` : '';
  }
  async function demo() {
    hidden = false; render();
    if (spec.symLines) { const sh = list[0]; const n = spec.symLines; const cx = 150, cy = 150; for (let k = 0; k < n; k++) { const pts = polyPoints(sh.kind); let ang = 90; if (pts && n === pts.length) { const v = pts[0]; ang = (Math.atan2(v[1], v[0]) * 180) / Math.PI + (180 / n) * k; } else ang = 90 - (180 / n) * k; const r = 140, a = (ang * Math.PI) / 180; const ln = s('line', { x1: cx - r * Math.cos(a), y1: cy - r * Math.sin(a), x2: cx + r * Math.cos(a), y2: cy + r * Math.sin(a), stroke: C.pink, 'stroke-width': 4, 'stroke-dasharray': '10 7' }); svg.append(ln); await drawPath(ln, 0.35); sfx('pop', k); } return; }
    if (!spec.countSides && !spec.labels) return;
    for (let i = 0; i < list.length; i++) {
      const sh = list[i]; const pts = polyPoints(sh.kind); if (!pts) continue; const cx = 150 + i * 300, cy = 150; const rot = ((sh.rot || 0) * Math.PI) / 180; const sz = sc * (sh.size || 1);
      const P = pts.map(([x, y]) => [cx + (x * Math.cos(rot) - y * Math.sin(rot)) * sz, cy + (x * Math.sin(rot) + y * Math.cos(rot)) * sz]);
      for (let k = 0; k < P.length; k++) {
        const a = P[k], b = P[(k + 1) % P.length]; const ln = s('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.lemon, 'stroke-width': 10, 'stroke-linecap': 'round' }); svg.append(ln); await drawPath(ln, 0.25);
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; svg.append(s('circle', { cx: mx + (mx - cx) * 0.2, cy: my + (my - cy) * 0.2, r: 15, fill: C.navy }), t(mx + (mx - cx) * 0.2, my + (my - cy) * 0.2 + 1, String(k + 1), { 'font-size': 16, fill: '#fff', 'font-weight': 800 }));
        svg.append(s('circle', { cx: a[0], cy: a[1], r: 7, fill: C.coral, stroke: C.navy, 'stroke-width': 2 })); sfx('jump', k);
      }
    }
  }
  if (explore) f.controls.append(ctl('Previous shape', 'chevron-left', () => { idx = (idx - 1 + SHAPE_CYCLE.length) % SHAPE_CYCLE.length; list[0].kind = SHAPE_CYCLE[idx]; render(); }), ctl('Next shape', 'chevron-right', () => { idx = (idx + 1) % SHAPE_CYCLE.length; list[0].kind = SHAPE_CYCLE[idx]; render(); }), ctl('Count sides', 'list-ol', demo));
  render(); return { el: f.root, demo };
}

// ---------------- angle with protractor ----------------
const CLASS = (d) => (d < 90 ? 'acute' : d === 90 ? 'right' : d < 180 ? 'obtuse' : d === 180 ? 'straight' : d < 360 ? 'reflex' : 'full turn');
export function angle(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore'; const editable = answer || explore;
  let deg = spec.deg ?? 60; let shown = spec.showDeg ?? explore; let hidden = !!spec.hideUntilDemo;
  const W = 760, H = spec.around ? 460 : 420, O = { x: 380, y: spec.around ? 230 : 330 }, R = 250;
  const f = frame('viz-angle'); let svg, arm, arcPath, label;
  const P = (d, r = R) => ({ x: O.x + r * Math.cos((-d * Math.PI) / 180), y: O.y + r * Math.sin((-d * Math.PI) / 180) });
  const arcD = (d0, d1, r) => { const a = P(d0, r), b = P(d1, r); return `M${a.x} ${a.y} A${r} ${r} 0 ${d1 - d0 > 180 ? 1 : 0} 0 ${b.x} ${b.y}`; };
  function render() {
    clear(f.stage); svg = svgRoot(W, H, `Angle of ${deg} degrees`, editable ? 'is-interactive' : ''); f.stage.append(svg);
    if (spec.around) { let a0 = 0; const cols = [C.purple, C.coral, C.mint]; spec.around.forEach((d, i) => { svg.append(s('path', { d: `M${O.x} ${O.y} L${P(a0, 110).x} ${P(a0, 110).y} A110 110 0 ${d > 180 ? 1 : 0} 0 ${P(a0 + d, 110).x} ${P(a0 + d, 110).y}Z`, fill: cols[i], opacity: 0.35 })); svg.append(s('line', { x1: O.x, y1: O.y, x2: P(a0, 200).x, y2: P(a0, 200).y, stroke: C.navy, 'stroke-width': 5, 'stroke-linecap': 'round' })); const m = P(a0 + d / 2, 150); svg.append(t(m.x, m.y, i === spec.around.length - 1 && !shown ? 'x' : `${d}°`, { 'font-size': 24, 'font-weight': 800, fill: C.navy })); a0 += d; }); svg.append(s('circle', { cx: O.x, cy: O.y, r: 8, fill: C.navy })); return; }
    if (spec.protractor) {
      svg.append(s('path', { d: `M${O.x - R - 20} ${O.y} A${R + 20} ${R + 20} 0 0 1 ${O.x + R + 20} ${O.y}Z`, fill: 'rgba(59,179,255,.12)', stroke: C.sky, 'stroke-width': 3 }));
      for (let d = 0; d <= 180; d += 5) { const a = P(d, R + 20), b = P(d, R + (d % 10 ? 10 : 2)); svg.append(s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: C.blue, 'stroke-width': d % 10 ? 1.2 : 2.4 })); if (d % 30 === 0) { const l = P(d, R - 18); svg.append(t(l.x, l.y, String(d), { 'font-size': 16, fill: C.blue, 'font-weight': 700 })); } }
    }
    if (spec.pair) { svg.append(s('line', { x1: O.x - R, y1: O.y, x2: O.x + R, y2: O.y, stroke: C.navy, 'stroke-width': 6, 'stroke-linecap': 'round' })); }
    else svg.append(s('line', { x1: O.x, y1: O.y, x2: O.x + R, y2: O.y, stroke: C.navy, 'stroke-width': 6, 'stroke-linecap': 'round' }));
    const r0 = deg === 90 ? 0 : 70;
    if (!hidden) {
      if (deg === 90 && !spec.split) svg.append(s('path', { d: `M${O.x + 34} ${O.y} V${O.y - 34} H${O.x}`, fill: 'rgba(255,217,61,.5)', stroke: C.navy, 'stroke-width': 3 }));
      else { arcPath = s('path', { d: arcD(0, Math.min(deg, 359.5), r0) + ` L${O.x} ${O.y}Z`, fill: 'rgba(123,77,255,.22)', stroke: C.purple, 'stroke-width': 3 }); svg.append(arcPath); }
      if (spec.pair) { svg.append(s('path', { d: arcD(deg, 180, 54) + ` L${O.x} ${O.y}Z`, fill: 'rgba(255,122,89,.25)', stroke: C.coral, 'stroke-width': 3 })); const m = P((deg + 180) / 2, 100); svg.append(t(m.x, m.y, '?', { 'font-size': 28, 'font-weight': 800, fill: C.red })); }
      if (spec.split) { const m = P(spec.split, R); svg.append(s('line', { x1: O.x, y1: O.y, x2: m.x, y2: m.y, stroke: C.coral, 'stroke-width': 5, 'stroke-linecap': 'round' })); const a = P(spec.split / 2, 110), b = P((spec.split + 90) / 2, 110); svg.append(t(a.x, a.y, `${spec.split}°`, { 'font-size': 22, 'font-weight': 800, fill: C.navy }), t(b.x, b.y, '?', { 'font-size': 26, 'font-weight': 800, fill: C.red })); }
      const e = P(deg); arm = s('line', { x1: O.x, y1: O.y, x2: e.x, y2: e.y, stroke: C.navy, 'stroke-width': 6, 'stroke-linecap': 'round' }); svg.append(arm);
      if (editable) { const hd = s('circle', { cx: e.x, cy: e.y, r: 18, fill: C.coral, stroke: C.navy, 'stroke-width': 4, class: 'angle-handle', tabindex: 0, role: 'slider', 'aria-label': 'Angle handle', 'aria-valuenow': deg }); svg.append(hd); hd.addEventListener('keydown', (ev) => { const k = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 }[ev.key]; if (k) { ev.preventDefault(); setDeg(deg + k); } }); }
      const lp = P(deg / 2, deg < 40 ? 130 : 104); label = t(lp.x, lp.y, shown ? `${deg}°` : '', { 'font-size': 26, 'font-weight': 800, fill: C.purple }); svg.append(label);
    }
    svg.append(s('circle', { cx: O.x, cy: O.y, r: 8, fill: C.navy }));
    f.readout.textContent = explore ? `${deg}° — ${CLASS(deg)} angle` : answer ? `Your angle: ${deg}°` : '';
  }
  const setDeg = (d) => { d = clamp(Math.round(d / 5) * 5, 0, spec.protractor ? 180 : 355); if (d !== deg) { deg = d; render(); sfx('tap'); opts.onChange?.(deg); } };
  if (editable) drag(f.stage, { start: (e) => { if (!e.target.closest('svg')) return false; }, move: (e) => { const p = svgPoint(svg, e); let d = (Math.atan2(-(p.y - O.y), p.x - O.x) * 180) / Math.PI; if (d < 0) d += 360; if (spec.protractor && d > 270) d = 0; else if (spec.protractor && d > 180) d = 180; setDeg(d); } });
  async function demo() {
    hidden = false; shown = true; const target = spec.around ? 0 : deg;
    if (spec.around) { render(); return; }
    await A.tweenValue(0, target, { duration: Math.min(1.6, 0.4 + target / 200), onUpdate: (v) => { deg = Math.round(v); render(); } });
    deg = target; render(); sfx('pop');
    if (spec.pair) f.readout.textContent = `${deg}° + ${180 - deg}° = 180° (a straight line)`;
    else if (spec.split) f.readout.textContent = `${spec.split}° + ${90 - spec.split}° = 90°`;
    else f.readout.textContent = `${deg}° is ${CLASS(deg) === 'acute' ? 'an acute' : `a ${CLASS(deg)}`} angle`;
  }
  render();
  return { el: f.root, demo, getValue: () => deg, setValue: async (v) => { await A.tweenValue(deg, v, { duration: 0.8, onUpdate: (x) => { deg = Math.round(x); render(); } }); deg = v; shown = true; render(); opts.onChange?.(deg); } };
}

export function triangle(spec) {
  const [a, b, c] = spec.angles; const f = frame('viz-triangle'); let shown = false;
  const rad = (d) => (d * Math.PI) / 180; const base = 480;
  const A0 = { x: 140, y: 330 }, B0 = { x: 140 + base, y: 330 }; const lenAC = (base * Math.sin(rad(b))) / Math.sin(rad(c));
  const C0 = { x: A0.x + lenAC * Math.cos(rad(a)), y: A0.y - lenAC * Math.sin(rad(a)) };
  const sc = Math.min(1, 290 / (330 - C0.y)); const T = (p) => ({ x: 380 + (p.x - 380) * sc, y: 340 - (340 - p.y) * sc });
  const [pA, pB, pC] = [A0, B0, C0].map(T);
  function render() {
    clear(f.stage); const svg = svgRoot(760, 380, 'Triangle'); f.stage.append(svg);
    svg.append(s('polygon', { points: [pA, pB, pC].map((p) => `${p.x},${p.y}`).join(' '), fill: '#E9E1FF', stroke: C.navy, 'stroke-width': 5, 'stroke-linejoin': 'round' }));
    [[pA, pB, pC, a], [pB, pC, pA, b], [pC, pA, pB, c]].forEach(([p, q, r, d], i) => {
      const u1 = Math.atan2(q.y - p.y, q.x - p.x), u2 = Math.atan2(r.y - p.y, r.x - p.x); const mid = (u1 + u2) / 2 + (Math.abs(u1 - u2) > Math.PI ? Math.PI : 0);
      svg.append(s('circle', { cx: p.x, cy: p.y, r: 9, fill: [C.purple, C.coral, C.mint][i] }));
      svg.append(t(p.x + 62 * Math.cos(mid), p.y + 62 * Math.sin(mid), i === spec.hide && !shown ? '?' : `${d}°`, { 'font-size': 24, 'font-weight': 800, fill: i === spec.hide && !shown ? C.red : C.navy }));
    });
    f.readout.textContent = shown ? `${a}° + ${b}° + ${c}° = 180°` : 'The three angles of any triangle add up to 180°.';
  }
  async function demo() { shown = true; render(); sfx('pop'); }
  render(); return { el: f.root, demo };
}

// ---------------- lines ----------------
export function lines(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let kind = spec.kind || 'intersecting'; let ang = spec.angle ?? (kind === 'perpendicular' ? 90 : kind === 'parallel' ? 0 : 50); let hidden = !!spec.hideUntilDemo; let extended = false;
  const f = frame('viz-lines'); let svg;
  const rel = (a) => (Math.abs(((a % 180) + 180) % 180) < 1e-6 ? 'parallel' : Math.abs((((a % 180) + 180) % 180) - 90) < 1e-6 ? 'perpendicular' : 'intersecting');
  function render() {
    clear(f.stage); svg = svgRoot(760, 320, kind); f.stage.append(svg);
    if (hidden) { svg.append(t(380, 160, '?', { 'font-size': 80, fill: C.grey, 'font-weight': 800 })); return; }
    const L = extended ? 900 : 260;
    if (['line', 'ray', 'segment'].includes(kind)) {
      svg.append(s('line', { x1: kind === 'line' ? 380 - L : 200, y1: 160, x2: 380 + L, y2: 160, stroke: C.navy, 'stroke-width': 6, 'stroke-linecap': 'round' }));
      if (kind !== 'line') svg.append(s('circle', { cx: 200, cy: 160, r: 10, fill: C.coral, stroke: C.navy, 'stroke-width': 3 }), t(200, 196, 'A', { 'font-size': 22, 'font-weight': 800 }));
      if (kind === 'segment') svg.append(s('circle', { cx: 560, cy: 160, r: 10, fill: C.coral, stroke: C.navy, 'stroke-width': 3 }), t(560, 196, 'B', { 'font-size': 22, 'font-weight': 800 }));
      if (kind !== 'segment') svg.append(s('path', { d: `M${380 + L + 26} 160 l-22 -13 v26z`, fill: C.navy }));
      if (kind === 'line') svg.append(s('path', { d: `M${380 - L - 26} 160 l22 -13 v26z`, fill: C.navy }));
      return;
    }
    const a = kind === 'parallel' ? 0 : kind === 'perpendicular' ? 90 : ang; const r = (a * Math.PI) / 180;
    svg.append(s('line', { x1: 380 - L, y1: kind === 'parallel' ? 110 : 160, x2: 380 + L, y2: kind === 'parallel' ? 110 : 160, stroke: C.purple, 'stroke-width': 6, 'stroke-linecap': 'round' }));
    if (kind === 'parallel') svg.append(s('line', { x1: 380 - L, y1: 210, x2: 380 + L, y2: 210, stroke: C.coral, 'stroke-width': 6, 'stroke-linecap': 'round' }));
    else { svg.append(s('line', { x1: 380 - L * Math.cos(r), y1: 160 + L * Math.sin(r), x2: 380 + L * Math.cos(r), y2: 160 - L * Math.sin(r), stroke: C.coral, 'stroke-width': 6, 'stroke-linecap': 'round' })); if (rel(a) === 'perpendicular') svg.append(s('path', { d: 'M380 136 H404 V160', fill: 'none', stroke: C.navy, 'stroke-width': 3 })); }
    f.readout.textContent = explore ? `Lines at ${a}° → ${rel(a)}` : '';
  }
  async function demo() { hidden = false; extended = true; render(); sfx('whoosh'); f.readout.textContent = kind === 'parallel' ? 'Even when extended forever, parallel lines never meet.' : kind === 'perpendicular' ? 'They meet at a right angle (90°).' : kind === 'intersecting' ? 'They cross at one point.' : { line: 'A line goes on forever both ways.', ray: 'A ray has one endpoint and goes on forever one way.', segment: 'A segment has two endpoints.' }[kind]; await wait(800); extended = false; render(); }
  if (explore) f.controls.append(stepper('Turn the orange line', () => ang, (v) => { ang = v; kind = rel(v); render(); }, { min: 0, max: 180, step: 15, fmt: (v) => `${v}°` }));
  render(); return { el: f.root, demo };
}

// ---------------- area / perimeter grid ----------------
export function areagrid(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore'; const editable = answer || explore || spec.editable && opts.mode !== 'question';
  let w = spec.w ?? 4, hh = spec.h ?? 3; const COLS = 12, ROWS = 8, CS = 52, X0 = 40, Y0 = 30; let hidden = !!spec.hideUntilDemo;
  const f = frame('viz-areagrid'); let svg, over;
  const cells = () => { const out = []; for (let r = 0; r < hh; r++) for (let c = 0; c < w; c++) { if (spec.shape === 'L' && c >= w - spec.cut.w && r < spec.cut.h) continue; out.push([c, r]); } return out; };
  function render() {
    clear(f.stage); svg = svgRoot(COLS * CS + 80, ROWS * CS + 70, 'Grid', editable ? 'is-interactive' : ''); f.stage.append(svg);
    for (let r = 0; r <= ROWS; r++) svg.append(s('line', { x1: X0, x2: X0 + COLS * CS, y1: Y0 + r * CS, y2: Y0 + r * CS, stroke: '#E3E0F2', 'stroke-width': 1.5 }));
    for (let c = 0; c <= COLS; c++) svg.append(s('line', { x1: X0 + c * CS, x2: X0 + c * CS, y1: Y0, y2: Y0 + ROWS * CS, stroke: '#E3E0F2', 'stroke-width': 1.5 }));
    const by = Y0 + (ROWS - hh) * CS;
    if (!hidden) {
      if (spec.shape === 'tri') svg.append(s('polygon', { points: `${X0},${by + hh * CS} ${X0 + w * CS},${by + hh * CS} ${X0},${by}`, fill: 'rgba(46,217,163,.45)', stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
      else { const pts = spec.shape === 'L' ? [[0, 0], [w - spec.cut.w, 0], [w - spec.cut.w, spec.cut.h], [w, spec.cut.h], [w, hh], [0, hh]] : [[0, 0], [w, 0], [w, hh], [0, hh]]; svg.append(s('polygon', { points: pts.map(([c, r]) => `${X0 + c * CS},${by + r * CS}`).join(' '), fill: 'rgba(123,77,255,.22)', stroke: C.navy, 'stroke-width': 5, 'stroke-linejoin': 'round' })); }
      if (spec.labels) { svg.append(t(X0 + (w * CS) / 2, by - 16, `${spec.labels.w}${spec.unitLabel && spec.labels.w !== '?' ? ' ' + spec.unitLabel : ''}`, { 'font-size': 22, 'font-weight': 800, fill: C.purple }), t(X0 + w * CS + 40, by + (hh * CS) / 2, `${spec.labels.h}${spec.unitLabel && spec.labels.h !== '?' ? ' ' + spec.unitLabel : ''}`, { 'font-size': 22, 'font-weight': 800, fill: C.coral })); }
      if (editable) { const hd = s('circle', { cx: X0 + w * CS, cy: by, r: 16, fill: C.coral, stroke: C.navy, 'stroke-width': 4, class: 'grid-handle' }); svg.append(hd); }
    }
    over = s('g'); svg.append(over);
    const A1 = cells().length, P = 2 * (w + hh);
    f.readout.textContent = answer ? `Your rectangle: ${w} by ${hh}` : explore ? `${w} by ${hh}  ·  Area = ${w} × ${hh} = ${w * hh} square units  ·  Perimeter = ${P} units` : '';
    return { A1, P };
  }
  if (editable) drag(f.stage, { start: (e) => { if (!e.target.closest('svg')) return false; }, move: (e) => { const p = svgPoint(svg, e); const nw = clamp(Math.round((p.x - X0) / CS), 1, COLS), nh = clamp(Math.round((Y0 + ROWS * CS - p.y) / CS), 1, ROWS); if (nw !== w || nh !== hh) { w = nw; hh = nh; render(); sfx('tap'); opts.onChange?.({ w, h: hh }); } } });
  async function demo() {
    hidden = false; render(); const by = Y0 + (ROWS - hh) * CS;
    if (spec.show === 'perimeter') {
      const pts = spec.shape === 'L' ? [[0, 0], [w - spec.cut.w, 0], [w - spec.cut.w, spec.cut.h], [w, spec.cut.h], [w, hh], [0, hh], [0, 0]] : [[0, 0], [w, 0], [w, hh], [0, hh], [0, 0]];
      let n = 0;
      for (let k = 0; k < pts.length - 1; k++) { const [c0, r0] = pts[k], [c1, r1] = pts[k + 1]; const len = Math.abs(c1 - c0) + Math.abs(r1 - r0); for (let i = 0; i < len; i++) { n++; const x0 = c0 + Math.sign(c1 - c0) * i, y0 = r0 + Math.sign(r1 - r0) * i; const seg = s('line', { x1: X0 + x0 * CS, y1: by + y0 * CS, x2: X0 + (x0 + Math.sign(c1 - c0)) * CS, y2: by + (y0 + Math.sign(r1 - r0)) * CS, stroke: C.coral, 'stroke-width': 9, 'stroke-linecap': 'round' }); over.append(seg); over.append(t(X0 + (x0 + Math.sign(c1 - c0) / 2) * CS + (r0 === r1 ? 0 : (c0 === 0 ? -20 : 20)), by + (y0 + Math.sign(r1 - r0) / 2) * CS + (c0 === c1 ? 0 : (r0 === 0 ? -16 : 18)), String(n), { 'font-size': 14, 'font-weight': 800, fill: C.red })); sfx('tap'); await wait(Math.max(40, 160 - n * 4)); } }
      f.readout.textContent = `All the way around: ${n} units`; return;
    }
    if (spec.shape === 'tri') { const rect = s('rect', { x: X0, y: by, width: w * CS, height: hh * CS, fill: 'none', stroke: C.sky, 'stroke-width': 4, 'stroke-dasharray': '10 6' }); over.append(rect); await drawPath(rect, 0.6); f.readout.textContent = `The rectangle is ${w} × ${hh} = ${w * hh}. The triangle is half: ${(w * hh) / 2}`; return; }
    let n = 0; for (const [c, r] of cells()) { n++; over.append(s('rect', { x: X0 + c * CS + 4, y: by + r * CS + 4, width: CS - 8, height: CS - 8, rx: 6, fill: spec.shape === 'L' && c < w - spec.cut.w && r < spec.cut.h ? 'rgba(255,122,89,.55)' : 'rgba(123,77,255,.55)' }), t(X0 + c * CS + CS / 2, by + r * CS + CS / 2, String(n), { 'font-size': 15, fill: '#fff', 'font-weight': 800 })); sfx('tap'); await wait(Math.max(25, 140 - n * 3)); }
    f.readout.textContent = spec.shape === 'L' ? `${w * hh} − ${spec.cut.w * spec.cut.h} = ${n} square units` : `${hh} rows of ${w} = ${n} square units`;
  }
  render();
  return { el: f.root, demo, getValue: () => ({ w, h: hh }), setValue: (v) => { w = v.w; hh = v.h; render(); opts.onChange?.({ w, h: hh }); } };
}

// ---------------- symmetry ----------------
export function symmetry(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore';
  const f = frame('viz-symmetry');
  if (spec.mode === 'fold') {
    let folded = false; const sc = 46; const P = spec.poly.map(([x, y]) => [380 + x * sc, 190 - y * sc]);
    const render = () => {
      clear(f.stage); const svg = svgRoot(760, 380, 'Fold test'); f.stage.append(svg);
      svg.append(s('polygon', { points: P.map((p) => p.join(',')).join(' '), fill: 'rgba(123,77,255,.35)', stroke: C.navy, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
      const [[x1, y1], [x2, y2]] = spec.line; svg.append(s('line', { x1: 380 + x1 * sc, y1: 190 - y1 * sc, x2: 380 + x2 * sc, y2: 190 - y2 * sc, stroke: C.pink, 'stroke-width': 5, 'stroke-dasharray': '12 8' }));
      if (folded) { const R = spec.poly.map(([x, y]) => (spec.dir === 'vertical' ? [-x, y] : spec.dir === 'horizontal' ? [x, -y] : [y, x])).map(([x, y]) => [380 + x * sc, 190 - y * sc]); const g = s('polygon', { points: R.map((p) => p.join(',')).join(' '), fill: 'rgba(255,122,89,.35)', stroke: C.coral, 'stroke-width': 4, 'stroke-dasharray': '6 4' }); svg.append(g); A.from(g, { opacity: 0, duration: 0.6 }); }
    };
    render();
    return { el: f.root, demo: async () => { folded = true; render(); sfx('whoosh'); f.readout.textContent = 'Orange = the shape flipped over the dashed line. If it lands exactly on top, the line is a line of symmetry.'; } };
  }
  const { cols = 8, rows = 6, axis = 'v' } = spec; const CS = 56, X0 = 30, Y0 = 20;
  const locked = new Set((spec.cells || []).map(([c, r]) => `${c},${r}`)); let mine = new Set(); let mirror = false;
  const mirrorOf = (c, r) => (axis === 'v' ? `${cols - 1 - c},${r}` : `${c},${rows - 1 - r}`);
  const onLockedSide = (c, r) => (axis === 'v' ? c < cols / 2 : r < rows / 2);
  function render() {
    clear(f.stage); const svg = svgRoot(cols * CS + 60, rows * CS + 40, 'Symmetry grid', 'is-interactive'); f.stage.append(svg);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = `${c},${r}`; const isL = locked.has(k), isM = mine.has(k) || (mirror && [...locked].some((q) => mirrorOf(...q.split(',').map(Number)) === k));
      const cell = s('rect', { x: X0 + c * CS, y: Y0 + r * CS, width: CS, height: CS, fill: isL ? C.purple : isM ? C.coral : '#fff', stroke: '#D9D4EE', 'stroke-width': 2, class: 'clickable' });
      cell.addEventListener('click', () => {
        if (explore) { if (locked.has(k)) locked.delete(k); else locked.add(k); const m = mirrorOf(c, r); if (m !== k) { if (locked.has(k)) mine.add(m); else mine.delete(m); } sfx('pop'); render(); return; }
        if (onLockedSide(c, r) || isL) { sfx('tap'); return; } if (mine.has(k)) mine.delete(k); else mine.add(k); sfx('pop'); render(); opts.onChange?.([...mine]);
      });
      svg.append(cell);
    }
    svg.append(axis === 'v' ? s('line', { x1: X0 + (cols / 2) * CS, x2: X0 + (cols / 2) * CS, y1: Y0 - 10, y2: Y0 + rows * CS + 10, stroke: C.pink, 'stroke-width': 6, 'stroke-dasharray': '12 8' }) : s('line', { x1: X0 - 10, x2: X0 + cols * CS + 10, y1: Y0 + (rows / 2) * CS, y2: Y0 + (rows / 2) * CS, stroke: C.pink, 'stroke-width': 6, 'stroke-dasharray': '12 8' }));
    f.readout.textContent = explore ? 'Tap squares on either side — the magic mirror copies them!' : answer ? `You coloured ${mine.size} square${mine.size === 1 ? '' : 's'}` : '';
  }
  async function demo() { mine = new Set(); render(); for (const k of locked) { const [c, r] = k.split(',').map(Number); mine.add(mirrorOf(c, r)); render(); sfx('pop'); await wait(180); } opts.onChange?.([...mine]); }
  if (explore) { for (const k of locked) { const [c, r] = k.split(',').map(Number); mine.add(mirrorOf(c, r)); } f.controls.append(ctl('Clear', 'eraser', () => { locked.clear(); mine.clear(); render(); })); }
  if (answer) f.controls.append(ctl('Clear my squares', 'eraser', () => { mine.clear(); render(); opts.onChange?.([]); }));
  render();
  return { el: f.root, demo, getValue: () => [...mine], setValue: async () => demo() };
}

// ---------------- right triangle (Pythagoras / trig) ----------------
export function righttri(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let a = spec.a ?? 3, b = spec.b ?? 4; let shown = explore; const f = frame('viz-righttri');
  function render(hl = null) {
    clear(f.stage); const c = Math.hypot(a, b);
    // unit coordinates: right angle at O(0,0), B(b,0), A(0,a) (y up)
    const O = [0, 0], B = [b, 0], Ap = [0, a]; const cen = [(b) / 3, (a) / 3];
    const sqPts = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1]; let n = [dy, -dx]; const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if ((mid[0] + n[0] / 2 - cen[0]) * n[0] + (mid[1] + n[1] / 2 - cen[1]) * n[1] < 0) n = [-dy, dx]; return [p, q, [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; };
    const squares = spec.squares ? [['b', sqPts(O, B), C.sky, b * b], ['a', sqPts(Ap, O), C.coral, a * a], ['c', sqPts(B, Ap), C.mint, c * c]] : [];
    const all = [O, B, Ap, ...squares.flatMap((q) => q[1])];
    const minX = Math.min(...all.map((p) => p[0])), maxX = Math.max(...all.map((p) => p[0])), minY = Math.min(...all.map((p) => p[1])), maxY = Math.max(...all.map((p) => p[1]));
    const W = 760, H = spec.squares ? 520 : 400, pad = 56; const k = Math.min((W - 2 * pad) / (maxX - minX), (H - 2 * pad) / (maxY - minY));
    const ox = (W - (maxX - minX) * k) / 2, oy = (H - (maxY - minY) * k) / 2;
    const P = (p) => [ox + (p[0] - minX) * k, H - oy - (p[1] - minY) * k];
    const svg = svgRoot(W, H, 'Right triangle'); f.stage.append(svg);
    const poly = (pts, attrs) => s('polygon', { points: pts.map((p) => P(p).join(',')).join(' '), ...attrs });
    for (const [key, pts, col, area] of squares) {
      svg.append(poly(pts, { fill: col, opacity: hl && hl !== key ? 0.25 : 0.7, stroke: C.navy, 'stroke-width': 3 }));
      const cx = pts.reduce((s2, p) => s2 + p[0], 0) / 4, cy = pts.reduce((s2, p) => s2 + p[1], 0) / 4; const [X1, Y1] = P([cx, cy]);
      const hide = (key === 'c' && (spec.hide === 'c' || spec.hide === 'c2')) || spec.hide === key;
      svg.append(t(X1, Y1, hide && !shown ? '?' : fmtN(Math.round(area * 100) / 100), { 'font-size': 26, 'font-weight': 800 }));
    }
    svg.append(poly([O, B, Ap], { fill: '#FFF3C4', stroke: C.navy, 'stroke-width': 5, 'stroke-linejoin': 'round' }));
    const [ox0, oy0] = P(O); svg.append(s('path', { d: `M${ox0 + 22} ${oy0} V${oy0 - 22} H${ox0}`, fill: 'none', stroke: C.navy, 'stroke-width': 3 }));
    const lab = (p, q, text, col) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const v = [m[0] - cen[0], m[1] - cen[1]]; const L = Math.hypot(...v) || 1; const off = (spec.squares ? 26 : 30) / k; const [X1, Y1] = P([m[0] + (v[0] / L) * off, m[1] + (v[1] / L) * off]); const w = Math.max(56, String(text).length * 11 + 22); svg.append(s('rect', { x: X1 - w / 2, y: Y1 - 16, width: w, height: 32, rx: 16, fill: '#fff', stroke: col, 'stroke-width': 3 }), t(X1, Y1 + 1, text, { 'font-size': 17, 'font-weight': 800 })); };
    const cTxt = fmtN(Math.round(c * 100) / 100);
    if (spec.ratios) {
      const [bx, by] = P(B); const ang = Math.atan2(a, b);
      svg.append(s('path', { d: `M${bx - 46} ${by} A46 46 0 0 1 ${bx - 46 * Math.cos(ang)} ${by - 46 * Math.sin(ang)}`, fill: 'none', stroke: C.purple, 'stroke-width': 4 }), t(bx - 76, by - 16, 'A', { 'font-size': 22, 'font-weight': 800, fill: C.purple }));
      lab(O, Ap, `opposite ${a}`, hl === 'sine' || hl === 'tangent' ? C.coral : C.grey); lab(O, B, `adjacent ${b}`, hl === 'cosine' || hl === 'tangent' ? C.coral : C.grey); lab(B, Ap, `hypotenuse ${cTxt}`, hl === 'sine' || hl === 'cosine' ? C.coral : C.grey);
    } else {
      lab(O, Ap, spec.hide === 'a' && !shown ? '?' : `${a}`, C.coral); lab(O, B, spec.hide === 'b' && !shown ? '?' : `${b}`, C.sky); lab(B, Ap, spec.hide === 'c' && !shown ? '?' : cTxt, C.mint);
    }
    f.readout.textContent = explore ? (spec.ratios ? `sin A = ${a}/${cTxt} · cos A = ${b}/${cTxt} · tan A = ${a}/${b}` : `${a}² + ${b}² = ${a * a + b * b} = c²  →  c = ${Number.isInteger(c) ? c : '√' + (a * a + b * b) + ' ≈ ' + c.toFixed(2)}`) : '';
  }
  async function demo() {
    shown = true;
    if (spec.ratios) { for (const k of ['sine', 'cosine', 'tangent']) { render(k); f.readout.textContent = { sine: 'sin A = opposite ÷ hypotenuse', cosine: 'cos A = adjacent ÷ hypotenuse', tangent: 'tan A = opposite ÷ adjacent' }[k]; sfx('pop'); await wait(1100); } render(spec.focus); return; }
    for (const k of ['a', 'b', 'c']) { render(k); sfx('pop'); await wait(700); } render(); f.readout.textContent = `${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b} = ${fmtN(Math.round(Math.hypot(a, b) * 100) / 100)}²`;
  }
  if (explore) f.controls.append(stepper('Height', () => a, (v) => { a = v; render(); }, { min: 1, max: 12 }), stepper('Base', () => b, (v) => { b = v; render(); }, { min: 1, max: 12 }), ctl('Show me', 'eye', demo));
  render(spec.focus && !spec.hideFocus ? spec.focus : null); return { el: f.root, demo };
}

// ---------------- circles ----------------
export function circle(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let r = spec.r ?? 3; let show = spec.show || 'parts'; const f = frame('viz-circle'); let svg;
  function render(unroll = 0) {
    clear(f.stage); svg = svgRoot(800, 380, 'Circle'); f.stage.append(svg);
    const R = 40 * r, cx = 210, cy = 190;
    svg.append(s('circle', { cx, cy, r: R, fill: 'rgba(59,179,255,.15)', stroke: spec.focus === 'circumference' || show === 'circumference' ? C.coral : C.navy, 'stroke-width': spec.focus === 'circumference' ? 8 : 5 }), s('circle', { cx, cy, r: 6, fill: C.navy }));
    svg.append(s('line', { x1: cx, y1: cy, x2: cx + R, y2: cy, stroke: C.purple, 'stroke-width': spec.focus === 'radius' ? 8 : 5 }), t(cx + R / 2, cy - 16, `r${spec.labels?.r != null ? ' = ' + spec.labels.r : ''}`, { 'font-size': 20, 'font-weight': 800, fill: C.purple }));
    if (show === 'parts' || spec.focus === 'diameter') svg.append(s('line', { x1: cx - R, y1: cy + 24, x2: cx + R, y2: cy + 24, stroke: C.green, 'stroke-width': spec.focus === 'diameter' ? 8 : 4, 'stroke-dasharray': '8 5' }), t(cx, cy + 48, 'diameter = 2r', { 'font-size': 17, fill: C.green, 'font-weight': 700 }));
    if (spec.focus === 'centre') svg.append(s('circle', { cx, cy, r: 14, fill: 'none', stroke: C.coral, 'stroke-width': 5, class: 'pulse-ring' }));
    if (show === 'area') { svg.append(s('rect', { x: cx, y: cy - R, width: R, height: R, fill: 'rgba(255,217,61,.5)', stroke: C.navy, 'stroke-width': 3 }), t(cx + R / 2, cy - R / 2, 'r²', { 'font-size': 22, 'font-weight': 800 })); svg.append(t(600, 150, 'Area ≈ 3.14 of these', { 'font-size': 22, 'font-weight': 800, fill: C.navy }), t(600, 186, 'r × r squares', { 'font-size': 20, fill: '#6B6790' })); }
    if (unroll > 0) { const L = 2 * Math.PI * R * unroll * 0.5; svg.append(s('line', { x1: 420, y1: 320, x2: 420 + Math.min(L, 360), y2: 320, stroke: C.coral, 'stroke-width': 8, 'stroke-linecap': 'round' })); svg.append(t(600, 352, `around the circle ≈ 3.14 × diameter = ${(2 * 3.14 * r).toFixed(2)}`, { 'font-size': 18, fill: C.red, 'font-weight': 700 })); }
    f.readout.textContent = explore ? `radius ${r} → diameter ${2 * r} → circumference ≈ ${(2 * 3.14 * r).toFixed(2)} → area ≈ ${(3.14 * r * r).toFixed(2)}` : '';
  }
  async function demo() { if (show === 'circumference') { await A.tweenValue(0, 1, { duration: 1.4, onUpdate: (v) => render(v) }); sfx('pop'); } else { render(); A.pop(svg.querySelector('circle')); } }
  if (explore) f.controls.append(stepper('Radius', () => r, (v) => { r = v; render(); }, { min: 1, max: 4 }), ctl('Unroll it', 'ruler-horizontal', () => { show = 'circumference'; demo(); }), ctl('Area', 'square', () => { show = show === 'area' ? 'parts' : 'area'; render(); }));
  render(); return { el: f.root, demo };
}
