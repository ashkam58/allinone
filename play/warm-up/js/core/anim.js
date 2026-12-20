// Animation wrapper: uses GSAP when present, degrades to instant state changes. Respects reduced motion.
let reduced = false;
export function setReducedMotion(v) {
  reduced = !!v;
  document.documentElement.classList.toggle('reduce-motion', reduced);
  if (window.gsap) window.gsap.globalTimeline.timeScale(reduced ? 25 : 1);
}
export const isReduced = () => reduced;
export const systemPrefersReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const G = () => window.gsap;
const SPECIAL = new Set(['attr', 'opacity', 'autoAlpha', 'x', 'y', 'rotation', 'scale', 'textContent', 'duration', 'ease', 'delay', 'stagger', 'onComplete', 'onUpdate', 'repeat', 'yoyo', 'transformOrigin', 'clearProps', 'keyframes', 'svgOrigin']);
const list = (t) => (t == null ? [] : typeof t === 'string' ? [...document.querySelectorAll(t)] : t instanceof Element ? [t] : [...t]);
function apply(t, v) {
  for (const el of list(t)) {
    if (v.attr) for (const [k, val] of Object.entries(v.attr)) el.setAttribute(k, val);
    if (v.opacity != null) el.style.opacity = v.opacity;
    if (v.autoAlpha != null) { el.style.opacity = v.autoAlpha; el.style.visibility = v.autoAlpha ? 'visible' : 'hidden'; }
    const tr = [];
    if (v.x != null || v.y != null) tr.push(`translate(${num(v.x)}px, ${num(v.y)}px)`);
    if (v.rotation != null) tr.push(`rotate(${v.rotation}deg)`);
    if (v.scale != null) tr.push(`scale(${v.scale})`);
    if (tr.length) el.style.transform = tr.join(' ');
    if (v.textContent != null) el.textContent = v.textContent;
    for (const [k, val] of Object.entries(v)) if (!SPECIAL.has(k) && k in el.style) el.style[k] = typeof val === 'number' && !/opacity|scale/i.test(k) ? `${val}px` : val;
  }
}
const num = (x) => (typeof x === 'number' ? x : parseFloat(x) || 0);
export function to(t, v) { const g = G(); if (g) return g.to(t, v); apply(t, v); v.onUpdate?.(); v.onComplete?.(); return Promise.resolve(); }
export function from(t, v) { const g = G(); if (g) return g.from(t, v); v.onComplete?.(); return Promise.resolve(); }
export function fromTo(t, a, b) { const g = G(); if (g) return g.fromTo(t, a, b); apply(t, b); b.onUpdate?.(); b.onComplete?.(); return Promise.resolve(); }
export function set(t, v) { const g = G(); if (g) return g.set(t, v); apply(t, v); }
export function kill(t) { G()?.killTweensOf(t); }
/** Tween a plain value: tweenValue(0, 1, {duration, onUpdate(v)}) */
export function tweenValue(fromV, toV, { duration = 0.5, ease = 'power2.inOut', onUpdate, delay = 0 } = {}) {
  const o = { v: fromV }; const g = G();
  if (!g) { onUpdate?.(toV); return Promise.resolve(); }
  return g.to(o, { v: toV, duration, ease, delay, onUpdate: () => onUpdate?.(o.v) });
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? Math.min(ms, 40) : ms));
export function pop(el, scale = 1.15) { if (!el) return; const g = G(); if (!g || reduced) return; g.fromTo(el, { scale: 1 }, { scale, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out', transformOrigin: '50% 50%' }); }
export function wiggle(el) { const g = G(); if (!g || reduced || !el) return; g.fromTo(el, { x: 0 }, { keyframes: [{ x: -6 }, { x: 6 }, { x: -4 }, { x: 4 }, { x: 0 }], duration: 0.4, ease: 'none' }); }
export function enter(els, opts = {}) {
  const g = G(); if (!g || reduced) return;
  g.from(list(els), { y: opts.y ?? 18, opacity: 0, duration: opts.duration ?? 0.45, stagger: opts.stagger ?? 0.05, ease: 'back.out(1.4)', clearProps: 'transform,opacity' });
}
