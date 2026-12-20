// Session results + progress dashboard
import { h, icon, put } from '../core/dom.js';
import { store, today } from '../core/store.js';
import { go } from '../core/router.js';
import { enter } from '../core/anim.js';
import { audio } from '../core/audio.js';
import { GRADES, SKILLS, gradeById, skillById, domainById, skillsFor } from '../data/curriculum.js';
import { BADGES, badgeById } from '../data/badges.js';
import { characterSVG, pickLine } from '../data/characters.js';
import { LEVEL_NAMES } from '../engine/session.js';
import { mascot, confetti, toast } from '../ui/fx.js';
import { shareCard, contactCard, downloadCard, shareCardImage } from '../ui/share.js';
import { lastSummary } from './practice.js';

const mmss = (ms) => { const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000); return m ? `${m} min ${s}s` : `${s}s`; };
const tile = (ic, label, val, col) => h('div', { class: 'stat-tile', style: { '--tc': col } }, h('span', { class: 'stat-ic' }, icon(ic)), h('strong', { text: String(val) }), h('span', { text: label }));
const gradeLabel = (n) => GRADES.find((g) => g.n === n)?.name || '';

function suggestion(s) {
  const list = skillsFor(s.grade);
  if (s.skillId) {
    if (s.accuracy < 60) return { skill: skillById(s.skillId), why: 'A little more practice here will make it click.' };
    const i = list.findIndex((x) => x.id === s.skillId); const after = [...list.slice(i + 1), ...list.slice(0, i)];
    const same = after.find((x) => x.domain === s.domain && store.mastery(x.id) < 80) || after.find((x) => store.mastery(x.id) < 60) || after[0];
    return { skill: same, why: s.accuracy >= 80 ? 'You\'re ready for something new!' : 'Try this related topic next.' };
  }
  const weakest = [...list].sort((a, b) => store.mastery(a.id) - store.mastery(b.id))[0];
  return { skill: weakest, why: 'This topic could use a little more practice.' };
}

export function results(root) {
  const s = lastSummary || (store.data.history[0] ? { ...store.data.history[0], title: 'Warm-up', gradeId: GRADES.find((g) => g.n === store.data.history[0].grade)?.id, charId: 'digit' } : null);
  if (!s) return go('/progress', { replace: true });
  const g = gradeById(s.gradeId) || GRADES.find((x) => x.n === s.grade);
  const sug = suggestion(s); const sugDom = sug.skill ? domainById(sug.skill.domain) : null;
  const m = mascot(s.charId || 'digit', { size: 'lg' });
  const nameIn = h('input', { type: 'text', class: 'name-in', placeholder: 'Your first name (optional)', maxlength: 24, value: store.data.profile.name || '', 'aria-label': 'Your first name for the achievement card' });
  nameIn.addEventListener('change', () => store.setName(nameIn.value.trim()));
  const cardData = () => ({ name: nameIn.value.trim(), grade: g?.name || '', solved: s.correct, accuracy: s.accuracy, stars: s.stars, streak: store.dayStreak(), topics: s.topics || [], badges: (s.badges || []).map((id) => badgeById(id)?.name).filter(Boolean), date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), charId: s.charId || 'digit' });
  const again = s.kind === 'skill' ? `#/practice/${g.id}/${s.skillId}?mins=${s.minutes || 0}` : s.kind === 'mix' ? `#/practice/${g.id}/mix?mins=${s.minutes || 10}` : `#/practice/${g.id}/mix?mins=10`;
  put(root,
    h('section', { class: 'results-hero' }, m.el, h('div', {},
      h('p', { class: 'eyebrow', text: s.title || 'Warm-up' }), h('h1', { text: s.kind === 'daily' ? 'Daily Challenge Complete!' : 'Today\'s Math Adventure Complete!' }),
      h('p', { class: 'lead', text: s.attempted ? `You answered ${s.correct} of ${s.attempted} question${s.attempted > 1 ? 's' : ''}${s.perfect ? ' — a perfect session!' : '.'} ${s.accuracy >= 80 ? 'Brilliant work!' : s.accuracy >= 50 ? 'Great effort — you\'re growing!' : 'Every try makes your brain stronger!'}` : 'Ready for another round?' }))),
    h('div', { class: 'stat-row' }, tile('circle-check', 'Questions solved', s.correct, '#20B486'), tile('bullseye', 'Accuracy', `${s.accuracy}%`, '#7B4DFF'), tile('star', 'Stars earned', s.stars, '#FFB020'), tile('clock', 'Time', mmss(s.timeMs || 0), '#3BB3FF'), tile('fire', 'Best streak', s.bestRun || 0, '#FF7A59')),
    h('div', { class: 'results-grid' },
      h('section', { class: 'card' }, h('h2', {}, icon('compass'), ' Topics explored'), h('div', { class: 'chips' }, ...(s.topics || []).map((tp) => h('span', { class: 'chip soft', text: tp }))),
        s.newSkills?.length ? h('p', { class: 'muted', html: `<i class="fa-solid fa-seedling"></i> New skills practised: <strong>${s.newSkills.map((id) => skillById(id)?.name).join(', ')}</strong>` }) : null,
        s.levelUps ? h('p', { class: 'muted', html: `<i class="fa-solid fa-arrow-trend-up"></i> You levelled up <strong>${s.levelUps}</strong> time${s.levelUps > 1 ? 's' : ''}!` }) : null),
      h('section', { class: 'card' }, h('h2', {}, icon('award'), ' Badges'), s.badges?.length ? h('div', { class: 'badge-row' }, ...s.badges.map((id) => { const b = badgeById(id); return b ? h('div', { class: 'badge earned', style: { '--bc': b.color } }, h('span', { class: 'badge-ic' }, icon(b.icon)), h('strong', { text: b.name }), h('small', { text: b.desc })) : null; })) : h('p', { class: 'muted', text: 'No new badges this time — keep going, they\'re waiting for you!' })),
      sug.skill ? h('section', { class: 'card suggest', style: { '--dc': sugDom.color } }, h('h2', {}, icon('signs-post'), ' Suggested next'), h('div', { class: 'suggest-body' }, h('div', { class: 'suggest-art', html: characterSVG(sugDom.char, 'happy', { title: false }) }), h('div', {}, h('h3', { text: sug.skill.name }), h('p', { text: sug.why }), h('a', { class: 'btn btn-primary', href: `#/grade/${g.id}/skill/${sug.skill.id}` }, icon('play'), h('span', { text: 'Go!' }))))) : null),
    h('div', { class: 'results-actions' },
      h('a', { class: 'btn btn-primary btn-lg', href: again }, icon('rotate-right'), h('span', { text: 'Keep practising' })),
      h('a', { class: 'btn btn-ghost btn-lg', href: `#/grade/${g.id}` }, icon('table-cells-large'), h('span', { text: 'Choose another topic' }))),
    h('section', { class: 'card achieve' }, h('h2', {}, icon('id-card'), ' Your achievement card'), h('p', { class: 'muted', text: 'Download or share a card of today\'s adventure. Your name stays on this device.' }), nameIn,
      h('div', { class: 'share-actions' }, h('button', { class: 'btn btn-primary', type: 'button', onClick: () => downloadCard(cardData()) }, icon('download'), h('span', { text: 'Download card' })), h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => shareCardImage(cardData()) }, icon('share-nodes'), h('span', { text: 'Share card' })))),
    shareCard(), contactCard());
  audio.play('complete'); setTimeout(() => confetti({ count: 120 }), 200);
  m.say(pickLine(s.charId || 'digit', 'done'), 'cheer', { hold: 6000 });
  enter(root.querySelectorAll('.stat-tile, .results-grid .card'), { stagger: 0.06 });
}

export function progress(root) {
  const d = store.data; const t = d.totals; const acc = t.attempted ? Math.round((t.correct / t.attempted) * 100) : 0;
  const days = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - (6 - i)); return [x, d.days[today(x)]?.attempted || 0]; });
  const mx = Math.max(1, ...days.map((x) => x[1]));
  const practised = Object.entries(d.skills).sort((a, b) => b[1].last - a[1].last);
  const revise = store.needsRevision(); const grade = gradeById(store.grade);
  const ring = (pct) => { const c = 2 * Math.PI * 22; return h('div', { class: 'ring', role: 'img', 'aria-label': `${pct}% mastery`, html: `<svg viewBox="0 0 54 54"><circle cx="27" cy="27" r="22" class="ring-bg"/><circle cx="27" cy="27" r="22" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg><span>${pct}%</span>` }); };
  const gid = (s) => GRADES.find((g) => g.n === (s.grades?.at(-1) ?? 3))?.id || '3';
  const name = d.profile.name;
  put(root,
    h('header', { class: 'screen-head' }, h('h1', { text: name ? `${name}'s Progress` : 'My Progress' }), h('p', { class: 'lead', text: grade ? `${grade.name} · progress is saved on this device.` : 'Progress is saved on this device.' })),
    h('div', { class: 'stat-row' }, tile('list-check', 'Questions tried', t.attempted, '#3BB3FF'), tile('circle-check', 'Answered right', t.correct, '#20B486'), tile('bullseye', 'Accuracy', `${acc}%`, '#7B4DFF'), tile('star', 'Stars', t.stars, '#FFB020'), tile('fire', 'Day streak', store.dayStreak(), '#FF7A59'), tile('hourglass-half', 'Time practised', mmss(t.timeMs), '#FF5FA2')),
    h('div', { class: 'results-grid' },
      h('section', { class: 'card' }, h('h2', {}, icon('chart-column'), ' This week'), h('div', { class: 'week-bars', role: 'img', 'aria-label': `Questions per day this week: ${days.map(([dt, n]) => `${dt.toLocaleDateString('en-IN', { weekday: 'short' })} ${n}`).join(', ')}` }, ...days.map(([dt, n]) => h('div', { class: 'wb' }, h('span', { class: 'wb-n', text: n || '' }), h('span', { class: 'wb-bar', style: { height: `${(n / mx) * 100}%` } }), h('span', { class: 'wb-d', text: dt.toLocaleDateString('en-IN', { weekday: 'short' }) }))))),
      h('section', { class: 'card' }, h('h2', {}, icon('heart-pulse'), ' Concepts to revise'), revise.length ? h('ul', { class: 'revise-list' }, ...revise.map((id) => { const s = skillById(id); return s ? h('li', {}, h('span', { text: s.name }), h('a', { class: 'btn btn-soft btn-sm', href: `#/grade/${store.grade || gid(d.skills[id])}/skill/${id}` }, icon('play'), ' Practise')) : null; })) : h('p', { class: 'muted', text: t.attempted ? 'Nothing needs revision right now. Wonderful!' : 'Start a warm-up and we\'ll keep track for you.' }))),
    h('section', { class: 'card' }, h('h2', {}, icon('layer-group'), ' Skills practised'), practised.length ? h('div', { class: 'mastery-grid' }, ...practised.map(([id, st]) => { const s = skillById(id); if (!s) return null; const dm = domainById(s.domain); const a = st.attempted ? Math.round((st.correct / st.attempted) * 100) : 0; return h('div', { class: 'mastery-card', style: { '--dc': dm.color } }, ring(store.mastery(id)), h('div', {}, h('strong', { text: s.name }), h('small', { text: `${dm.name} · ${LEVEL_NAMES[st.level]} · ${a}% correct · ${st.attempted} tried` })), h('a', { class: 'icon-btn', href: `#/grade/${store.grade || gid(st)}/skill/${id}`, 'aria-label': `Practise ${s.name}` }, icon('play'))); })) : h('p', { class: 'muted', text: 'No skills yet — pick a topic and start your first warm-up!' })),
    h('section', { class: 'card' }, h('h2', {}, icon('award'), ` Badges (${Object.keys(d.badges).length}/${BADGES.length})`), h('div', { class: 'badge-row' }, ...BADGES.map((b) => h('div', { class: `badge ${d.badges[b.id] ? 'earned' : 'locked'}`, style: { '--bc': b.color }, title: b.desc }, h('span', { class: 'badge-ic' }, icon(d.badges[b.id] ? b.icon : 'lock')), h('strong', { text: b.name }), h('small', { text: b.desc }))))),
    d.history.length ? h('section', { class: 'card' }, h('h2', {}, icon('clock-rotate-left'), ' Recent sessions'), h('ul', { class: 'history' }, ...d.history.slice(0, 8).map((x) => h('li', {}, h('span', { text: new Date(x.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }), h('strong', { text: x.kind === 'daily' ? 'Daily Challenge' : x.kind === 'mix' ? 'Mixed Warm-Up' : (x.topics || []).join(', ') }), h('span', { text: `${x.correct}/${x.attempted} · ${x.accuracy}%` }))))) : null,
    h('div', { class: 'results-actions' }, grade ? h('a', { class: 'btn btn-primary btn-lg', href: `#/grade/${grade.id}` }, icon('play'), h('span', { text: 'Keep exploring' })) : h('a', { class: 'btn btn-primary btn-lg', href: '#/grades' }, icon('play'), h('span', { text: 'Choose your grade' })),
      t.attempted ? h('button', { class: 'btn btn-ghost', type: 'button', onClick: () => downloadCard({ name: d.profile.name, grade: grade?.name || '', solved: t.correct, accuracy: acc, stars: t.stars, streak: store.dayStreak(), topics: practised.slice(0, 4).map(([id]) => skillById(id)?.name), badges: Object.keys(d.badges).map((id) => badgeById(id)?.name).slice(-3), date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) }) }, icon('download'), h('span', { text: 'Achievement card' })) : null,
      t.attempted ? h('button', { class: 'btn btn-ghost danger', type: 'button', onClick: () => { if (confirm('Reset all progress on this device? Stars, badges and history will be deleted. This cannot be undone.')) { store.reset(); toast('Progress reset.'); go('/progress', { replace: true }); } } }, icon('trash-can'), h('span', { text: 'Reset progress' })) : null),
    shareCard());
  enter(root.querySelectorAll('.stat-tile, .card'), { stagger: 0.04 });
}
