// Infinite practice screen: question → interactive visual → answer → feedback → next.
import { h, icon, put } from '../core/dom.js';
import { rich } from '../core/rich.js';
import * as A from '../core/anim.js';
import { audio } from '../core/audio.js';
import { speak, stopSpeaking, canSpeak } from '../core/speech.js';
import { store, today } from '../core/store.js';
import { go } from '../core/router.js';
import { gradeById, skillById, domainById } from '../data/curriculum.js';
import { pickLine, CHARACTERS } from '../data/characters.js';
import { Session, LEVEL_NAMES, DAILY_COUNT } from '../engine/session.js';
import { mountViz } from '../viz/index.js';
import { createInput } from '../ui/inputs.js';
import { mascot, confetti, toast } from '../ui/fx.js';
import { fmt } from '../engine/gen/util.js';

export let lastSummary = null;

function describeViz(q, v) {
  if (v == null) return q.viz?.type === 'coord' ? 'No point placed yet' : '';
  switch (q.viz?.type) {
    case 'numberline': case 'placevalue': return `Your answer: ${fmt(v)}`;
    case 'thermo': return `Your answer: ${fmt(v)}°C`;
    case 'array': return `Your array: ${v.rows} row${v.rows > 1 ? 's' : ''} of ${v.cols}`;
    case 'fraction': return `Shaded: ${v.n} of ${v.d} parts`;
    case 'grid100': return `Shaded: ${v} square${v === 1 ? '' : 's'}`;
    case 'coord': return `Your point: (${fmt(v.x)}, ${fmt(v.y)})`;
    case 'angle': return `Your angle: ${v}°`;
    case 'areagrid': return `Your rectangle: ${v.w} by ${v.h}`;
    case 'symmetry': return `Coloured: ${v.length} square${v.length === 1 ? '' : 's'}`;
    case 'clock': return 'Set the clock, then press Check.';
    case 'money': return `In your purse: ₹${v}`;
    case 'jug': return `Water level: ${fmt(v)} mL`;
    case 'bars': return 'Set every bar, then press Check.';
    default: return '';
  }
}
const MODE_NAME = { 5: 'Quick warm-up', 10: 'Practice', 15: 'Brain activation', 20: 'Extended practice' };

export async function practice(root, { params, query }) {
  const kind = params.skill === 'mix' ? 'mix' : params.skill === 'daily' ? 'daily' : 'skill';
  const g = gradeById(params.g); if (!g) return go('/grades');
  const skill = kind === 'skill' ? skillById(params.skill) : null;
  if (kind === 'skill' && (!skill || g.n < skill.grades[0] - 1 || g.n > skill.grades[1] + 1)) return go(`/grade/${g.id}`);
  const minutes = kind === 'daily' ? null : query.mins === '0' ? null : Number(query.mins) || 10;
  const session = new Session({ kind, grade: g.n, skillId: skill?.id, minutes });
  const title = kind === 'skill' ? skill.name : kind === 'mix' ? 'Mixed Warm-Up' : 'Daily Math Challenge';
  const backHref = kind === 'skill' ? `#/grade/${g.id}/topic/${skill.domain}` : `#/grade/${g.id}`;
  document.body.classList.add('in-practice');

  // ---------- skeleton ----------
  const E = {};
  E.timer = h('div', { class: 'p-timer', role: 'timer', 'aria-live': 'off' });
  E.stars = h('div', { class: 'p-stars', 'aria-label': 'Stars this session' }, icon('star'), h('span', { text: '0' }));
  E.level = h('span', { class: 'pill lvl-1', text: 'Easy' });
  E.qnum = h('span', { class: 'q-num' });
  E.skillChip = h('span', { class: 'pill soft skill-chip' });
  E.prompt = h('h2', { class: 'q-prompt', id: 'q-prompt' });
  E.sub = h('p', { class: 'q-sub' });
  E.speak = canSpeak() ? h('button', { class: 'icon-btn q-speak', type: 'button', 'aria-label': 'Read the question aloud', onClick: () => speak(`${q.prompt}. ${q.sub || ''}`) }, icon('volume-high')) : null;
  E.qcard = h('section', { class: 'q-card', 'aria-labelledby': 'q-prompt' }, h('div', { class: 'q-meta' }, E.qnum, E.level, E.skillChip), E.prompt, E.sub, E.speak);
  E.viz = h('div', { class: 'viz-holder' });
  E.watch = h('button', { class: 'btn btn-soft btn-sm', type: 'button', hidden: true, onClick: () => viz?.demo?.() }, icon('eye'), h('span', { text: 'Watch it' }));
  E.vizCard = h('section', { class: 'viz-card', 'aria-label': 'Interactive picture' }, h('div', { class: 'viz-toolbar' }, E.watch), E.viz);
  E.answer = h('section', { class: 'answer-card', 'aria-label': 'Your answer' });
  E.hint = h('button', { class: 'btn btn-hint', type: 'button', onClick: onHint }, icon('lightbulb'), h('span', { text: 'Hint' }));
  E.hintBox = h('div', { class: 'hint-box', hidden: true, role: 'note' });
  E.feedback = h('section', { class: 'feedback', hidden: true, 'aria-live': 'polite', tabindex: -1 });
  E.main = h('div', { class: 'p-main' }, E.qcard, E.vizCard, E.hintBox, E.answer, h('div', { class: 'p-actions' }, E.hint), E.feedback);
  E.side = h('aside', { class: 'p-side', 'aria-label': 'Your maths buddy' });
  E.banner = h('div', { class: 'level-banner', hidden: true, role: 'status' });
  root.append(
    h('header', { class: 'p-top' },
      h('a', { class: 'icon-btn p-back', href: backHref, 'aria-label': 'Back to topics' }, icon('arrow-left')),
      h('div', { class: 'p-title' }, h('span', { class: 'chip', style: { background: g.color }, text: g.name }), h('h1', { text: title }), h('span', { class: 'p-mode', text: kind === 'daily' ? today() : minutes ? MODE_NAME[minutes] || `${minutes} min` : 'Unlimited practice' })),
      E.timer, E.stars,
      h('button', { class: 'btn btn-ghost btn-sm p-end', type: 'button', onClick: () => (session.attempted ? finish() : go(backHref.slice(1))) }, icon('flag-checkered'), h('span', { text: 'Finish' }))),
    E.banner,
    h('div', { class: 'p-grid' }, E.main, E.side));

  let q = null, viz = null, input = null, attempts = 0, hinted = false, answered = false, tStart = 0, charId = null, m = null, alive = true, busy = false, timeUpShown = false;
  const say = (txt, mood = 'talk', o) => m?.say(txt, mood, o);
  function setChar(id) { if (id === charId) return; charId = id; m = mascot(id, { size: 'lg' }); E.side.innerHTML = ''; E.side.append(m.el); }

  // ---------- timer ----------
  let last = performance.now();
  const tick = setInterval(() => {
    const now = performance.now(); if (!document.hidden) session.activeMs += now - last; last = now; drawTimer();
    if (session.timeUp() && !timeUpShown && !answered) { timeUpShown = true; toast("Time's up! Finish this question, then see your results.", { icon: 'hourglass-end' }); }
  }, 500);
  function drawTimer() {
    if (kind === 'daily') { E.timer.innerHTML = `<i class="fa-solid fa-calendar-day" aria-hidden="true"></i> <b>${Math.min(session.attempted + (answered ? 0 : 1), DAILY_COUNT)}</b>/${DAILY_COUNT}`; return; }
    const ms = session.activeMs; const mmss = (t) => `${Math.floor(t / 60000)}:${String(Math.floor((t % 60000) / 1000)).padStart(2, '0')}`;
    if (!minutes) { E.timer.innerHTML = `<i class="fa-solid fa-infinity" aria-hidden="true"></i> ${mmss(ms)}`; return; }
    const left = Math.max(0, minutes * 60000 - ms), p = Math.min(1, ms / (minutes * 60000)); const c = 2 * Math.PI * 15;
    E.timer.innerHTML = `<svg viewBox="0 0 36 36" class="t-ring" aria-hidden="true"><circle cx="18" cy="18" r="15" class="ring-bg"/><circle cx="18" cy="18" r="15" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * p}"/></svg><span>${left ? mmss(left) + ' left' : 'Last one!'}</span>`;
  }

  // ---------- question flow ----------
  async function load(first = false) {
    busy = true; q = session.next(); attempts = 0; hinted = false; answered = false; tStart = performance.now();
    const dom = domainById(q.domain); setChar(dom.char);
    E.qnum.textContent = kind === 'daily' ? `Question ${session.attempted + 1} of ${DAILY_COUNT}` : `Question ${session.attempted + 1}`;
    E.level.textContent = LEVEL_NAMES[q.level]; E.level.className = `pill lvl-${q.level}`;
    E.skillChip.textContent = kind === 'skill' ? '' : skillById(q.skill).name; E.skillChip.hidden = kind === 'skill';
    E.prompt.innerHTML = rich(q.prompt); E.sub.innerHTML = q.sub ? rich(q.sub) : ''; E.sub.hidden = !q.sub;
    E.feedback.hidden = true; E.feedback.innerHTML = ''; E.hintBox.hidden = true; E.hint.disabled = false; E.hint.hidden = false; E.watch.hidden = true;
    viz?.destroy?.(); viz = null; E.viz.innerHTML = '';
    input = createInput(q, { onSubmit: submit, getVizValue: () => viz?.getValue?.(), describe: (v) => describeViz(q, v), resetViz: () => viz?.reset ? viz.reset() : null });
    E.answer.innerHTML = ''; E.answer.append(input.el); E.answer.classList.remove('waiting');
    if (q.viz) {
      E.vizCard.hidden = false; E.viz.append(h('div', { class: 'viz-loading', text: 'Drawing…' }));
      viz = await mountViz(q.viz, { mode: q.format === 'viz' ? 'answer' : 'question', onChange: (v) => input.update?.(v), char: dom.char });
      if (!alive) return; E.viz.innerHTML = ''; if (viz) E.viz.append(viz.el);
      input.update?.(viz?.getValue?.());
    } else E.vizCard.hidden = true;
    A.enter([E.qcard, E.vizCard, E.answer], { stagger: 0.06 });
    if (first) say(`${pickLine(dom.char, 'hello')}`, 'talk', { hold: 3500 });
    else if (q.followUp) say("Let's try a similar one — you've got this!", 'talk');
    else if (Math.random() < 0.25) say(['Ready for the next one?', 'Take your time.', 'Look at the picture first!', 'You can always press Hint.'][Math.floor(Math.random() * 4)], 'talk');
    if (store.settings.readAloud) speak(`${q.prompt}. ${q.sub || ''}`);
    busy = false;
    if (window.__LF_TEST__) window.__LF_TEST__.current = { q, submit, next, finish, session, viz }; // opt-in automated test hook
    if (q.preDemo && viz?.demo) { E.answer.classList.add('waiting'); say('Watch closely…', 'think'); await A.sleep(350); await viz.demo(); if (!alive) return; E.answer.classList.remove('waiting'); say('Where did we land?', 'talk'); }
    if (!matchMedia('(pointer: coarse)').matches) input.focus?.();
  }

  async function submit(resp) {
    if (answered || busy) return;
    const res = session.check(q, resp); attempts++;
    if (res.correct) return onCorrect(resp);
    if (res.note === 'equivalent') { attempts--; input.markWrong(resp); audio.play('hint'); say('So close! That fraction is equal to the answer — now write it in simplest form.', 'think', { hold: 5000 }); return; }
    if (attempts < 2) {
      input.markWrong(resp); audio.play('wrong');
      say(`${pickLine(charId, 'wrong')}`, 'oops', { hold: 5000 });
      showHint(true); viz?.hint?.();
      return;
    }
    onWrongFinal();
  }
  function showHint(auto) { E.hintBox.hidden = false; E.hintBox.innerHTML = `<i class="fa-solid fa-lightbulb" aria-hidden="true"></i><div><strong>${auto ? 'Here\'s a hint' : CHARACTERS[charId].hint[0]}</strong><p>${rich(q.hint)}</p></div>`; A.from(E.hintBox, { opacity: 0, y: -8, duration: 0.3 }); E.hint.disabled = true; }
  function onHint() { if (answered || E.hint.disabled) return; hinted = true; audio.play('hint'); showHint(false); say(`${pickLine(charId, 'hint')} ${q.hint}`, 'think', { hold: 6000 }); viz?.hint?.(); }

  async function onCorrect(resp) {
    answered = true; input.markCorrect(resp); input.lock(); audio.play('correct');
    const ev = session.record(q, { correct: true, firstTry: attempts === 1, hinted, ms: performance.now() - tStart });
    say(q.praise || pickLine(charId, 'correct'), 'cheer', { hold: 4000 });
    feedback('ok', ev);
    if (viz?.demo && !(q.preDemo)) { E.watch.hidden = false; viz.demo(); }
    events(ev);
  }
  async function onWrongFinal() {
    answered = true; input.reveal(); input.lock(); audio.play('hint');
    const ev = session.record(q, { correct: false, firstTry: false, hinted, ms: performance.now() - tStart });
    say(`Let's look at it together. ${CHARACTERS[charId].name.split(' ')[0]} will show you!`, 'think', { hold: 5000 });
    feedback('learn', ev);
    if (viz) { E.watch.hidden = !viz.demo; if (q.format === 'viz' && viz.setValue) viz.setValue(q.solution); else viz.demo?.(); }
    events(ev);
  }
  function feedback(type, ev) {
    const ok = type === 'ok';
    const steps = String(q.explain).split('\n').filter(Boolean);
    const sk = skillById(q.skill);
    E.hint.hidden = true; E.hintBox.hidden = true;
    E.feedback.className = `feedback ${ok ? 'ok' : 'learn'}`;
    E.feedback.innerHTML = '';
    const nextLabel = session.done() || session.timeUp() ? 'See my results' : ok ? 'Next question' : 'Try a similar one';
    const nextBtn = h('button', { class: 'btn btn-primary btn-lg btn-next', type: 'button', onClick: next }, h('span', { text: nextLabel }), icon('arrow-right'));
    put(E.feedback,
      h('div', { class: 'fb-head' }, h('span', { class: 'fb-icon' }, icon(ok ? 'circle-check' : 'magnifying-glass')), h('h3', { html: rich(ok ? q.praise || 'Correct!' : 'Not quite — let\'s learn it together!') }), ev.stars ? h('span', { class: 'fb-stars', 'aria-label': `${ev.stars} stars` }, `+${ev.stars} `, icon('star')) : null),
      ok ? null : h('p', { class: 'fb-answer', html: `The answer is <strong>${rich(q.answerText)}</strong>` }),
      h('details', { class: 'fb-why', open: !ok }, h('summary', {}, icon('book-open'), ok ? ' Why does it work?' : ' Step by step'), h('ol', { class: 'fb-steps' }, ...steps.map((s) => h('li', { html: rich(s) })))),
      ev.simpler ? h('div', { class: 'fb-simple' }, icon('heart'), h('div', {}, h('strong', { text: `${CHARACTERS[charId].name}'s simple tip` }), h('p', { text: sk.tip }))) : null,
      h('div', { class: 'fb-actions' }, nextBtn));
    E.feedback.hidden = false; A.from(E.feedback, { opacity: 0, y: 16, duration: 0.35 });
    setTimeout(() => { if (!alive) return; E.feedback.scrollIntoView({ behavior: A.isReduced() ? 'auto' : 'smooth', block: 'nearest' }); nextBtn.focus({ preventScroll: true }); }, 250);
    E.stars.querySelector('span').textContent = session.stars;
    if (ev.stars) A.pop(E.stars, 1.3);
  }
  function events(ev) {
    if (ev.levelUp) { banner(`Level up! ${LEVEL_NAMES[ev.level]} questions now`, 'up'); audio.play('levelup'); confetti({ count: 70 }); setTimeout(() => say(pickLine(charId, 'levelUp'), 'cheer'), 1200); }
    else if (ev.levelDown) banner(`Let's practise with gentler ${LEVEL_NAMES[ev.level].toLowerCase()} questions`, 'down');
    if (!ev.levelUp && session.run && session.run % 5 === 0) { confetti({ count: 50 }); toast(`${session.run} in a row! Amazing!`, { icon: 'fire' }); }
    ev.badges?.forEach((b, i) => setTimeout(() => { audio.play('badge'); toast(`New badge: ${b.name}!`, { icon: b.icon, ms: 3800 }); }, 900 + i * 900));
  }
  function banner(text, kindB) { E.banner.hidden = false; E.banner.className = `level-banner ${kindB}`; E.banner.innerHTML = `<i class="fa-solid fa-${kindB === 'up' ? 'arrow-trend-up' : 'feather'}" aria-hidden="true"></i> ${text}`; A.fromTo(E.banner, { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.6)' }); setTimeout(() => { if (alive) E.banner.hidden = true; }, 3800); }
  async function next() {
    if (busy) return;
    stopSpeaking();
    if (session.done() || session.timeUp()) return finish();
    audio.play('whoosh');
    await A.to(E.main, { opacity: 0, x: -24, duration: 0.18 }); A.set(E.main, { x: 24 });
    await load(); A.to(E.main, { opacity: 1, x: 0, duration: 0.25, clearProps: 'transform' });
    window.scrollTo({ top: 0, behavior: A.isReduced() ? 'auto' : 'smooth' });
  }
  function finish() {
    if (!alive) return; const s = session.summary();
    lastSummary = { ...s, title, gradeId: g.id, gradeName: g.name, skillId: skill?.id, domain: skill?.domain, charId: charId || 'digit', badgesObj: session.badges };
    go('/results');
  }
  const onKey = (e) => {
    if (document.querySelector('dialog[open]') || e.target.closest?.('input, textarea, select')) return;
    if (answered && e.key === 'Enter') { e.preventDefault(); next(); return; }
    if (!answered && (e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey) { onHint(); return; }
    if (!answered && input?.keys?.(e)) e.preventDefault();
  };
  document.addEventListener('keydown', onKey);
  drawTimer();
  await load(true);
  return () => { alive = false; clearInterval(tick); document.removeEventListener('keydown', onKey); viz?.destroy?.(); stopSpeaking(); document.body.classList.remove('in-practice'); };
}
