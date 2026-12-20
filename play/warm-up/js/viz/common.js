// Shared building blocks for interactive visualisations
import { h, s, icon, svgPoint, drag, clamp } from '../core/dom.js';
import * as A from '../core/anim.js';
import { audio } from '../core/audio.js';
export { h, s, icon, svgPoint, drag, clamp, A };

export const C = { purple: '#7B4DFF', coral: '#FF7A59', sky: '#3BB3FF', mint: '#2ED9A3', lemon: '#FFD93D', pink: '#FF5FA2', navy: '#1B1F4B', cream: '#FFF8EC', grey: '#E6E3F3', soft: '#F3EEFF', green: '#20B486', red: '#E0533A', blue: '#1E88D8' };
export const sfx = (name, arg) => audio.play(name, arg);
/** Play the pitch that matches a value in a range (dragging up plays up the scale). */
export const vnote = (v, min, max, inst = 'pluck') => audio.value(v, min, max, inst);
export const note = (deg, o) => audio.note(deg, o);
/** 'tool' = a hands-on workspace inside a question: interactive, but never shows the computed answer. */
export const isTool = (o) => o?.mode === 'tool';
export const isLive = (o) => ['answer', 'explore', 'tool'].includes(o?.mode);
export const MINUS = '−';
export const fmtN = (v, dp) => { const n = Number(Number(v).toFixed(dp ?? 6)); const t = Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: dp ?? 6, minimumFractionDigits: dp && Number.isFinite(dp) && dp > 0 && !Number.isInteger(n) ? 0 : 0, useGrouping: Math.abs(n) >= 10000 }); return (n < 0 ? MINUS : '') + t; };

export function frame(cls = '') {
  const stage = h('div', { class: 'viz-stage' });
  const controls = h('div', { class: 'viz-controls' });
  const readout = h('div', { class: 'viz-readout', 'aria-live': 'polite' });
  const root = h('div', { class: `viz ${cls}`.trim() }, stage, controls, readout);
  return { root, stage, controls, readout };
}
export const svgRoot = (w, hh, label, cls = '') => s('svg', { viewBox: `0 0 ${w} ${hh}`, class: `viz-svg ${cls}`.trim(), role: 'img', 'aria-label': label, preserveAspectRatio: 'xMidYMid meet' });
export const ctl = (label, ic, onClick, opts = {}) => h('button', { class: `vbtn ${opts.cls || ''}`.trim(), type: 'button', 'aria-label': opts.aria || label, title: opts.aria || label, onClick: (e) => { sfx('tap'); onClick(e); } }, ic ? icon(ic) : null, label ? h('span', { text: label }) : null);
/** − value + stepper */
export function stepper(label, get, set, { min = -Infinity, max = Infinity, step = 1, fmt = String } = {}) {
  const val = h('output', { class: 'stepper-val' });
  const upd = () => { val.textContent = fmt(get()); };
  const change = (d) => { const v = clamp(Number((get() + d).toFixed(6)), min, max); if (v !== get()) { set(v); upd(); sfx('pop'); } };
  const el = h('div', { class: 'stepper', role: 'group', 'aria-label': label },
    h('span', { class: 'stepper-label', text: label }),
    h('button', { class: 'vbtn round', type: 'button', 'aria-label': `${label} minus`, onClick: () => change(-step) }, icon('minus')), val,
    h('button', { class: 'vbtn round', type: 'button', 'aria-label': `${label} plus`, onClick: () => change(step) }, icon('plus')));
  upd(); el.refresh = upd; return el;
}
export function t(x, y, str, attrs = {}) { return s('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'vt', fill: C.navy, ...attrs }, str); }
export function fracSvg(x, y, n, d, size = 20, fill = C.navy) {
  const w = Math.max(String(n).length, String(d).length) * size * 0.6 + 6;
  return s('g', { class: 'vfrac' }, t(x, y - size * 0.55, n, { 'font-size': size, fill }), s('line', { x1: x - w / 2, x2: x + w / 2, y1: y, y2: y, stroke: fill, 'stroke-width': 2.5, 'stroke-linecap': 'round' }), t(x, y + size * 0.62, d, { 'font-size': size, fill }));
}
export function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
export const wait = A.sleep;
/** Character token used on lines and grids. (0,0) is the pointer tip. */
export function token(char = 'captain', scale = 1) {
  const col = { captain: C.sky, digit: C.purple, chef: C.coral, alien: C.mint, bot: '#FFB020', dino: C.green, professor: C.pink }[char] || C.sky;
  const extra = char === 'captain' ? `<rect x="-17" y="-55" width="34" height="11" rx="5.5" fill="${C.navy}"/>`
    : char === 'chef' ? `<g fill="#fff" stroke="${C.navy}" stroke-width="2"><circle cx="-8" cy="-70" r="7"/><circle cx="2" cy="-74" r="8"/><circle cx="10" cy="-69" r="6"/></g>`
    : char === 'digit' ? `<path d="M0 -79 l3 6 6.5 1 -4.7 4.5 1.1 6.5 -5.9-3 -5.9 3 1.1-6.5 -4.7-4.5 6.5-1z" fill="${C.lemon}" stroke="${C.navy}" stroke-width="2"/>` : '';
  const g = s('g', { class: 'token' });
  g.innerHTML = `<path d="M-9 -26 L0 -6 L9 -26Z" fill="${col}" stroke="${C.navy}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="0" cy="-48" r="22" fill="${col}" stroke="${C.navy}" stroke-width="3.5"/>${extra}
    <circle cx="-7" cy="-50" r="4.5" fill="#fff"/><circle cx="7" cy="-50" r="4.5" fill="#fff"/><circle cx="-6" cy="-49" r="2.4" fill="${C.navy}"/><circle cx="8" cy="-49" r="2.4" fill="${C.navy}"/>
    <path d="M-7 -39 Q0 -33 7 -39" stroke="${C.navy}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  if (scale !== 1) g.setAttribute('transform', `scale(${scale})`);
  return g;
}
/** Draw stroke progressively */
export function drawPath(path, duration = 0.4) {
  if (!path.isConnected) return Promise.resolve();
  let len = 100; try { len = path.getTotalLength(); } catch { return Promise.resolve(); }
  path.style.strokeDasharray = `${len}`; path.style.strokeDashoffset = `${len}`;
  return A.to(path, { strokeDashoffset: 0, duration, ease: 'power1.inOut' });
}
export const qBez = (p0, p1, p2, tt) => ({ x: (1 - tt) ** 2 * p0.x + 2 * (1 - tt) * tt * p1.x + tt ** 2 * p2.x, y: (1 - tt) ** 2 * p0.y + 2 * (1 - tt) * tt * p1.y + tt ** 2 * p2.y });
