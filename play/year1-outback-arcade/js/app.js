/* =========================================================
   app.js — flow: launch → comic intro → map → game
   (hook/predict → tinker → 12 questions → rule → celebrate → next)
   + teacher view, jam pad, focus mode
   ========================================================= */
'use strict';

const NEXT_STEPS = {
  dots: 'Flash dot cards and ten-frames for 2 seconds; ask “How did you see it?” (5 and 2, 10 and 3).',
  ten: 'Bonds to 10 with a ten-frame and fingers; cover one part and ask “How many are hiding?”.',
  pattern: 'Clap–stomp patterns (AB, ABB, ABC). Ask the child to name the repeating block before continuing.',
  hops: 'Skip count with movement by 2s, 5s, 10s, then start from 3 or 7 (3, 13, 23…) and count backwards.',
  coins: 'Sort real coins by size and then by value; play shop with 5c, 10c and 20c amounts.'
};
const PRAISE_FIRST = ['Brilliant', 'Bonza', 'Super', 'You got it', 'Awesome', 'Ripper'];
const PRAISE_RETRY = ['You worked it out', 'Great fixing', 'You kept trying', 'Detective brain'];
const POPS = ['POP!', 'ZAP!', 'YES!', 'BOOM!', 'NICE!', 'WOW!'];
const TIER_NAME = { easy: 'EASY', medium: 'MEDIUM', hard: 'HARD' };
const CONTACT = { wa: 'https://wa.me/918002416363', waLabel: '+91 80024 16363', tel: '+918839694312', telLabel: '+91 88396 94312', site: 'https://learnfun.in' };

const App = {
  gen: 0, ctx: null, cur: null, rounds: {}, ui: {},

  init() {
    Store.load();
    const d = Store.d;
    Voice.on = d.voiceOn; Voice.rate = d.voiceRate;
    Sound.setSfx(d.sfxOn); Sound.setMusicVol(d.musicVol);
    Mascot.mount();
    GAMES.forEach(G => { this.rounds[G.id] = this.newRound(G); });
    this.bindTopbar();
    this.updateStars();
    this.showLaunch();
    this.eqLoop();
    document.addEventListener('keydown', e => this.onKey(e));
  },

  /* ---------- rounds ---------- */
  counts(tier) {
    if (tier === 'medium') return { easy: 0, medium: 6, hard: 6 };
    if (tier === 'hard') return { easy: 0, medium: 2, hard: 10 };
    return { easy: 4, medium: 4, hard: 4 };
  },
  newRound(G, counts) {
    const order = { easy: 0, medium: 1, hard: 2 };
    return G.make(counts || this.counts(Store.d.startTier)).sort((a, b) => order[a.tier] - order[b.tier]);
  },

  /* ---------- top bar ---------- */
  bindTopbar() {
    $('#btnHome').onclick = () => { Sound.click(); this.showMap(); };
    const mus = $('#btnMusic');
    const setMus = on => { Store.d.musicOn = on; Store.save(); mus.setAttribute('aria-pressed', on); Sound.setMusic(on); };
    mus.setAttribute('aria-pressed', Store.d.musicOn);
    mus.onclick = async () => { await Sound.start(); setMus(!Store.d.musicOn); FX.toast(Store.d.musicOn ? '🎵 Music on' : '🔇 Music off'); };
    const vo = $('#btnVoice');
    vo.setAttribute('aria-pressed', Store.d.voiceOn);
    vo.onclick = () => { Store.d.voiceOn = !Store.d.voiceOn; Voice.on = Store.d.voiceOn; Store.save(); vo.setAttribute('aria-pressed', Store.d.voiceOn); FX.toast(Store.d.voiceOn ? '🗣️ Coach voice on' : 'Coach voice off'); };
    const fo = $('#btnFocus');
    const setFocus = on => { document.body.classList.toggle('focus', on); fo.setAttribute('aria-pressed', on); };
    fo.onclick = () => { setFocus(!document.body.classList.contains('focus')); Sound.click(); };
    $('#btnFocusExit').onclick = () => setFocus(false);
    // Teacher view: press-and-hold (keeps little fingers out), or keyboard Enter/Space
    const tb = $('#btnTeacher'), ring = $('.hold-ring', tb); let holdT = null;
    const cancel = () => { clearTimeout(holdT); ring.classList.remove('go'); };
    tb.addEventListener('pointerdown', () => { ring.classList.add('go'); holdT = setTimeout(() => { cancel(); this.openTeacher(); }, 800); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => tb.addEventListener(ev, cancel));
    tb.addEventListener('click', e => { if (e.detail === 0) this.openTeacher(); else if (!$('.drawer')) FX.toast('🧑‍🏫 Press and hold for the teacher view'); });
  },
  updateStars(bump) {
    $('#starCount').textContent = Store.d.stars;
    if (bump) { const c = $('#starChip'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
  },
  progress(p) { $('#tbProg').style.width = `${Math.round(p * 100)}%`; },
  title(t) { $('#tbTitle').innerHTML = t; },
  eqLoop() {
    const bars = $$('#eq i'); let last = 0;
    const tick = ts => {
      if (ts - last > 90) {
        last = ts; const lv = Store.d.musicOn ? Sound.levels() : null;
        bars.forEach((b, i) => { b.style.height = `${lv ? 4 + lv[i] * 16 : 4}px`; });
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },

  /* ---------- screen plumbing ---------- */
  mount(node) {
    Voice.stop(); this.gen++;
    const st = $('#stage'); st.innerHTML = ''; st.append(node);
    if (!REDUCED) node.animate([{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.2,.4,1)' });
    Sound.whoosh();
    window.scrollTo({ top: 0 });
  },
  scene() {
    const pills = h('div', { class: 'pills' });
    const replay = h('button', { class: 'btn btn-white replay', type: 'button', 'aria-label': 'Hear Pip again', title: 'Hear again' }, '🔊');
    const bubble = h('div', { class: 'bubble' }, pills, replay);
    const slot = h('div', { class: 'pip-slot', title: 'Tap Pip!', onclick: () => { Mascot.set('dance', 1600); Sound.chord(['C4', 'E4', 'G4', 'C5'], 'kalimba', '8n'); } });
    const board = h('div', { class: 'board' });
    const actions = h('div', { class: 'actions' });
    const sc = h('section', { class: 'scene' }, h('div', { class: 'coach' }, slot, bubble), board, actions);
    this.mount(sc); Mascot.into(slot);
    this.ui = { pills, replay, board, actions };
    return this.ui;
  },
  coach(text, mood = 'talk', { say, silent } = {}) {
    const { pills, replay } = this.ui; if (!pills) return Promise.resolve();
    Pills.render(pills, text);
    $('#live').textContent = text;
    replay.onclick = () => this.coach(text, mood === 'talk' ? 'talk' : mood, { say });
    if (mood !== 'talk') Mascot.set(mood, 2400); else Mascot.set('talk');
    if (silent || !Voice.on) { if (mood === 'talk') Mascot.set('happy'); return Promise.resolve(); }
    return Pills.speak(pills, text, say).then(() => { if (Mascot.el.dataset.mood === 'talk') Mascot.set('happy'); });
  },

  /* ---------- LAUNCH ---------- */
  showLaunch() {
    this.title('Pip’s Outback Arcade <small>Year 1 maths warm-up</small>'); this.progress(0);
    const nm = h('input', { id: 'nm', type: 'text', maxlength: 20, autocomplete: 'off', placeholder: 'Your first name', value: Store.d.name || '' });
    const play = h('button', { class: 'btn btn-big btn-pink glow', type: 'button' }, '▶ PLAY');
    const skip = h('button', { class: 'btn btn-white', type: 'button' }, '🗺️ Game map');
    const go = async (toMap) => {
      Store.d.name = nm.value.trim().slice(0, 20); Store.save();
      await Sound.start(); Sound.setMusic(Store.d.musicOn);
      toMap ? this.showMap() : this.showIntro();
    };
    play.onclick = () => go(false); skip.onclick = () => go(true);
    nm.addEventListener('keydown', e => { if (e.key === 'Enter') go(false); });
    const pipBox = h('div', { class: 'hero-pip', onclick: () => Mascot.set('dance', 1600) });
    const parent = h('aside', { class: 'parent', 'aria-labelledby': 'forParents' },
      h('div', {},
        h('h2', { id: 'forParents' }, 'For parents: what your child practises'),
        h('ul', {}, GAMES.map(G => h('li', {}, h('b', {}, `${G.icon} ${G.title}: `), G.outcome))),
        h('p', { style: 'margin:10px 0 0;font-size:17px' }, 'Method: Tinker → Predict → Practise (easy → medium → hard) → Name the rule. Aligned to Australian Curriculum (v9) Year 1 Number and Algebra. Mistakes turn into hints, never red crosses.')),
      h('div', { class: 'contact' },
        h('h2', {}, 'Book a demo class'),
        h('a', { class: 'wa', href: CONTACT.wa, target: '_blank', rel: 'noopener' }, '💬 WhatsApp LearnFun'),
        h('span', {}, 'WhatsApp: ', h('a', { href: CONTACT.wa, target: '_blank', rel: 'noopener' }, CONTACT.waLabel)),
        h('span', {}, 'Phone: ', h('a', { href: `tel:${CONTACT.tel}` }, CONTACT.telLabel)),
        h('span', {}, 'Website: ', h('a', { href: CONTACT.site, target: '_blank', rel: 'noopener' }, 'learnfun.in'))));
    const s = h('section', { class: 'launch' },
      h('div', {},
        h('span', { class: 'kicker' }, 'LearnFun · Year 1 · Warm-up'),
        h('h1', {}, 'Pip’s Outback', h('span', {}, 'Maths Arcade')),
        h('p', { class: 'lead' }, 'Five musical maths games with Pip the joey. Look, build, hop, play and count your way to the stars!'),
        h('div', { class: 'name-row' }, h('label', { for: 'nm', style: 'font-weight:700' }, 'Name:'), nm),
        h('div', { class: 'btn-row', style: 'justify-content:inherit' }, play, skip, h('a', { class: 'btn btn-orange', href: 'app1-gumnut-spill/', style: 'text-decoration:none' }, '🌰 App 1: Gumnut Spill'))),
      pipBox, parent);
    this.mount(s); this.ui = {};
    Mascot.into(pipBox); Mascot.set('happy');
  },

  /* ---------- COMIC INTRO ---------- */
  showIntro() {
    const name = Store.d.name;
    const panels = [
      { sfx: 'G’DAY!', title: 'G’DAY, MATE!', art: () => h('div', { class: 'art' }, '🌅🌵🦘'), say: `G'day${name ? ' ' + name : ''}! I'm Pip, a joey kangaroo from the Outback. Want to play maths games with me?`, mood: 'celebrate' },
      { sfx: 'WHOA!', title: 'MAGIC POUCH', art: () => TenFrame({ given: 10 }).el, say: 'My pouch is a counting pocket. It holds exactly 10 gumnuts!', mood: 'wow' },
      { sfx: 'ZAP!', title: '5 ARCADE GAMES', art: () => h('div', { class: 'art' }, GAMES.map(G => G.icon).join(' ')), say: 'Win 5 arcade games and fill the sky with stars. Mistakes are okay. They help our brains grow!', mood: 'dance' }
    ];
    let i = 0;
    const ui = this.scene(); this.title('Meet Pip'); this.progress(0);
    const next = h('button', { class: 'btn btn-big btn-pink', type: 'button' }, 'Next ▶');
    const skip = h('button', { class: 'btn btn-white', type: 'button', onclick: () => this.showMap() }, 'Skip ⏭');
    ui.actions.append(skip, h('span', { class: 'grow' }), next);
    const show = () => {
      const p = panels[i];
      ui.board.innerHTML = '';
      const panel = h('div', { class: 'panel sky', style: 'flex:1;justify-content:center' }, h('span', { class: 'sfx', style: 'top:14px;left:14px' }, p.sfx), h('h2', {}, p.title), p.art());
      ui.board.append(panel);
      if (!REDUCED) panel.animate([{ transform: 'scale(.9) rotate(-2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.5,.4,1)' });
      Sound.chord([['C4', 'E4', 'G4'], ['F4', 'A4', 'C5'], ['G4', 'B4', 'D5']][i], 'kalimba', '8n');
      this.coach(p.say, 'talk').then(() => Mascot.set(p.mood, 1800));
      this.progress((i + 1) / panels.length);
      next.textContent = i === panels.length - 1 ? 'To the arcade! ▶' : 'Next ▶';
    };
    next.onclick = () => { Sound.click(); if (++i >= panels.length) { Store.d.introSeen = true; Store.save(); this.showMap(); } else show(); };
    show();
  },

  /* ---------- MAP ---------- */
  recommended() { const i = GAMES.findIndex(G => !Store.d.done[G.id]); return i < 0 ? 0 : i; },
  showMap() {
    const ui = this.scene(); this.title('Arcade Map <small>pick any game</small>');
    const doneN = GAMES.filter(G => Store.d.done[G.id]).length; this.progress(doneN / GAMES.length);
    const rec = this.recommended();
    const map = h('nav', { class: 'map', 'aria-label': 'Game map' });
    GAMES.forEach((G, i) => {
      if (i) map.append(h('span', { class: 'link' + (Store.d.done[GAMES[i - 1].id] ? ' done' : ''), 'aria-hidden': 'true' }));
      const done = !!Store.d.done[G.id];
      const st = Store.d.gameStars[G.id] || 0;
      map.append(h('button', { class: 'node' + (done ? ' done' : '') + (i === rec && doneN < GAMES.length ? ' next' : ''), type: 'button', style: `--c:${G.color}`,
        'aria-label': `${G.title}${done ? ', complete' : ''}`, onclick: () => { Sound.tap(i * 2); this.startGame(i); } },
      i === rec && !done ? h('span', { class: 'flag' }, 'NEXT UP') : null,
      h('span', { class: 'ic' }, G.icon), h('span', { class: 'nm' }, G.title), h('span', { class: 'sk' }, G.skill),
      h('span', { class: 'st' }, done ? `⭐ ${st}` : '')));
    });
    const tierSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Starting level' }, ['easy', 'medium', 'hard'].map(t => h('button', { type: 'button', 'aria-pressed': String(Store.d.startTier === t), onclick: e => {
      Store.d.startTier = t; Store.save(); $$('button', tierSeg).forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true');
      GAMES.forEach(G => { this.rounds[G.id] = this.newRound(G); }); Sound.click(); FX.toast(`Starting level: ${t}`);
    } }, t === 'easy' ? '🌱 Easy start' : t === 'medium' ? '🔥 Medium start' : '🚀 Hard start')));
    const allDone = doneN === GAMES.length;
    ui.board.append(h('div', { class: 'map-wrap' }, map,
      h('div', { class: 'map-foot' }, h('span', { class: 'stat' }, '⭐ ', Store.d.stars, ' stars'), h('span', { class: 'stat' }, '🔥 Day streak: ', Store.dayStreak()), h('span', { class: 'stat' }, '🏁 ', doneN, ' / 5 games')),
      h('div', { class: 'map-foot' }, h('span', { style: 'font-weight:700' }, 'Start level:'), tierSeg)));
    ui.actions.append(h('button', { class: 'btn btn-white', type: 'button', onclick: () => this.openJam() }, '🎹 Jam pad'), h('span', { class: 'grow' }),
      allDone ? h('button', { class: 'btn btn-big btn-pink', type: 'button', onclick: () => this.showFinish() }, '🏆 My trophy') : '',
      h('button', { class: 'btn btn-big btn-green glow', type: 'button', onclick: () => this.startGame(rec) }, `▶ ${allDone ? 'Play again' : 'Continue'}: ${GAMES[rec].title}`));
    this.coach(allDone ? 'You beat every game! Play any game again, or see your trophy.' : `Pick any game! I think ${GAMES[rec].title} is next.`, 'talk');
  },

  /* ---------- GAME FLOW ---------- */
  startGame(i, { review = null } = {}) {
    const G = GAMES[i];
    const qs = review ? this.newRound(G, review) : this.rounds[G.id];
    this.cur = { i, G, qs, qi: 0, streak: 0, earned: 0, first: 0, solvedN: 0, missed: { easy: 0, medium: 0, hard: 0 }, t0: Date.now(), review: !!review };
    if (review) this.phaseQuiz(); else this.phaseHook();
  },
  header(phase) { const G = this.cur.G; this.title(`${G.icon} ${G.title} <small>${phase}</small>`); },

  phaseHook() {
    const { G } = this.cur; const ui = this.scene(); this.header('Hook'); this.progress(0);
    const hk = G.hook;
    const panel = h('div', { class: 'panel', style: 'flex:1;justify-content:center' }, h('span', { class: 'sfx', style: 'top:12px;right:12px;transform:rotate(7deg)' }, hk.sfx), h('h2', {}, hk.title), hk.art());
    const row = h('div', { class: 'predict-row' });
    hk.predict.options.forEach(o => row.append(h('button', { class: 'opt small', type: 'button', onclick: e => {
      $$('button', row).forEach(b => { b.disabled = true; }); const ok = o.v === hk.predict.answer;
      e.currentTarget.classList.add(ok ? 'right' : 'wrong');
      if (ok) { Sound.correct(1); FX.pop('NICE!'); } else Sound.tap(3);
      this.logPredict(G, o.label, ok);
      this.coach(ok ? hk.predict.right : hk.predict.wrong, ok ? 'celebrate' : 'encourage');
      explore.classList.add('glow'); explore.disabled = false;
    } }, o.label)));
    panel.append(row);
    ui.board.append(panel);
    const explore = h('button', { class: 'btn btn-big btn-green', type: 'button', disabled: true, onclick: () => this.phaseTinker() }, 'Let’s explore ▶');
    ui.actions.append(h('button', { class: 'btn btn-white hide-focus', type: 'button', onclick: () => this.showMap() }, '🗺️ Map'), h('span', { class: 'grow' }),
      h('button', { class: 'btn btn-white', type: 'button', onclick: () => this.phaseQuiz() }, 'Skip to questions ⏭'), explore);
    this.coach(`Make a guess! ${hk.say}`, 'talk');
  },

  phaseTinker() {
    const { G } = this.cur; const ui = this.scene(); this.header('Explore'); this.progress(0.04);
    const gen = this.gen;
    const ready = h('button', { class: 'btn btn-big btn-green', type: 'button', onclick: () => this.phaseQuiz() }, 'I’m ready! ▶');
    const ctx = { local: {}, alive: () => gen === this.gen, coach: (t, m) => this.coach(t, m), ready: () => { ready.classList.add('glow'); } };
    this.ctx = ctx;
    ui.board.append(h('div', { class: 'q-head' }, h('span', { class: 'tier', style: 'background:var(--purple)' }, 'BUILD IT'), h('span', { class: 'qcount' }, 'Play and explore. No wrong answers here!')));
    const area = h('div', { class: 'q-stage' }); ui.board.append(area);
    G.tinker(area, ctx);
    ui.actions.append(h('button', { class: 'btn btn-white hide-focus', type: 'button', onclick: () => this.phaseHook() }, '◀ Back'), h('span', { class: 'grow' }), ready);
    this.coach(G.tinkerSay, 'talk');
  },

  phaseQuiz() { this.cur.qi = 0; this.cur.lastTier = null; this.renderQ(); },

  renderQ() {
    const cur = this.cur, { G } = cur, q = cur.qs[cur.qi];
    const ui = this.scene(); this.header(`Question ${cur.qi + 1} of ${cur.qs.length}`);
    this.progress(0.08 + 0.84 * (cur.qi / cur.qs.length));
    const gen = this.gen;
    cur.st = { attempts: 0, hints: 0, shown: false, solved: false, responses: [], mis: [], t0: Date.now() };
    const qp = h('div', { class: 'pills' }); Pills.render(qp, q.text);
    const qSay = () => Pills.speak(qp, q.text, q.say);
    const head = h('div', { class: 'q-head' }, h('span', { class: `tier ${q.tier}` }, TIER_NAME[q.tier]), qp,
      h('button', { class: 'btn btn-white', type: 'button', 'aria-label': 'Hear the question', onclick: qSay }, '🔊'),
      h('span', { class: 'qcount' }, `${cur.qi + 1}/${cur.qs.length}`));
    const stage = h('div', { class: 'q-stage' }), answers = h('div', { class: 'q-answers' });
    ui.board.append(head, stage, answers);
    const hintBtn = h('button', { class: 'btn btn-yellow', type: 'button', onclick: () => this.hint() }, '💡 Hint');
    const showBtn = h('button', { class: 'btn btn-white showme', type: 'button', onclick: () => this.showMe() }, '👁 Show me');
    const jam = h('button', { class: 'btn btn-purple showme', type: 'button', onclick: () => this.openJam() }, '🎹 Bonus jam');
    const next = h('button', { class: 'btn btn-big btn-green next-btn', type: 'button', onclick: () => this.nextQ() }, cur.qi + 1 < cur.qs.length ? 'Next ▶' : 'Finish ▶');
    ui.actions.append(h('button', { class: 'btn btn-white hide-focus', type: 'button', 'aria-label': 'Game map', onclick: () => this.showMap() }, '🗺️'), hintBtn, showBtn, jam, h('span', { class: 'grow' }), next);
    this.ui.q = { hintBtn, showBtn, next, jam, qp, qSay };
    const self = this;
    const ctx = this.ctx = {
      stage, answers, board: ui.board, local: {},
      alive: () => gen === self.gen,
      coach: (t, m) => self.coach(t, m),
      submit: (v, label, el) => self.submit(v, label, el),
      options(opts, cfg = {}) {
        opts.forEach(o => {
          const b = h('button', { class: cfg.cls || 'opt', type: 'button', style: cfg.style ? cfg.style(o) : null, 'aria-label': cfg.aria ? cfg.aria(o) : String(o.v) }, cfg.label ? cfg.label(o) : String(o.v));
          b.addEventListener('click', () => { cfg.onPress && cfg.onPress(o); self.submit(o.v, AN[o.v] ? AN[o.v].k : String(o.v), b); });
          answers.append(b);
        });
      }
    };
    G.render(q, ctx);
    // tier change → LEVEL UP
    if (cur.lastTier && cur.lastTier !== q.tier) { setTimeout(() => { FX.pop('LEVEL UP!', '#ff4f9a'); Sound.celebrate(); }, 250); }
    const lvl = cur.lastTier && cur.lastTier !== q.tier;
    cur.lastTier = q.tier;
    this.coach(lvl ? `Level up! Now for the ${q.tier} questions. You can do this!` : pick(['Take your time.', 'You can use a hint any time.', 'Think, then tap!', 'Let’s go!']), lvl ? 'celebrate' : 'happy', { silent: true });
    setTimeout(() => { if (ctx.alive()) qSay(); }, lvl ? 900 : 250);
  },

  submit(v, label, el) {
    const cur = this.cur, st = cur.st, q = cur.qs[cur.qi], G = cur.G, ctx = this.ctx;
    if (!st || st.solved) return true;
    st.responses.push(label ?? String(v));
    const ok = q.check ? q.check(v) : String(v) === String(q.answer);
    st.attempts++;
    if (ok) {
      st.solved = true;
      if (el) el.classList.add('right');
      $$('.opt, .q-answers .ptile, .chunk, .coin-btn', this.ui.board).forEach(b => { if (b !== el) b.disabled = true; });
      G.onCorrect && G.onCorrect(q, ctx);
      const first = st.attempts === 1 && !st.shown && st.hints === 0;
      cur.streak = first ? cur.streak + 1 : 0;
      if (first) cur.first++;
      cur.solvedN++; cur.earned++;
      Store.d.stars++; Store.save(); this.updateStars(true);
      Sound.correct(cur.streak);
      FX.pop(pick(POPS)); FX.confetti(first ? 70 : 35);
      const nm = Store.d.name ? `, ${Store.d.name}` : '';
      this.coach(`${pick(first ? PRAISE_FIRST : PRAISE_RETRY)}${nm}! ${q.explain}`, 'celebrate');
      this.ui.q.next.classList.add('show'); this.ui.q.next.focus({ preventScroll: true });
      this.ui.q.hintBtn.disabled = true; this.ui.q.showBtn.classList.remove('show');
      if (cur.streak && cur.streak % 5 === 0) { setTimeout(() => { FX.pop(`${cur.streak} IN A ROW!`, '#2ea8ff'); FX.confetti(120); }, 1000); this.ui.q.jam.classList.add('show'); }
      this.logQ(q, st);
      return true;
    }
    if (el) el.classList.add('wrong');
    cur.streak = 0;
    Sound.wrong();
    const o = q.opts && q.opts.find(x => String(x.v) === String(v));
    const far = o && o.mis === 'near' && Math.abs(v - q.answer) !== 1;
    const m = (G.misFor && G.misFor(q, v)) || (far && { msg: 'Good thinking! Not quite. Count it once more, nice and slowly.', tag: 'Counting error (more than one out)' }) || (o && (o.msg ? { msg: o.msg, tag: o.tag } : MIS[o.mis])) || { msg: 'Interesting! Let’s investigate and try again.', tag: null };
    if (m.tag) st.mis.push(m.tag);
    const gen = this.gen;
    this.coach(m.msg, 'encourage').then(() => { if (gen === this.gen && !st.solved && st.attempts === 2 && st.hints === 0) this.hint(); });
    if (st.attempts >= 2) this.ui.q.showBtn.classList.add('show');
    return false;
  },
  async hint() {
    const cur = this.cur, st = cur.st, q = cur.qs[cur.qi]; if (!st || st.solved) return;
    st.hints++;
    const txt = await cur.G.hint(q, Math.min(st.hints, 2), this.ctx);
    if (!this.ctx.alive()) return;
    this.coach(`💡 ${txt}`, 'think');
    if (st.hints >= 2) { this.ui.q.showBtn.classList.add('show'); this.ui.q.hintBtn.disabled = true; }
  },
  async showMe() {
    const cur = this.cur, st = cur.st, q = cur.qs[cur.qi]; if (!st || st.solved) return;
    st.shown = true; st.solved = true; cur.streak = 0;
    this.ui.q.showBtn.classList.remove('show'); this.ui.q.hintBtn.disabled = true;
    $$('.opt, .q-answers .ptile, .chunk', this.ui.board).forEach(b => { b.disabled = true; });
    cur.missed[q.tier]++;
    const txt = await cur.G.solve(q, this.ctx);
    if (!this.ctx.alive()) return;
    this.coach(`Here’s how: ${txt} We’ll practise one like this again!`, 'encourage');
    this.ui.q.next.classList.add('show');
    this.logQ(q, st);
  },
  nextQ() {
    const cur = this.cur; Sound.click();
    if (cur.st && !cur.st.shown && cur.st.attempts > 1) cur.missed[cur.qs[cur.qi].tier]++;
    cur.qi++;
    if (cur.qi < cur.qs.length) this.renderQ(); else if (cur.review) this.phaseDone(); else this.phaseRule();
  },

  phaseRule() {
    const { G } = this.cur; const ui = this.scene(); this.header('Name the rule'); this.progress(0.95);
    const R = G.rule;
    const defP = h('div', { class: 'pills def' }); Pills.render(defP, R.def);
    const words = h('div', { class: 'words' }, R.words.map((w, i) => h('button', { class: 'word', type: 'button', onclick: () => { Sound.tap(i + 3); Voice.say(w.w); } }, h('span', { class: 'wi' }, w.i), w.w)));
    const spellHolder = h('div');
    const spellBtn = h('button', { class: 'btn btn-blue', type: 'button', onclick: () => { spellBtn.remove(); spellHolder.append(SpellIt(R.spell)); } }, `✏️ Spell “${R.spell}”`);
    ui.board.append(h('div', { class: 'rule' },
      h('div', { style: 'display:grid;gap:12px' }, h('div', { class: 'big' }, R.big), defP, h('div', { class: 'qcount' }, R.term), words, h('div', {}, spellBtn)),
      h('div', { style: 'display:grid;place-items:center;gap:12px' }, R.example(), spellHolder)));
    ui.actions.append(h('span', { class: 'grow' }), h('button', { class: 'btn btn-big btn-green glow', type: 'button', onclick: () => this.phaseDone() }, 'Finish game ▶'));
    this.coach('You found the rule! Read it with me, then tap any word.', 'celebrate').then(() => { if (this.ui.board && defP.isConnected) Pills.speak(defP, R.def); });
    FX.pop(R.big.length > 12 ? 'RULE!' : R.big);
  },

  phaseDone() {
    const cur = this.cur, { G, i } = cur; const ui = this.scene(); this.header('Complete!'); this.progress(1);
    Store.d.done[G.id] = true; Store.d.gameStars[G.id] = (Store.d.gameStars[G.id] || 0) + cur.earned; Store.save();
    if (!cur.review) this.rounds[G.id] = this.newRound(G); // fresh variations next time
    const allDone = GAMES.every(g => Store.d.done[g.id]);
    const nextI = GAMES.findIndex((g, k) => k > i && !Store.d.done[g.id]);
    const nIdx = nextI >= 0 ? nextI : GAMES.findIndex(g => !Store.d.done[g.id]);
    const tricky = cur.missed.easy + cur.missed.medium + cur.missed.hard;
    const stars = h('div', { class: 'starrow', 'aria-label': `${cur.earned} stars` }, Array.from({ length: Math.min(cur.earned, 12) }, (_, k) => h('span', { style: `animation-delay:${k * 80}ms` }, '⭐')));
    const btns = h('div', { class: 'btn-row' });
    if (nIdx >= 0) btns.append(h('button', { class: 'btn btn-big btn-green glow', type: 'button', onclick: () => this.startGame(nIdx) }, `Next game: ${GAMES[nIdx].icon} ${GAMES[nIdx].title} ▶`));
    else btns.append(h('button', { class: 'btn btn-big btn-pink glow', type: 'button', onclick: () => this.showFinish() }, '🏆 See my trophy ▶'));
    if (tricky) btns.append(h('button', { class: 'btn btn-orange', type: 'button', onclick: () => this.startGame(i, { review: { easy: cur.missed.easy ? 1 : 0, medium: cur.missed.medium ? 1 : 0, hard: cur.missed.hard ? 2 : 0 } }) }, `🎯 Practise tricky ones`));
    btns.append(h('button', { class: 'btn btn-white', type: 'button', onclick: () => this.startGame(i) }, '🔁 New questions'),
      h('button', { class: 'btn btn-purple', type: 'button', onclick: () => this.openJam() }, '🎹 Bonus jam'),
      h('button', { class: 'btn btn-white', type: 'button', onclick: () => this.showMap() }, '🗺️ Map'));
    ui.board.append(h('div', { class: 'done-card', style: 'margin:auto' }, h('h2', {}, cur.review ? 'PRACTICE DONE!' : 'GAME CLEAR!'), stars,
      h('p', { style: 'font-size:24px;margin:0' }, `You solved ${cur.solvedN} questions, ${cur.first} on the first try!`), btns));
    Sound.celebrate(); FX.confetti(160); Mascot.set('dance', 3000);
    this.coach(`${cur.review ? 'Practice' : G.title} complete${Store.d.name ? ', ' + Store.d.name : ''}! ${allDone ? 'You beat the whole arcade!' : 'Ready for the next game?'}`, 'celebrate');
  },

  /* ---------- FINISH ---------- */
  showFinish() {
    const ui = this.scene(); this.title('🏆 Arcade Champion'); this.progress(1);
    const name = Store.d.name || 'Maths Star';
    ui.board.append(h('div', { class: 'done-card', style: 'margin:auto' },
      h('h2', {}, 'CHAMPION!'),
      h('div', { class: 'certificate' }, h('div', {}, 'This trophy goes to'), h('div', { class: 'nm' }, name),
        h('div', {}, `for beating Pip’s Outback Maths Arcade with ⭐ ${Store.d.stars} stars`),
        h('div', { style: 'margin-top:8px;font-size:17px' }, GAMES.map(G => `${G.icon} ${G.skill}`).join(' · ')),
        h('div', { style: 'margin-top:6px;font-size:15px;color:#5b5872' }, `LearnFun · ${new Date().toLocaleDateString('en-AU')}`)),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn btn-purple btn-big', type: 'button', onclick: () => this.openJam() }, '🎹 Bonus jam'),
        h('button', { class: 'btn btn-white', type: 'button', onclick: () => this.showMap() }, '🗺️ Play again'),
        h('a', { class: 'btn btn-green btn-big', href: 'app1-gumnut-spill/', style: 'text-decoration:none' }, 'Next: Gumnut Spill ▶'),
        h('a', { class: 'wa', href: CONTACT.wa, target: '_blank', rel: 'noopener' }, '💬 Parents: book classes on WhatsApp'))));
    Sound.celebrate(); FX.confetti(220); Mascot.set('dance', 4000);
    this.coach(`Hooray, ${name}! You are an Outback maths champion. You looked, built, hopped and counted. Give yourself a big kangaroo high five!`, 'celebrate');
  },

  /* ---------- Jam pad (mini reward) ---------- */
  openJam() {
    if ($('.modal-back')) return;
    const pads = [
      { n: 'SUNNY', c: '#ffd23f', ch: ['C4', 'E4', 'G4', 'B4'] }, { n: 'DREAMY', c: '#8b5cf6', ch: ['A3', 'C4', 'E4', 'G4'] }, { n: 'WARM', c: '#ff8a3d', ch: ['F3', 'A3', 'C4', 'E4'] },
      { n: 'BRIGHT', c: '#2ea8ff', ch: ['G3', 'B3', 'D4', 'A4'] }, { n: 'SPARKLE', c: '#ff4f9a', ch: ['E5', 'G5', 'C6'] }, { n: 'BOOM', c: '#22c97a', ch: null }
    ];
    const close = () => { back.remove(); document.removeEventListener('keydown', key); };
    const hit = (p, el) => { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 140); if (p.ch) { Sound.chord(p.ch, 'rhodes', '2n'); Sound.note(pick(p.ch), 'kalimba'); } else { Sound.wrong(); Sound.note('C3', 'xylo'); } Mascot.set('dance', 900); };
    const grid = h('div', { class: 'pads' }, pads.map((p, i) => { const b = h('button', { class: 'pad', type: 'button', style: `background:${p.c}`, 'aria-label': `${p.n} pad, key ${i + 1}` }, p.n, h('br'), h('small', { style: 'font-family:var(--font);font-size:16px' }, `key ${i + 1}`)); b.addEventListener('pointerdown', () => hit(p, b)); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(p, b); } }); return b; }));
    const key = e => { const k = +e.key; if (k >= 1 && k <= 6) hit(pads[k - 1], grid.children[k - 1]); if (e.key === 'Escape') close(); };
    const back = h('div', { class: 'modal-back', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Bonus jam pad', onclick: e => { if (e.target === back) close(); } },
      h('div', { class: 'modal' }, h('h2', {}, 'BONUS JAM!'), h('p', { style: 'margin:0;font-size:20px;text-align:center' }, 'Tap the pads (or keys 1–6) to make your own music. The beat keeps time!'), grid,
        h('button', { class: 'btn btn-big btn-green', type: 'button', onclick: close }, 'Back to maths ▶')));
    document.body.append(back); document.addEventListener('keydown', key);
    $('.pad', back).focus();
  },

  /* ---------- keyboard ---------- */
  onKey(e) {
    if (e.target.matches('input, textarea') || $('.modal-back') || $('.drawer')) { if (e.key === 'Escape') this.closeTeacher(); return; }
    if (this.ui.q && this.cur && this.cur.st) {
      const k = +e.key;
      if (k >= 1 && k <= 9) { const opts = $$('.q-answers .opt:not([disabled]), .q-answers .ptile:not([disabled]), .q-answers .chunk:not([disabled])', this.ui.board); if (opts[k - 1]) { opts[k - 1].click(); e.preventDefault(); } }
      if (e.key === 'Enter' && this.ui.q.next.classList.contains('show') && document.activeElement !== this.ui.q.next) { e.preventDefault(); this.nextQ(); }
    }
  },

  /* ---------- logging ---------- */
  ansLabel(q) {
    if (q.kind === 'bug') return `spot ${q.bug + 1}: ${AN[q.seq[q.bug]].k} → ${AN[q.fix].k}`;
    if (q.kind === 'unit') return names(q.answer.split(','));
    if (AN[q.answer]) return AN[q.answer].k;
    if (q.kind === 'make') return fmtMoney(q.answer);
    return String(q.answer).replace(/,/g, ' → ');
  },
  /** question text plus what was on screen, so the teacher view makes sense on its own */
  describe(q) {
    if (q.layout) return `${q.text} (${q.n} in ${q.layout === 'dice' ? 'a dice pattern' : q.layout === 'frame' ? 'a ten-frame' : 'two ten-frames'})`;
    if (q.kind === 'build') return `${q.text} (starts with ${q.g})`;
    if (q.seq && q.unit) return `${q.text} [${q.seq.map((k, i) => (i === q.blank ? '❓' : AN[k].e)).join('')}${q.kind === 'next' ? '❓' : ''}]`;
    if (q.seq && q.kind !== 'count') return `${q.text} [${q.seq.map((x, i) => (i === q.blank ? '?' : x)).join(', ')}]`;
    if (q.kind === 'compare' || q.kind === 'order') return `${q.text} (${q.coins.join(', ')})`;
    return q.text;
  },
  logQ(q, st) {
    Store.d.log.push({ ts: Date.now(), game: this.cur.G.id, tier: q.tier, q: this.describe(q), answer: this.ansLabel(q), responses: st.responses, attempts: st.attempts, hints: st.hints, shown: st.shown,
      first: st.attempts === 1 && !st.shown && st.hints === 0, ms: Date.now() - st.t0, mis: st.mis, explain: q.explain });
    Store.d.log = Store.d.log.slice(-400); Store.save();
  },
  logPredict(G, choice, ok) { Store.d.log.push({ ts: Date.now(), game: G.id, tier: 'predict', q: G.hook.say, answer: String(G.hook.predict.answer), responses: [choice], attempts: 1, hints: 0, shown: false, first: ok, ms: 0, mis: [], explain: 'Prediction (not scored)', predict: true }); Store.save(); },

  /* ---------- Teacher view ---------- */
  openTeacher(tab = 'run') {
    if ($('.drawer')) return;
    Voice.stop();
    const back = h('div', { class: 'drawer-back', onclick: () => this.closeTeacher() });
    const body = h('div', { class: 'body', role: 'tabpanel' });
    const tabs = [['run', '📋 Run-sheet'], ['report', '📊 Live report'], ['answers', '✅ Answers'], ['books', '📚 Books'], ['settings', '⚙️ Settings']];
    const tabBar = h('div', { class: 'tabs', role: 'tablist' }, tabs.map(([id, label]) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(id === tab), onclick: e => { $$('button', tabBar).forEach(b => b.setAttribute('aria-selected', 'false')); e.currentTarget.setAttribute('aria-selected', 'true'); this.teacherTab(id, body); } }, label)));
    const drawer = h('aside', { class: 'drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Teacher view' },
      h('header', {}, h('h2', {}, '🧑‍🏫 Teacher view'), h('button', { class: 'btn btn-white', type: 'button', onclick: () => window.print() }, '🖨️ Print'), h('button', { class: 'tb-btn', type: 'button', 'aria-label': 'Close teacher view', onclick: () => this.closeTeacher() }, '✖')),
      tabBar, body);
    document.body.append(back, drawer);
    this.teacherTab(tab, body);
    $('header .tb-btn', drawer).focus();
  },
  closeTeacher() { $('.drawer')?.remove(); $('.drawer-back')?.remove(); },
  teacherTab(id, body) {
    body.innerHTML = '';
    const add = (...n) => body.append(...n);
    if (id === 'run') {
      const rows = [
        ['0–4 min', 'Warm-up & sound check', 'Type the child’s name, press PLAY, watch Pip’s comic intro. Ask: “What could Pip keep in a pouch that holds 10?”', 'Comfort with the device, voice and audio levels.'],
        ['4–11 min', '👀 Flash Dots', 'Predict (messy vs neat), build 3 · 7 · 10 in the frame, then 6–8 questions.', 'Instant recognition to 5; uses “5 and …” for 6–10; “10 and …” for teens. Ask: “How did you see it so fast?”'],
        ['11–18 min', '🌰 Pouch of Ten', 'Find 3 ways to make 10, then build / choose / equation questions.', 'Counts empty spots vs. knows the fact; can explain part-part-whole.'],
        ['18–25 min', '🎵 Pattern Beats', 'Child builds ONE block, repeats it, hears it. Creative mission: child makes a pattern and you guess the block. Then questions incl. bug hunt.', 'Names the repeating unit; spots the error (early debugging).'],
        ['25–32 min', '🦘 Kangaroo Hops', 'Movement break: stand up and hop/clap by 10s. Then hop sizes 2/5/10 and questions.', 'Skip counts forwards/backwards; copes with off-decade starts (7, 17, 27).'],
        ['32–38 min', '🪙 Coin Shop', 'Line up coins by SIZE then by VALUE and listen to the music. Then shop questions.', 'Separates size from value; orders 5c → $2; makes 15c/20c.'],
        ['38–42 min', 'Recap & retrieval', 'On any “Name the rule” card, ask the child to teach the rule back in their own words. Bonus jam as a reward.', 'Vocabulary: five, ten, more, next, hop, coin.'],
        ['42–45 min', 'Parent debrief', 'Open 📊 Live report: share 2 strengths + 1 next step, suggest a book (📚 tab), and offer the class plan.', 'Parent understands the method: tinker → predict → practise → name the rule.']
      ];
      add(h('h3', { style: 'margin-top:0' }, 'Demo session run-sheet (45 min — trim to 30 by playing 3 games: Dots, Ten, Coins)'),
        h('table', {}, h('thead', {}, h('tr', {}, ['Time', 'Section', 'What to do', 'Look for'].map(t => h('th', {}, t)))), h('tbody', {}, rows.map(r => h('tr', {}, r.map((c, i) => h('td', {}, i === 0 ? h('b', {}, c) : c)))))),
        h('h3', {}, 'Facilitation tips'),
        h('ul', { class: 'runsheet' },
          h('li', {}, 'Use 🎯 Focus mode when screen-sharing: it hides the top bar so the activity fills the screen.'),
          h('li', {}, 'Confident child? Choose “Medium start” on the map (fewer easy questions, more hard ones).'),
          h('li', {}, 'Let the child tap. You ask “Why?” and “How do you know?” — do not give answers; use 💡 Hint, then 👁 Show me.'),
          h('li', {}, 'Wrong answers trigger a friendly nudge; a second wrong answer triggers a visual hint automatically.'),
          h('li', {}, 'Number keys 1–9 pick answers; Enter goes to the next question. Hold the 🧑‍🏫 button to open this panel.')));
    }
    if (id === 'report') {
      const log = Store.d.log.filter(r => !r.predict);
      const byGame = GAMES.map(G => {
        const L = log.filter(r => r.game === G.id), n = L.length;
        const first = L.filter(r => r.first).length, hints = L.reduce((s, r) => s + r.hints, 0), shown = L.filter(r => r.shown).length;
        const secs = n ? Math.round(L.reduce((s, r) => s + r.ms, 0) / n / 1000) : 0;
        const tiers = ['easy', 'medium', 'hard'].map(t => { const T = L.filter(r => r.tier === t); return T.length ? `${t}: ${T.filter(r => r.first).length}/${T.length}` : null; }).filter(Boolean).join(' · ');
        return { G, n, first, hints, shown, secs, pct: n ? Math.round((first / n) * 100) : 0, tiers };
      });
      add(h('h3', { style: 'margin-top:0' }, `Report${Store.d.name ? ' for ' + Store.d.name : ''} — ${log.length} questions answered, ⭐ ${Store.d.stars} stars`),
        h('div', { class: 'cards' }, byGame.map(g => h('div', { class: 'tcard' }, h('div', {}, `${g.G.icon} `, h('b', {}, g.G.title)),
          g.n ? [h('div', {}, `First-try: ${g.first}/${g.n} (${g.pct}%)`), h('div', { class: 'meter' }, h('i', { style: `width:${g.pct}%` })), h('div', {}, `Hints: ${g.hints} · Shown: ${g.shown} · ~${g.secs}s/q`), h('div', { style: 'font-size:14px;color:#5b5872' }, g.tiers)] : h('div', { style: 'color:#5b5872' }, 'Not played yet')))));
      const played = byGame.filter(g => g.n >= 3);
      const strengths = played.filter(g => g.pct >= 75), next = played.filter(g => g.pct < 75);
      add(h('h3', {}, 'Strengths'), h('ul', {}, strengths.length ? strengths.map(g => h('li', {}, `${g.G.title}: ${g.G.outcome}`)) : h('li', {}, played.length ? 'No game above 75% first-try yet. Growth is happening: look at the hints used and the next steps.' : 'Play at least 3 questions in a game to see strengths.')),
        h('h3', {}, 'Next steps (concepts to revisit)'), h('ul', {}, next.length ? next.map(g => h('li', {}, h('b', {}, `${g.G.title}: `), NEXT_STEPS[g.G.id])) : h('li', {}, 'Nothing flagged yet — try Medium or Hard start to stretch further.')));
      const tags = {}; log.forEach(r => r.mis.forEach(t => { tags[t] = (tags[t] || 0) + 1; }));
      const tagList = Object.entries(tags).sort((a, b) => b[1] - a[1]);
      add(h('h3', {}, 'Common mistakes & misconceptions'), h('ul', {}, tagList.length ? tagList.map(([t, c]) => h('li', {}, `${t} ×${c}`)) : h('li', {}, 'None recorded yet.')));
      const preds = Store.d.log.filter(r => r.predict);
      if (preds.length) add(h('h3', {}, 'Predictions (curiosity hooks, not scored)'), h('ul', {}, preds.map(p => h('li', {}, `${GAMES.find(G => G.id === p.game)?.title}: chose “${p.responses[0]}” — ${p.first ? 'matched' : 'explored to find out'}`))));
      add(h('h3', {}, 'Every attempt'),
        h('table', {}, h('thead', {}, h('tr', {}, ['Game', 'Level', 'Question', 'Child’s answers', 'Correct', 'Result', 'Hints', 'Time'].map(t => h('th', {}, t)))),
          h('tbody', {}, log.slice().reverse().map(r => h('tr', {}, h('td', {}, GAMES.find(G => G.id === r.game)?.icon || ''), h('td', {}, r.tier), h('td', {}, r.q), h('td', {}, r.responses.join(' → ')), h('td', {}, r.answer),
            h('td', { class: r.first ? 'ok' : 'no' }, r.shown ? 'shown' : r.first ? '✔ 1st try' : `✔ after ${r.attempts}`), h('td', {}, r.hints), h('td', {}, `${Math.round(r.ms / 1000)}s`))))),
        h('p', {}, h('button', { class: 'btn btn-white', type: 'button', onclick: () => { if (confirm('Clear all progress, stars and the report for this device?')) { Store.reset(); this.updateStars(); this.closeTeacher(); this.showLaunch(); } } }, '🗑️ Reset progress & report')));
    }
    if (id === 'answers') {
      add(h('p', { style: 'margin-top:0' }, 'The next round for each game (new variations are generated after every completed game). Worked solution for every question:'),
        h('button', { class: 'btn btn-white', type: 'button', onclick: () => { GAMES.forEach(G => { this.rounds[G.id] = this.newRound(G); }); this.teacherTab('answers', body); } }, '🔀 Generate new question sets'));
      GAMES.forEach(G => {
        const qs = this.cur && this.cur.G === G && !this.cur.review ? this.cur.qs : this.rounds[G.id];
        add(h('h3', {}, `${G.icon} ${G.title} — ${G.skill}`),
          h('table', {}, h('thead', {}, h('tr', {}, ['#', 'Level', 'Question', 'Answer', 'Solution'].map(t => h('th', {}, t)))),
            h('tbody', {}, qs.map((q, i) => h('tr', {}, h('td', {}, i + 1), h('td', {}, q.tier), h('td', {}, this.describe(q)), h('td', {}, h('b', {}, this.ansLabel(q))), h('td', {}, q.explain))))));
      });
    }
    if (id === 'books') {
      add(h('h3', { style: 'margin-top:0' }, 'Books to suggest to parents (Year 1, maths & puzzles)'),
        h('ul', { class: 'books' },
          h('li', {}, h('b', {}, 'Counting on Frank'), ' — Rod Clement (Australian). Estimation and big numbers, very funny.'),
          h('li', {}, h('b', {}, 'One Woolly Wombat'), ' — Rod Trinca & Kerry Argent (Australian). Counting with Australian animals.'),
          h('li', {}, h('b', {}, 'Let’s Count Goats!'), ' — Mem Fox & Jan Thomas. Read-aloud counting fun.'),
          h('li', {}, h('b', {}, 'Quack and Count'), ' — Keith Baker. All the ways to make 7 (part-part-whole).'),
          h('li', {}, h('b', {}, 'One Is a Snail, Ten Is a Crab'), ' — April Pulley Sayre & Jeff Sayre. Counting by feet, skip counting.'),
          h('li', {}, h('b', {}, 'Pattern Fish'), ' — Trudy Harris. Repeating patterns (AB, ABB, ABC).'),
          h('li', {}, h('b', {}, 'The Doorbell Rang'), ' — Pat Hutchins. Equal sharing.'),
          h('li', {}, h('b', {}, 'Animalia'), ' — Graeme Base (Australian). Hidden-object puzzle book.'),
          h('li', {}, h('b', {}, 'Where’s Wally?'), ' — Martin Handford. Visual search puzzles.'),
          h('li', {}, h('b', {}, 'Kumon “My Book of Mazes” / “Simple Addition”'), ' — short daily puzzle practice.')),
        h('p', {}, 'Tip for parents: pause on each page and ask “How many? How do you know? What comes next?”'));
    }
    if (id === 'settings') {
      const d = Store.d;
      const row = (label, ctrl) => h('div', { class: 'setting' }, h('label', {}, label), ctrl);
      const name = h('input', { type: 'text', value: d.name, maxlength: 20, style: 'min-height:48px;font-size:18px;padding:0 10px;border:3px solid #1c1a2e;border-radius:12px', oninput: e => { d.name = e.target.value.trim(); Store.save(); } });
      const rate = h('input', { type: 'range', min: 0.7, max: 1.1, step: 0.05, value: d.voiceRate, oninput: e => { d.voiceRate = +e.target.value; Voice.rate = d.voiceRate; Store.save(); }, onchange: () => Voice.say('This is my talking speed.') });
      const vol = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: d.musicVol, oninput: e => { d.musicVol = +e.target.value; Sound.setMusicVol(d.musicVol); Store.save(); } });
      const tog = (key, on, fn) => h('button', { class: 'btn btn-white', type: 'button', 'aria-pressed': String(d[key]), onclick: e => { d[key] = !d[key]; Store.save(); fn(d[key]); e.currentTarget.textContent = d[key] ? on[0] : on[1]; e.currentTarget.setAttribute('aria-pressed', String(d[key])); } }, d[key] ? on[0] : on[1]);
      add(row('Child’s name', name), row('Voice speed', rate), row('Music volume', vol),
        row('Background music', tog('musicOn', ['🎵 On', '🔇 Off'], v => { Sound.setMusic(v); $('#btnMusic').setAttribute('aria-pressed', v); })),
        row('Sound effects', tog('sfxOn', ['🔔 On', '🔕 Off'], v => Sound.setSfx(v))),
        row('Coach voice', tog('voiceOn', ['🗣️ On', 'Off'], v => { Voice.on = v; $('#btnVoice').setAttribute('aria-pressed', v); })),
        h('p', { style: 'color:#5b5872' }, `Audio engine: ${Sound.hasTone ? 'Tone.js' : 'basic Web Audio (Tone.js not loaded)'} · Voice: ${Voice.available ? 'Web Speech available' : 'not available in this browser'}. Everything works with sound off.`),
        h('h3', {}, 'LearnFun contact'), h('p', {}, 'WhatsApp: ', h('a', { href: CONTACT.wa, target: '_blank', rel: 'noopener' }, CONTACT.waLabel), ' · Phone: ', h('a', { href: `tel:${CONTACT.tel}` }, CONTACT.telLabel), ' · ', h('a', { href: CONTACT.site, target: '_blank', rel: 'noopener' }, 'learnfun.in')));
    }
  }
};

/* ---------- Spell-it (optional): colour-coded vowels/consonants, guided, keyboard too ---------- */
function SpellIt(word) {
  let idx = 0;
  const slots = h('div', { class: 'slots' }, word.split('').map(() => h('span', { class: 'slot' })));
  const keys = shuffle(word.split('').map((ch, i) => ({ ch, i })));
  const box = h('div', { class: 'spell', role: 'group', 'aria-label': `spell ${word}` }, h('div', { style: 'font-weight:700' }, 'Tap the letters in order (or type them)'), slots);
  const letters = h('div', { class: 'letters' }, keys.map(k => h('button', { class: `key ${'aeiou'.includes(k.ch) ? 'v' : 'c'}`, type: 'button', 'data-ch': k.ch, onclick: e => press(k.ch, e.currentTarget) }, k.ch)));
  box.append(letters, h('div', { style: 'font-size:15px;color:#5b5872' }, 'Pink = vowel (a e i o u) · Blue = consonant'));
  const glow = () => { $$('.key', letters).forEach(b => b.classList.remove('next')); const nx = $$('.key:not(.used)', letters).find(b => b.dataset.ch === word[idx]); nx && nx.classList.add('next'); };
  function press(ch, btn) {
    if (idx >= word.length) return;
    if (ch === word[idx]) {
      btn = btn || $$('.key:not(.used)', letters).find(b => b.dataset.ch === ch);
      btn && btn.classList.add('used'); slots.children[idx].textContent = ch; Sound.tap(idx + 2); Voice.say(ch); idx++;
      if (idx === word.length) { setTimeout(() => { Voice.say(`${word.split('').join(', ')}. ${word}!`); FX.pop('SPELLED!'); Sound.correct(3); }, 450); document.removeEventListener('keydown', onKey); }
      glow();
    } else { Sound.wrong(); btn && btn.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250 }); }
  }
  const onKey = e => { if (!box.isConnected) { document.removeEventListener('keydown', onKey); return; } if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase()); };
  document.addEventListener('keydown', onKey);
  glow(); Voice.say(`Let's spell ${word}.`);
  return box;
}

document.addEventListener('DOMContentLoaded', () => App.init());
