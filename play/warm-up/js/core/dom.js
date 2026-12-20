// Minimal DOM helpers
const SVGNS = 'http://www.w3.org/2000/svg';
function setProps(el, props, svg) {
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') svg ? el.setAttribute('class', v) : (el.className = v);
    else if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sv == null) continue; if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
}
function add(el, kids) {
  for (const k of kids.flat(Infinity)) { if (k == null || k === false) continue; el.append(k instanceof Node ? k : document.createTextNode(String(k))); }
}
export function h(tag, props, ...kids) { const el = document.createElement(tag); setProps(el, props); add(el, kids); return el; }
export function s(tag, props, ...kids) { const el = document.createElementNS(SVGNS, tag); setProps(el, props, true); add(el, kids); return el; }
/** append children, skipping null/false (native append would print "null") */
export function put(el, ...kids) { add(el, kids); return el; }
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const icon = (name, cls = '') => h('i', { class: `fa-solid fa-${name} ${cls}`.trim(), 'aria-hidden': 'true' });
export function btn(label, opts = {}) {
  const { icon: ic, cls = 'btn', onClick, aria, title, type = 'button', disabled } = opts;
  return h('button', { class: cls, type, onClick, 'aria-label': aria, title, disabled }, ic ? icon(ic) : null, label ? h('span', { text: label }) : null);
}
export function svgPoint(svg, e) {
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
}
/** Pointer-drag helper. Returns a cleanup function. */
export function drag(el, { start, move, end }) {
  const down = (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    try { el.setPointerCapture(e.pointerId); } catch {}
    if (start && start(e) === false) return;
    const mv = (ev) => move && move(ev);
    const up = (ev) => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); end && end(ev); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  el.addEventListener('pointerdown', down);
  return () => el.removeEventListener('pointerdown', down);
}
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
