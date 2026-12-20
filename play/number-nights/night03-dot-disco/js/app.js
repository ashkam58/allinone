/* Dot Disco — screens, questions, progress. */
(function () {
  'use strict';
  const D = window.DD, A = window.DDAudio, { LABS, slider, pairPicker, el, btn, nextBtn } = window.DDLabs, { Floor, shapeLayout, INK } = window.DDFloor;
  const $ = s => document.querySelector(s), app = $('#app'), KEY = 'nn-night03', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const floor = new Floor(); window.DDfloor = floor;

  /* ---------- saved progress ---------- */
  const blank = () => ({ stars: 0, tracks: {}, rounds: { easy: 1, medium: 1, hard: 1 }, done: { easy: 0, medium: 0, hard: 0, boss: 0 }, log: [], encore: [], words: {}, film: false, best: 0 });
  let st = blank(); try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* storage blocked: play on without saving */ } $('#stars').textContent = '★ ' + st.stars; $('#stars').setAttribute('aria-label', st.stars + ' stars'); };
  let streak = 0;

  /* ---------- small helpers ---------- */
  const fmt = md => md.split('**').map((seg, i) => { const h = seg.split(/(\s+)/).map(w => w.trim() ? `<span class="w">${w}</span>` : w).join(''); return i % 2 ? `<b>${h}</b>` : h; }).join('');
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>';
  const WA = 'https://wa.me/918002416363';
  app.addEventListener('click', e => { const w = e.target.closest('.w'); if (!w) return; w.classList.add('lit'); setTimeout(() => w.classList.remove('lit'), 700); A.tap(w.textContent.length); A.speak(w.textContent.replace(/[.,!?:;"]+$/g, ''), true); });
  addEventListener('pointerdown', () => A.start(), { once: true }); addEventListener('keydown', () => A.start(), { once: true });
  floor.onTick = (kind, i, v) => { if (kind === 'count') A.tick(i, v); else if (kind === 'stomp') A.stomp(i, v); else if (kind === 'take') v ? A.note(10 - i) : A.note(i % 12, .4); else A.tap(i); };

  function setColor(c) {
    if (document.body.dataset.c === c) return; document.body.dataset.c = c; const w = $('.wipe');
    const put = () => { document.body.style.setProperty('--bg', c); w.style.visibility = 'hidden'; };
    if (still || !w.animate || document.hidden) return put();
    w.style.background = c; w.style.visibility = 'visible'; w.style.zIndex = 0; w.animate([{ clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(120% at 50% 60%)' }], { duration: 520, easing: 'cubic-bezier(.6,0,.2,1)' }).onfinish = put; setTimeout(put, 700);
  }
  const enter = sel => { if (window.gsap && !still && !document.hidden) window.gsap.from(sel, { y: 34, scale: .94, duration: .5, stagger: .06, ease: 'back.out(1.8)', clearProps: 'transform' }); };
  const progress = p => { $('#prog i').style.width = p + '%'; $('#prog').setAttribute('aria-valuenow', Math.round(p)); };
  const view = (name, title, color) => { document.body.dataset.view = name; $('#barTitle').textContent = title || 'Dot Disco'; A.hush(); floor.stop(); floor.onLamp = null; floor.off = null; if (color) setColor(color); app.innerHTML = ''; app.scrollTop = 0; };

  /* the standard activity screen: dance floor + Nox + controls */
  function scene(badge) {
    const root = el(`<section class="scene"><div class="floor"></div><div class="side"><div class="say"><div class="bubble"><span class="badge"></span><p class="prompt"></p><button class="hear" aria-label="Hear it again" title="Hear it again">${PLAY}</button></div></div><div class="play"></div><div class="fb" role="status" hidden></div><div class="acts"></div></div></section>`);
    const q = s => root.querySelector(s), nox = window.DDBat.make(), fb = q('.fb'); let text = ''; q('.say').prepend(nox); q('.badge').textContent = badge || ''; q('.badge').hidden = !badge;
    const speak = () => { nox.mood('talk'); A.speak(text, false, () => { if (nox.dataset.mood === 'talk') nox.mood('happy'); }); };
    const x = {
      root, nox, play: q('.play'), acts: q('.acts'), floorBox: q('.floor'),
      prompt(md, quiet) { text = md; q('.prompt').innerHTML = fmt(md); if (!quiet) speak(); },
      badge(t) { q('.badge').textContent = t; },
      tell(kind, msg) { fb.hidden = !msg; fb.className = 'fb ' + (kind || ''); fb.innerHTML = msg ? fmt(msg) : ''; if (msg) { A.speak(msg); if (kind !== 'good' && innerWidth < 900) fb.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); } },
      pow(t) { const p = el(`<div class="pow" aria-hidden="true"></div>`); p.textContent = t; x.floorBox.append(p); setTimeout(() => p.remove(), 1100); },
      mood: nox.mood, clear() { x.play.innerHTML = ''; x.acts.innerHTML = ''; x.tell(); }
    };
    q('.hear').onclick = () => { nox.mood('talk'); A.speak(text, true, () => nox.mood('happy')); };
    app.innerHTML = ''; app.append(root); app.scrollTop = 0; floor.mount(x.floorBox); return x;
  }

  /* ---------- routes ---------- */
  const go = r => { if (location.hash.slice(1) === r) render(); else location.hash = r; };
  function render() {
    const [name, arg] = (location.hash.slice(1) || 'start').split('/'); if (document.querySelector('dialog[open]')) document.querySelectorAll('dialog[open]').forEach(d => d.close());
    (({ start, film, where, map, track, level, boss, encore, poster, words, done })[name] || start)(arg);
  }
  addEventListener('hashchange', render);

  /* ---------- start ---------- */
  let hero;
  function start() {
    view('start', '', '#FFD02E');
    const begun = st.film, next = D.TRACKS.find(t => !(st.tracks[t.id] || {}).done);
    const root = el(`<div><section class="floor hero"><div class="hero-in"><p class="night">Number Nights · Night 3</p><h1>Dot<br>Disco</h1><p class="lead">Some numbers love groups. Some only dance in one big ring. Find out why!</p><div class="row cta"></div></div></section>
      <section class="parents"><div class="parents-in"><h2>For parents and teachers</h2>
      <div class="two"><div><h3>What your child will learn</h3><ul><li>Find factors and remainders with confidence</li><li>Explain why dividing by zero has no answer</li><li>Recognise prime numbers, and catch numbers that only look prime</li><li>Use a sieve, and break numbers into primes</li><li>Tell the difference between “we checked” and “we proved”</li></ul></div>
      <div><h3>How it teaches</h3><p>Children move things first, guess what will happen, and only then meet the rule. Wrong answers get a helpful nudge and as many tries as they need. It suits Grades 4–8, about ages 9 to 13.</p><p style="margin-top:12px">There are 30 questions in the tracks, 38 in each practice round, and a 10-question boss. Every practice round has new numbers.</p></div></div>
      <div class="two"><div><h3>See how they are doing</h3><p>The teacher page shows every answer, hints used, common mistakes and full solutions.</p><a href="teacher.html">Open the teacher page</a></div>
      <div><h3>Learn live with LearnFun</h3><p>WhatsApp: <a href="${WA}" target="_blank" rel="noopener">+91 80024 16363</a><br>Phone: <a href="tel:+918839694312">+91 88396 94312</a><br>Website: <a href="https://learnfun.in" target="_blank" rel="noopener">learnfun.in</a></p><a class="btn go" style="margin-top:10px" href="${WA}?text=${encodeURIComponent('Hi LearnFun! I would like to book a demo class.')}" target="_blank" rel="noopener">Book a demo class</a></div></div></div></section></div>`);
    const cta = root.querySelector('.cta');
    cta.append(btn(begun ? (next ? 'Keep dancing' : 'Practise') : 'Start the night', 'go big', () => { A.start(); go(!begun ? 'film' : next ? 'track/' + next.id : 'level/easy'); }));
    if (begun) cta.append(btn('Track list', 'ghost', () => go('map')));
    app.append(root); const box = root.querySelector('.hero'), nox = window.DDBat.make(); nox.mood('dance'); box.append(nox); floor.off = innerWidth > 899 ? { x: .17, y: -.06, s: .84 } : { x: 0, y: -.2, s: .9 }; floor.mount(box);
    const show = [12, 13, 15, 17, 18, 24, 7, 30, 36, 11, 60]; let i = 0; floor.run({ c: 'shape', n: show[0] });
    clearInterval(hero); hero = setInterval(() => { if (!box.isConnected) return clearInterval(hero); floor.run({ c: 'shape', n: show[++i % show.length] }); }, 2600);
  }

  /* ---------- opening film: ends on a question ---------- */
  function film() {
    view('film', '', '#FFD02E');
    const root = el(`<section class="film"><div class="floor"></div><div class="cap"><div class="bubble"><p class="prompt" aria-live="polite"></p><div class="row"></div></div></div></section>`), p = root.querySelector('.prompt'), nox = window.DDBat.make(); root.querySelector('.cap').prepend(nox);
    app.append(root); floor.off = { x: 0, y: -.08, s: .8 }; floor.mount(root.querySelector('.floor'));
    const alive = () => root.isConnected, pause = ms => new Promise(r => setTimeout(r, ms));
    const shots = [
      ['I\'m **Nox**, the DJ. Welcome to the **Dot Disco**!', () => floor.run({ c: 'swarm', n: 12 }), 'dance'],
      ['Here come **12** dancers. 3 groups? Easy! 4 groups? Easy!', async k => { floor.run({ c: 'split', n: 12, count: 3 }); await pause(2000); if (k()) floor.run({ c: 'split', n: 12, count: 4 }); }, 'wow'],
      ['Then **13** walked in. 2 groups? 3? 4? Somebody is **always** left over.', async k => { for (let g = 2; g < 6 && k(); g++) { floor.run({ c: 'split', n: 13, count: g }); A.soft(); await pause(1500); } }, 'think'],
      ['13 only fits in **one big ring**. What is so strange about 13?', () => { floor.run({ c: 'shape', n: 13 }); A.win(); }, 'think']
    ];
    let i = -1; const row = root.querySelector('.row');
    const step = () => { i++; const [t, f, m] = shots[i], me = i; p.innerHTML = fmt(t); nox.mood(m); A.speak(t); f(() => alive() && i === me); row.innerHTML = ''; if (i < shots.length - 1) row.append(btn('Skip', 'lite', end), btn('Next', 'go', step)); else row.append(btn('Let\'s find out', 'go big', end)); row.lastChild.focus({ preventScroll: true }); };
    const end = () => { st.film = true; save(); go('where'); }; step();
  }

  /* ---------- where to begin ---------- */
  function where() {
    view('where', 'Choose your start', '#FFD02E'); progress(0);
    const root = el('<section class="page choose"><h1>Where do you want to start?</h1><div class="tracks"></div><p class="lead">You can change this any time from the track list.</p></section>'), g = root.querySelector('.tracks');
    g.append(card('#FFD02E', 8, 'From the beginning', 'Split crews into groups.', '', () => go('track/split')), card('#2BD4C4', 13, 'I know factors', 'Jump to prime numbers.', '', () => go('track/prime')), card('#FF8673', 30, 'Challenge me', 'Go straight to hard questions.', '', () => go('level/hard')));
    app.append(root); enter('.tr');
  }
  function card(color, n, title, sub, tag, fn) {
    const b = el(`<button class="tr" style="--c:${color}"><canvas width="208" height="208" aria-hidden="true"></canvas><div><strong></strong><span></span>${tag ? `<em>${tag}</em>` : ''}</div></button>`);
    b.querySelector('strong').textContent = title; b.querySelector('span').textContent = sub; b.onclick = () => { A.note(n % 10); fn(); }; mini(b.querySelector('canvas'), n); return b;
  }
  function mini(cv, n) { const g = cv.getContext('2d'), L = shapeLayout(n), s = 88 / L.R; g.translate(104, 104); L.pts.forEach(p => { g.beginPath(); g.arc(p.x * s, p.y * s, s * .88, 0, 7); g.fillStyle = p.c; g.fill(); g.lineWidth = Math.max(1, s * .16); g.strokeStyle = INK; g.stroke(); }); }

  /* ---------- track list ---------- */
  function map() {
    view('map', 'Track list', '#FFD02E');
    const next = D.TRACKS.find(t => !(st.tracks[t.id] || {}).done), root = el('<section class="page"><h1>Track list</h1><div class="tracks a"></div><h2 style="font-size:2.2rem">Practice</h2><div class="tracks b"></div><h2 style="font-size:2.2rem">Make and spell</h2><div class="tracks c"></div></section>');
    const [a, b, c] = ['.a', '.b', '.c'].map(s => root.querySelector(s)), pic = [12, 1, 13, 49, 10, 21];
    D.TRACKS.forEach((t, i) => { const s = st.tracks[t.id] || {}, k = card(t.color, pic[i], `${i + 1}. ${t.name}`, t.idea, s.done ? '★ Done' : s.step ? 'Keep going' : next === t ? 'Start here' : '', () => go('track/' + t.id)); if (t === next) k.classList.add('next'); a.append(k); });
    const R = l => `Round ${st.rounds[l]}` + (st.done[l] ? ` · ${st.done[l]} done` : '');
    b.append(card(LV.easy.color, 8, 'Easy', '12 questions', R('easy'), () => go('level/easy')), card(LV.medium.color, 30, 'Medium', '13 questions', R('medium'), () => go('level/medium')), card(LV.hard.color, 42, 'Hard', '13 questions', R('hard'), () => go('level/hard')), card(LV.boss.color, 97, 'Boss', '10 tricky questions', st.done.boss ? '★ Beaten' : '', () => go('boss')));
    if (st.encore.length) b.append(card('#FFFDF6', 25, 'Encore', 'Another go at the tricky ones', `${Math.min(8, st.encore.length)} waiting`, () => go('encore')));
    c.append(card('#FFFDF6', 72, 'Poster studio', 'Turn a number into art', '', () => go('poster')), card('#FFFDF6', 6, 'Word booth', 'Hear and spell 6 maths words', `${Object.keys(st.words).length} of 6`, () => go('words')));
    app.append(root); enter('.tr');
  }

  /* ---------- a track: tinker → predict → name the rule → 5 questions ---------- */
  function track(id) {
    const ti = D.TRACKS.findIndex(t => t.id === id), t = D.TRACKS[ti]; if (!t) return go('map');
    view('track', `${ti + 1}. ${t.name}`, t.color);
    const s = st.tracks[id] = st.tracks[id] || { step: 0, visit: 1 }; if (s.step >= 8) { s.step = 0; s.visit = (s.visit || 1) + 1; }
    const at = k => { s.step = k; save(); progress(k / 8 * 100); floor.onLamp = null; };
    const steps = { 0: lab, 1: predict, 2: rule };
    function lab() { at(0); const x = scene('Try it'); LABS[id](x, floor, predict); }
    function predict() {
      at(1); if (t.predict.game) return ringGame(t.predict.numbers, rule);
      const p = t.predict, x = scene('What do you think?'); x.prompt(p.prompt); floor.run(p.view); const o = el('<div class="opts"></div>');
      p.options.forEach(v => o.append(btn(v, '', b => { o.querySelectorAll('button').forEach(z => { z.disabled = z !== b; }); const ok = v === p.answer; b.classList.add(ok ? 'yes' : 'x'); floor.run(p.reveal); x.mood(ok ? 'wow' : 'think', 1400); ok ? A.good(2) : A.tap(1); x.tell(ok ? 'good' : 'tip', ok ? p.yes : p.no); if (ok) x.pow('YES!'); nextBtn(x, 'Show me the rule', rule); }))); x.play.append(o);
    }
    function rule() {
      at(2); const r = t.rule, x = scene('The rule'); x.root.classList.add('read'); x.prompt(r.title, true); const ol = el('<ol class="steps"></ol>'); x.play.append(ol); let i = 0; const b = btn('Next step', 'go big', () => step()); x.acts.append(b);
      const step = () => { ol.querySelectorAll('.now').forEach(l => l.classList.remove('now')); const l = el(`<li class="now"><span>${fmt(r.steps[i].t)}</span></li>`); ol.append(l); floor.run(r.steps[i].do); A.note(4 + i); x.mood('talk'); A.speak(r.steps[i].t, false, () => x.mood('happy')); if (window.gsap && !still && !document.hidden) window.gsap.from(l, { x: 40, duration: .4, ease: 'back.out(2)', clearProps: 'transform' }); i++; l.scrollIntoView({ block: 'nearest' }); if (i === r.steps.length) { b.textContent = 'Now I\'ll try'; b.onclick = () => quiz(0); } }; step();
    }
    function quiz(k) {
      const qs = D.trackSet(id, s.visit), tag = ['Let\'s do it together', 'With hints', 'With hints', 'On your own', 'On your own'];
      const one = i => { at(3 + i); if (i >= 5) return finish(); ask(qs[i], { where: 'track:' + id, badge: `${tag[i]} · ${i + 1} of 5`, coach: i === 0 }, () => one(i + 1)); }; one(k);
    }
    function finish() {
      const first = !s.done; s.done = true; s.step = 8; if (first) st.stars += 10; save(); const nx = D.TRACKS[ti + 1];
      const x = scene('Track complete'); x.prompt(t.found); x.mood('wow', 1600); floor.run({ c: 'shape', n: [12, 18, 13, 47, 28, 60][ti] }).then(() => floor.cheer()); x.pow('TRACK DONE!'); A.win();
      x.play.append(el(`<p class="ans">★ ${st.stars} stars${first ? ' (+10)' : ''}</p>`)); nextBtn(x, nx ? `Next: ${nx.name}` : 'On to practice', () => go(nx ? 'track/' + nx.id : 'level/easy')); x.acts.append(btn('Track list', 'lite', () => go('map')));
    }
    const k = s.step || 0; (steps[k] || (() => quiz(k - 3)))();
  }
  /* guess first, then the dots show the truth */
  function ringGame(nums, next) {
    const x = scene('What do you think?'), o = el('<div class="opts nums" style="grid-template-columns:repeat(3,1fr)"></div>'), N = ['One ring', 'Groups', 'Neither']; let i = 0; x.play.append(o);
    const ask = () => {
      const n = nums[i]; x.tell(); x.acts.innerHTML = ''; o.innerHTML = ''; x.badge(`Guess ${i + 1} of ${nums.length}`); x.prompt(`How will **${n}** dance?`); floor.run({ c: 'big', t: String(n) });
      N.forEach(v => o.append(btn(v, '', b => {
        o.querySelectorAll('button').forEach(z => { z.disabled = z !== b; }); const truth = n === 1 ? N[2] : D.isPrime(n) ? N[0] : N[1], ok = v === truth, f = D.primeFactors(n), p = f[f.length - 1]; b.classList.add(ok ? 'yes' : 'x');
        floor.run({ c: 'shape', n }); ok ? A.good(i) : A.soft(); x.mood(ok ? 'wow' : 'think', 1200); if (ok) x.pow('YES!');
        const why = n === 1 ? 'One dancer can\'t make a ring or groups. 1 is in a club of its own!' : n === 2 ? '2 makes the smallest ring, and it is the only even one!' : truth === N[0] ? `${n} only fits in one ring.` : `${n} makes ${p} groups of ${n / p}. Odd numbers can break too!`;
        x.tell(ok ? 'good' : 'tip', why); i++; nextBtn(x, i < nums.length ? 'Next number' : 'Show me the rule', i < nums.length ? ask : next);
      })));
    }; ask();
  }

  /* ---------- one question ---------- */
  function ask(q, ctx, next) {
    const x = scene(ctx.badge), t0 = Date.now(); let tries = 0, hints = 0, over = false, value = null; const given = [], tags = [];
    x.prompt(q.prompt); floor.run(q.view);
    const check = btn('Check', 'go', () => submit(value)); check.disabled = true; const ready = v => { value = v; check.disabled = v === null; };
    const hint = btn('Hint', 'lite', giveHint);

    if (q.kind === 'choice') {
      const o = el(`<div class="opts ${q.options.every(v => String(v).length < 5) ? 'nums' : ''}"></div>`); q.options.forEach(v => { const b = btn('', '', () => { if (over) return; if (v !== q.answer) { b.classList.add('out'); b.disabled = true; } submit(v); }); b.textContent = v; o.append(b); }); x.play.append(o); if (q.options.length === 3) o.style.gridTemplateColumns = 'repeat(3,1fr)';
    } else if (q.kind === 'multi') {
      const on = new Set(), o = el('<div class="opts nums"></div>'); q.options.forEach((v, i) => { const b = btn(v, '', () => { on.has(v) ? on.delete(v) : on.add(v); b.setAttribute('aria-pressed', on.has(v)); A.note(3 + i, .5); ready(on.size ? [...on] : null); }); b.setAttribute('aria-pressed', 'false'); o.append(b); }); x.play.append(o);
    } else if (q.kind === 'pad') {
      let s = ''; const box = el('<div class="padbox"><output aria-label="Your answer">?</output></div>'), out = box.firstChild, put = k => { if (over) return; s = k === 'x' ? s.slice(0, -1) : (s + k).replace(/^0+(?=\d)/, '').slice(0, 4); out.textContent = s || '?'; A.tap(k === 'x' ? 0 : +k); ready(s === '' ? null : +s); };
      const del = btn('⌫', '', () => put('x')); del.setAttribute('aria-label', 'Delete'); box.append(del); [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(k => box.append(btn(k, '', () => put(k)))); x.play.append(box); x.key = e => { if (/^\d$/.test(e.key)) put(e.key); else if (e.key === 'Backspace') put('x'); else if (e.key === 'Enter' && value !== null && !e.target.closest('button')) submit(value); }; x.resetPad = () => { s = ''; out.textContent = '?'; ready(null); };
    } else if (q.kind === 'pair') {
      x.play.append(pairPicker(x, floor, { options: q.options, count: q.count, target: q.target, onChange: v => ready(v.length === q.count ? v : null) }));
    } else if (q.kind === 'smash') {
      let rem = q.n; const used = [], line = el(`<div class="smash" aria-live="polite">${q.n}</div>`), shelf = el('<div class="shelf" role="group" aria-label="Divide by a prime"></div>');
      q.options.forEach(p => shelf.append(btn('÷ ' + p, '', () => {
        if (over) return; if (rem % p) { submit({ rem, p }, true); return; }
        rem /= p; used.push(p); if (D.isPrime(rem)) { used.push(rem); rem = 1; } x.tell(); A.note(2 + used.length * 2); x.pow(rem === 1 ? 'BOOM!' : 'SMASH!'); floor.burst(floor.W / 2, floor.H / 2, 26, 300);
        line.innerHTML = used.map(u => `<i>${u}</i>`).join(' × ') + (rem > 1 ? ' × ' + rem : ''); if (rem === 1) submit(used.slice()); else if (rem <= 120) floor.run({ c: 'shape', n: rem });
      }))); x.play.append(line, shelf);
    }
    x.acts.append(hint); if (!['choice', 'smash'].includes(q.kind)) x.acts.append(check);
    if (x.key) { const h = e => { if (!x.root.isConnected) return removeEventListener('keydown', h); if (!document.querySelector('dialog[open]') && !over) x.key(e); }; addEventListener('keydown', h); }
    if (ctx.coach) { hints = 0; x.tell('tip', q.hints[0]); }

    function giveHint() {
      if (over) return; hints++;
      const i = ctx.coach ? hints : hints - 1;
      if (i === 0) { x.tell('tip', q.hints[0]); hint.textContent = 'Another hint'; } else if (i === 1) { x.tell('tip', q.hints[1]); floor.run(q.show); hint.textContent = 'See it solved'; } else return solve(false);
      x.mood('think', 1500); A.note(2, .5);
    }
    function submit(v, part) {
      if (over || v === null) return; given.push(part ? `${v.rem} ÷ ${v.p}` : Array.isArray(v) ? v.join(q.kind === 'pair' ? ' + ' : q.kind === 'smash' ? ' × ' : ', ') : String(v));
      if (!part && D.judge(q, v)) return solve(true, v);
      tries++; streak = 0; const [msg, tag] = q.why(v); if (tag) tags.push(tag); A.soft(); x.mood('think', 1500); x.tell('try', msg);
      if (tries >= 2 && hints === 0) hint.classList.add('yes'); if (x.resetPad) x.resetPad();
    }
    function solve(ok, v) {
      over = true; const first = ok && !tries, clean = first && !hints; if (ok) { streak = first ? streak + 1 : 0; st.best = Math.max(st.best, streak); st.stars += clean ? 3 : 1; } else streak = 0;
      const boss = q.id.startsWith('boss-');
      st.log.push({ t: Date.now(), w: ctx.where, id: q.id, seed: q.seed, s: q.skill, l: q.level, p: D.plain(q.prompt), a: D.answerText(q), g: given, ok: first, h: hints, seen: !ok, sec: Math.min(600, Math.round((Date.now() - t0) / 1000)), tags }); if (st.log.length > 600) st.log = st.log.slice(-600);
      if (ctx.where === 'encore') { if (clean) st.encore = st.encore.filter(e => e !== q.id); } else if (!clean && !st.encore.includes(q.id)) st.encore.push(q.id); save();
      const ans = q.kind === 'pair' && ok ? v.join(' + ') + ' = ' + q.target : q.kind === 'smash' ? `${q.n} = ${D.answerText(q)}` : D.answerText(q);
      x.clear(); x.root.classList.add('read'); x.play.append(el(`<p class="ans"></p>`), el(`<ol class="steps">${q.steps.map(s => `<li><span>${fmt(s)}</span></li>`).join('')}</ol>`)); x.play.firstChild.textContent = ans;
      if (q.end) floor.run(q.end); else if (ok) floor.run({ c: 'rings', a: v }); else if (q.kind === 'pair') floor.run({ c: 'rings', a: q.answer });
      if (ok) { A.good(streak); x.mood('wow', 1400); floor.cheer(); x.pow(streak >= 5 && streak % 5 === 0 ? `${streak} IN A ROW!` : clean ? ['YES!', 'BOOM!', 'PERFECT!', 'ZAP!'][st.log.length % 4] : 'GOT IT!'); x.badge(clean ? '★ +3 stars' : '★ +1 star'); } else x.badge('Here is how it works');
      nextBtn(x, ctx.last ? 'Finish' : 'Next', next); if (ok && streak && streak % 5 === 0) x.acts.append(btn('♪ Jam break', 'lite', jam));
      ctx.result && ctx.result(clean, boss);
    }
  }

  /* ---------- practice rounds, boss, encore ---------- */
  const LV = { easy: { color: '#A6E84F', next: 'medium' }, medium: { color: '#62C6FF', next: 'hard' }, hard: { color: '#FF8673', next: 'boss' }, boss: { color: '#FF8FB2' } };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function run(qs, where, name, onEnd) { let clean = 0; const miss = new Set(); const one = i => { progress(i / qs.length * 100); if (i >= qs.length) return onEnd(clean, [...miss]); ask(qs[i], { where, badge: `${name} · ${i + 1} of ${qs.length}`, last: i === qs.length - 1, result: c => c ? clean++ : miss.add(qs[i].skill) }, () => one(i + 1)); }; one(0); }
  function result({ title, clean, total, miss, buttons }) {
    view('result', 'Results'); progress(100); A.win();
    const root = el(`<section class="page"><h1></h1><div class="score"><div><b>${clean}/${total}</b>right first time, no hints</div><div><b>★ ${st.stars}</b>stars in total</div></div><div class="m"></div><div class="row"></div></section>`); root.querySelector('h1').textContent = title;
    root.querySelector('.m').innerHTML = miss.length ? `<p class="lead">Good to practise next:</p><ul class="plain">${miss.map(m => `<li>${D.SKILLS[m]}</li>`).join('')}</ul>` : '<p class="lead">Nothing tripped you up. Try something harder!</p>';
    buttons.forEach(([t, r, c]) => root.querySelector('.row').append(btn(t, c, () => go(r)))); app.append(root); enter('.score div,.row .btn');
  }
  function level(l) {
    if (!D.LEVELS.includes(l)) return go('map'); const r = st.rounds[l]; view('level', `${cap(l)} · Round ${r}`, LV[l].color); const qs = D.levelSet(l, r);
    run(qs, `${l}:${r}`, cap(l), (clean, miss) => { st.done[l]++; st.rounds[l]++; st.stars += 10; save(); result({ title: `${cap(l)} round ${r} done!`, clean, total: qs.length, miss, buttons: [[LV[l].next === 'boss' ? 'Face the boss' : `Next: ${cap(LV[l].next)}`, LV[l].next === 'boss' ? 'boss' : 'level/' + LV[l].next, 'go big'], ['New round, new numbers', 'level/' + l, ''], ...(st.encore.length ? [['Encore: fix the tricky ones', 'encore', '']] : []), ['Track list', 'map', 'lite']] }); });
  }
  function boss() { view('boss', 'Boss', LV.boss.color); run(D.BOSS, 'boss', 'Boss', (clean, miss) => { st.done.boss++; st.stars += 25; save(); result({ title: 'You beat the boss!', clean, total: 10, miss, buttons: [['Make a number poster', 'poster', 'go big'], ['Finish the night', 'done', ''], ['Track list', 'map', 'lite']] }); }); }
  function encore() {
    if (!st.encore.length) return go('map'); view('encore', 'Encore', '#BDA3FF'); const ids = st.encore.slice(0, 8), seed = 'encore-' + Date.now(), qs = ids.map(i => D.make(i, seed)).filter(Boolean);
    run(qs, 'encore', 'Encore', (clean, miss) => result({ title: 'Encore finished!', clean, total: qs.length, miss, buttons: [...(st.encore.length ? [['More encore', 'encore', 'go big']] : [['Track list', 'map', 'go big']]), ['Hard questions', 'level/hard', '']] }));
  }
  function done() {
    view('done', 'Night 3', '#FFD02E'); progress(100); A.win(); const t = D.TRACKS.filter(k => (st.tracks[k.id] || {}).done).length;
    const root = el(`<section class="page"><h1>Good night, dot dancer!</h1><div class="score"><div><b>★ ${st.stars}</b>stars</div><div><b>${t}/6</b>tracks</div><div><b>${st.log.length}</b>questions tried</div><div><b>${st.best}</b>best streak</div></div><p class="lead">Try this in bed: is 2 × 3 × 5 + 1 prime? What about 2 × 3 × 5 × 7 × 11 × 13 + 1?</p><div class="row"></div></section>`); root.querySelector('.row').append(btn('Track list', 'go big', () => go('map')), btn('New hard round', '', () => go('level/hard'))); app.append(root); enter('.score div');
  }

  /* ---------- poster studio ---------- */
  const INKS = [['#FFD02E', ['#FF5C8F', '#140C2E', '#3568E0', '#FFFDF6']], ['#FF8673', ['#FFFDF6', '#140C2E', '#FFD02E', '#2BD4C4']], ['#2BD4C4', ['#FF5C8F', '#FFFDF6', '#140C2E', '#FFD02E']], ['#1D1442', ['#FFD02E', '#FF5C8F', '#2BD4C4', '#A6E84F', '#62C6FF', '#FF9040']]];
  function drawPoster(cv, o) {
    const g = cv.getContext('2d'), W = cv.width = 900, H = cv.height = 1200, [bg, cs] = INKS[o.ink], dark = o.ink === 3, fg = dark ? '#FFFDF6' : INK, L = shapeLayout(o.n), s = 370 / L.R, f = D.primeFactors(o.n), prime = f.length === 1;
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.globalAlpha = .1; for (let y = 0; y < H; y += 20) for (let x = (y / 20 % 2) * 10; x < W; x += 20) { const r = 6 * Math.max(0, y / H - .45); if (r > .3) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } g.globalAlpha = 1;
    L.pts.forEach((p, i) => { const x = W / 2 + p.x * s, y = 450 + p.y * s, c = cs[(prime || o.n === 1 ? 0 : p.g) % cs.length]; g.beginPath(); g.arc(x + s * .14, y + s * .2, s * .86, 0, 7); g.fillStyle = dark ? '#0B0620' : INK; g.fill(); g.beginPath(); g.arc(x, y, s * .86, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = Math.max(2, s * .13); g.strokeStyle = dark ? '#0B0620' : INK; g.stroke(); if (o.style === 'Vinyl') { g.beginPath(); g.arc(x, y, s * .5, 0, 7); g.moveTo(x + s * .16, y); g.arc(x, y, s * .16, 0, 7); g.stroke(); } if (o.style === 'Faces' && s > 9) { const e = c === INK ? '#FFFDF6' : INK; g.fillStyle = e; g.strokeStyle = e; g.lineWidth = s * .09; [-1, 1].forEach(k => { g.beginPath(); g.ellipse(x + k * s * .27, y - s * .05, s * .09, s * .15, 0, 0, 7); g.fill(); }); g.beginPath(); g.arc(x, y + s * .14, s * .22, .4, 2.74); g.stroke(); } });
    g.fillStyle = fg; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.font = '250px "Bagel Fat One",sans-serif'; g.fillText(o.n, 50, 1130); const nw = g.measureText(o.n).width; const label = o.n === 1 ? 'neither!' : prime ? 'prime!' : f.join(' × '); let px = 64; do { g.font = `${px}px "Bagel Fat One",sans-serif`; px -= 2; } while (g.measureText(label).width > W - nw - 140 && px > 18); g.fillText(label, 50 + nw + 34, 1070); g.font = '700 26px Lexend,sans-serif'; g.fillText('Dot Disco · learnfun.in', 50 + nw + 36, 1124);
  }
  function poster() {
    view('poster', 'Poster studio', '#BDA3FF'); progress(0); const x = scene('Make something'), cv = el('<canvas class="sheet" role="img"></canvas>'), o = { n: 60, ink: 0, style: 'Faces' }; x.floorBox.classList.add('poster'); floor.run({ c: 'big', t: ' ' }); x.floorBox.append(cv); x.prompt('Turn a number into a poster! Which number makes the **best pattern**?');
    const draw = () => { drawPoster(cv, o); cv.setAttribute('aria-label', `Poster of the number ${o.n}`); lab.textContent = `Number: ${o.n}`; }, lab = el('<span class="lab line"></span>');
    const sw = el('<div class="swatches" role="group" aria-label="Colours"></div>'), sty = el('<div class="acts" role="group" aria-label="Dot style"></div>'), press = (box, b) => box.querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z === b));
    INKS.forEach(([a, b], i) => { const z = el(`<button style="--a:${a};--b:${b[0]}" aria-label="Colour set ${i + 1}" aria-pressed="${!i}"></button>`); z.onclick = () => { o.ink = i; press(sw, z); A.pad(i); draw(); }; sw.append(z); }); ['Faces', 'Flat', 'Vinyl'].forEach((t, i) => { const z = btn(t, 'lite', () => { o.style = t; press(sty, z); A.pad(4 + i); draw(); }); z.setAttribute('aria-pressed', !i); sty.append(z); });
    x.play.append(lab, slider({ min: 1, max: 120, value: 60, label: 'Poster number', onMove: n => { o.n = n; draw(); } }), sw, sty);
    x.acts.append(btn('Save the picture', 'go', () => cv.toBlob(b => { const a = el(`<a download="dot-disco-${o.n}.png"></a>`); a.href = URL.createObjectURL(b); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); x.tell('good', `Poster ${o.n} is saved in your downloads.`); A.win(); })), btn('Track list', 'lite', () => go('map')));
    (document.fonts ? document.fonts.load('40px "Bagel Fat One"').catch(() => {}) : Promise.resolve()).then(draw);
  }

  /* ---------- word booth: hear it, then spell it ---------- */
  function words() {
    view('words', 'Word booth', '#62C6FF'); progress(Object.keys(st.words).length / 6 * 100); const root = el('<section class="page"><h1>Word booth</h1><p class="lead">Tap a word to hear it. Then try to spell it.</p><div class="tracks"></div></section>');
    D.WORDS.forEach((w, i) => root.querySelector('.tracks').append(card('#FFFDF6', [6, 7, 13, 15, 25, 9][i], w.w, w.m, st.words[w.w] ? `★ ${st.words[w.w]}` : w.say, () => { A.speak(`${w.w}. ${w.m} ${w.ex}`, true); spell(w); }))); app.append(root); enter('.tr');
  }
  function spell(w, mode) {
    mode = mode || 'Guide'; view('words', w.w && mode === 'Guide' ? cap(w.w) : 'Spell it'); let at = 0, miss = 0;
    const root = el(`<section class="page word"><div class="row" style="justify-content:center" role="group" aria-label="Help level"></div><p class="lead"></p><div class="letters" aria-live="polite"></div><p class="lead tip" style="min-height:1.5em"></p><div class="keys"></div><div class="row" style="justify-content:center"></div></section>`), [modes, last] = [root.querySelector('.row'), root.lastElementChild], L = root.querySelector('.letters'), tip = root.querySelector('.tip');
    root.querySelector('.lead').innerHTML = fmt(w.m); ['Guide', 'Hint', 'Master'].forEach(m => { const b = btn(m, 'lite', () => spell(w, m)); b.setAttribute('aria-pressed', m === mode); modes.append(b); });
    const draw = () => { L.innerHTML = [...w.w].map((c, i) => i < at ? `<span>${c}</span>` : mode === 'Guide' || (mode === 'Hint' && (i === 0 || miss > 1 && i === at)) ? `<span class="ghosted ${i === at ? 'cur' : ''}">${c}</span>` : `<span class="ghosted ${i === at ? 'cur' : ''}" aria-label="empty"></span>`).join(''); };
    const type = c => { if (at >= w.w.length) return; if (c === w.w[at]) { A.note(4 + at); at++; miss = 0; tip.textContent = ''; draw(); if (at === w.w.length) win(); } else { miss++; A.soft(); tip.textContent = miss > 1 ? w.tip : 'Not that one. Say the word slowly and listen.'; draw(); } };
    const win = () => { const rank = { Guide: 1, Hint: 2, Master: 3 }; if ((rank[st.words[w.w]] || 0) < rank[mode]) { st.words[w.w] = mode; st.stars += rank[mode] * 2; save(); } A.win(); A.speak([...w.w].join(', ') + '. ' + w.w, true); tip.innerHTML = fmt(`**${w.w}!** ${w.ex}`); root.querySelector('.keys').hidden = true; const nm = { Guide: 'Hint', Hint: 'Master' }[mode]; last.innerHTML = ''; const nx = D.WORDS[(D.WORDS.indexOf(w) + 1) % 6]; last.append(nm ? btn(`Try ${nm} mode`, 'go big', () => spell(w, nm)) : btn(`Next word`, 'go big', () => spell(nx)), btn('All words', 'lite', words)); last.firstChild.focus(); };
    ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].forEach(r => { const d = el('<div></div>'); [...r].forEach(c => { const b = el(`<button class="${'aeiou'.includes(c) ? 'v' : ''}">${c}</button>`); b.onclick = () => type(c); d.append(b); }); root.querySelector('.keys').append(d); });
    last.append(btn('♪ Hear it', 'lite', () => A.speak(w.w, true)), btn('Letter by letter', 'lite', () => A.speak([...w.w].join(', '), true)), btn('All words', 'lite', words)); app.append(root); draw(); tip.textContent = mode === 'Master' ? '' : w.say;
    const h = e => { if (!root.isConnected) return removeEventListener('keydown', h); if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !document.querySelector('dialog[open]')) type(e.key.toLowerCase()); }; addEventListener('keydown', h);
  }

  /* ---------- menu, jam, top bar ---------- */
  function menu() {
    const d = $('#menu'); d.innerHTML = `<div class="dl"><h2>Menu</h2><label class="lab">Volume<input type="range" min="0" max="1" step=".05" value="${A.S.vol}"></label><div class="s"></div><div class="row b"></div><p style="font-size:1rem"><a href="teacher.html">Teacher and parent page</a><br>LearnFun: <a href="https://learnfun.in" target="_blank" rel="noopener">learnfun.in</a> · <a href="${WA}" target="_blank" rel="noopener">WhatsApp +91 80024 16363</a> · <a href="tel:+918839694312">Phone +91 88396 94312</a></p></div>`;
    d.querySelector('input').oninput = e => { A.set('vol', +e.target.value); A.tap(3); };
    const s = d.querySelector('.s'), sw = (t, get, set) => { const b = el(`<button class="sw" role="switch" aria-checked="${get()}">${t}</button>`); b.onclick = () => { set(!get()); b.setAttribute('aria-checked', get()); A.tap(4); }; s.append(b); };
    [['Music', 'music'], ['Sound effects', 'sfx'], ['Nox reads aloud', 'voice']].forEach(([t, k]) => sw(t, () => A.S[k], v => A.set(k, v))); sw('Focus mode', () => document.body.classList.contains('focus'), v => document.body.classList.toggle('focus', v));
    d.querySelector('.b').append(btn('Close', 'go', () => d.close()), btn('Track list', 'lite', () => { d.close(); go('map'); }), btn('Start screen', 'lite', () => { d.close(); go('start'); })); d.showModal();
  }
  function jam() {
    const d = $('#jam'), cs = ['#FF5C8F', '#FFD02E', '#2BD4C4', '#A6E84F', '#62C6FF', '#FF9040', '#BDA3FF', '#FFB3CB']; d.innerHTML = '<div class="dl"><h2>Jam break!</h2><p>Tap the pads, or press 1 to 8. Every mix sounds good.</p><div class="pads"></div></div>';
    const hit = (b, i) => { A.pad(i); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 140); }, bs = cs.map((c, i) => { const b = el(`<button style="--c:${c}" aria-label="Pad ${i + 1}"></button>`); b.onpointerdown = () => hit(b, i); b.onclick = e => { if (!e.detail) hit(b, i); }; return b; }); d.querySelector('.pads').append(...bs); d.querySelector('.dl').append(btn('Back to the disco', 'go', () => d.close()));
    d.onkeydown = e => { if (/^[1-8]$/.test(e.key)) hit(bs[e.key - 1], e.key - 1); }; d.showModal();
  }
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $('#bMap').onclick = () => go('map'); $('#bMenu').onclick = menu; $('#bMute').onclick = () => { A.start(); A.set('mute', !A.S.mute); };
  A.onChange(s => { document.body.classList.toggle('muted', s.mute); $('#bMute').setAttribute('aria-pressed', !s.mute); });
  save(); render();
})();
