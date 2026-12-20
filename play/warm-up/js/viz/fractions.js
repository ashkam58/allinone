// Fraction models (pizza / chocolate bar / strip), hundred grid, percent bar, ratio counters
import { h, s, C, A, frame, svgRoot, ctl, stepper, t, fracSvg, clear, sfx, clamp, fmtN, wait } from './common.js';
import { rich } from '../core/rich.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a * b) / gcd(a, b);
const CHOC = '#7A4A2A', CHOC_L = '#9C6440', WRAP = '#F6E7D6', CHEESE = '#FFD93D', DOUGH = '#FCEBC9', PEP = '#E0533A';

function sectorPath(cx, cy, r, a0, a1) {
  if (a1 - a0 >= 359.99) return `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}Z`;
}
function drawModel(svg, m, x, y, w, onPart, showLabel, hidden) {
  const g = s('g', { class: 'fmodel' }); svg.append(g);
  const { parts, shaded = 0 } = m; const col = m.color || C.purple;
  if (m.style === 'pizza') {
    const r = Math.min(w, 230) / 2 - 8, cx = x + w / 2, cy = y + r + 8;
    g.append(s('circle', { cx, cy, r: r + 7, fill: '#E9A94E', stroke: C.navy, 'stroke-width': 4 }));
    for (let k = 0; k < parts; k++) {
      const a0 = -90 + (360 / parts) * k, a1 = a0 + 360 / parts; const on = k < shaded && !hidden;
      const slice = s('path', { d: sectorPath(cx, cy, r, a0, a1), fill: on ? (m.color ? col : CHEESE) : DOUGH, stroke: C.navy, 'stroke-width': 3, class: onPart ? 'fpart clickable' : 'fpart' });
      g.append(slice);
      if (on && !m.color) { const mid = ((a0 + a1) / 2) * (Math.PI / 180); for (const rr of parts > 8 ? [0.62] : [0.45, 0.75]) g.append(s('circle', { cx: cx + r * rr * Math.cos(mid), cy: cy + r * rr * Math.sin(mid), r: Math.max(5, Math.min(12, 60 / parts)), fill: PEP, 'pointer-events': 'none' })); }
      if (onPart) slice.addEventListener('click', () => onPart(k));
    }
    if (showLabel) g.append(fracSvg(cx, cy + r + 46, hidden ? '?' : shaded, parts, 24));
    return;
  }
  const bh = m.style === 'strip' ? 56 : 74, pw = w / parts;
  for (let k = 0; k < parts; k++) {
    const on = k < shaded && !hidden;
    const fill = m.style === 'strip' ? (on ? col : '#fff') : on ? (m.color || CHOC) : WRAP;
    const part = s('rect', { x: x + k * pw, y, width: pw, height: bh, fill, stroke: C.navy, 'stroke-width': 3, rx: m.style === 'strip' ? 0 : 6, class: onPart ? 'fpart clickable' : 'fpart' });
    g.append(part);
    if (on && m.style !== 'strip' && !m.color) g.append(s('rect', { x: x + k * pw + 6, y: y + 6, width: Math.max(4, pw - 12), height: 10, rx: 4, fill: CHOC_L, 'pointer-events': 'none' }));
    if (onPart) part.addEventListener('click', () => onPart(k));
  }
  if (hidden) g.append(t(x + w / 2, y + bh / 2, '?', { 'font-size': 40, fill: C.purple, 'font-weight': 800 }));
  if (showLabel) g.append(fracSvg(x + w + 44, y + bh / 2, hidden ? '?' : shaded, parts, 22));
}

export function fraction(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore';
  let models = (spec.models || spec.story?.[0]?.models || []).map((m) => ({ ...m }));
  let frameIdx = 0; let caption = spec.story ? spec.story[0].caption : '';
  let hideSecond = !!spec.hideSecond, hideAll = !!spec.hideUntilDemo, labels = explore || !!spec.story;
  const f = frame('viz-fraction');
  function render() {
    clear(f.stage);
    const pizzas = models.every((m) => m.style === 'pizza');
    const n = models.length; let W, H;
    if (pizzas) { W = n * 270 + 20; H = 290 + (labels ? 60 : 0); } else { W = 760; H = n * 104 + 20; }
    const svg = svgRoot(W, H, 'Fraction model'); if (pizzas) svg.style.maxWidth = `${n * 260}px`; f.stage.append(svg);
    models.forEach((m, i) => {
      const onPart = (answer && i === 0) || explore ? (k) => { const cur = m.shaded; m.shaded = k < cur ? (k === cur - 1 ? k : k + 1) : k + 1; sfx('pop', m.shaded); render(); opts.onChange?.({ n: models[0].shaded, d: models[0].parts }); } : null;
      const hidden = hideAll || (hideSecond && i === 1);
      if (pizzas) drawModel(svg, m, 10 + i * 270, 10, 250, onPart, labels || (answer && i === 0), hidden);
      else drawModel(svg, m, 20, 14 + i * 104, labels ? 620 : 720, onPart, labels, hidden);
      if (pizzas && i < n - 1 && spec.story && caption.includes('+')) svg.append(t(10 + (i + 1) * 270 - 10, 130, '+', { 'font-size': 40, fill: C.navy, 'font-weight': 800 }));
    });
    f.readout.innerHTML = caption ? rich(caption) : answer ? `Shaded: ${models[0].shaded} of ${models[0].parts} parts` : explore ? models.map((m) => `${m.shaded}/${m.parts}`).join('  and  ') + (models.length === 2 ? `  →  ${cmpText(models[0], models[1])}` : '') : '';
  }
  const cmpText = (a, b) => { const x = a.shaded / a.parts, y = b.shaded / b.parts; return Math.abs(x - y) < 1e-9 ? 'equal amounts!' : x > y ? 'the first is bigger' : 'the second is bigger'; };
  async function playStory(story) {
    for (let i = 0; i < story.length; i++) { frameIdx = i; models = story[i].models.map((m) => ({ ...m })); caption = story[i].caption; labels = true; render(); A.from(f.stage.querySelectorAll('.fmodel'), { opacity: 0, scale: 0.92, transformOrigin: '50% 50%', duration: 0.35, stagger: 0.08 }); sfx('pop', i * 2); await wait(1400); }
  }
  async function demo() {
    if (spec.story) return playStory(spec.story);
    hideSecond = false; hideAll = false; labels = true;
    const target = models.map((m) => m.shaded); models.forEach((m) => (m.shaded = 0)); render();
    for (let i = 0; i < models.length; i++) for (let k = 0; k < target[i]; k++) { models[i].shaded = k + 1; render(); sfx('pop', k); await wait(Math.max(80, 320 - models[i].parts * 15)); }
  }
  if (explore) {
    models.forEach((m, i) => f.controls.append(stepper(models.length > 1 ? `Pieces ${i + 1}` : 'Pieces', () => m.parts, (v) => { m.parts = v; m.shaded = Math.min(m.shaded, v); render(); }, { min: 1, max: 12 })));
    f.controls.append(ctl('Pizza / bar', 'pizza-slice', () => { models.forEach((m) => (m.style = m.style === 'pizza' ? 'bar' : 'pizza')); render(); }));
    if (spec.op === '+' && models.length === 2) f.controls.append(ctl('Add them', 'plus', () => {
      const [p, q] = models; const L = lcm(p.parts, q.parts); const rn = (p.shaded * L) / p.parts + (q.shaded * L) / q.parts; const back = models.map((m) => ({ ...m }));
      playStory([{ models: back, caption: `[[f:${p.shaded}/${p.parts}]] + [[f:${q.shaded}/${q.parts}]]` }, ...(p.parts !== q.parts ? [{ models: [{ ...p, parts: L, shaded: (p.shaded * L) / p.parts }, { ...q, parts: L, shaded: (q.shaded * L) / q.parts, color: C.coral }], caption: `Same-size pieces: ${L}ths` }] : []), { models: Array.from({ length: Math.max(1, Math.ceil(rn / L)) }, (_, i) => ({ parts: L, shaded: clamp(rn - i * L, 0, L), style: p.style, color: C.mint })), caption: `= [[f:${rn}/${L}]]` }])
        .then(() => { models = back; caption = ''; render(); });
    }));
  }
  render();
  return { el: f.root, demo, getValue: () => ({ n: models[0].shaded, d: models[0].parts }), setValue: async (v) => { models[0].shaded = v.n; render(); opts.onChange?.({ n: v.n, d: models[0].parts }); } };
}

export function grid100(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore';
  let shaded = spec.shaded ?? 0; let hidden = !!spec.hideUntilDemo; const f = frame('viz-grid100'); const CS = 40, X0 = 30, Y0 = 20;
  function render(anim) {
    clear(f.stage); const svg = svgRoot(470, 460, 'Hundred grid'); f.stage.append(svg);
    for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++) {
      const i = c * 10 + r; let fill = '#fff';
      if (spec.rect) { const inW = c < spec.rect.w, inH = r >= 10 - spec.rect.h; fill = !hidden && inW && inH ? C.purple : !hidden && inW ? '#D6ECFF' : !hidden && inH ? '#FFE0D6' : '#fff'; }
      else if (i < shaded && !hidden) fill = spec.color || C.purple;
      const cell = s('rect', { x: X0 + c * CS, y: Y0 + r * CS, width: CS, height: CS, fill, stroke: C.navy, 'stroke-width': 1.2, class: answer || explore ? 'clickable' : '' });
      if (answer || explore) cell.addEventListener('click', () => { const v = i + 1; shaded = v === shaded ? v - 1 : v; sfx('pop', Math.floor(shaded / 10)); render(); opts.onChange?.(shaded); });
      svg.append(cell);
    }
    svg.append(s('rect', { x: X0, y: Y0, width: 10 * CS, height: 10 * CS, fill: 'none', stroke: C.navy, 'stroke-width': 4 }));
    for (let c = 1; c < 10; c++) svg.append(s('line', { x1: X0 + c * CS, x2: X0 + c * CS, y1: Y0, y2: Y0 + 10 * CS, stroke: C.navy, 'stroke-width': 2.6 }));
    svg.append(t(X0 + 200, Y0 + 424, 'Each column = 0.1 · each square = 0.01', { 'font-size': 16, fill: '#6B6790' }));
    if (spec.rect) f.readout.textContent = hidden ? '' : `0.${spec.rect.w} × 0.${spec.rect.h}: the overlap is ${spec.rect.w * spec.rect.h} hundredths = ${fmtN((spec.rect.w * spec.rect.h) / 100)}`;
    else f.readout.textContent = answer ? `Shaded: ${shaded} square${shaded === 1 ? '' : 's'}` : explore ? `${shaded} out of 100 = ${fmtN(shaded / 100)} = ${shaded}%${spec.show === 'fraction' ? ` = ${shaded}/100` : ''}` : '';
  }
  async function demo() {
    hidden = false; if (spec.rect) { render(); return; }
    const target = shaded; shaded = 0;
    const tens = Math.floor(target / 10);
    for (let c = 1; c <= tens; c++) { shaded = c * 10; render(); sfx('pop', c); await wait(160); }
    for (let r = tens * 10 + 1; r <= target; r++) { shaded = r; render(); sfx('tap'); await wait(90); }
    f.readout.textContent = `${target} out of 100  =  ${fmtN(target / 100)}  =  ${target}%`;
  }
  render();
  return { el: f.root, demo, getValue: () => shaded, setValue: (v) => { shaded = v; hidden = false; render(); opts.onChange?.(shaded); } };
}

export function percentbar(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let total = spec.total ?? 80, pct = spec.percent ?? 25; let hidden = !!spec.hideUntilDemo;
  const f = frame('viz-percentbar'); const X0 = 40, W0 = 700, Y = 80, BH = 70;
  function render(upto = pct) {
    clear(f.stage); const svg = svgRoot(800, 230, 'Percent bar'); f.stage.append(svg);
    svg.append(s('rect', { x: X0, y: Y, width: W0, height: BH, rx: 12, fill: '#fff', stroke: C.navy, 'stroke-width': 3.5 }));
    if (!hidden) svg.append(s('rect', { x: X0, y: Y, width: (W0 * clamp(upto, 0, 100)) / 100, height: BH, rx: 12, fill: C.mint }));
    for (let k = 0; k <= 10; k++) {
      const x = X0 + (W0 * k) / 10;
      svg.append(s('line', { x1: x, x2: x, y1: Y, y2: Y + BH, stroke: C.navy, 'stroke-width': k % 5 ? 1.5 : 3 }));
      svg.append(t(x, Y - 22, spec.fracMode ? (k === 0 ? '0' : k === 10 ? '1' : '') : `${k * 10}%`, { 'font-size': 16, fill: C.purple, 'font-weight': 700 }));
      if (!spec.fracMode && (k % 2 === 0 || total % 10 === 0)) svg.append(t(x, Y + BH + 24, fmtN((total * k) / 10), { 'font-size': 16, fill: C.navy }));
    }
    if (!hidden && !spec.fracMode) { const x = X0 + (W0 * pct) / 100; svg.append(s('path', { d: `M${x} ${Y + BH + 40} l-10 14 h20z`, fill: C.coral }), t(clamp(x, 120, 680), Y + BH + 70, `${pct}% of ${fmtN(total)} = ${fmtN((pct * total) / 100)}`, { 'font-size': 20, fill: C.navy, 'font-weight': 800 })); }
    f.readout.textContent = explore ? `${pct}% of ${fmtN(total)} is ${fmtN((pct * total) / 100)}` : '';
  }
  async function demo() { hidden = false; for (let p = 0; p <= pct; p += pct % 10 === 0 ? 10 : 5) { render(p); sfx('tap'); await wait(140); } render(); }
  if (explore) f.controls.append(stepper('Percent', () => pct, (v) => { pct = v; render(); }, { min: 0, max: 100, step: 5, fmt: (v) => `${v}%` }), stepper('Whole', () => total, (v) => { total = v; render(); }, { min: 10, max: 1000, step: 10 }));
  render(); return { el: f.root, demo };
}

export function ratio(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let a = spec.a ?? 2, b = spec.b ?? 3, groups = spec.groups ?? 1; const f = frame('viz-ratio');
  function render(shown = groups, tapeVals = false) {
    clear(f.stage);
    if (spec.tape) {
      const svg = svgRoot(820, 230, 'Ratio tape diagram'); f.stage.append(svg); const bw = Math.min(110, 640 / Math.max(a, b));
      [[a, C.purple, 'First share'], [b, C.coral, 'Second share']].forEach(([n, col, lab], r) => {
        svg.append(t(80, 60 + r * 100, lab, { 'font-size': 16, fill: C.navy, 'font-weight': 700 }));
        for (let k = 0; k < n; k++) { svg.append(s('rect', { x: 160 + k * bw, y: 30 + r * 100, width: bw, height: 60, fill: col, stroke: C.navy, 'stroke-width': 3, rx: 6 })); if (tapeVals) svg.append(t(160 + k * bw + bw / 2, 61 + r * 100, `₹${spec.tape}`, { 'font-size': 18, fill: '#fff', 'font-weight': 800 })); }
        if (tapeVals) svg.append(t(160 + n * bw + 60, 61 + r * 100, `= ₹${n * spec.tape}`, { 'font-size': 20, fill: C.navy, 'font-weight': 800 }));
      });
      f.readout.textContent = tapeVals ? `${a + b} equal parts. Each part is ₹${spec.tape}.` : `${a} parts : ${b} parts`;
      return;
    }
    const per = a + b, gw = Math.max(per * 30 + 30, 120), W = Math.max(groups * (gw + 16) + 30, 420), H = 230;
    const svg = svgRoot(W, H, 'Ratio counters'); f.stage.append(svg);
    for (let g = 0; g < groups; g++) {
      const x = 20 + g * (gw + 16), on = g < shown;
      svg.append(s('rect', { x, y: 20, width: gw, height: 90, rx: 18, fill: on ? '#fff' : C.cream, stroke: on ? C.navy : C.grey, 'stroke-width': 3, 'stroke-dasharray': on ? null : '6 6' }));
      if (on) for (let k = 0; k < per; k++) svg.append(s('circle', { cx: x + 26 + (k % Math.ceil(per / 2)) * 30, cy: 46 + Math.floor(k / Math.ceil(per / 2)) * 36, r: 12, fill: k < a ? C.purple : C.coral, stroke: C.navy, 'stroke-width': 2.5 }));
    }
    svg.append(t(W / 2, 150, `${a * shown} purple : ${b * shown} orange`, { 'font-size': 26, fill: C.navy, 'font-weight': 800 }));
    svg.append(t(W / 2, 192, shown > 1 ? `= ${a} : ${b} (multiplied by ${shown})` : `ratio ${a} : ${b}`, { 'font-size': 18, fill: '#6B6790' }));
    f.readout.textContent = explore ? `Every group has ${a} purple and ${b} orange.` : '';
  }
  async function demo() { if (spec.tape) { render(groups, true); sfx('pop'); return; } for (let g = 1; g <= groups; g++) { render(g); sfx('pop', g); await wait(500); } }
  if (explore) f.controls.append(stepper('Purple', () => a, (v) => { a = v; render(); }, { min: 1, max: 6 }), stepper('Orange', () => b, (v) => { b = v; render(); }, { min: 1, max: 6 }), stepper('Groups', () => groups, (v) => { groups = v; render(); }, { min: 1, max: 5 }));
  render(); return { el: f.root, demo };
}
