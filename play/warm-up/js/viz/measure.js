// Clock, money (₹), ruler, scale, jug, unit converter, bar graph, table, statistics bars, spinner (canvas)
import { h, s, C, A, frame, svgRoot, ctl, stepper, t, clear, drawPath, sfx, svgPoint, drag, clamp, fmtN, wait } from './common.js';
import { iconSVG } from './shapelib.js';

// ---------------- clock ----------------
export function clock(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore'; const editable = answer || explore;
  let hr = spec.h ?? 12, mn = spec.m ?? 0; const step = spec.step || (editable ? 5 : 1);
  const f = frame('viz-clock'); const CX = 220, CY = 220, R = 190; let svg, over;
  const digital = () => `${hr}:${String(mn).padStart(2, '0')}`;
  function render() {
    clear(f.stage); const dig = spec.digital || explore; svg = svgRoot(spec.to ? 760 : 440, dig ? 520 : 440, `Clock`, editable ? 'is-interactive' : ''); f.stage.append(svg);
    svg.append(s('circle', { cx: CX, cy: CY, r: R + 10, fill: C.sky, stroke: C.navy, 'stroke-width': 5 }), s('circle', { cx: CX, cy: CY, r: R - 6, fill: '#fff', stroke: C.navy, 'stroke-width': 3 }));
    for (let i = 0; i < 60; i++) { const a = (i * 6 * Math.PI) / 180; const r1 = R - 14, r2 = i % 5 ? R - 24 : R - 34; svg.append(s('line', { x1: CX + r1 * Math.sin(a), y1: CY - r1 * Math.cos(a), x2: CX + r2 * Math.sin(a), y2: CY - r2 * Math.cos(a), stroke: C.navy, 'stroke-width': i % 5 ? 2 : 4 })); }
    for (let n = 1; n <= 12; n++) { const a = (n * 30 * Math.PI) / 180; svg.append(t(CX + (R - 62) * Math.sin(a), CY - (R - 62) * Math.cos(a) + 2, String(n), { 'font-size': 32, 'font-weight': 800, fill: C.navy })); if (spec.minuteLabels || explore) svg.append(t(CX + (R + 30) * Math.sin(a), CY - (R + 30) * Math.cos(a), String((n * 5) % 60).padStart(2, '0'), { 'font-size': 13, fill: '#fff', 'font-weight': 700 })); }
    const ha = ((hr % 12) * 30 + mn * 0.5) * (Math.PI / 180), ma = mn * 6 * (Math.PI / 180);
    svg.append(s('line', { x1: CX, y1: CY, x2: CX + 100 * Math.sin(ha), y2: CY - 100 * Math.cos(ha), stroke: C.navy, 'stroke-width': 13, 'stroke-linecap': 'round', class: 'hour-hand' }));
    const mh = s('line', { x1: CX, y1: CY, x2: CX + 158 * Math.sin(ma), y2: CY - 158 * Math.cos(ma), stroke: C.coral, 'stroke-width': 8, 'stroke-linecap': 'round', class: 'minute-hand' }); svg.append(mh);
    if (editable) svg.append(s('circle', { cx: CX + 158 * Math.sin(ma), cy: CY - 158 * Math.cos(ma), r: 16, fill: C.coral, stroke: C.navy, 'stroke-width': 3, class: 'clock-handle' }));
    svg.append(s('circle', { cx: CX, cy: CY, r: 12, fill: C.lemon, stroke: C.navy, 'stroke-width': 3 }));
    if (dig) svg.append(s('rect', { x: CX - 80, y: 448, width: 160, height: 58, rx: 14, fill: C.navy }), t(CX, 478, digital(), { 'font-size': 36, fill: '#7CF7FF', 'font-weight': 800 }));
    over = s('g'); svg.append(over);
    f.readout.textContent = explore ? `${digital()}  ·  ${mn === 0 ? `${hr} o'clock` : mn === 30 ? `half past ${hr}` : mn === 15 ? `quarter past ${hr}` : mn === 45 ? `quarter to ${(hr % 12) + 1}` : mn < 30 ? `${mn} minutes past ${hr}` : `${60 - mn} minutes to ${(hr % 12) + 1}`}` : answer ? 'Drag the long hand. Use the buttons for the hour.' : '';
  }
  const setTime = (H, M, sound) => { hr = ((H - 1 + 12) % 12) + 1; mn = M; render(); if (sound) sfx('tap'); opts.onChange?.({ h: hr, m: mn }); };
  if (editable) {
    let last = null;
    drag(f.stage, { start: (e) => { if (!e.target.closest('svg')) return false; last = mn; }, move: (e) => { const p = svgPoint(svg, e); let a = (Math.atan2(p.x - CX, -(p.y - CY)) * 180) / Math.PI; if (a < 0) a += 360; let m = (Math.round(a / 6 / step) * step) % 60; if (m !== mn) { let H = hr; if (last >= 45 && m <= 15) H++; else if (last <= 15 && m >= 45) H--; last = m; setTime(H, m, true); } } });
    f.controls.append(ctl('Hour back', 'backward', () => setTime(hr - 1, mn, true)), ctl('Hour forward', 'forward', () => setTime(hr + 1, mn, true)));
  }
  async function demo() {
    if (spec.to) {
      const from = hr * 60 + mn; let to = spec.to.h * 60 + spec.to.m; if (to <= from) to += 720;
      over.append(t(600, 120, `Start ${digital()}`, { 'font-size': 22, 'font-weight': 800, fill: C.navy }));
      await A.tweenValue(from, to, { duration: Math.min(3, 0.6 + (to - from) / 60), onUpdate: (v) => { const tot = Math.round(v); hr = ((Math.floor(tot / 60) - 1) % 12 + 12) % 12 + 1; mn = tot % 60; render(); svg.append(t(600, 120, `+${tot - from} min`, { 'font-size': 28, 'font-weight': 800, fill: C.coral })); } });
      svg.append(t(600, 170, `End ${digital()}`, { 'font-size': 22, 'font-weight': 800, fill: C.green })); sfx('pop'); return;
    }
    const target = { h: hr, m: mn }; await A.tweenValue(0, target.h * 60 + target.m - (target.h === 12 ? 720 : 0), { duration: 1.2, onUpdate: (v) => { const tot = Math.round(v); hr = ((Math.floor(tot / 60) - 1) % 12 + 12) % 12 + 1 || 12; mn = ((tot % 60) + 60) % 60; render(); } });
    hr = target.h; mn = target.m; render(); f.readout.textContent = `The clock shows ${digital()}`;
  }
  render();
  return { el: f.root, demo, getValue: () => ({ h: hr, m: mn }), setValue: async (v) => { await A.tweenValue(hr * 60 + mn, v.h * 60 + v.m, { duration: 1, onUpdate: (x) => { const tot = Math.round(x); hr = ((Math.floor(tot / 60) - 1) % 12 + 12) % 12 + 1; mn = ((tot % 60) + 60) % 60; render(); } }); setTime(v.h, v.m); } };
}

// ---------------- money (Indian rupees) ----------------
const NOTE_COL = { 10: '#C69A6B', 20: '#C9D86A', 50: '#7FD3E0', 100: '#B59CE0', 200: '#F2B45A', 500: '#B8B4A8' };
const denomSVG = (v) => v >= 10
  ? `<rect x="-46" y="-26" width="92" height="52" rx="7" fill="${NOTE_COL[v]}" stroke="#1B1F4B" stroke-width="2.5"/><circle cx="-24" cy="0" r="13" fill="#fff" opacity=".55"/><text x="12" y="7" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="800" font-size="22" fill="#1B1F4B">₹${v}</text>`
  : `<circle r="${18 + v}" fill="${v === 5 ? '#F2C94C' : '#D6D9E0'}" stroke="#1B1F4B" stroke-width="2.5"/><circle r="${12 + v}" fill="none" stroke="#1B1F4B" stroke-width="1" opacity=".4"/><text y="6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="800" font-size="${15 + v}" fill="#1B1F4B">₹${v}</text>`;
export function money(spec, opts = {}) {
  const bank = !!spec.bank; let purse = bank ? [] : [...(spec.items || [])]; let hidden = !!spec.hideUntilDemo; const f = frame('viz-money');
  const denoms = [1, 2, 5, 10, 20, 50, 100, 200, 500].filter((d) => d <= (spec.max || 500));
  const total = () => purse.reduce((a, b) => a + b, 0);
  function layout(list, perRow = 6) { return list.map((v, i) => ({ v, x: 70 + (i % perRow) * 110, y: 60 + Math.floor(i / perRow) * 70 })); }
  function render(counted = -1) {
    clear(f.stage);
    if (bank) {
      const per = Math.min(5, denoms.length); const bsvg = svgRoot(per * 112 + 20, Math.ceil(denoms.length / per) * 76 + 14, 'Coins and notes to choose from', 'is-interactive'); bsvg.style.maxWidth = '640px'; f.stage.append(h('div', { class: 'money-label', text: 'Tap to add:' }), bsvg);
      denoms.forEach((d, i) => { const g = s('g', { transform: `translate(${66 + (i % per) * 112} ${44 + Math.floor(i / per) * 76})`, class: 'clickable money-item', role: 'button', 'aria-label': `Add ${d} rupees` }); g.innerHTML = denomSVG(d); g.addEventListener('click', () => { purse.push(d); purse.sort((a, b) => b - a); sfx('pop'); render(); opts.onChange?.(total()); }); bsvg.append(g); });
    }
    const L = layout(purse); const H = Math.max(1, Math.ceil(purse.length / 6)) * 70 + 50;
    const psvg = svgRoot(700, H, bank ? 'Your purse' : 'Money'); if (bank) f.stage.append(h('div', { class: 'money-label', text: 'Your purse (tap to remove):' })); f.stage.append(psvg);
    psvg.append(s('rect', { x: 6, y: 6, width: 688, height: H - 12, rx: 20, fill: bank ? '#FFF8EC' : 'transparent', stroke: bank ? C.coral : 'none', 'stroke-width': 3, 'stroke-dasharray': '8 6' }));
    L.forEach((p, i) => { const g = s('g', { transform: `translate(${p.x} ${p.y})`, class: bank ? 'clickable money-item' : 'money-item' }); g.innerHTML = hidden ? `<circle r="22" fill="${C.grey}"/>` : denomSVG(p.v); if (bank) g.addEventListener('click', () => { purse.splice(i, 1); sfx('tap'); render(); opts.onChange?.(total()); }); psvg.append(g); if (i <= counted) psvg.append(t(p.x, p.y + 42, `₹${purse.slice(0, i + 1).reduce((a, b) => a + b, 0)}`, { 'font-size': 16, 'font-weight': 800, fill: C.green })); });
    f.readout.textContent = bank ? `Total: ₹${total()}` : counted >= 0 ? `Total: ₹${purse.slice(0, counted + 1).reduce((a, b) => a + b, 0)}` : '';
  }
  async function demo() { hidden = false; if (bank) return; for (let i = 0; i < purse.length; i++) { render(i); sfx('pop', i); await wait(420); } }
  if (bank) f.controls.append(ctl('Empty purse', 'rotate-left', () => { purse = []; render(); opts.onChange?.(0); }));
  render();
  const greedy = (v) => { const out = []; for (const d of [...denoms].reverse()) while (v >= d) { out.push(d); v -= d; } return out; };
  return { el: f.root, demo, getValue: total, setValue: async (v) => { purse = []; render(); for (const d of greedy(v)) { purse.push(d); render(); sfx('pop'); await wait(200); } opts.onChange?.(total()); } };
}

// ---------------- ruler ----------------
const OBJ_COL = { pencil: C.lemon, crayon: C.pink, key: '#FFB020', leaf: C.mint, worm: '#FF8FB1', ribbon: C.purple, eraser: C.coral, spoon: '#C9CDD6' };
function objectSVG(kind, len) {
  const col = OBJ_COL[kind] || C.sky;
  if (kind === 'pencil') return `<rect x="0" y="-12" width="${len - 26}" height="24" fill="${col}" stroke="#1B1F4B" stroke-width="2.5"/><rect x="0" y="-12" width="14" height="24" fill="#FF8FB1" stroke="#1B1F4B" stroke-width="2.5"/><path d="M${len - 26} -12 L${len} 0 L${len - 26} 12Z" fill="#F6D7A7" stroke="#1B1F4B" stroke-width="2.5"/><path d="M${len - 8} -4 L${len} 0 L${len - 8} 4Z" fill="#1B1F4B"/>`;
  if (kind === 'leaf') return `<path d="M0 0 Q${len / 2} -26 ${len} 0 Q${len / 2} 26 0 0Z" fill="${col}" stroke="#1B1F4B" stroke-width="2.5"/><path d="M0 0 H${len - 4}" stroke="#1B1F4B" stroke-width="2"/>`;
  if (kind === 'worm') return `<path d="M8 0 Q${len * 0.25} -16 ${len * 0.5} 0 T${len - 8} 0" stroke="${col}" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="${len - 10}" cy="-2" r="2.5" fill="#1B1F4B"/>`;
  if (kind === 'key') return `<circle cx="16" cy="0" r="15" fill="${col}" stroke="#1B1F4B" stroke-width="2.5"/><circle cx="16" cy="0" r="5" fill="#fff"/><rect x="30" y="-5" width="${len - 30}" height="10" fill="${col}" stroke="#1B1F4B" stroke-width="2.5"/><rect x="${len - 14}" y="5" width="8" height="10" fill="${col}" stroke="#1B1F4B" stroke-width="2"/>`;
  return `<rect x="0" y="-13" width="${len}" height="26" rx="10" fill="${col}" stroke="#1B1F4B" stroke-width="2.5"/>`;
}
export function ruler(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let start = spec.start ?? 0, len = spec.length ?? 5; let hidden = !!spec.hideUntilDemo;
  const MAX = Math.max(15, start + len + 1, spec.compare ? spec.compare.length + 1 : 0); const U = 820 / MAX, X0 = 40;
  const f = frame('viz-ruler'); let svg;
  function render() {
    clear(f.stage); const H = spec.compare ? 290 : 220; svg = svgRoot(900, H, 'Ruler'); f.stage.append(svg);
    const ry = H - 90;
    svg.append(s('rect', { x: X0 - 20, y: ry, width: MAX * U + 40, height: 70, rx: 10, fill: '#FFE9A8', stroke: C.navy, 'stroke-width': 3 }));
    for (let i = 0; i <= MAX * 2; i++) { const x = X0 + (i * U) / 2; svg.append(s('line', { x1: x, x2: x, y1: ry, y2: ry + (i % 2 ? 14 : 26), stroke: C.navy, 'stroke-width': i % 2 ? 1.5 : 2.5 })); if (i % 2 === 0) svg.append(t(x, ry + 44, String(i / 2), { 'font-size': 16, 'font-weight': 700, fill: C.navy })); }
    svg.append(t(X0 + MAX * U - 8, ry + 60, 'cm', { 'font-size': 13, fill: C.navy }));
    if (!hidden) svg.append(Object.assign(s('g', { transform: `translate(${X0 + start * U} ${ry - 26})` }), { innerHTML: objectSVG(spec.object || 'pencil', len * U) }));
    if (spec.compare) svg.append(Object.assign(s('g', { transform: `translate(${X0} ${ry - 82})` }), { innerHTML: objectSVG(spec.compare.object, spec.compare.length * U) }));
    svg.append(s('line', { x1: X0 + start * U, x2: X0 + start * U, y1: ry - 120, y2: ry, stroke: C.pink, 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
    f.readout.textContent = explore ? `The ${spec.object || 'pencil'} goes from ${start} to ${start + len}: ${len} cm long` : '';
  }
  async function demo() {
    hidden = false; render(); const ry = (spec.compare ? 290 : 220) - 90;
    for (let i = 0; i < len; i++) { const x0 = X0 + (start + i) * U, x1 = x0 + U; const arc = s('path', { d: `M${x0} ${ry - 50} Q${(x0 + x1) / 2} ${ry - 80} ${x1} ${ry - 50}`, fill: 'none', stroke: C.purple, 'stroke-width': 3 }); svg.append(arc, t((x0 + x1) / 2, ry - 82, String(i + 1), { 'font-size': 14, fill: C.purple, 'font-weight': 800 })); sfx('jump', i); await wait(170); }
    f.readout.textContent = start ? `${start + len} − ${start} = ${len} cm` : `${len} cm`;
  }
  if (explore) f.controls.append(stepper('Start at', () => start, (v) => { start = v; render(); }, { min: 0, max: 8 }), stepper('Length', () => len, (v) => { len = v; render(); }, { min: 1, max: 12 }), ctl('Count the cm', 'ruler', demo));
  render(); return { el: f.root, demo };
}

// ---------------- scale ----------------
export function scale(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let v = spec.value ?? 3; let hidden = !!spec.hideUntilDemo; const f = frame('viz-scale');
  if (spec.mode === 'pan') {
    const [A1, B1] = spec.items; const tilt = clamp((B1.w - A1.w) / Math.max(A1.w, B1.w) * 14, -14, 14);
    const svg = svgRoot(760, 330, 'Pan balance'); f.stage.append(svg);
    svg.append(s('path', { d: 'M330 310 L380 160 L430 310Z', fill: C.purple, stroke: C.navy, 'stroke-width': 4 }));
    const beam = s('g', { transform: `rotate(${tilt} 380 150)` }); beam.append(s('rect', { x: 140, y: 142, width: 480, height: 16, rx: 8, fill: '#FFB020', stroke: C.navy, 'stroke-width': 3 })); svg.append(beam);
    [[A1, 170], [B1, 590]].forEach(([it, x], i) => { const dy = (i ? 1 : -1) * Math.sin((tilt * Math.PI) / 180) * 210; svg.append(s('path', { d: `M${x - 90} ${200 + dy} Q${x} ${250 + dy} ${x + 90} ${200 + dy}Z`, fill: '#E0F5FF', stroke: C.navy, 'stroke-width': 3 }), s('line', { x1: x, y1: 150 + dy, x2: x, y2: 200 + dy, stroke: C.navy, 'stroke-width': 2 }), t(x, 180 + dy, it.label, { 'font-size': 22, 'font-weight': 800, fill: C.navy })); });
    return { el: f.root, demo: async () => { f.readout.textContent = `The ${(B1.w > A1.w ? B1 : A1).label} side goes down: it is heavier.`; sfx('pop'); } };
  }
  const max = spec.max ?? 10, unit = spec.unit || 'kg'; let svg;
  function render(val = v) {
    clear(f.stage); svg = svgRoot(480, 420, 'Weighing scale'); f.stage.append(svg);
    svg.append(s('rect', { x: 60, y: 120, width: 360, height: 280, rx: 40, fill: C.coral, stroke: C.navy, 'stroke-width': 5 }), s('rect', { x: 120, y: 60, width: 240, height: 30, rx: 10, fill: '#C9CDD6', stroke: C.navy, 'stroke-width': 4 }), s('rect', { x: 230, y: 90, width: 20, height: 34, fill: C.navy }));
    svg.append(s('circle', { cx: 240, cy: 270, r: 116, fill: '#fff', stroke: C.navy, 'stroke-width': 4 }));
    const majors = 10; const minor = max >= 100 ? 5 : 2;
    for (let i = 0; i <= majors * minor; i++) { const a = (-135 + (270 * i) / (majors * minor)) * (Math.PI / 180); const r1 = 108, r2 = i % minor ? 98 : 88; svg.append(s('line', { x1: 240 + r1 * Math.sin(a), y1: 270 - r1 * Math.cos(a), x2: 240 + r2 * Math.sin(a), y2: 270 - r2 * Math.cos(a), stroke: C.navy, 'stroke-width': i % minor ? 1.5 : 3 })); if (i % minor === 0) svg.append(t(240 + 70 * Math.sin(a), 270 - 70 * Math.cos(a), fmtN((max * i) / (majors * minor)), { 'font-size': max >= 100 ? 13 : 16, 'font-weight': 700, fill: C.navy })); }
    const a = (-135 + (270 * clamp(val, 0, max)) / max) * (Math.PI / 180);
    if (!hidden) svg.append(s('line', { x1: 240, y1: 270, x2: 240 + 96 * Math.sin(a), y2: 270 - 96 * Math.cos(a), stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' }));
    svg.append(s('circle', { cx: 240, cy: 270, r: 9, fill: C.navy }), t(240, 330, unit, { 'font-size': 20, 'font-weight': 800, fill: C.navy }));
    svg.append(Object.assign(s('g', { transform: 'translate(240 36)' }), { innerHTML: `<path d="M-50 20 Q-54 -18 -26 -22 L26 -22 Q54 -18 50 20Z" fill="#B99BFF" stroke="#1B1F4B" stroke-width="3"/><path d="M-18 -22 Q0 -40 18 -22" fill="none" stroke="#1B1F4B" stroke-width="3"/>` }));
    f.readout.textContent = explore ? `${fmtN(val)} ${unit}` : '';
  }
  async function demo() { hidden = false; await A.tweenValue(0, v, { duration: 1, ease: 'elastic.out(1, 0.5)', onUpdate: (x) => render(x) }); render(); f.readout.textContent = `The needle points to ${fmtN(v)} ${unit}`; }
  if (explore) f.controls.append(stepper('Weight', () => v, (x) => { v = x; render(); }, { min: 0, max, step: max >= 100 ? 50 : 0.5, fmt: (x) => `${fmtN(x)} ${unit}` }));
  render(); return { el: f.root, demo };
}

// ---------------- jug ----------------
export function jug(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore'; const editable = answer || explore;
  let v = spec.value ?? 0; const max = spec.max ?? 1000, step = spec.step ?? 100, unit = spec.unit || 'mL'; const f = frame('viz-jug'); let svg;
  const TOP = 60, BOT = 380; const Y = (x) => BOT - (x / max) * (BOT - TOP);
  function render() {
    clear(f.stage); svg = svgRoot(460, 430, 'Measuring jug', editable ? 'is-interactive' : ''); f.stage.append(svg);
    svg.append(s('path', { d: `M110 ${TOP - 20} L330 ${TOP - 20} L330 ${BOT + 10} Q330 ${BOT + 30} 310 ${BOT + 30} L130 ${BOT + 30} Q110 ${BOT + 30} 110 ${BOT + 10}Z`, fill: 'rgba(224,245,255,.6)', stroke: C.navy, 'stroke-width': 5 }), s('path', { d: `M330 ${TOP + 20} Q400 ${TOP + 30} 390 ${TOP + 120} Q385 ${TOP + 180} 330 ${TOP + 200}`, fill: 'none', stroke: C.navy, 'stroke-width': 10, 'stroke-linecap': 'round' }));
    svg.append(s('rect', { x: 114, y: Y(v), width: 212, height: BOT + 26 - Y(v), fill: 'rgba(59,179,255,.75)' }), s('path', { d: `M114 ${Y(v)} q26 -8 53 0 t53 0 t53 0 t53 0`, fill: 'none', stroke: '#1E88D8', 'stroke-width': 3 }));
    for (let x = 0; x <= max; x += step) { const y = Y(x), major = x % (step * 2) === 0 || step >= 100; svg.append(s('line', { x1: 114, x2: major ? 150 : 134, y1: y, y2: y, stroke: C.navy, 'stroke-width': major ? 3 : 1.5 })); if (major) svg.append(t(60, y, `${fmtN(x)}`, { 'font-size': 15, 'font-weight': 700, fill: C.navy })); }
    svg.append(t(60, TOP - 40, unit, { 'font-size': 16, 'font-weight': 800, fill: C.navy }));
    if (editable) svg.append(s('rect', { x: 196, y: Y(v) - 14, width: 48, height: 28, rx: 14, fill: C.coral, stroke: C.navy, 'stroke-width': 3, class: 'jug-handle' }));
    f.readout.textContent = explore ? `${fmtN(v)} ${unit}${unit === 'mL' && v >= 1000 ? ` = ${fmtN(v / 1000)} L` : ''}` : answer ? `Water level: ${fmtN(v)} ${unit}` : '';
  }
  if (editable) drag(f.stage, { start: (e) => { if (!e.target.closest('svg')) return false; }, move: (e) => { const p = svgPoint(svg, e); const nv = clamp(Math.round(((BOT - p.y) / (BOT - TOP)) * max / step) * step, 0, max); if (nv !== v) { v = nv; render(); sfx('tap'); opts.onChange?.(v); } } });
  async function demo() { const target = v; await A.tweenValue(0, target, { duration: 1.1, onUpdate: (x) => { v = Math.round(x); render(); } }); v = target; render(); f.readout.textContent = `${fmtN(v)} ${unit}`; }
  render();
  return { el: f.root, demo, getValue: () => v, setValue: async (x) => { await A.tweenValue(v, x, { duration: 0.8, onUpdate: (y) => { v = Math.round(y / step) * step; render(); } }); v = x; render(); opts.onChange?.(v); } };
}

// ---------------- unit converter staircase ----------------
const LADDERS = { length: [['km', 1000], ['m', 100], ['cm', 10], ['mm', 1]], mass: [['kg', 1000], ['g', 1]], capacity: [['L', 1000], ['mL', 1]] };
export function convert(spec, opts = {}) {
  const explore = opts.mode === 'explore'; const kind = spec.kind || 'length'; const L = LADDERS[kind];
  let value = spec.value ?? 1, from = spec.from || L[0][0], to = spec.to || L[1][0]; let hidden = !!spec.hideUntilDemo; const f = frame('viz-convert'); let svg;
  const idx = (u) => L.findIndex(([n]) => n === u); const factorBetween = (i) => (i < L.length - 1 ? (kind === 'length' ? [1000, 100, 10][i] : 1000) : 1);
  const convertTo = (val, a, b) => { let x = val; if (a < b) for (let i = a; i < b; i++) x *= factorBetween(i); else for (let i = a - 1; i >= b; i--) x /= factorBetween(i); return Number(x.toFixed(6)); };
  function render(at = null) {
    clear(f.stage); const n = L.length; svg = svgRoot(Math.max(520, n * 200 + 60), 130 + n * 84, 'Unit staircase'); f.stage.append(svg);
    L.forEach(([u], i) => {
      const x = 30 + i * 200, y = 24 + i * 84; const isFrom = u === from, isTo = u === to;
      const stp = s('g', { class: explore ? 'clickable' : '' }, s('rect', { x, y, width: 160, height: 62, rx: 16, fill: isFrom ? C.purple : isTo ? C.mint : '#fff', stroke: C.navy, 'stroke-width': 3.5 }), t(x + 80, y + 32, u, { 'font-size': 30, 'font-weight': 800, fill: isFrom ? '#fff' : C.navy }));
      if (explore) stp.addEventListener('click', () => { if (u !== from) { to = u; render(); sfx('pop'); } });
      svg.append(stp);
      if (i < n - 1) { svg.append(s('path', { d: `M${x + 160} ${y + 31} Q${x + 194} ${y + 36} ${x + 200} ${y + 80}`, fill: 'none', stroke: C.coral, 'stroke-width': 3.5 }), t(x + 214, y + 54, `× ${fmtN(factorBetween(i))}`, { 'font-size': 20, 'font-weight': 800, fill: C.red })); }
      if (at && at[0] === i && !hidden) svg.append(s('rect', { x: x + 4, y: y + 66, width: 152, height: 34, rx: 17, fill: C.lemon, stroke: C.navy, 'stroke-width': 2.5 }), t(x + 80, y + 83, `${fmtN(at[1])} ${u}`, { 'font-size': 20, 'font-weight': 800, fill: C.navy }));
    });
    const r = convertTo(value, idx(from), idx(to));
    f.readout.textContent = hidden ? 'Going DOWN the stairs (to smaller units): multiply. Going UP: divide.' : `${fmtN(value)} ${from} = ${fmtN(r)} ${to}  (${idx(from) < idx(to) ? 'smaller unit → multiply' : 'bigger unit → divide'})`;
  }
  async function demo() { hidden = false; const a = idx(from), b = idx(to); const dir = a < b ? 1 : -1; for (let i = a; i !== b + dir; i += dir) { render([i, convertTo(value, a, i)]); sfx('pop', i); await wait(600); } }
  if (explore) f.controls.append(stepper('Amount', () => value, (v) => { value = v; render(); }, { min: 0.5, max: 100, step: 0.5, fmt: fmtN }), ctl('Swap', 'right-left', () => { [from, to] = [to, from]; render(); }), ctl('Walk the stairs', 'stairs', demo));
  render(); return { el: f.root, demo };
}

// ---------------- bar graph ----------------
export function bars(spec, opts = {}) {
  const answer = opts.mode === 'answer', explore = opts.mode === 'explore'; const editable = answer || explore;
  let data = spec.data.map((d) => ({ ...d })); const max = spec.max ?? 10, step = spec.step ?? 1; const f = frame('viz-bars'); let svg;
  const W = 760, H = 420, X0 = 80, Y0 = 40, PH = 300; const bw = Math.min(110, (W - X0 - 30) / data.length - 30);
  const Y = (v) => Y0 + PH - (v / max) * PH; const bx = (i) => X0 + 30 + i * ((W - X0 - 30) / data.length);
  function render(focus = spec.focusShow ? spec.focus : null) {
    clear(f.stage); svg = svgRoot(W, H, spec.title || 'Bar graph', editable ? 'is-interactive' : ''); f.stage.append(svg);
    if (spec.title) svg.append(t(W / 2, 18, spec.title, { 'font-size': 20, 'font-weight': 800, fill: C.navy }));
    const lab = max / step > 12 ? step * Math.ceil(max / step / 10) : step;
    for (let v = 0; v <= max; v += step) { const y = Y(v); svg.append(s('line', { x1: X0, x2: W - 10, y1: y, y2: y, stroke: v % lab === 0 ? '#D9D4EE' : '#F0EDF8', 'stroke-width': v ? 1.5 : 3 })); if (v % lab === 0) svg.append(t(X0 - 26, y, String(v), { 'font-size': 15, 'font-weight': 700, fill: C.navy })); }
    svg.append(s('line', { x1: X0, x2: X0, y1: Y0 - 10, y2: Y0 + PH, stroke: C.navy, 'stroke-width': 3 }));
    data.forEach((d, i) => {
      const x = bx(i), y = Y(d.value); const on = !focus || focus.includes(i);
      svg.append(s('rect', { x, y, width: bw, height: Y0 + PH - y, rx: 8, fill: d.color || C.purple, stroke: C.navy, 'stroke-width': 3, opacity: on ? 1 : 0.35, class: editable ? 'bar-drag' : '' }));
      svg.append(t(x + bw / 2, Y0 + PH + 24, d.label, { 'font-size': 16, 'font-weight': 700, fill: C.navy }));
      if (editable || (focus && focus.includes(i))) svg.append(t(x + bw / 2, y - 16, String(d.value), { 'font-size': 18, 'font-weight': 800, fill: C.navy }));
      if (focus && focus.includes(i)) svg.append(s('line', { x1: X0, x2: x, y1: y, y2: y, stroke: C.coral, 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }));
    });
    if (spec.meanLine != null && focus) svg.append(s('line', { x1: X0, x2: W - 10, y1: Y(spec.meanLine), y2: Y(spec.meanLine), stroke: C.green, 'stroke-width': 4, 'stroke-dasharray': '10 6' }), t(W - 60, Y(spec.meanLine) - 14, `mean ${spec.meanLine}`, { 'font-size': 16, 'font-weight': 800, fill: C.green }));
    f.readout.textContent = editable ? data.map((d) => `${d.label} ${d.value}`).join(' · ') : '';
  }
  if (editable) {
    drag(f.stage, { start: (e) => { if (!e.target.closest('svg')) return false; }, move: (e) => { const p = svgPoint(svg, e); const i = data.findIndex((_, k) => p.x >= bx(k) - 15 && p.x <= bx(k) + bw + 15); if (i < 0) return; const v = clamp(Math.round(((Y0 + PH - p.y) / PH) * max / step) * step, 0, max); if (v !== data[i].value) { data[i].value = v; render(); sfx('tap'); opts.onChange?.(data.map((d) => d.value)); } } });
    const row = h('div', { class: 'bar-steppers' }); data.forEach((d, i) => row.append(stepper(d.label, () => data[i].value, (v) => { data[i].value = v; render(); opts.onChange?.(data.map((x) => x.value)); }, { min: 0, max, step }))); f.controls.append(row);
  }
  async function demo() { const focus = spec.focus || data.map((_, i) => i); render(focus); sfx('pop'); }
  render(null);
  return { el: f.root, demo, getValue: () => data.map((d) => d.value), setValue: (vals) => { vals.forEach((v, i) => (data[i].value = v)); render(); f.controls.querySelectorAll('.stepper').forEach((x) => x.refresh?.()); opts.onChange?.(vals); } };
}

// ---------------- table ----------------
const tallyHTML = (n) => { let out = ''; for (let i = 0; i < Math.floor(n / 5); i++) out += '<span class="tally5">||||</span> '; return out + '|'.repeat(n % 5); };
export function table(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let rows = spec.rows.map((r) => [...r]); let hl = null; const f = frame('viz-table');
  function render() {
    clear(f.stage);
    const tb = h('table', { class: 'data-table' }, h('thead', {}, h('tr', {}, ...spec.head.map((c) => h('th', { text: c })))),
      h('tbody', {}, ...rows.map((r, ri) => h('tr', { class: hl && (hl.row === ri || hl.rows?.includes(ri)) ? 'hl' : '' }, ...r.map((c, ci) => h('td', { class: hl && hl.col === ci && hl.row === ri ? 'hl-cell' : '', html: spec.tally && ci === 1 ? tallyHTML(c) + (explore || hl ? ` <b>(${c})</b>` : '') : String(c) }))))),
      spec.total && hl ? h('tfoot', {}, h('tr', {}, h('td', { text: 'Total' }), h('td', { text: String(rows.reduce((a, r) => a + r[1], 0)) }))) : null);
    f.stage.append(tb);
    if (explore) { const btns = h('div', { class: 'tally-btns' }); rows.forEach((r, i) => btns.append(stepper(r[0], () => rows[i][1], (v) => { rows[i][1] = v; render(); }, { min: 0, max: 30 }))); f.stage.append(btns); }
  }
  async function demo() { hl = spec.focus || { rows: rows.map((_, i) => i) }; render(); sfx('pop'); }
  render(); return { el: f.root, demo };
}

// ---------------- statistics bars ----------------
export function stats(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let values = [...spec.values]; let show = spec.show || 'mean'; let hideLast = !!spec.hideLast; const f = frame('viz-stats'); let svg;
  const U = 22;
  function render(vals = values, mark = null) {
    clear(f.stage); const mx = Math.max(...vals, 1); const W = Math.max(vals.length * 76 + 80, 420), H = mx * U + 110;
    svg = svgRoot(W, H, 'Data bars'); f.stage.append(svg);
    vals.forEach((v, i) => {
      const x = 50 + i * 76; const hidden = hideLast && i === vals.length - 1;
      for (let k = 0; k < v; k++) svg.append(s('rect', { x, y: H - 50 - (k + 1) * U, width: 54, height: U - 2, rx: 4, fill: hidden ? C.grey : mark?.colors?.[i] || C.purple, stroke: C.navy, 'stroke-width': 1.5 }));
      svg.append(t(x + 27, H - 28, hidden ? '?' : fmtN(v), { 'font-size': 20, 'font-weight': 800, fill: mark?.mid?.includes(i) ? C.red : C.navy }));
    });
    if (mark?.line != null) svg.append(s('line', { x1: 36, x2: W - 10, y1: H - 50 - mark.line * U, y2: H - 50 - mark.line * U, stroke: C.green, 'stroke-width': 4, 'stroke-dasharray': '10 6' }), t(W - 50, H - 62 - mark.line * U, mark.label, { 'font-size': 16, 'font-weight': 800, fill: C.green }));
    const mean = values.reduce((a, b) => a + b, 0) / values.length; const sorted = [...values].sort((a, b) => a - b); const n = sorted.length;
    const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    const counts = {}; values.forEach((v) => (counts[v] = (counts[v] || 0) + 1)); const top = Math.max(...Object.values(counts)); const modes = Object.keys(counts).filter((k) => counts[k] === top);
    f.readout.textContent = explore ? `mean ${fmtN(Math.round(mean * 100) / 100)} · median ${fmtN(median)} · mode ${top > 1 ? modes.join(', ') : 'none'} · range ${Math.max(...values) - Math.min(...values)}` : '';
  }
  async function demo() {
    hideLast = false; const n = values.length; const sum = values.reduce((a, b) => a + b, 0); const mean = sum / n;
    if (show === 'mean') { await A.tweenValue(0, 1, { duration: 1.4, onUpdate: (p) => render(values.map((v) => Math.round(v + (mean - v) * p))) }); render(values.map(() => Math.round(mean)), { line: mean, label: `mean ${fmtN(Math.round(mean * 100) / 100)}` }); f.readout.textContent = `Share the blocks out equally: ${sum} ÷ ${n} = ${fmtN(Math.round(mean * 100) / 100)}`; sfx('pop'); await wait(1200); render(values, { line: mean, label: `mean ${fmtN(Math.round(mean * 100) / 100)}` }); return; }
    if (show === 'median') { const sorted = [...values].sort((a, b) => a - b); render(values); await wait(400); render(sorted); sfx('whoosh'); await wait(500); const mid = n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2]; render(sorted, { mid, colors: sorted.map((_, i) => (mid.includes(i) ? C.coral : C.purple)) }); f.readout.textContent = `In order: ${sorted.join(', ')} → median ${fmtN(n % 2 ? sorted[mid[0]] : (sorted[mid[0]] + sorted[mid[1]]) / 2)}`; return; }
    if (show === 'mode') { const counts = {}; values.forEach((v) => (counts[v] = (counts[v] || 0) + 1)); const top = Math.max(...Object.values(counts)); render(values, { colors: values.map((v) => (counts[v] === top ? C.mint : C.purple)) }); f.readout.textContent = `${Object.keys(counts).filter((k) => counts[k] === top).join(', ')} appears ${top} times — the most`; sfx('pop'); return; }
    const mx = Math.max(...values), mn = Math.min(...values); render(values, { colors: values.map((v) => (v === mx ? C.coral : v === mn ? C.sky : C.purple)) }); f.readout.textContent = `Range = biggest − smallest = ${mx} − ${mn} = ${mx - mn}`; sfx('pop');
  }
  if (explore) { f.controls.append(ctl('Add a bar', 'plus', () => { if (values.length < 8) { values.push(1 + Math.floor(Math.random() * 9)); render(); } }), ctl('Remove a bar', 'minus', () => { if (values.length > 2) { values.pop(); render(); } }), ...['mean', 'median', 'mode', 'range'].map((k) => ctl(k[0].toUpperCase() + k.slice(1), null, () => { show = k; demo(); }))); f.stage.addEventListener('click', (e) => { if (!svg || e.target.tagName !== 'rect') return; const p = svgPoint(svg, e); const i = Math.floor((p.x - 50) / 76); if (i >= 0 && i < values.length) { values[i] = values[i] >= 12 ? 1 : values[i] + 1; render(); sfx('tap'); } }); }
  render(); return { el: f.root, demo };
}

// ---------------- spinner (canvas) ----------------
export function spinner(spec, opts = {}) {
  const explore = opts.mode === 'explore'; let sectors = spec.sectors.map((x) => ({ ...x })); let rot = 0; let spinning = false; const tally = {};
  const f = frame('viz-spinner'); const canvas = h('canvas', { class: 'spinner-canvas', width: 520, height: 520, role: 'img', 'aria-label': 'Spinner' }); f.stage.append(canvas);
  const tallyEl = h('div', { class: 'spin-tally' }); f.stage.append(tallyEl);
  const ctx = canvas.getContext('2d'); const slots = () => sectors.flatMap((sct, i) => Array(sct.n).fill(i));
  function draw(highlight = spec.favor ?? null) {
    const S = slots(); const n = S.length; const cx = 260, cy = 270, R = 220;
    ctx.clearRect(0, 0, 520, 520);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    S.forEach((si, k) => { const a0 = (k / n) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 1) / n) * 2 * Math.PI - Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0, a1); ctx.closePath(); ctx.fillStyle = sectors[si].color; ctx.globalAlpha = highlight != null && highlight !== si ? 0.35 : 1; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.strokeStyle = C.navy; ctx.stroke();
      if (spec.numbered || n <= 12) { const am = (a0 + a1) / 2; ctx.fillStyle = C.navy; ctx.font = '800 26px Fredoka, Baloo 2, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(spec.numbered ? sectors[si].label : '', Math.cos(am) * R * 0.66, Math.sin(am) * R * 0.66); } });
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 2 * Math.PI); ctx.fillStyle = C.lemon; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.navy; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 18, 18); ctx.lineTo(cx + 18, 18); ctx.lineTo(cx, 66); ctx.closePath(); ctx.fillStyle = C.navy; ctx.fill();
  }
  function landed() { const S = slots(); const n = S.length; let a = (-rot % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return S[Math.floor((a / (2 * Math.PI)) * n) % n]; }
  function renderTally() { const total = Object.values(tally).reduce((a, b) => a + b, 0); tallyEl.innerHTML = ''; sectors.forEach((sct, i) => tallyEl.append(h('span', { class: 'chip', style: { background: sct.color } }, `${sct.label}: ${tally[i] || 0}${total ? ` (${Math.round(((tally[i] || 0) / total) * 100)}%)` : ''}`))); f.readout.textContent = total ? `${total} spins so far. Expected for each colour = its share of the spinner.` : sectors.map((sct) => `${sct.label} ${sct.n}/${slots().length}`).join(' · '); }
  function spin(fast = false) {
    if (spinning) return Promise.resolve(); spinning = true; const start = rot, extra = 2 * Math.PI * (fast ? 1.5 : 4) + Math.random() * 2 * Math.PI; const dur = fast ? 500 : 2600; const t0 = performance.now();
    return new Promise((res) => { const tick = (now) => { const p = Math.min(1, (now - t0) / dur); rot = start + extra * (1 - (1 - p) ** 3); draw(null); if (p < 1) requestAnimationFrame(tick); else { spinning = false; const i = landed(); tally[i] = (tally[i] || 0) + 1; renderTally(); sfx('pop'); res(i); } }; requestAnimationFrame(tick); });
  }
  async function demo() { draw(spec.favor ?? null); const sct = sectors[spec.favor ?? 0]; f.readout.textContent = `${sct.n} out of ${slots().length} equal parts are ${sct.label}.`; sfx('pop'); }
  f.controls.append(ctl('Spin', 'rotate', () => spin()), ctl('Spin 10 times', 'forward-fast', async () => { for (let i = 0; i < 10; i++) await spin(true); }));
  if (explore) sectors.forEach((sct, i) => f.controls.append(stepper(sct.label, () => sectors[i].n, (v) => { sectors[i].n = v; draw(); renderTally(); }, { min: 0, max: 6 })));
  draw(); renderTally();
  return { el: f.root, demo };
}
