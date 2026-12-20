// Enhances the static (crawlable) home section with personal progress and animations.
import { h, icon } from '../core/dom.js';
import { store, today } from '../core/store.js';
import { gradeById, skillById } from '../data/curriculum.js';
import { characterSVG, pickLine } from '../data/characters.js';
import * as A from '../core/anim.js';
import { startHero3D } from '../ui/hero3d.js';

let stop3d = null;
export function home() {
  const sec = document.getElementById('home');
  const art = sec.querySelector('#hero-mascot');
  if (art && !art.dataset.done) { art.innerHTML = characterSVG('digit', 'happy'); art.dataset.done = '1'; art.classList.add('idle'); }
  const bubble = sec.querySelector('#hero-bubble'); if (bubble) bubble.textContent = store.data.totals.attempted ? 'Welcome back, math superstar! Ready to warm up?' : pickLine('digit', 'hello');
  const box = sec.querySelector('#home-progress');
  if (box) {
    const d = store.data, t = d.totals, g = gradeById(d.profile.grade);
    box.innerHTML = '';
    if (!t.attempted) box.append(h('p', { class: 'muted', html: '<i class="fa-solid fa-seedling"></i> Your stars, streaks and badges will appear here after your first warm-up.' }), h('a', { class: 'btn btn-primary', href: g ? `#/grade/${g.id}` : '#/grades' }, icon('play'), h('span', { text: 'Start your first warm-up' })));
    else {
      const lastSkill = Object.entries(d.skills).sort((a, b) => b[1].last - a[1].last)[0];
      const acc = Math.round((t.correct / t.attempted) * 100);
      box.append(h('div', { class: 'mini-stats' },
        h('span', {}, icon('star'), ` ${t.stars} stars`), h('span', {}, icon('fire'), ` ${store.dayStreak()}-day streak`), h('span', {}, icon('bullseye'), ` ${acc}% accuracy`), h('span', {}, icon('award'), ` ${Object.keys(d.badges).length} badges`)),
        lastSkill && g ? h('a', { class: 'btn btn-primary', href: `#/grade/${g.id}/skill/${lastSkill[0]}` }, icon('play'), h('span', { text: `Continue: ${skillById(lastSkill[0])?.name}` })) : null,
        h('a', { class: 'btn btn-ghost', href: '#/progress' }, icon('chart-simple'), h('span', { text: 'See my progress' })));
    }
    const daily = d.daily[today()]; const dl = sec.querySelector('#daily-status'); if (dl) dl.textContent = daily ? `Done today (${daily.correct}/${daily.total}) ✓` : '6 fresh questions today';
  }
  A.enter(sec.querySelectorAll('.hero-copy > *, .hero-actions .btn'), { stagger: 0.06 });
  if (!stop3d) startHero3D(document.getElementById('hero3d')).then((s) => (stop3d = s));
  return () => {};
}
