// LearnFun Math Warm-Up — app bootstrap
import { route, start, go, fallback } from './core/router.js';
import { store } from './core/store.js';
import { audio } from './core/audio.js';
import * as A from './core/anim.js';
import { h, icon, $, $$ } from './core/dom.js';
import { gradeById } from './data/curriculum.js';
import { applyMotion, openSettings } from './ui/settings.js';
import { home } from './screens/home.js';

applyMotion();
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', applyMotion);

// Audio may only start after a real user gesture.
const unlock = () => audio.unlock();
addEventListener('pointerdown', unlock, { passive: true });
addEventListener('keydown', unlock);
document.addEventListener('visibilitychange', () => audio.pauseForHidden(document.hidden));
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#/"], .btn, .choice'); if (a && !a.matches('.choice, .btn-check, .key')) audio.play('tap'); });

// ---------- header controls ----------
const gradeChip = $('#grade-chip'), musicBtn = $('#music-btn');
function syncHeader() {
  const g = gradeById(store.grade);
  if (gradeChip) { gradeChip.querySelector('span').textContent = g ? g.name : 'Choose grade'; gradeChip.style.setProperty('--gc', g?.color || '#7B4DFF'); }
  if (musicBtn) { const on = audio.musicOn && !store.settings.silent; musicBtn.setAttribute('aria-pressed', String(on)); musicBtn.innerHTML = `<i class="fa-solid fa-${store.settings.silent ? 'volume-xmark' : on ? 'music' : 'volume-high'}" aria-hidden="true"></i><span class="sr-only">${on ? 'Music on' : 'Music off'}</span>`; musicBtn.title = on ? 'Turn music off' : 'Turn music on'; musicBtn.classList.toggle('on', on); }
}
musicBtn?.addEventListener('click', () => { audio.unlock(); if (store.settings.silent) audio.setSilent(false); audio.setMusic(!audio.musicOn); syncHeader(); });
$('#settings-btn')?.addEventListener('click', openSettings);
store.on(syncHeader); audio.onChange(syncHeader); syncHeader();

// ---------- view switching ----------
const homeEl = $('#home'), viewEl = $('#view');
let cleanup = null, token = 0;
async function show(name, loader, ctx) {
  const my = ++token;
  try { cleanup?.(); } catch {} cleanup = null;
  document.body.classList.remove('in-practice');
  $$('.nav-link').forEach((a) => a.classList.toggle('active', a.dataset.nav === name));
  document.body.dataset.view = name;
  if (name === 'home') { viewEl.hidden = true; viewEl.innerHTML = ''; homeEl.hidden = false; document.title = 'LearnFun Math Warm-Up — The Ultimate Interactive Math Playground'; cleanup = home(); window.scrollTo(0, 0); return; }
  homeEl.hidden = true; viewEl.hidden = false;
  const fresh = h('div', { class: `screen screen-${name}` });
  viewEl.innerHTML = ''; viewEl.append(fresh); window.scrollTo(0, 0);
  try {
    const fn = await loader();
    if (my !== token) return;
    const res = await fn(fresh, ctx);
    if (my !== token) { if (typeof res === 'function') res(); return; }
    if (typeof res === 'function') cleanup = res;
  } catch (err) {
    console.error(err);
    fresh.innerHTML = ''; fresh.append(h('div', { class: 'card error-card' }, h('h2', { text: 'Oops! Something went wobbly.' }), h('p', { text: 'Please check your internet connection and try again.' }), h('a', { class: 'btn btn-primary', href: '#/' }, icon('house'), h('span', { text: 'Go home' }))));
  }
  const hd = fresh.querySelector('h1'); if (hd) { document.title = `${hd.textContent} · LearnFun Math Warm-Up`; hd.setAttribute('tabindex', '-1'); hd.focus({ preventScroll: true }); }
  A.fromTo(fresh, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform' });
}
const browse = (k) => () => import('./screens/browse.js').then((m) => m[k]);
const needGrade = (next) => { const g = store.grade; if (!g) { go(`/grades${next ? '?next=' + next : ''}`, { replace: true }); return null; } return g; };

route('/', () => show('home'));
route('/grades', (ctx) => show('grades', browse('grades'), ctx));
route('/start', () => { const g = needGrade(); if (g) go(`/grade/${g}`, { replace: true }); });
route('/explore', () => { const g = needGrade(); if (g) go(`/grade/${g}`, { replace: true }); });
route('/grade/:g', (ctx) => show('topics', browse('topics'), ctx));
route('/grade/:g/topic/:domain', (ctx) => show('topics', browse('skills'), ctx));
route('/grade/:g/skill/:skill', (ctx) => show('topics', browse('intro'), ctx));
route('/practice/:g/:skill', (ctx) => show('practice', () => import('./screens/practice.js').then((m) => m.practice), ctx));
route('/daily', () => { const g = needGrade('daily'); if (g) show('daily', () => import('./screens/practice.js').then((m) => m.practice), { params: { g, skill: 'daily' }, query: {} }); });
route('/results', (ctx) => show('results', () => import('./screens/results.js').then((m) => m.results), ctx));
route('/progress', (ctx) => show('progress', () => import('./screens/results.js').then((m) => m.progress), ctx));
fallback(() => go('/', { replace: true }));
start();
