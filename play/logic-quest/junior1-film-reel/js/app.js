/* Flow: Splash → story → Silly Cinema (tinker) → Before and After (predict) → The Film Room (I do, we do, you do)
         → Small Screen (easy) → Big Screen (medium) → Giant Screen (hard) → Grand Show (boss) → Film Maker. */
(function () {
  const C = window.Content, L = window.Logic, A = window.Sound, U = window.UI, P = window.Play;
  const { $, $$, h, esc, sleep, anim, img, friendImg, icon, S, save, alive, newRun, screen, scene, progress, stars, sayHTML, say, talk, mood, shotHTML, confetti } = U;
  const F = C.FRIENDS, btn = P.button, press = (el, sel) => new Promise(r => { const b = $(sel, el); b.onclick = () => { A.click(); r(); }; b.focus({ preventScroll: true }); });

  const STOPS = [
    { id: 'silly', name: 'Silly Cinema', pic: 'popcorn', note: 'Play around', run: silly }, { id: 'before', name: 'Before and After', pic: 'clapper', note: 'Which came first?', run: before }, { id: 'lesson', name: 'The Film Room', pic: 'projector', note: 'Watch, share, try', run: lesson },
    { id: 'easy', name: 'Small Screen', pic: 'ticket', note: 'Easy · 12 films' }, { id: 'medium', name: 'Big Screen', pic: 'reel', note: 'Medium · 12 films' }, { id: 'hard', name: 'Giant Screen', pic: 'glasses', note: 'Hard · 12 films' },
    { id: 'boss', name: 'Grand Show', pic: 'grumble-sad', note: 'Boss · 4 films' }, { id: 'maker', name: 'Film Maker', pic: 'camera', note: 'Make your own', run: maker }
  ];
  const stop = id => STOPS.find(s => s.id === id), after = id => STOPS[STOPS.findIndex(s => s.id === id) + 1], nextOpen = () => STOPS.find(s => !S.done[s.id]) || STOPS[7];
  const title = s => { const [a, b] = s.split(' · '); $('#place').innerHTML = b ? `<span class="lg">${esc(a)} · </span>${esc(b)}` : esc(a); document.title = s + ' · Glim\'s Film Reel | LearnFun'; };
  const chrome = on => document.body.classList.toggle('inlesson', on);

  function go(id) {
    const s = stop(id), t = newRun(); closeAll(); chrome(true); title(s.name); document.body.style.setProperty('--fog', 1); scene(id === 'boss' ? 'fog' : 'hall', true); progress(0);
    return (s.run || (() => level(id, t)))(t);
  }

  /* ================= splash & entry ================= */
  function splash() {
    newRun(); closeAll(); chrome(false); scene('hall', false); title('The little cinema'); const going = Object.keys(S.done).length > 0, reel = ['snow1', 'cake2', 'rocket2', 'egg3', 'flower4', 'sand2', 'pop2'];
    const el = screen(`<div class="hero"><div class="htext"><p class="kick">Put the story in order · Ages 5–7</p><h1><span>Glim's</span> Film Reel</h1><p class="lead">The films are all mixed up! What happened first? Fix them, then watch them play.</p>
      <div class="row"><button class="btn main big" data-play>${icon('next')}<span>${going ? 'Keep going' : 'Play'}</span></button>${going ? `<button class="btn soft big" data-map>${icon('map')}<span>Map</span></button>` : ''}</div><button class="linky" data-parents>For parents and teachers</button></div>
      <div class="hpic"><button class="glim float" aria-label="Glim, your guide">${img('glim-happy')}</button></div></div><div class="runner" aria-hidden="true"><div>${[...reel, ...reel].map(f => `<span class="mini">${shotHTML(f)}</span>`).join('')}</div></div>`, 'splash');
    const packed = async b => { if (U.art.done()) return; const s = $('span', b); $$('button', b.parentElement).forEach(x => { x.disabled = true; }); await U.art.ready(f => { s.textContent = `Loading films ${Math.round(f * 100)}%`; }); };
    $('[data-play]', el).onclick = async e => { const b = e.currentTarget; await packed(b); if (!b.isConnected) return; A.whoosh(); going ? go(nextOpen().id) : intro(); };
    if (going) $('[data-map]', el).onclick = async e => { const b = e.currentTarget; await packed(b); if (b.isConnected) map(); }; $('[data-parents]', el).onclick = parents;
  }
  async function shots(list, t) { // story pictures with letterbox bars
    for (const s of list) {
      scene(s.bg, false); const el = screen(`<div class="film ${s.cls || ''}"><div class="actors">${s.cast.map((a, i) => `<span class="actor ${a[1] || ''}" style="--i:${i}">${a[2] ? `<span class="loose">${shotHTML(a[0])}</span>` : img(a[0])}</span>`).join('')}</div><div class="caption"><p class="words">${U.pills(s.text)}</p><div class="row"><button class="btn ghost" data-skip>Skip</button><button class="btn main" data-go>${icon('next')}<span>${s.go || 'Next'}</span></button></div></div></div>`, 'story');
      A.whoosh(); U.coach.text = s.text; talk(s.text, { box: $('.words', el) });
      const skip = await new Promise(r => { $('[data-go]', el).onclick = () => { A.click(); r(false); }; $('[data-skip]', el).onclick = () => { A.click(); r(true); }; $('[data-go]', el).focus({ preventScroll: true }); }); if (!alive(t)) return; if (skip) break;
    }
  }
  const BOSS_STORY = [{ bg: 'fog', cast: [['grumble-sad', 'drift']], text: 'I sneezed and spoiled the show. I am so sorry.' }, { bg: 'fog', cast: [['glim-think', 'fly'], ['grumble-sad', 'drift']], text: 'These last films are the hardest. Let\'s fix them for Grumble!', go: 'Let\'s go' }];
  async function intro() {
    const t = newRun(); chrome(true); title('The story'); progress(0);
    await shots([
      { bg: 'hall', cast: [['popcorn', 'pop'], ['glim-joy', 'fly'], ['popcorn', 'pop']], text: 'Hooray! It is film night at Glim\'s cinema.' },
      { bg: 'fog', cls: 'sneeze', cast: [['snow3', 'tumble', 1], ['grumble-sad', 'drift'], ['cake4', 'tumble', 1], ['egg0', 'tumble', 1]], text: 'Achoo! Grumble sneezed. All the films fell to bits!' },
      { bg: 'hall', cast: [['glim-think', 'fly'], ['reel', 'pop']], text: 'Can you put the pictures back in order?', go: 'Yes, I can!' }
    ], t); if (!alive(t)) return; S.seenIntro = true; save(); pickStart();
  }
  function pickStart() {
    const t = newRun(); scene('hall', true); title('Pick a start'); const el = screen(`${sayHTML}<div class="starts"><button class="start" data-s="silly">${img('popcorn')}<b>I'm new</b><span>Start with some fun</span></button><button class="start" data-s="lesson">${img('projector')}<b>I know a little</b><span>Show me the trick</span></button><button class="start" data-s="check">${img('reel')}<b>I'm a film pro</b><span>Try one to find my level</span></button></div>`);
    say('Where do you want to start?');
    el.onclick = async e => {
      const b = e.target.closest('[data-s]'); if (!b) return; A.tap(4); if (b.dataset.s !== 'check') { go(b.dataset.s); return; }
      const q = { ...C.LESSON.check, say: 'Put this film in order. Then press Play film.' }, r = await P.ask(q, t); if (!alive(t)) return; log(q, 'check', r, 0); const good = !r.hints && r.tries === 1 && !r.shown, to = good ? 'medium' : r.shown || r.tries > 2 ? 'before' : 'easy';
      if (good) ['silly', 'before', 'lesson', 'easy'].forEach(x => { S.done[x] = true; }); save(); await sheet('We found your level!', 3, `<p>${good ? 'You fixed it first time. We will start at the Big Screen.' : 'Good thinking. We will start with short films.'} You can pick any stop on the map.</p>`, 'Go to ' + stop(to).name); if (alive(t)) go(to);
    };
  }

  /* ================= sheets, rule cards, finish ================= */
  const starRow = n => `<span class="stars3" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}" style="--k:${k}">${icon('star')}</i>`).join('')}</span>`;
  function sheet(head, n, body, next = 'Next', more = '') {
    const old = $('.sheet'); if (old) old.remove(); const el = h(`<div class="sheet" role="dialog" aria-label="${esc(head)}"><div class="sin"><div class="shead">${n ? starRow(n) : ''}<h2>${head}</h2></div><div class="sbody">${body}</div><div class="row">${more}<button class="btn main" data-go>${icon('next')}<span>${next}</span></button></div></div></div>`);
    U.stage.append(el); anim($('.sin', el), [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360 });
    return new Promise(r => { $$('[data-go],[data-alt]', el).forEach(b => b.onclick = () => { A.click(); el.remove(); r(b.dataset.alt || 'next'); }); $('[data-go]', el).focus({ preventScroll: true }); });
  }
  async function rule(name, text, frames, t) { confetti(60); A.win(); talk(`${name}. ${text}`); await sheet(name, 0, `<div class="rulepics">${frames.map((f, i) => (i ? `<i>${icon('next')}</i>` : '') + `<span class="mini">${shotHTML(f)}</span>`).join('')}</div><p class="big">${text}</p>`, 'Got it'); return alive(t); }
  async function finish(id, t, text) {
    const first = !S.done[id]; S.done[id] = true; if (first && S.days.shield < 2) S.days.shield++; save(); if (first) stars(5); progress(1); const n = after(id); confetti(140); A.win(); scene(S.done.boss ? 'dawn' : 'hall', true);
    const el = screen(`<div class="done"><button class="glim" aria-label="Glim">${img('glim-joy')}</button><h1>${stop(id).name}<br>complete!</h1><p class="lead">${text}</p><p class="got">${icon('star')} ${S.stars} stars</p><div class="row">${n ? `<button class="btn main big" data-n>${icon('next')}<span>Next: ${n.name}</span></button>` : ''}${C.SPECS[id] ? '<button class="btn soft" data-more><span>More films</span></button>' : ''}<button class="btn ghost" data-map>${icon('map')}<span>Map</span></button></div></div>`, 'center');
    talk(`${stop(id).name} complete! ${text}`); mood('joy'); if (n) { $('[data-n]', el).onclick = () => { A.click(); go(n.id); }; $('[data-n]', el).focus({ preventScroll: true }); } if ($('[data-more]', el)) $('[data-more]', el).onclick = () => endless(id); $('[data-map]', el).onclick = map;
  }

  /* ================= 1. Silly Cinema: any order plays ================= */
  async function silly(t) {
    const q = { ...C.LESSON.silly, type: 'silly' }, made = new Set(); let right = false, next;
    const b = P.bench(q, { say: 'Make any film you like! Then press Play.', change: () => ready() }), bar = $('.bar', b.el); bar.innerHTML = `<span class="count">Films made: <b>0</b></span>${btn('play', 'next', 'Play film', 'main big')}`;
    const ready = () => { $('[data-play]', bar).disabled = !b.full(); $('[data-play]', bar).classList.toggle('pulse', b.full() && !made.has(b.strips()[0].join())); }; ready(); const over = new Promise(r => { next = r; });
    $('[data-play]', bar).onclick = async () => {
      if (b.busy || !b.full()) return; b.busy = true; const s = b.strips(), key = s[0].join(), old = made.has(key), ok = L.judge(q, s).ok; made.add(key); await P.show(s, { quietStart: true }); if (!alive(t)) return; P.close(); b.busy = false; $('.count b', bar).textContent = made.size; ready(); if (ok) right = true; progress(Math.min(.9, made.size * .2 + (right ? .3 : 0)));
      if (ok) { A.good(2); b.mark({ r: 0, i: 3, a: s[0][2], b: s[0][2] }); Object.values(b.frames).forEach(f => { f.classList.remove('huh'); f.classList.add('good'); }); } else A.oops();
      say(old ? 'You made that one before. Try a new order!' : ok ? (made.size < 2 ? 'That film makes sense! Now make a silly one.' : 'That film makes sense!') : right ? 'Ha ha! What a silly film!' : made.size < 2 ? 'Ha ha! The cake went funny. Try another order!' : 'So silly! Now make a film that makes sense.', ok ? 'joy' : 'happy');
      if (right && made.size > 1 && !$('[data-go]', bar)) { bar.insertAdjacentHTML('beforeend', btn('go', 'next', 'Next', 'yes big')); $('[data-go]', bar).onclick = () => { A.click(); next(); }; }
    };
    await over; if (!alive(t)) return; stars(2); await sheet('6 films, 1 that makes sense', 0, `<p>You made ${made.size} films. Three pictures can make 6 films. Just one makes sense!</p>`, 'Why?'); if (alive(t)) finish('silly', t, 'You found out that order changes the story.');
  }

  /* ================= 2. Before and After: predict, then watch ================= */
  async function before(t) {
    const list = C.LESSON.pairs;
    for (const [n, pair] of list.entries()) {
      progress(n / list.length); const two = n % 2 ? pair : pair.slice().reverse(), el = screen(`${sayHTML}<div class="duo">${two.map(f => `<button class="frame" data-f="${f}" aria-label="${esc(C.text(f))}">${shotHTML(f)}</button>`).join('')}</div><div class="bar"></div>`, 'qduo'); say(n ? 'Which one came first?' : 'Which one came first? Tap it. Then watch!'); let miss = 0, busy = false;
      await new Promise(res => { $('.duo', el).onclick = async e => {
        const b = e.target.closest('.frame'); if (!b || busy) return; busy = true; A.tap(n + 2); anim(b, [{ transform: 'none' }, { transform: 'scale(1.08) rotate(-2deg)' }, { transform: 'none' }]); const f = b.dataset.f, s = [f, pair.find(x => x !== f)], ok = f === pair[0]; await sleep(U.calm ? 50 : 350); if (!alive(t)) return; await P.show([s], ok ? { quietStart: true } : { bad: { r: 0, i: 1 }, quietStart: true }); if (!alive(t)) return;
        if (!ok) { P.close(); miss++; busy = false; say(`Hmm! Can that be? ${C.at(pair[1]).y}`, 'think'); $(`[data-f="${pair[0]}"]`, el).classList.toggle('glowing', miss > 0); return; }
        A.good(n + 1); stars(miss ? 1 : 2); await sheet(miss ? 'You worked it out!' : 'Yes!', miss ? 2 : 3, `<p class="big">${esc(C.at(pair[1]).y)}</p>`, 'Next'); P.close(); res();
      }; }); if (!alive(t)) return;
    }
    if (await rule('Before and after', 'One thing has to happen before the next thing can.', ['vase0', 'vase2'], t)) finish('before', t, 'You can tell what came first.');
  }

  /* ================= 3. The Film Room: I do → we do → you do ================= */
  async function lesson(t) {
    { const q = C.LESSON.iDo, b = P.bench(q, { locked: true, say: 'Watch me first. I have a trick!' }), bar = $('.bar', b.el);
      for (const [f, i, ask, tell] of [['egg0', 0, 'First I ask: how does it start?', 'An egg sits in the nest. That is the start!'], ['egg4', 2, 'Next I ask: how does it end?', 'The chick can fly. That is the end!'], ['egg2', 1, 'What is left?', 'The last one goes in the middle. Done!']]) {
        bar.innerHTML = btn('go', 'next', i ? 'Next step' : 'Show me', 'main big'); await press(b.el, '[data-go]'); if (!alive(t)) return; bar.innerHTML = ''; b.glow([b.slot(0, i)]); await Promise.all([say(ask, 'think'), sleep(U.calm ? 50 : 1100)]); if (!alive(t)) return; b.put(f, 0, i, true); await Promise.all([say(tell), sleep(U.calm ? 50 : 500)]); if (!alive(t)) return;
      }
      bar.innerHTML = btn('go', 'next', 'Play film', 'main big'); await press(b.el, '[data-go]'); if (!alive(t)) return; await P.show(b.strips(), { ok: true }); if (!alive(t)) return; progress(.33); }
    { let k = 0, done; const steps = [['ice0', 0, 'How does this film start?'], ['ice4', 2, 'How does it end?'], ['ice2', 1, 'What goes in the middle?']], over = new Promise(r => { done = r; });
      const b = P.bench(C.LESSON.weDo, { say: 'Let\'s do one together. ' + steps[0][2], aim: () => [0, steps[Math.min(k, 2)][1]], guard(f, r, i) { if (k > 2) return false; const [g, j, ask] = steps[k]; if (f === g && i === j) return true; A.oops(); say(f === g ? 'Good pick! Put it in the glowing box.' : `${C.text(f)} Not yet. ${ask}`, 'think'); setTimeout(() => b.glow([b.slot(0, j)]), 30); return false; },
        change() { k++; A.good(k); if (k < 3) { const j = steps[k][1]; setTimeout(() => b.glow([b.slot(0, j)]), 30); say('Yes! ' + steps[k][2], 'joy'); } else { say('We did it!', 'joy'); setTimeout(done, U.calm ? 50 : 900); } } }); b.glow([b.slot(0, 0)]);
      await over; if (!alive(t)) return; b.busy = true; await P.show(b.strips(), { ok: true }); if (!alive(t)) return; progress(.66); if (!await rule('First, last, middle', 'Find the start. Find the end. Then fill the middle.', ['ice0', 'ice2', 'ice4'], t)) return; }
    const q = { ...C.LESSON.youDo, say: 'Your turn! Find the start. Then find the end.' }, t0 = Date.now(), r = await P.ask(q, t); if (!alive(t)) return; log(q, 'lesson', r, Date.now() - t0); stars(score(r)); await sheet(CHEERS[0], score(r), '<p class="big">You fixed a film on your own.</p>', 'Next'); if (alive(t)) finish('lesson', t, 'You know the trick: first, last, middle.');
  }

  /* ================= 4–7. Practice levels ================= */
  const CHEERS = ['Bravo!', 'What a show!', 'Lights, camera, yes!', 'Super film fixer!', 'Encore!', 'Star work!', 'Picture perfect!'];
  const DONE_TEXT = { easy: 'You can put short films in order.', medium: 'You can fix longer films and spot a picture that does not belong.', hard: 'You can think backwards and sort two films at once. Wow!' };
  const score = r => r.shown ? 1 : r.hints === 0 && r.tries <= 1 ? 3 : r.hints <= 2 && r.tries <= 2 ? 2 : 1;
  function log(q, lv, r, ms) {
    const s = score(r); S.log.push({ id: q.id, lv, type: q.type, skill: q.skill, given: r.given, slips: r.slips.slice(0, 6), tries: r.tries, hints: r.hints, shown: r.shown, s, ms, at: Date.now() }); if (S.log.length > 500) S.log.shift();
    if (C.LEVELS[lv]) { S.best[q.id] = Math.max(S.best[q.id] || 0, s); S.review = S.review.filter(x => x !== q.id); if (s === 1) S.review.push(q.id); } S.streak = s === 3 ? S.streak + 1 : 0; save(); return s;
  }
  async function one(q, lv, t, last) { // ask, watch the film, explain, celebrate
    const t0 = Date.now(), r = await P.ask(q, t); if (!alive(t)) return null; const s = log(q, lv, r, Date.now() - t0), sol = C.solution(q), end = r.strips[0], f = q.dir === -1 ? end[0] : end[end.length - 1]; stars(s); A.good(Math.max(1, S.streak));
    const why = C.at(f).y || C.text(f), head = r.shown ? 'Now you know how!' : CHEERS[S.log.length % CHEERS.length]; talk(head + ' ' + why);
    for (;;) { const a = await sheet(head, s, `<p class="big">${esc(why)}</p><details><summary>See each step</summary><ul class="steps">${sol.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`, last ? 'Finish' : 'Next film', `<button class="btn ghost" data-alt="slow">${icon('again')}<span>Watch slowly</span></button>`); if (!alive(t)) return null; if (a !== 'slow') break; await P.show(r.strips, { slow: true }); if (!alive(t)) return null; }
    P.close(); if (S.streak > 0 && S.streak % 5 === 0) await jam(true); return s;
  }
  const seedNow = () => { S.seed = (S.seed * 48271 + 11) % 2147483647; save(); return S.seed; }, fresh = lv => C.makePuzzle(lv, seedNow());
  async function level(id, t) {
    const lv = C.LEVELS[id], n = lv.qs.length; let k = S.pos[id] || 0; if (k >= n) k = 0;
    if (id === 'boss' && !k) { await shots(BOSS_STORY, t); if (!alive(t)) return; }
    for (; k < n; k++) {
      scene(id === 'boss' ? 'fog' : 'hall', true); if (id === 'boss') document.body.style.setProperty('--fog', 1 - k / n); progress(k / n); title(`${lv.name} · ${k + 1} of ${n}`); const s = await one(lv.qs[k], id, t, k === n - 1); if (s === null) return; S.pos[id] = k + 1; save(); progress((k + 1) / n);
      if (s === 1 && k < n - 1 && id !== 'easy') { const a = await sheet('Want an easy one?', 0, '<p>That one was tricky. An easy film can help.</p>', 'Yes, please', '<button class="btn ghost" data-alt="skip"><span>Keep going</span></button>'); if (!alive(t)) return; if (a === 'next') { const w = await one(fresh(id === 'hard' || id === 'boss' ? 'medium' : 'easy', 'Warm-up'), 'extra', t); if (w === null) return; } }
    }
    S.pos[id] = 0; save(); if (id === 'boss') return ending(t);
    finish(id, t, DONE_TEXT[id]);
  }
  async function ending(t) {
    S.done.boss = true; save(); stars(10); A.win();
    await shots([{ bg: 'hall', cast: [['grumble-joy', 'drift'], ['glim-joy', 'fly']], text: 'You fixed every film! Grumble is so happy.' }, { bg: 'dawn', cast: [['pip-joy', 'pop'], ['momo-joy', 'pop'], ['grumble-joy', 'pop'], ['tuff-joy', 'pop'], ['lulu-joy', 'pop']], text: 'Now everyone can watch the show. Thank you, film fixer!', go: 'Hooray!' }], t);
    if (alive(t)) finish('boss', t, 'You fixed the hardest films in the cinema.');
  }
  async function endless(lv) { // rounds of six brand-new puzzles, as many as you like
    const t = newRun(), name = C.LEVELS[lv].name; closeAll(); chrome(true); scene('hall', true); let got = 0; A.start();
    for (let k = 0; k < 6; k++) { title(`${name} extra · ${k + 1} of 6`); progress(k / 6); const s = await one(fresh(lv), 'extra', t, k === 5); if (s === null) return; got += s; }
    progress(1); const a = await sheet('Round complete!', 3, `<p>You earned ${got} stars. The next round has new films.</p>`, 'Another round', '<button class="btn ghost" data-alt="map"><span>Map</span></button>'); if (alive(t)) a === 'map' ? map() : endless(lv);
  }
  async function fixit() { // brings back tricky puzzles, then mixes in older skills
    const t = newRun(), all = Object.values(C.LEVELS).flatMap(l => l.qs.map(q => [q, l.id])); closeAll(); chrome(true); scene('hall', true); A.start();
    const seen = all.filter(([q]) => S.best[q.id]), tricky = all.filter(([q]) => S.review.includes(q.id)).slice(0, 5), mix = seen.filter(x => !tricky.includes(x)).sort(() => Math.random() - .5).slice(0, 6 - tricky.length), list = [...tricky, ...mix]; while (list.length < 5) list.push([fresh('easy', 'Mixed review'), 'extra']);
    for (const [k, [q, lv]] of list.entries()) { title(`Mixed review · ${k + 1} of ${list.length}`); progress(k / list.length); if (await one(q, lv, t, k === list.length - 1) === null) return; } progress(1); await sheet('Review complete!', 3, '<p>Coming back to old puzzles makes your brain remember.</p>', 'Map'); if (alive(t)) map();
  }

  /* ================= map ================= */
  function map() {
    newRun(); closeAll(); chrome(false); scene(S.done.boss ? 'dawn' : 'hall', true); title('Map'); progress(Object.keys(S.done).length / STOPS.length); const now = nextOpen();
    const el = screen(`<h1 class="mh">Glim's cinema</h1><div class="path"><svg aria-hidden="true"></svg>${STOPS.map((s, i) => `<button class="node ${S.done[s.id] ? 'done' : ''} ${s === now ? 'now' : ''}" style="--i:${i}" data-go="${s.id}"><span class="orb">${img(s.pic)}${S.done[s.id] ? `<i>${icon('v')}</i>` : ''}</span><b>${s.name}</b><small>${s.note}</small></button>`).join('')}</div>
      <div class="row extras"><button class="btn main" data-go="${now.id}">${icon('next')}<span>${S.done[now.id] ? 'Play' : 'Continue'}: ${now.name}</span></button><button class="btn soft" data-x="fix"><span>Mixed review${S.review.length ? ` (${S.review.length} tricky)` : ''}</span></button><button class="btn soft" data-x="words"><span>Word corner</span></button><button class="btn soft" data-x="jam"><span>Jam with friends</span></button></div>
      <div class="row extras"><b class="lbl">New films that never run out</b>${['easy', 'medium', 'hard'].map(x => `<button class="btn ghost" data-e="${x}"><span>${C.LEVELS[x].tag}</span></button>`).join('')}</div>`, 'mapview');
    const draw = () => { const box = $('.path', el); if (!box || !box.isConnected) return; const b = box.getBoundingClientRect(), pts = $$('.orb', el).map(o => { const r = o.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; }), d = pts.map((q, i) => { if (!i) return `M${q}`; const a = pts[i - 1], m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2]; return Math.abs(a[1] - q[1]) > Math.abs(a[0] - q[0]) ? `C${a[0]},${m[1]} ${q[0]},${m[1]} ${q}` : `C${m[0]},${a[1]} ${m[0]},${q[1]} ${q}`; }).join(' '); $('svg', box).innerHTML = `<path d="${d}" class="p1"/><path d="${d}" class="p2"/>`; };
    setTimeout(draw, 420); draw(); window.onresize = draw;
    el.onclick = e => { const b = e.target.closest('[data-go],[data-x],[data-e]'); if (!b) return; A.tap(3); if (b.dataset.go) go(b.dataset.go); else if (b.dataset.e) endless(b.dataset.e); else ({ fix: fixit, words, jam: () => jam(false) })[b.dataset.x](); };
  }

  /* ================= 8. Film Maker ================= */
  async function maker(t) {
    if (await window.Maker(t) !== 'ready' || !alive(t)) return; stars(3);
    const a = await sheet('You made a film!', 3, '<p class="big">Now mix it up. Can a friend put it in order?</p>', 'Mix it up', '<button class="btn ghost" data-alt="again"><span>Make another</span></button>'); if (!alive(t)) return; P.close(); if (a === 'again') { go('maker'); return; }
    const q = window.Maker.puzzle(seedNow()), t0 = Date.now(), r = await P.ask(q, t); if (!alive(t)) return; log(q, 'extra', r, Date.now() - t0); stars(2);
    const b = await sheet('Your puzzle works!', 3, '<p class="big">You told a story with pictures in order.</p>', 'All done', '<button class="btn ghost" data-alt="again"><span>Make another</span></button>'); if (alive(t)) b === 'again' ? go('maker') : finish('maker', t, 'You made your own film, one picture at a time.');
  }

  /* ================= jam: every friend is an instrument ================= */
  function jam(reward) {
    const t0 = $('.jam'); if (t0) t0.remove(); const ids = Object.keys(F), el = h(`<div class="modal jam" role="dialog" aria-modal="true" aria-label="Jam with friends"><div class="panel"><h2>${reward ? 'Five in a row! Jam time!' : 'Jam with friends'}</h2><p>Tap the friends to make a tune.</p><div class="pads">${ids.map((f, a) => [0, 1, 2].map(k => `<button class="pad" style="--fc:${F[f].color}" data-n="${4 + a * 2 + k * 3}" data-f="${f}" aria-label="${F[f].name}, note ${k + 1}">${friendImg(f)}</button>`).join('')).join('')}</div><div class="row"><button class="btn soft" data-tune><span>Play my tune</span></button><button class="btn main" data-x>${icon('next')}<span>${reward ? 'Back to puzzles' : 'Done'}</span></button></div></div></div>`), tune = []; A.hush(); document.body.append(el); A.win();
    const hit = b => { A.note(+b.dataset.n); const im = $('img', b); im.src = `img/${b.dataset.f}-joy.webp`; anim(im, [{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.12,.95)' }, { transform: 'none' }], { duration: 260 }); setTimeout(() => { im.src = `img/${b.dataset.f}-happy.webp`; }, 320); };
    $('.pads', el).onpointerdown = e => { const b = e.target.closest('.pad'); if (b) { hit(b); tune.push(b); if (tune.length > 16) tune.shift(); } }; $('.pads', el).onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(e.target); tune.push(e.target); } };
    $('[data-tune]', el).onclick = () => (tune.length ? tune : $$('.pad', el).slice(0, 8)).forEach((b, k) => setTimeout(() => el.isConnected && hit(b), k * 240)); return new Promise(r => { $('[data-x]', el).onclick = () => { el.remove(); A.click(); r(); }; $('[data-x]', el).focus(); });
  }

  /* ================= word corner: hear it, then spell it ================= */
  function words() {
    newRun(); closeAll(); chrome(true); scene('hall', true); title('Word corner'); progress(Object.keys(S.words).length / C.WORDS.length); const el = screen(`${sayHTML}<div class="cards">${C.WORDS.map((w, k) => `<button class="card" data-k="${k}"><b>${w.w}</b>${S.words[w.w] ? starRow(S.words[w.w]) : '<span>Tap to hear</span>'}</button>`).join('')}</div><div class="bar">${btn('map', 'map', 'Map', 'ghost')}</div>`); say('Tap a word to hear it. Then try to spell it.'); $('[data-map]', el).onclick = map; $('.cards', el).onclick = e => { const b = e.target.closest('[data-k]'); if (b) { A.tap(+b.dataset.k); spell(C.WORDS[b.dataset.k], 'Guide'); } };
  }
  function spell(w, mode) {
    const t = newRun(), N = { Guide: 1, Hint: 2, Master: 3 }; title('Spell: ' + w.w); let at = 0, miss = 0;
    const el = screen(`${sayHTML}<div class="choices modes">${Object.keys(N).map(m => `<button class="btn ghost" data-m="${m}" aria-pressed="${m === mode}"><span>${m}</span></button>`).join('')}<button class="btn soft" data-abc><span>Say each letter</span></button></div><div class="slots">${[...w.w].map((c, k) => `<span data-l="${c}" class="${mode === 'Guide' || (mode === 'Hint' && !k) ? 'ghosty' : ''}"></span>`).join('')}</div><div class="kb">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(r => `<div>${[...r].map(c => `<button class="key ${'aeiou'.includes(c) ? 'vowel' : ''}" data-c="${c}">${c}</button>`).join('')}</div>`).join('')}</div><div class="bar">${btn('back', 'undo', 'All words', 'ghost')}</div>`, 'qspell');
    say(mode === 'Master' ? `Spell the word ${'you hear'}. Pink keys are vowels.` : w.tip, 'happy', { quiet: true }); talk(`${w.w}. ${w.say} ${mode === 'Guide' ? w.tip : ''}`, { force: true }); U.coach.text = `${w.w}. ${w.say}`; const slots = $$('.slots span', el), mark = () => slots.forEach((s, k) => s.classList.toggle('cur', k === at)); mark();
    const type = async c => { if (at >= w.w.length || !alive(t)) return; if (c === w.w[at]) { slots[at].textContent = c; slots[at].className = 'in'; A.note(5 + at); at++; mark(); if (at === w.w.length) { document.onkeydown = null; S.words[w.w] = Math.max(S.words[w.w] || 0, miss > 2 ? 1 : N[mode]); stars(1); save(); A.win(); confetti(50); const up = { Guide: 'Hint', Hint: 'Master' }[mode]; await sleep(500); const a = await sheet(`You spelled ${w.w}!`, N[mode], `<p>${w.say}</p>`, up ? `Try ${up} mode` : 'All words', up ? '<button class="btn ghost" data-alt="all"><span>All words</span></button>' : ''); if (alive(t)) a === 'next' && up ? spell(w, up) : words(); } } else { miss++; A.oops(); anim(slots[at], [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250 }); if (miss > 1) { slots[at].classList.add('ghosty'); say(`Listen again. The next letter is ${w.w[at]}.`, 'think'); } } };
    $('.kb', el).onclick = e => { const b = e.target.closest('[data-c]'); if (b) type(b.dataset.c); }; document.onkeydown = e => { if (!alive(t)) { document.onkeydown = null; return; } if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName || '')) type(e.key.toLowerCase()); };
    $('.modes', el).onclick = e => { const m = e.target.closest('[data-m]'); if (m) { A.click(); spell(w, m.dataset.m); } else if (e.target.closest('[data-abc]')) talk([...w.w].join(', ') + '. ' + w.w, { rate: .7, force: true }); }; $('[data-back]', el).onclick = () => { A.click(); words(); };
  }

  /* ================= grown-ups ================= */
  const contact = '<div class="contact"><h3>Contact LearnFun</h3><p><a class="btn wa" href="https://wa.me/918002416363" target="_blank" rel="noopener">Book a demo class on WhatsApp</a></p><p>WhatsApp: <a href="https://wa.me/918002416363" target="_blank" rel="noopener">+91 80024 16363</a><br>Phone: <a href="tel:+918839694312">+91 88396 94312</a><br>Website: <a href="https://learnfun.in" target="_blank" rel="noopener">learnfun.in</a></p></div>';
  function parents() {
    A.hush(); const el = h(`<div class="modal" role="dialog" aria-modal="true" aria-label="For parents and teachers"><div class="panel wide"><button class="round" data-x aria-label="Close">${icon('close')}</button><h2>For parents and teachers</h2><p>This app teaches children aged 5–7 (about Kindergarten to Grade 2) to put events in order and to say why. No reading is needed: every puzzle is made of pictures.</p>
      <h3>What your child will learn</h3><ul><li>To find what happens first, next and last.</li><li>To explain why one thing must come before another.</li><li>To spot a missing picture or one that does not belong.</li><li>To find a mistake and fix it.</li><li>To think backwards, from the end to the start.</li></ul>
      <h3>How it teaches</h3><p>Children build a film and watch it play. A wrong order plays too, and it looks funny: the cake comes back after it was eaten. Children see the mistake for themselves. The trick (first, last, middle) is named after they have tried it. Then come 40 films from easy to boss level, plus new ones in every extra round.</p>
      <h3>Sound is off when you start</h3><p>Tap the speaker at the top to turn on the voice, music or sounds. A tap on any word, or on the small speaker, reads aloud even when the voice is off.</p>
      <h3>How to use it</h3><p>Play for 10–15 minutes at a time. Ask, “How do you know that came first?” Progress is saved in this browser only, and nothing is sent to us.</p><div class="row"><button class="btn main" data-teach><span>Open the teacher view</span></button></div>${contact}</div></div>`);
    document.body.append(el); $('[data-x]', el).onclick = () => el.remove(); $('[data-teach]', el).onclick = () => { el.remove(); gate(); }; $('[data-x]', el).focus();
  }
  function gate() { // keeps answers away from children
    closeAll(); const a = 6 + Math.floor(Math.random() * 4), b = 12 + Math.floor(Math.random() * 7), el = h(`<div class="modal" role="dialog" aria-modal="true" aria-label="Grown-ups only"><form class="panel"><h2>Grown-ups only</h2><p>The teacher view shows every answer. What is ${a} × ${b}?</p><input inputmode="numeric" autocomplete="off" aria-label="Answer"><p class="hintline" role="status"></p><div class="row"><button type="button" class="btn ghost" data-x><span>Back</span></button><button class="btn main"><span>Open</span></button></div></form></div>`);
    document.body.append(el); $('input', el).focus(); $('[data-x]', el).onclick = () => el.remove(); $('form', el).onsubmit = e => { e.preventDefault(); if (+$('input', el).value === a * b) { el.remove(); teacher('overview'); } else $('.hintline', el).textContent = 'Not quite. Please try again.'; };
  }
  const SLIPS = { order: ['Puts two moments the wrong way round', 'Ask “Can this happen before that?” and act it out with real things.'], start: ['Picks the wrong start', 'Cover every picture but two. Ask which one could be the very beginning.'], stray: ['Uses a picture from another film', 'Ask “Who or what is this film about?” before touching the strip.'], mix: ['Mixes two films on one strip', 'Sort the pictures into two piles first. Then put each pile in order.'], dir: ['Builds the film the wrong way round', 'Trace the strip with a finger from left to right. For backwards films, say the story first, then say it from the end.'] };
  const TYPE = { order: 'Put in order', next: 'What comes next', gap: 'Missing picture', odd: 'Leave one out', fix: 'Fix the mistake', back: 'Backwards film', two: 'Two films' };
  const mins = ms => ms < 60000 ? Math.round(ms / 1000) + ' s' : Math.floor(ms / 60000) + ' min ' + Math.round(ms % 60000 / 1000) + ' s';
  function teacher(tab) {
    newRun(); closeAll(); const el = h(`<div class="teacher" role="dialog" aria-modal="true" aria-label="Teacher view"><header><h2>Teacher view</h2><nav>${[['overview', 'Overview'], ['attempts', 'Attempts'], ['answers', 'Answers'], ['plan', 'Lesson plan']].map(x => `<button class="btn ghost" data-t="${x[0]}" aria-pressed="${x[0] === tab}"><span>${x[1]}</span></button>`).join('')}</nav><button class="btn main" data-x><span>Close</span></button></header><div class="tbody"></div></div>`), box = $('.tbody', el), G = S.log;
    const tot = G.length, sum = f => G.reduce((a, x) => a + f(x), 0), pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
    if (tab === 'overview') {
      const sk = {}; G.forEach(x => { (sk[x.skill] = sk[x.skill] || []).push(x.s); }); const rows = Object.entries(sk).map(([k, v]) => { const r = v.slice(-4), a = r.reduce((x, y) => x + y, 0) / r.length; return [k, v.length, a, v.length >= 2 && a >= 2.5 ? 'Mastered' : a >= 1.8 ? 'Growing' : 'Needs revision']; }).sort((a, b) => a[2] - b[2]), sl = Object.entries(S.slips).sort((a, b) => b[1] - a[1]), weak = rows.find(r => r[3] === 'Needs revision');
      box.innerHTML = `<label class="nm">Student name <input value="${esc(S.name)}" placeholder="Type a name" maxlength="40"></label><div class="tiles">${[[tot, 'Puzzles tried'], [pct(G.filter(x => x.s === 3).length, tot), 'Right first time, no hints'], [sum(x => x.hints), 'Hints used'], [mins(S.timeMs), 'Time in the app'], [`${STOPS.filter(s => S.done[s.id]).length} of ${STOPS.length}`, 'Stops finished'], [S.days.n, 'Days in a row']].map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
        <h3>Skills</h3>${rows.length ? `<table><tr><th>Skill</th><th>Tried</th><th>Recent stars (of 3)</th><th>Status</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2].toFixed(1)}</td><td><span class="pill ${r[3][0]}">${r[3]}</span></td></tr>`).join('')}</table>` : '<p>No puzzles tried yet.</p>'}<h3>Common mistakes</h3>${sl.length ? `<table><tr><th>What happened</th><th>Times</th><th>What to try</th></tr>${sl.map(([k, n]) => `<tr><td>${SLIPS[k][0]}</td><td>${n}</td><td>${SLIPS[k][1]}</td></tr>`).join('')}</table>` : '<p>No mistakes recorded yet.</p>'}<h3>Suggested next step</h3><p>${weak ? `Revise “${weak[0]}” with Mixed review on the map.` : S.review.length ? 'Play Mixed review. It brings back the tricky puzzles.' : `Continue to ${nextOpen().name}.`}</p><div class="row left"><button class="btn soft" data-csv><span>Download report (CSV)</span></button><button class="btn ghost" data-reset><span>Reset this student</span></button></div>${contact}`;
      $('.nm input', box).oninput = e => { S.name = e.target.value.trim(); save(); }; $('[data-csv]', box).onclick = () => { const q = x => `"${String(x ?? '').replace(/"/g, '""').replace(/^[=+@-]/, '\'$&')}"`, c = [['Student', 'When', 'Question', 'Level', 'Type', 'Skill', 'Final answer', 'Slips', 'Tries', 'Hints', 'Shown solution', 'Stars', 'Seconds'], ...G.map(x => [S.name, new Date(x.at).toLocaleString(), x.id, x.lv, TYPE[x.type], x.skill, x.given, x.slips.join('; '), x.tries, x.hints, x.shown ? 'yes' : 'no', x.s, Math.round(x.ms / 1000)])].map(r => r.map(q).join(',')).join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + c], { type: 'text/csv' })); a.download = 'film-reel-report.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
      $('[data-reset]', box).onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; $('span', b).textContent = 'Tap again to erase all progress'; return; } U.reset(); stars(0); teacher('overview'); };
    }
    if (tab === 'attempts') box.innerHTML = tot ? `<p>Newest first. 3 stars means right first time with no hints.</p><div class="scroll"><table><tr><th>When</th><th>Question</th><th>Skill</th><th>Final answer</th><th>Slips on the way</th><th>Tries</th><th>Hints</th><th>Time</th><th>Stars</th></tr>${G.slice().reverse().slice(0, 200).map(x => `<tr><td>${new Date(x.at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</td><td>${x.id} · ${TYPE[x.type]}</td><td>${x.skill}</td><td>${esc(x.given)}${x.shown ? ' <i>(solution shown)</i>' : ''}</td><td>${esc(x.slips.join('; ')) || '–'}</td><td>${x.tries}</td><td>${x.hints}</td><td>${mins(x.ms)}</td><td>${x.s}</td></tr>`).join('')}</table></div>` : '<p>No puzzles tried yet.</p>';
    if (tab === 'answers') box.innerHTML = `<p>In the attempts list, numbers show which moment of the story each picture is. 1 is the earliest and 5 is the latest.</p>` + Object.values(C.LEVELS).map(l => `<h3>${l.name} (${l.tag})</h3>${l.qs.map((q, k) => { const s = C.solution(q); return `<details><summary><b>${l.tag} ${k + 1}</b> · ${TYPE[q.type]} · ${[...new Set(s.strips.map(x => C.title(x[0])))].join(' and ')}</summary><p>Question: ${esc(q.say)}</p><div class="anspics">${s.strips.map(x => `<div>${x.map(f => `<span class="mini">${shotHTML(f)}</span>`).join('')}</div>`).join('')}</div><ol>${s.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>`; }).join('')}`).join('') + '<p>Extra rounds make new puzzles each time. Each one shows its worked steps after it is solved.</p>';
    if (tab === 'plan') box.innerHTML = `<h3>Goal</h3><p>Put 3 to 5 events in order and give a reason using <b>before</b>, <b>after</b>, <b>first</b> and <b>last</b>. Best for ages 5–7. No reading is needed.</p><h3>30-minute plan</h3><table><tr><th>Time</th><th>Stop</th><th>What to ask</th></tr><tr><td>4 min</td><td>Silly Cinema</td><td>What made that film silly?</td></tr><tr><td>5 min</td><td>Before and After</td><td>Which came first? How do you know?</td></tr><tr><td>6 min</td><td>The Film Room</td><td>How does it start? How does it end?</td></tr><tr><td>10 min</td><td>Small Screen</td><td>Tell me the story before you press Play.</td></tr><tr><td>3 min</td><td>Film Maker (start one)</td><td>What will change in the next picture?</td></tr><tr><td>2 min</td><td>Recap</td><td>Tell me three things you did today, in order.</td></tr></table><h3>Next lessons</h3><p>Use Big Screen, Giant Screen and Grand Show as three more lessons. Start each one with Mixed review.</p><h3>Away from the screen</h3><ul><li><b>Support:</b> act it out. Put on a sock, then a shoe. Try it the other way round.</li><li><b>Practice:</b> draw a snack in 3 steps, cut the pictures up and swap with a friend.</li><li><b>Stretch:</b> tell a story from the end to the start.</li></ul><h3>Books that go with this</h3><p>The skill matches the sequencing section of <i>Lollipop Logic, Book 1</i> (Risby and Risby). LearnFun has no link with the book. All stories, pictures and puzzles here are our own.</p><h3>How hints work</h3><p>The first hint lights up a box and asks a question. The second shows two pictures to pick from. The third places one picture and says why. After three hints the child can watch the whole answer. Films that needed a lot of help come back in Mixed review.</p>`;
    document.body.append(el); $('nav', el).onclick = e => { const b = e.target.closest('[data-t]'); if (b) teacher(b.dataset.t); }; $('[data-x]', el).onclick = () => { el.remove(); map(); };
  }

  /* ================= top bar & menu ================= */
  const closeAll = () => { $$('.modal,.teacher,.flyer').forEach(x => x.remove()); menu(false); U.sweep(); document.onkeydown = null; };
  function menu(on) { $('#menu').hidden = !on; $('#btnMenu').setAttribute('aria-expanded', on); }
  const sync = () => { $$('[data-sw]').forEach(b => b.setAttribute('aria-checked', b.dataset.sw === 'focus' ? document.body.classList.contains('focus') : A.state[b.dataset.sw])); const on = ['voice', 'music', 'sfx'].some(k => A.state[k]); $('#btnSound').classList.toggle('on', on); $('#btnSound').setAttribute('aria-label', on ? 'Sound is on. Open sound settings' : 'Sound is off. Open sound settings'); $('#vol').value = A.state.vol; };
  function sounds(on) { $('#sounds').hidden = !on; $('#btnSound').setAttribute('aria-expanded', on); }
  $('#btnMenu').onclick = () => { A.click(); sounds(false); menu($('#menu').hidden); }; $('#btnSound').onclick = () => { A.click(); menu(false); sounds($('#sounds').hidden); }; $('#btnMap').onclick = () => { A.click(); map(); }; $('#vol').oninput = e => A.set('vol', +e.target.value);
  const pick = e => { const b = e.target.closest('[data-sw],[data-menu]'); if (!b) return; const k = b.dataset.sw; if (k === 'focus') document.body.classList.toggle('focus'); else if (k) { A.set(k, !A.state[k]); if (k === 'voice' && A.state.voice) A.speak('Hello! I will read to you.'); } else { menu(false); ({ home: splash, map, parents, teacher: gate, story: intro })[b.dataset.menu](); } sync(); };
  $('#menu').onclick = pick; $('#sounds').onclick = pick;
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#menu,#btnMenu')) menu(false); if (!e.target.closest('#sounds,#btnSound')) sounds(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); sounds(false); const m = $('.modal:not(.jam)'); if (m) m.remove(); if (document.body.classList.contains('focus')) { document.body.classList.remove('focus'); sync(); } } });
  document.addEventListener('pointerdown', () => A.start()); // only does something when music or sounds were left on last time
  sync(); stars(0); splash(); window.FR = { go, map, splash, endless, teacher, jam, words, fixit, ending: () => ending(newRun()) };
})();
