// Toasts, confetti (canvas), mascot + comic speech bubble
import { h } from '../core/dom.js';
import { isReduced } from '../core/anim.js';
import { characterSVG, CHARACTERS } from '../data/characters.js';
import { rich } from '../core/rich.js';

export function toast(msg, { icon = 'circle-info', ms = 3200 } = {}) {
  let host = document.getElementById('toasts');
  if (!host) { host = h('div', { id: 'toasts', class: 'toasts', 'aria-live': 'polite' }); document.body.append(host); }
  const tEl = h('div', { class: 'toast', html: `<i class="fa-solid fa-${icon}" aria-hidden="true"></i><span></span>` }); tEl.querySelector('span').textContent = msg;
  host.append(tEl); requestAnimationFrame(() => tEl.classList.add('in'));
  setTimeout(() => { tEl.classList.remove('in'); setTimeout(() => tEl.remove(), 400); }, ms);
}
window.addEventListener('lf-toast', (e) => toast(e.detail));

export function confetti({ count = 90, origin = null } = {}) {
  if (isReduced()) return;
  const c = h('canvas', { class: 'confetti', 'aria-hidden': 'true' }); document.body.append(c);
  const ctx = c.getContext('2d'); const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
  const cols = ['#7B4DFF', '#FF7A59', '#3BB3FF', '#2ED9A3', '#FFD93D', '#FF5FA2'];
  const ox = origin?.x ?? innerWidth / 2, oy = origin?.y ?? innerHeight * 0.35;
  const ps = Array.from({ length: count }, () => ({ x: ox, y: oy, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 11 - 4, r: Math.random() * 6 + 4, c: cols[(Math.random() * cols.length) | 0], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, shape: Math.random() < 0.3 ? 'star' : Math.random() < 0.5 ? 'circle' : 'rect' }));
  let frame = 0;
  const tick = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight); frame++;
    for (const p of ps) { p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.globalAlpha = Math.max(0, 1 - frame / 110);
      if (p.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, p.r / 1.6, 0, 7); ctx.fill(); } else if (p.shape === 'star') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? p.r / 2.2 : p.r; ctx.lineTo(Math.cos((i * Math.PI) / 5) * rr, Math.sin((i * Math.PI) / 5) * rr); } ctx.fill(); } else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      ctx.restore(); }
    if (frame < 115) requestAnimationFrame(tick); else c.remove();
  };
  requestAnimationFrame(tick);
}

/** Mascot with a comic speech bubble. */
export function mascot(charId = 'digit', { size = 'md', bubble = true } = {}) {
  const c = CHARACTERS[charId] || CHARACTERS.digit;
  const art = h('div', { class: 'mascot-art idle' });
  const bub = bubble ? h('div', { class: 'bubble', role: 'status', 'aria-live': 'polite' }) : null;
  const el = h('div', { class: `mascot mascot-${size}` }, bub, art, h('div', { class: 'mascot-name', text: c.name }));
  let mood = null;
  const set = (m) => { if (m === mood) return; mood = m; art.innerHTML = characterSVG(charId, m); art.className = `mascot-art ${m === 'cheer' ? 'cheer' : m === 'think' || m === 'oops' ? 'think' : 'idle'}`; };
  set('happy');
  let timer = null;
  return {
    el, setMood: set,
    say(text, m = 'talk', { hold = 2600 } = {}) {
      if (bub) { bub.innerHTML = rich(text); bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); }
      set(m); clearTimeout(timer); if (m === 'talk') timer = setTimeout(() => set('happy'), hold);
    },
  };
}
