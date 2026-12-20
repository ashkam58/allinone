// Grade selection, topic explorer, skill list and skill introduction screens
import { h, icon, put } from '../core/dom.js';
import { GRADES, DOMAINS, SKILLS, gradeById, domainById, skillById, skillsFor, domainsFor } from '../data/curriculum.js';
import { CHARACTERS, characterSVG, pickLine } from '../data/characters.js';
import { store, today } from '../core/store.js';
import { go } from '../core/router.js';
import { enter } from '../core/anim.js';
import { audio } from '../core/audio.js';
import { mascot } from '../ui/fx.js';
import { mountViz } from '../viz/index.js';
import { LEVEL_NAMES } from '../engine/session.js';

const crumb = (...items) => h('nav', { class: 'crumbs', 'aria-label': 'Breadcrumb' }, ...items.map((it, i) => (it.href ? h('a', { href: it.href, text: it.text }) : h('span', { 'aria-current': 'page', text: it.text }))).flatMap((el, i) => (i ? [h('i', { class: 'fa-solid fa-chevron-right', 'aria-hidden': 'true' }), el] : [el])));
const ring = (pct, size = 54) => { const r = 22, c = 2 * Math.PI * r; return h('div', { class: 'ring', style: { width: size + 'px', height: size + 'px' }, role: 'img', 'aria-label': `${pct}% mastery`, html: `<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="${r}" class="ring-bg"/><circle cx="27" cy="27" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg><span>${pct}%</span>` }); };

export function grades(root, { query }) {
  const cur = store.grade;
  put(root,
    h('header', { class: 'screen-head' }, h('h1', { text: 'Select Your Grade' }), h('p', { class: 'lead', text: 'Pick your grade and we\'ll show the topics that suit you best. You can change it any time.' })),
    h('div', { class: 'grade-grid' }, ...GRADES.map((g) => {
      const sk = skillsFor(g.n);
      const card = h('a', { class: `grade-card ${cur === g.id ? 'current' : ''}`, href: query.next === 'daily' ? '#/daily' : `#/grade/${g.id}`, style: { '--gc': g.color }, 'aria-label': `${g.name}, ${g.age}, ${sk.length} topics` },
        h('span', { class: 'grade-badge', text: g.short }),
        h('span', { class: 'grade-name', text: g.name }), h('span', { class: 'grade-age', text: g.age }),
        h('span', { class: 'grade-skills', text: sk.slice(0, 3).map((s) => s.name).join(' · ') }),
        h('span', { class: 'grade-count' }, icon('layer-group'), ` ${sk.length} topics`),
        cur === g.id ? h('span', { class: 'grade-current', text: 'Your grade' }) : null);
      card.addEventListener('click', () => { store.setGrade(g.id); audio.play('pop'); });
      return card;
    })));
  enter(root.querySelectorAll('.grade-card'), { stagger: 0.03 });
}

export function topics(root, { params }) {
  const g = gradeById(params.g); if (!g) return go('/grades');
  if (store.grade !== g.id) store.setGrade(g.id);
  const doms = domainsFor(g.n); const m = mascot('digit', { size: 'sm' });
  const daily = store.data.daily[today()];
  put(root,
    crumb({ href: '#/', text: 'Home' }, { href: '#/grades', text: 'Grades' }, { text: g.name }),
    h('header', { class: 'screen-head with-mascot' }, m.el, h('div', {}, h('h1', { text: `${g.name} Math Playground` }), h('p', { class: 'lead', text: `Explore ${skillsFor(g.n).length} topics made for ${g.name === 'Kindergarten' ? 'Kindergarten' : g.name}. Tap a world to begin!` }), h('a', { class: 'link-btn', href: '#/grades' }, icon('arrows-rotate'), ' Change grade'))),
    h('div', { class: 'special-row' },
      h('a', { class: 'special-card mix', href: `#/practice/${g.id}/mix?mins=10` }, icon('shuffle', 'big'), h('strong', { text: 'Mixed Warm-Up' }), h('span', { text: 'A bit of everything from your grade — 10 minutes' })),
      h('a', { class: 'special-card daily', href: '#/daily' }, icon(daily ? 'circle-check' : 'calendar-day', 'big'), h('strong', { text: 'Daily Math Challenge' }), h('span', { text: daily ? `Done today: ${daily.correct}/${daily.total} ✓ — play again?` : '6 questions, a new set every day' }))),
    h('h2', { class: 'section-title', text: 'Choose a world' }),
    h('div', { class: 'domain-grid' }, ...doms.map((d) => {
      const sk = skillsFor(g.n, d.id); const mast = Math.round(sk.reduce((a, s) => a + store.mastery(s.id), 0) / sk.length);
      return h('a', { class: 'domain-card', href: `#/grade/${g.id}/topic/${d.id}`, style: { '--dc': d.color } },
        h('div', { class: 'domain-art', 'aria-hidden': 'true', html: characterSVG(d.char, 'happy', { title: false }) }),
        h('div', { class: 'domain-body' }, h('span', { class: 'domain-icon' }, icon(d.icon)), h('h3', { text: d.name }), h('p', { text: d.tagline }),
          h('div', { class: 'domain-meta' }, h('span', { text: `${sk.length} topic${sk.length > 1 ? 's' : ''}` }), h('span', { class: 'bar', role: 'img', 'aria-label': `${mast}% mastery` }, h('span', { style: { width: mast + '%' } })))));
    })));
  m.say(pickLine('digit', 'hello'), 'talk', { hold: 4000 });
  enter(root.querySelectorAll('.domain-card, .special-card'), { stagger: 0.05 });
}

export function skills(root, { params }) {
  const g = gradeById(params.g); const d = domainById(params.domain); if (!g || !d) return go('/grades');
  const list = skillsFor(g.n, d.id); if (!list.length) return go(`/grade/${g.id}`);
  const m = mascot(d.char, { size: 'sm' });
  put(root,
    crumb({ href: '#/', text: 'Home' }, { href: `#/grade/${g.id}`, text: g.name }, { text: d.name }),
    h('header', { class: 'screen-head with-mascot', style: { '--dc': d.color } }, m.el, h('div', {}, h('h1', { text: d.name }), h('p', { class: 'lead', text: d.about }))),
    h('div', { class: 'skill-grid' }, ...list.map((s) => {
      const st = store.data.skills[s.id]; const mast = store.mastery(s.id);
      return h('article', { class: 'skill-card', style: { '--dc': d.color } },
        h('div', { class: 'skill-top' }, h('span', { class: 'skill-icon' }, icon(s.icon)), ring(mast)),
        h('h3', { text: s.name }), h('p', { text: s.blurb }),
        h('div', { class: 'skill-tags' }, st ? h('span', { class: `pill lvl-${st.level}`, text: LEVEL_NAMES[st.level] }) : h('span', { class: 'pill new', text: 'New!' }), st ? h('span', { class: 'pill soft', text: `${st.attempted} done` }) : null),
        h('div', { class: 'skill-actions' }, h('a', { class: 'btn btn-primary', href: `#/grade/${g.id}/skill/${s.id}` }, icon('play'), h('span', { text: 'Explore & practise' })), h('a', { class: 'btn btn-ghost', href: `#/practice/${g.id}/${s.id}?mins=5`, title: 'Jump straight into a 5-minute warm-up' }, icon('bolt'), h('span', { text: 'Quick 5' }))));
    })));
  m.say(pickLine(d.char, 'hello'), 'talk', { hold: 4000 });
  enter(root.querySelectorAll('.skill-card'), { stagger: 0.05 });
}

const MODES = [[5, 'Quick warm-up', 'mug-hot'], [10, 'Practice', 'person-running'], [15, 'Brain activation', 'brain'], [20, 'Extended practice', 'mountain'], [0, 'Unlimited', 'infinity']];
export async function intro(root, { params }) {
  const g = gradeById(params.g); const s = skillById(params.skill); if (!g || !s) return go('/grades');
  const d = domainById(s.domain); const c = CHARACTERS[d.char];
  const m = mascot(d.char, { size: 'md' });
  let mins = 10;
  const vizHolder = h('div', { class: 'viz-card explore' }, h('div', { class: 'viz-loading', text: 'Loading the playground…' }));
  const modeBtns = MODES.map(([v, label, ic]) => { const b = h('button', { class: `mode-btn ${v === mins ? 'on' : ''}`, type: 'button', 'aria-pressed': String(v === mins) }, icon(ic), h('strong', { text: v ? `${v} min` : '∞' }), h('span', { text: label })); b.addEventListener('click', () => { mins = v; audio.play('tap'); modeBtns.forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); }); return b; });
  put(root,
    crumb({ href: '#/', text: 'Home' }, { href: `#/grade/${g.id}`, text: g.name }, { href: `#/grade/${g.id}/topic/${d.id}`, text: d.name }, { text: s.name }),
    h('div', { class: 'intro-grid' },
      h('section', { class: 'intro-concept', style: { '--dc': d.color } }, m.el,
        h('h1', {}, icon(s.icon), ` ${s.name}`), h('p', { class: 'lead', text: s.blurb }),
        h('h2', { class: 'mini-title', text: 'Big ideas' }), h('ul', { class: 'big-ideas' }, ...s.objectives.map((o) => h('li', {}, icon('star'), h('span', { text: o })))),
        h('div', { class: 'tip-box' }, icon('lightbulb'), h('p', { text: s.tip }))),
      h('section', { class: 'intro-play' }, h('h2', { class: 'mini-title' }, icon('hand-pointer'), ' Play with it first!'), h('p', { class: 'muted', text: 'Drag, tap and press the buttons. Nothing can go wrong here.' }), vizHolder)),
    h('section', { class: 'mode-pick' }, h('h2', { text: 'Choose your warm-up' }), h('div', { class: 'mode-row' }, ...modeBtns),
      h('button', { class: 'btn btn-primary btn-xl', type: 'button', onClick: () => go(`/practice/${g.id}/${s.id}?mins=${mins}`) }, icon('rocket'), h('span', { text: 'Start warm-up' }))));
  m.say(`${pickLine(d.char, 'hello')} Today: **${s.name}**!`, 'talk', { hold: 4500 });
  enter(root.querySelectorAll('.intro-concept, .intro-play, .mode-pick'), { stagger: 0.08 });
  const v = await mountViz(s.explore, { mode: 'explore', char: d.char });
  vizHolder.innerHTML = '';
  if (v) {
    vizHolder.append(v.el);
    if (v.demo) vizHolder.prepend(h('div', { class: 'viz-toolbar' }, h('button', { class: 'btn btn-soft', type: 'button', onClick: () => { m.say(s.tip, 'talk', { hold: 5000 }); v.demo(); } }, icon('eye'), h('span', { text: 'Show me!' }))));
  }
  return () => v?.destroy?.();
}
