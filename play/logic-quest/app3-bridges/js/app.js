/* Flow: Splash → story → Wobbly Pier → Crossed Planks → The Parade Test → Pon's Toolbox → Pebble Cove (easy)
         → Lantern Lagoon (the Even Secret, then medium) → Stormy Straits (hard) → The Great Span (boss) → Island Maker. */
(function () {
  const C = window.Content, L = window.Logic, A = window.Sound, U = window.UI, P = window.Play, M = C.MOVES;
  const { $, $$, h, esc, sleep, anim, img, icon, S, save, alive, newRun, screen, scene, progress, stars, sayHTML, say, talk, mood, Board, mini, confetti, calm } = U, btn = P.button, ms = n => calm ? 30 : n;
  const press = (el, sel) => new Promise(r => { const b = $(sel, el); b.onclick = () => { A.click(); r(); }; b.focus({ preventScroll: true }); });
  const STOPS = [
    { id: 'pier', name: 'Wobbly Pier', pic: 'bridge', note: 'Make them stand still', run: pier }, { id: 'planks', name: 'Crossed Planks', pic: 'planks', note: 'Can they both fit?', run: planks },
    { id: 'test', name: 'The Parade Test', pic: 'flag', note: 'Leave nobody out', run: paradeTest }, { id: 'toolbox', name: 'Pon\'s Toolbox', pic: 'toolbox', note: 'Six thinking moves', run: toolbox },
    { id: 'easy', name: 'Pebble Cove', pic: 'shell', note: 'Easy · 14 puzzles' }, { id: 'medium', name: 'Lantern Lagoon', pic: 'lamp', note: 'Medium · 14 puzzles' },
    { id: 'hard', name: 'Stormy Straits', pic: 'anchor', note: 'Hard · 14 puzzles' }, { id: 'boss', name: 'The Great Span', pic: 'lighthouse', note: 'Boss · 6 puzzles' }, { id: 'maker', name: 'Island Maker', pic: 'hammer', note: 'Build your own', run: t => X.maker(t) }
  ];
  const stop = id => STOPS.find(s => s.id === id), after = id => STOPS[STOPS.findIndex(s => s.id === id) + 1], nextOpen = () => STOPS.find(s => !S.done[s.id]) || STOPS[8];
  const title = s => { const [a, b] = s.split(' · '); $('#place').innerHTML = b ? `<span class="lg">${esc(a)} · </span>${esc(b)}` : esc(a); document.title = s + ' · Pon and the Wobbly Islands | LearnFun'; };
  const chrome = on => document.body.classList.toggle('inlesson', on);
  const clearUp = extra => document.body.style.setProperty('--lit', Math.min(1, (STOPS.filter(s => S.done[s.id]).length + (extra || 0)) / 7)); // the storm clears as stops are finished
  function go(id) { const s = stop(id), t = newRun(); closeAll(); chrome(true); title(s.name); clearUp(); scene('bay', true); progress(0); A.start(); return (s.run || (() => level(id, t)))(t); }

  /* ================= splash, story, start ================= */
  function splash() {
    newRun(); closeAll(); chrome(false); document.body.style.setProperty('--lit', 1); scene(S.done.boss ? 'festival' : 'bay', false); title('Wobbly Bay'); const going = Object.keys(S.done).length > 0;
    const el = screen(`<div class="hero"><div class="htext"><p class="kick">A bridge-building logic game · Ages 8–11</p><h1><span>Pon and the</span> Wobbly Islands</h1><p class="lead">A storm has broken every bridge in the bay. Join all the islands, so the parade can reach everyone.</p>
      <div class="row"><button class="btn main big" data-play>${icon('next')}<span>${going ? 'Keep going' : 'Play'}</span></button>${going ? `<button class="btn soft big" data-map>${icon('map')}<span>Map</span></button>` : ''}</div><button class="linky" data-parents>For parents and teachers</button></div><div class="hpic"><button class="glim float" aria-label="Pon, your guide">${img('pon-happy')}</button><span class="hmate">${img('poppy-happy')}</span></div></div>`, 'splash');
    const packed = async b => { if (U.art.done()) return; const s = $('span', b); $$('button', b.parentElement).forEach(x => { x.disabled = true; }); await U.art.ready(f => { s.textContent = `Packing tools ${Math.round(f * 100)}%`; }); };
    $('[data-play]', el).onclick = async e => { const b = e.currentTarget; await Promise.all([Promise.race([A.start(), sleep(700)]), packed(b)]); if (!b.isConnected) return; A.whoosh(); going ? go(nextOpen().id) : intro(); };
    if (going) $('[data-map]', el).onclick = async e => { const b = e.currentTarget; A.start(); await packed(b); if (b.isConnected) map(); }; $('[data-parents]', el).onclick = () => G.parents();
  }
  async function shots(list, t) {
    for (const s of list) {
      document.body.style.setProperty('--lit', s.lit || 0); scene(s.bg || 'bay', false); const el = screen(`<div class="film"><div class="actors">${s.cast.map((a, i) => `<span class="actor ${a[1] || ''}" style="--i:${i}">${img(a[0])}</span>`).join('')}</div><div class="caption"><p class="words">${s.text.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</p><div class="row"><button class="btn ghost" data-skip>Skip story</button><button class="btn main" data-go>${icon('next')}<span>${s.go || 'Next'}</span></button></div></div></div>`, 'story');
      A.whoosh(); let at = 0; $$('.words span', el).forEach(x => { x.dataset.at = at; at += x.textContent.length + 1; }); U.coach.text = s.text; talk(s.text, { box: $('.words', el) });
      const skip = await new Promise(r => { $('[data-go]', el).onclick = () => { A.click(); r(false); }; $('[data-skip]', el).onclick = () => { A.click(); r(true); }; $('[data-go]', el).focus({ preventScroll: true }); }); if (!alive(t)) return; if (skip) break;
    }
  }
  async function intro() {
    const t = newRun(); closeAll(); chrome(true); title('The story'); progress(0); await shots([
      { lit: 1, cast: [['pon-joy', 'fly']], text: 'This is Pon. Other crabs wear a shell. Pon wears a toolbox.' }, { lit: 0, cast: [['grumble-grumpy', 'drift']], text: 'Last night, a storm cloud called Grumble broke every bridge in Wobbly Bay.' },
      { lit: 0, cast: [['isle', 'tumble'], ['pon-no', 'pop'], ['isle', 'tumble']], text: 'Now the islands wobble and drift. Nobody can visit anybody.' }, { lit: .3, cast: [['poppy-think', 'pop'], ['pon-think', 'pop']], text: '"The parade is tomorrow," says Poppy. "We march to every island. Every single one!"', go: 'Let\'s build' }], t); if (alive(t)) pickStart();
  }
  function pickStart() {
    const t = newRun(); clearUp(); scene('bay', true); title('Pick a start'); const el = screen(`${sayHTML}<div class="starts"><button class="start" data-s="pier">${img('bridge')}<b>New to me</b><span>Discover the rules</span></button><button class="start" data-s="toolbox">${img('toolbox')}<b>I know the rules</b><span>Learn the six moves</span></button><button class="start" data-s="check">${img('lighthouse')}<b>I'm a pro</b><span>One puzzle to find my level</span></button></div>`); say('Have you played bridge puzzles before? They are also called Hashi.');
    el.onclick = async e => {
      const b = e.target.closest('[data-s]'); if (!b) return; A.tap(4); if (b.dataset.s !== 'check') { go(b.dataset.s); return; } el.onclick = null; const q = C.LEVELS.medium.qs[0], r = await P.build({ ...q, say: 'Your check puzzle. Give each island its number of bridges, and join them all.' }, t); if (!alive(t)) return; log({ ...q, id: 'check' }, 'check', r, 0);
      const good = !r.hints && !r.shown, to = good ? 'medium' : 'toolbox'; if (good) ['pier', 'planks', 'test', 'toolbox', 'easy'].forEach(x => { S.done[x] = true; }); save(); await sheet('Level found!', 3, `<p>${good ? 'Solved with no hints. You start at Lantern Lagoon.' : 'Good thinking. The six moves will make you faster.'} The map lets you go anywhere.</p>`, 'Go to ' + stop(to).name); if (alive(t)) go(to);
    };
  }

  /* ================= sheets ================= */
  const starRow = n => `<span class="stars3" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}" style="--k:${k}">${icon('star')}</i>`).join('')}</span>`;
  function sheet(head, n, body, next = 'Next', more = '') {
    const old = $('.sheet'); if (old) old.remove(); const el = h(`<div class="sheet" role="dialog" aria-label="${esc(head)}"><div class="sin"><div class="shead">${n ? starRow(n) : ''}<h2>${head}</h2></div><div class="sbody">${body}</div><div class="row">${more}<button class="btn main" data-go>${icon('next')}<span>${next}</span></button></div></div></div>`); U.stage.append(el); anim($('.sin', el), [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360 });
    return new Promise(r => { $$('[data-go],[data-alt]', el).forEach(b => b.onclick = () => { A.click(); el.remove(); r(b.dataset.alt || 'next'); }); $('[data-go]', el).focus({ preventScroll: true }); });
  }
  function rule(head, text, pic = '') { confetti(50); A.win(); mood('joy'); talk(`${head}. ${text}`); return sheet(head, 0, `<div class="rule">${pic}<p>${text}</p></div>`, 'Got it'); }
  async function finish(id, t, text) {
    const first = !S.done[id]; S.done[id] = true; if (first && S.days.shield < 2) S.days.shield++; save(); if (first) stars(5); clearUp(); progress(1); const n = after(id); confetti(120); A.win();
    const el = screen(`<div class="done"><button class="glim" aria-label="Pon">${img('pon-dance')}</button><h1>${stop(id).name}<br>${id === 'boss' ? 'is built!' : 'is steady!'}</h1><p class="lead">${text}</p><p class="got">${icon('star')} ${S.stars} stars</p><div class="row">${n ? `<button class="btn main big" data-n>${icon('next')}<span>Next: ${n.name}</span></button>` : ''}${C.LEVELS[id] ? '<button class="btn soft" data-more><span>More puzzles</span></button>' : ''}<button class="btn ghost" data-map>${icon('map')}<span>Map</span></button></div></div>`, 'center');
    talk(`${stop(id).name}. ${text}`); mood('dance'); if (n) { $('[data-n]', el).onclick = () => { A.click(); go(n.id); }; $('[data-n]', el).focus({ preventScroll: true }); } if ($('[data-more]', el)) $('[data-more]', el).onclick = () => endless(id); $('[data-map]', el).onclick = map;
  }
  /* Pick one of a few ideas. Wrong ideas stay open to talk about, and tries are unlimited. */
  function choose(el, options, right, wrong) {
    const box = $('.codes', el); box.innerHTML = options.map((o, i) => `<button class="clue opt" data-o="${i}"><i>${'ABC'[i]}</i><span>${o}</span></button>`).join(''); let miss = 0;
    return new Promise(r => { box.onclick = e => { const b = e.target.closest('[data-o]'); if (!b || b.disabled) return; if (+b.dataset.o === right) { box.onclick = null; b.classList.add('right'); A.good(3); mood('joy'); setTimeout(r, ms(700)); } else { b.disabled = true; b.classList.add('off'); A.oops(); say(wrong[Math.min(miss++, wrong.length - 1)], 'think'); } }; });
  }

  /* ================= 1. Wobbly Pier: make them stand still, then work out what the numbers count ================= */
  async function pier(t) {
    const boards = C.LESSON.pier, asks = ['These islands wobble. Drag from one to the other. Or tap one, then the other.', 'Three islands wobble now. Make them all stand still.', 'A bigger bunch! Make every island stand still.'];
    for (const [k, b] of boards.entries()) {
      const el = P.show(P.layout(P.counter('', 'islands still wobble')), 'qlesson norules'), num = $('.left b', el), bar = $('.bar', el); bar.innerHTML = btn('undo', 'undo', 'Undo', 'ghost') + btn('hint', 'bulb', 'Hint', 'main'); title(`Wobbly Pier · ${k + 1} of 4`); say(asks[k]);
      await new Promise(r => {
        let over = false; const g = new Board(b, { third: k > 0, ways: () => k < 2, noBuoy: true, async onChange(e, kind) {
          if (over) return; $$('.hand', g.el).forEach(x => x.remove()); g.unmark(); const v = g.view; P.bump(num, v.short.length + v.over.length);
          if (v.solved) { over = true; g.o.lock = true; g.pick(-1); A.good(k + 2); say(['Steady! The bridge holds them still.', 'All steady! Some pairs needed a double bridge.', 'Not a wobble left!'][k], 'joy'); await sleep(ms(1500)); r(); return; }
          if (kind === 'cross') say('Bonk! A bridge is already in the way.', 'no'); else if (v.over.length) say('Too many planks! That island shakes even more. Take a bridge away.', 'no'); else if (v.numbers) say('They all stand still, but they are in separate groups. Try another way, so that everyone is joined.', 'think'); else if (kind === 'build' && k) say('It still wobbles. Does it need one more bridge, or a bridge to someone else?', 'think');
        } });
        P.bump(num, g.view.short.length); $('.boardbox', el).append(g.el); if (!k && !calm) g.sea.append(h('<span class="hand" aria-hidden="true"></span>')); $('[data-undo]', bar).onclick = () => { if (!g.undo()) A.click(); };
        $('[data-hint]', bar).onclick = () => { if (over) return; A.pop(); const w = L.solutions(b, 1)[0], bad = w.findIndex((n, e) => g.st.v[e] > n), miss = w.findIndex((n, e) => g.st.v[e] < n); g.mark([], [bad >= 0 ? bad : miss]); say(bad >= 0 ? 'What if the glowing way had fewer bridges?' : 'Try building on the glowing way.', 'think'); };
      }); if (!alive(t)) return; progress((k + 1) / 4.4);
      if (k === 1) { await rule('Two is the most', 'Two islands can share one bridge or a double bridge. A third one falls in the water.', mini(b, L.filled(L.solutions(b, 1)[0]))); if (!alive(t)) return; }
    }
    title('Wobbly Pier · 4 of 4'); const b = boards[2], e = C.LESSON.even[1], el = screen(`${sayHTML}<div class="examples">${[b, e].map(x => mini(x, L.filled(L.solutions(x, 1)[0]))).join('')}</div><div class="options codes"></div>`, 'qcode'); say('These boards are steady. What do the numbers count?');
    await choose(el, C.LESSON.code, 1, ['Test your idea on every number. Does it work for all of them?', 'Pick one island. Count the planks that touch it.']); if (!alive(t)) return;
    await rule('The Number rule', 'The number says how many bridges touch that island. A double bridge counts as two.', mini(b, L.filled(L.solutions(b, 1)[0]))); if (alive(t)) finish('pier', t, 'You worked out what the numbers mean, all by yourself.');
  }

  /* ================= 2. Crossed Planks: predict, then test ================= */
  async function planks(t) {
    const b = C.LESSON.cross, el = P.show(P.layout(), 'qlesson norules'), bar = $('.bar', el); say('One bridge could go across. One could go up and down. Can both be built at the same time?'); bar.innerHTML = `<div class="choices"><button class="btn yes" data-a="1"><span>Yes, both fit</span></button><button class="btn no" data-a="0"><span>No, only one fits</span></button></div>`;
    const still = new Board(b, { lock: true }); $('.boardbox', el).append(still.el); const guess = await new Promise(r => { bar.onclick = e => { const x = e.target.closest('[data-a]'); if (x) { A.click(); r(x.dataset.a === '1'); } }; }); if (!alive(t)) return; bar.onclick = null; bar.innerHTML = ''; progress(.2);
    await new Promise(r => { let over = false; const g = new Board(b, { ways: () => true, noBuoy: true, async onChange(e, kind) { if (over) return; if (kind === 'cross') { over = true; g.o.lock = true; say(guess ? 'Bonk! They can\'t both fit. Good thing we tested it.' : 'Bonk! You were right. Only one can fit.', guess ? 'think' : 'joy'); await sleep(ms(1900)); r(); } else if (kind === 'build') say('One is up. Now try the other one.'); } }); still.el.replaceWith(g.el); say(`You think ${guess ? 'both fit' : 'only one fits'}. Let's test it. Build both bridges.`); }); if (!alive(t)) return; progress(.4);
    await rule('No crossing', 'Bridges go straight, and they never cross. So one bridge can close another way.', mini(b, { v: L.shape(b).links.map(l => l.flat ? 1 : 0), m: [2, 2] })); if (!alive(t)) return;
    const q = { id: 'planks', type: 'build', skill: M.blocked.name, b: C.LESSON.planks, say: 'Now a whole board. One bridge will block another way. Start where you are sure.' }, t0 = Date.now(), r = await P.build(q, t); if (!alive(t)) return; log(q, 'lesson', r, Date.now() - t0); stars(score(r));
    await sheet('Bridge builder!', score(r), '<p>Each bridge you build tells you something about the ways that are left.</p>'); if (alive(t)) finish('planks', t, 'You can use one bridge to rule out another.');
  }

  /* ================= 3. The Parade Test: numbers are not enough ================= */
  async function paradeTest(t) {
    const { b, v } = C.LESSON.ring, el = P.show(P.layout(P.counter('', 'islands left out')), 'qlesson norules'), bar = $('.bar', el), num = $('.left b', el); num.textContent = '?'; bar.innerHTML = btn('undo', 'undo', 'Undo', 'ghost') + btn('parade', 'flag', 'Start the parade', 'main'); say('Every number works. Will the parade reach everyone? Press the button and watch.');
    await new Promise(r => {
      let over = false, busy = false, seen = false; const g = new Board(b, { st: C.stateOf(v), lock: true, noBuoy: true, async onChange(e, kind) {
        if (over) return; g.unmark('wave'); g.unmark('lit'); const n = g.view.parts.length; num.textContent = '?'; if (g.view.solved) { over = true; g.o.lock = true; g.pick(-1); say('Every number works, and everyone is joined!', 'joy'); await g.parade(0); num.textContent = 0; A.good(3); await sleep(ms(1100)); r(); } else if (kind === 'cross') say('Bonk! Bridges can\'t cross.', 'no'); else if (g.view.numbers) say(`The numbers work, but there are ${n} separate groups. Try the parade, or change something.`, 'think');
      } }); $('.boardbox', el).append(g.el); $('[data-undo]', bar).onclick = () => { if (!busy && !g.undo()) A.click(); };
      $('[data-parade]', bar).onclick = async () => { if (busy || over) return; busy = true; g.o.lock = true; const out = await g.parade(0); busy = false; if (!alive(t) || over) return; g.o.lock = false; num.textContent = out.length; g.unmark('lit'); say(seen ? `${out.length} islands can't join in. Use single bridges to make a path around.` : 'Oh no! Two islands are left out. Change the bridges, so the parade reaches everyone.', 'think'); seen = true; };
    }); if (!alive(t)) return; progress(.45);
    await rule('The Parade rule', 'Every island must be joined in one big group. Right numbers are not enough.', mini(b, C.stateOf('1111'))); if (!alive(t)) return;
    const q = { id: 'parade', type: 'build', skill: M.cut.name, b: C.LESSON.paradeBoard, say: 'This board has a trap. You can make every number work and still leave someone out.' }, t0 = Date.now(), r = await P.build(q, t); if (!alive(t)) return; log(q, 'lesson', r, Date.now() - t0); stars(score(r));
    await sheet('Parade time!', score(r), '<p>Check each island. Then check the whole board.</p>'); if (alive(t)) finish('test', t, 'You check the whole board, not just each island.');
  }

  /* ================= 4. Pon's Toolbox: do it first, then name it ================= */
  async function toolbox(t) {
    const N = L.ORDER.length * 2; let k = 0;
    for (const id of L.ORDER) for (const [round, m] of C.LESSON.moves[id].entries()) {
      const st = C.stateOf(m.v, m.m), s = L.nextStep(m.b, st, 3), el = P.show(P.layout(P.counter(k + 1, `of ${N}`) + (round ? `<div class="movecard"><b>${M[id].name}</b><p>${M[id].say}</p></div>` : '')), 'qlesson norules'), bar = $('.bar', el); title(`Pon's Toolbox · ${k + 1} of ${N}`);
      if (s.isle === undefined) await whatIf(m, st, s, el, t, round, id); else await new Promise(r => {
        const left = new Map(s.put), V = L.shape(m.b), who = C.isle(m.b, s.isle), ask = { allin: `Look at ${who}. Which bridges must it have? Build them all.`, each: `Look at ${who}. Build only the bridges you can be sure of.`, full: `Look at ${who}. Can every neighbour still take a bridge? Build what must be true.`, blocked: `Look at ${who}. One of its ways is blocked. Build what must be true.` }[id]; let miss = 0;
        const g = new Board(m.b, { st, ways: () => !round, onLink(e) {
          if (!left.size) return; if (left.has(e)) { g.unmark(); g.put(e, g.st.v[e] + 1); left.get(e) > 1 ? left.set(e, left.get(e) - 1) : left.delete(e); if (!left.size) { g.pick(-1); g.unmark('look'); g.o.lock = true; A.good(round + 2); say(C.stepText(m.b, s, st), 'joy'); setTimeout(r, ms(1700)); } return; }
          A.oops(); g.shake(g.links[e]); miss++; if (miss > 1) g.mark([], [...left.keys()]); say(!V.isl[s.isle].ways.includes(e) ? `Use only the ways from ${who}.` : L.crossed(V, st, e) ? 'A bridge blocks that way. Look at the others.' : !L.room(V, st, e) ? 'That neighbour can\'t take any more.' : 'You can\'t be sure about that one yet. Find the bridges that have to be there.', 'think');
        } });
        $('.boardbox', el).append(g.el); g.mark([s.isle], [], 'look'); say(round ? `Use "${M[id].name}". ${ask}` : ask); bar.innerHTML = btn('hint', 'bulb', 'Hint', 'main'); $('[data-hint]', bar).onclick = () => { if (!left.size) return; A.pop(); g.mark([], [...left.keys()]); say(C.stepText(m.b, s, st), 'think'); };
      });
      if (!alive(t)) return; k++; progress(k / (N + 1)); if (!round) { await rule(`You used "${M[id].name}"`, M[id].say); if (!alive(t)) return; } else { S.moves[id] = (S.moves[id] || 0) + 1; save(); }
    }
    title('Pon\'s Toolbox · Your turn'); const q = { id: 'toolbox', type: 'build', skill: M.cut.name, b: C.LESSON.youDo, say: 'Your turn. This board needs most of your moves. Hints are here if you want them.' }, t0 = Date.now(), r = await P.build(q, t); if (!alive(t)) return; log(q, 'lesson', r, Date.now() - t0); stars(score(r));
    await sheet('Tools ready!', score(r), '<p>You solved a real bridge puzzle with your own moves.</p>'); if (alive(t)) finish('toolbox', t, 'You know six moves that solve any board in this bay.');
  }
  async function whatIf(m, st, s, el, t, round, id) { // try an idea, follow it, and see it fail
    const g = new Board(m.b, { st, lock: true }), V = L.shape(m.b), e = s.link, n = s.why === 'cut' ? L.room(V, st, e) : s.try || 0, what = n > 1 || (st.v[e] && n) ? 'a double bridge' : 'a bridge', at = C.link(m.b, e), bar = $('.bar', el); $('.boardbox', el).append(g.el); g.mark([], [e]);
    say(round ? `Use "${M[id].name}". What if there were ${what} between ${at}?` : `We can't be sure about the glowing way. So let's test it. What if there were ${what} there?`); bar.innerHTML = btn('go', 'next', 'Try it', 'main'); await press(el, '[data-go]'); if (!alive(t)) return; g.unmark(); g.put(e, st.v[e] + n); g.mark([V.links[e].a, V.links[e].b], [], 'look');
    for (const x of s.chain || []) { say(`Then: ${C.stepText(m.b, x, g.st)}`); P.point(g, x, false); bar.innerHTML = btn('go', 'next', 'Then what?', 'main'); await press(el, '[data-go]'); if (!alive(t)) return; g.step(x); }
    const end = s.end || { why: 'cut', isles: s.isles }; g.unmark('look'); if (end.why === 'cut') g.mark(end.isles, [], 'wave'); else g.mark([end.isle], [], 'look'); A.oops();
    say(end.why === 'cut' ? `Look at ${C.names(m.b, end.isles)}. The others can't reach them now. So what do we know about ${what} between ${at}?` : `Look at ${C.isle(m.b, end.isle)}. It can't get the right number now. So what do we know about ${what} between ${at}?`, 'think'); bar.innerHTML = '<div class="choices"><button class="btn yes" data-a="1"><span>It can stay</span></button><button class="btn no" data-a="0"><span>It can\'t be there</span></button></div>';
    await new Promise(r => { bar.onclick = ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.dataset.a === '1') { A.oops(); b.disabled = true; say('It led to trouble. So can it be right?', 'think'); return; } bar.onclick = null; b.classList.add('right'); g.st = L.copy(st); g.unmark('wave'); g.unmark('look'); L.apply(g.st, { put: [], cap: s.cap }); g.paint(); A.good(3); say(s.cap[1] ? 'Right. One bridge is the most there.' : 'Right. A buoy marks the way as closed.', 'joy'); setTimeout(r, ms(1500)); }; });
  }

  /* ================= the Even Secret (opens Lantern Lagoon) ================= */
  async function evenSecret(t) {
    const boards = C.LESSON.even, totals = []; title('Lantern Lagoon · The Even Secret');
    for (const [k, b] of boards.entries()) {
      const el = P.show(P.layout(P.counter(0, 'total') + `<div class="totals">${totals.map(x => `<b>${x}</b>`).join('')}</div>`), 'qlesson norules adder'), num = $('.left b', el); say(k ? 'Another board. Tap every island again.' : 'There is a secret hidden in every board. Tap every island to add up its number.');
      await new Promise(r => { let sum = 0, n = 0; const g = new Board(b, { st: L.filled(L.solutions(b, 1)[0]), onLink() {}, onIsle(i) { const x = g.isles[i]; if (x.classList.contains('added')) return; x.classList.add('added'); sum += g.S.isl[i].n; P.bump(num, sum); A.note(2 + n++); if (n === g.S.N) { totals.push(sum); A.good(k + 1); say(`This board adds up to ${sum}.`, 'joy'); setTimeout(r, ms(1300)); } } }); $('.boardbox', el).append(g.el); }); if (!alive(t)) return; progress((k + 1) / 6);
    }
    const el = screen(`${sayHTML}<div class="examples totals">${totals.map(x => `<b>${x}</b>`).join('')}</div><div class="options codes"></div>`, 'qcode'); say('Three boards, three totals. What do the totals have in common?'); await choose(el, ['They are all odd', 'They are all in the 5 times table', 'They are all even'], 2, ['Check each total. Can you split it into two equal parts?', 'Think about 2, 4, 6, 8.']); if (!alive(t)) return; progress(.66);
    const b = boards[2], el2 = P.show(P.layout(P.counter(0, 'bridge ends')), 'qlesson norules adder'), num = $('.left b', el2); say('But why? Tap every bridge. Each bridge has two ends, so count 2 for each one.');
    await new Promise(r => { let sum = 0; const v = L.solutions(b, 1)[0], need = v.reduce((a, x) => a + x, 0) * 2, g = new Board(b, { st: L.filled(v), onIsle(i) { A.note(g.pitch(i)); say('Tap a bridge this time.', 'think'); }, onLink(e) { const x = g.links[e]; if (!v[e] || x.classList.contains('added')) return; x.classList.add('added'); sum += 2 * v[e]; P.bump(num, sum); A.bridge(g.pitch(g.S.links[e].a), g.pitch(g.S.links[e].b), v[e] > 1); if (sum === need) { A.good(3); say(`${need} bridge ends, and the numbers add up to ${need} too!`, 'joy'); setTimeout(r, ms(1700)); } else if (v[e] > 1) say('A double bridge has four ends.'); } }); $('.boardbox', el2).append(g.el); }); if (!alive(t)) return; progress(.9);
    S.even = true; save(); stars(3); await rule('The Even Secret', 'Every bridge has two ends, so it is counted twice. The total is always even. An odd total can never be built.');
  }

  /* ================= 5–8. Practice ================= */
  const CHEERS = ['Rock steady!', 'Bridge builder!', 'Not a wobble!', 'Sharp thinking!', 'Everyone is joined!', 'Parade time!', 'Master of planks!'], score = r => r.shown ? 1 : r.hints === 0 && r.tries <= 1 ? 3 : r.hints <= 2 && r.tries <= 3 ? 2 : 1;
  function log(q, lv, r, time) { const s = score(r); S.log.push({ id: q.id, lv, type: q.type, skill: q.skill, given: r.given, slips: r.slips.slice(0, 6), tries: r.tries, hints: r.hints, shown: r.shown, s, ms: time, at: Date.now() }); if (S.log.length > 500) S.log.shift(); if (C.LEVELS[lv]) { S.best[q.id] = Math.max(S.best[q.id] || 0, s); S.review = S.review.filter(x => x !== q.id); if (s === 1) S.review.push(q.id); } S.streak = s === 3 ? S.streak + 1 : 0; save(); return s; }
  async function one(q, lv, t, last) {
    const t0 = Date.now(), r = await P.ask(q, t); if (!alive(t)) return null; const s = log(q, lv, r, Date.now() - t0), sol = C.solution(q); stars(s); A.good(Math.max(1, S.streak)); mood('joy'); if (s === 3) confetti(50);
    const head = r.shown ? 'Now you know how!' : CHEERS[S.log.length % CHEERS.length], why = q.type === 'build' ? (r.shown ? 'Watch for the move that starts it. Then try the next one yourself.' : `A key move here was "${q.skill}".`) : sol.steps[sol.steps.length - 1]; talk(`${head} ${why}`);
    await sheet(head, s, `<p>${esc(why)}</p>${q.type === 'build' ? '' : `<p><b class="ans">${esc(sol.answer)}</b></p>`}<details><summary>See each step</summary>${sol.final ? mini(sol.rows || q.b, sol.final, { coords: true, out: sol.out }) : ''}<ol>${sol.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>`, last ? 'Finish' : 'Next puzzle'); if (!alive(t)) return null; if (S.streak > 0 && S.streak % 5 === 0) await X.jam(true); return s;
  }
  const seed = () => { S.seed = (S.seed * 48271 + 11) % 2147483647; save(); return S.seed; };
  function newOne(lv) { const b = C.endless(lv, seed()); return { id: 'new', type: 'build', skill: C.skillOf(b), b }; }
  async function level(id, t) {
    const lv = C.LEVELS[id], n = lv.qs.length; let k = S.pos[id] || 0; if (k >= n) k = 0;
    if (id === 'medium' && !S.even) { await evenSecret(t); if (!alive(t)) return; }
    if (id === 'boss' && !k) { await shots([{ lit: .35, cast: [['grumble-grumpy', 'drift']], text: '"Go away!" rumbles Grumble. "I break bridges. That is what I do."' }, { lit: .35, cast: [['pon-think', 'pop'], ['grumble-grumpy', 'drift']], text: 'Pon looks up and wonders. Why is Grumble so grumpy?', go: 'Build the Great Span' }], t); if (!alive(t)) return; }
    for (; k < n; k++) {
      scene('bay', true); clearUp(k / n); progress(k / n); title(`${lv.name} · ${k + 1} of ${n}`); const s = await one(lv.qs[k], id, t, k === n - 1); if (s === null) return; S.pos[id] = k + 1; save(); clearUp((k + 1) / n); progress((k + 1) / n);
      if (s === 1 && k < n - 1 && id !== 'easy') { const a = await sheet('Want a warm-up?', 0, '<p>That one was tough. A gentler board can sharpen the move.</p>', 'Yes, a warm-up', '<button class="btn ghost" data-alt="skip"><span>Keep going</span></button>'); if (!alive(t)) return; if (a === 'next' && await one(newOne(id === 'medium' ? 'easy' : 'medium'), 'extra', t) === null) return; }
    }
    S.pos[id] = 0; save(); if (id === 'boss') return ending(t); finish(id, t, { easy: 'You start with what is certain. Each bridge makes the next one easier.', medium: 'You can spot blocked ways, and you never leave anyone out.', hard: 'You think about the whole board at once. That is real mathematics.' }[id]);
  }
  async function ending(t) {
    S.done.boss = true; save(); stars(10); A.win(); await shots([{ lit: .6, cast: [['grumble-sad', 'drift']], text: '"You built a bridge to everyone," sniffs Grumble. "Nobody ever built one to me."' }, { lit: 1, cast: [['pon-think', 'pop'], ['bridge', 'fly'], ['grumble-sad', 'drift']], text: 'Pon opens the toolbox. There is one more bridge to build.' }, { bg: 'festival', lit: 1, cast: [['poppy-joy', 'pop'], ['pon-dance', 'pop'], ['grumble-joy', 'pop']], text: 'Now the parade can reach everyone. Every single one.', go: 'Hooray!' }], t); if (!alive(t)) return; scene('festival', true); finish('boss', t, 'Nobody is left out. Not even a storm cloud.');
  }
  async function endless(lv) {
    const t = newRun(), name = C.LEVELS[lv].name; closeAll(); chrome(true); clearUp(); scene('bay', true); A.start(); let got = 0; for (let k = 0; k < 5; k++) { title(`${name} extra · ${k + 1} of 5`); progress(k / 5); const s = await one(newOne(lv), 'extra', t, k === 4); if (s === null) return; got += s; } progress(1); const a = await sheet('Round complete!', 3, `<p>You earned ${got} stars. The next round has new boards.</p>`, 'Another round', '<button class="btn ghost" data-alt="map"><span>Map</span></button>'); if (alive(t)) a === 'map' ? map() : endless(lv);
  }
  async function review() {
    const t = newRun(), all = Object.values(C.LEVELS).flatMap(l => l.qs.map(q => [q, l.id])); closeAll(); chrome(true); clearUp(); scene('bay', true); A.start(); const seen = all.filter(([q]) => S.best[q.id]), hard = all.filter(([q]) => S.review.includes(q.id)).slice(0, 4), list = [...hard, ...seen.filter(x => !hard.includes(x)).sort(() => Math.random() - .5).slice(0, 5 - hard.length)]; while (list.length < 4) list.push([newOne('easy'), 'extra']);
    for (const [k, [q, lv]] of list.entries()) { title(`Mixed review · ${k + 1} of ${list.length}`); progress(k / list.length); if (await one(q, lv, t, k === list.length - 1) === null) return; } progress(1); await sheet('Review complete!', 3, '<p>Coming back to a puzzle later makes the move stick.</p>', 'Map'); if (alive(t)) map();
  }

  /* ================= map ================= */
  function map() {
    newRun(); closeAll(); chrome(false); clearUp(); scene(S.done.boss ? 'festival' : 'bay', true); title('Map'); progress(STOPS.filter(s => S.done[s.id]).length / STOPS.length); const now = nextOpen();
    const el = screen(`<h1 class="mh">Wobbly Bay</h1><div class="path"><svg aria-hidden="true"></svg>${STOPS.map((s, i) => `<button class="node ${S.done[s.id] ? 'done' : ''} ${s === now ? 'now' : ''}" style="--i:${i}" data-go="${s.id}"><span class="orb">${img(s.pic)}${S.done[s.id] ? `<i>${icon('v')}</i>` : ''}</span><b>${s.name}</b><small>${s.note}</small></button>`).join('')}</div><div class="row extras onward"><button class="btn main" data-go="${now.id}">${icon('next')}<span>${S.done[now.id] ? 'Play' : 'Continue'}: ${now.name}</span></button></div><div class="row extras"><button class="btn soft" data-x="review"><span>Mixed review${S.review.length ? ` (${S.review.length} tricky)` : ''}</span></button><button class="btn soft" data-x="words"><span>Word corner</span></button><button class="btn soft" data-x="jam"><span>Island jam</span></button></div><div class="row extras"><b class="lbl">Endless new boards</b>${['easy', 'medium', 'hard'].map(x => `<button class="btn ghost" data-e="${x}"><span>${C.LEVELS[x].tag}</span></button>`).join('')}</div>`, 'mapview');
    const draw = () => { const box = $('.path', el); if (!box || !box.isConnected) return; const b = box.getBoundingClientRect(), pts = $$('.orb', el).map(o => { const r = o.getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; }), d = pts.map((q, i) => { if (!i) return `M${q}`; const a = pts[i - 1], m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2]; return Math.abs(a[1] - q[1]) > Math.abs(a[0] - q[0]) ? `C${a[0]},${m[1]} ${q[0]},${m[1]} ${q}` : `C${m[0]},${a[1]} ${m[0]},${q[1]} ${q}`; }).join(' '); $('svg', box).innerHTML = `<path d="${d}" class="p1"/><path d="${d}" class="p2"/>`; }; setTimeout(draw, 420); draw(); window.onresize = draw;
    el.onclick = e => { const b = e.target.closest('[data-go],[data-x],[data-e]'); if (!b) return; A.start(); A.tap(3); if (b.dataset.go) go(b.dataset.go); else if (b.dataset.e) endless(b.dataset.e); else ({ review, words: X.words, jam: () => X.jam(false) })[b.dataset.x](); };
  }

  /* ================= top bar & menu ================= */
  const closeAll = () => { $$('.modal,.teacher').forEach(x => x.remove()); document.onkeydown = null; menu(false); U.sweepUp(); };
  function menu(on) { $('#menu').hidden = !on; $('#btnMenu').setAttribute('aria-expanded', on); }
  const sync = () => { $$('[data-sw]').forEach(b => { const k = b.dataset.sw; b.setAttribute('aria-checked', k === 'focus' ? document.body.classList.contains('focus') : k === 'ways' ? S.ways : A.state[k]); }); $('#btnMusic').setAttribute('aria-pressed', A.state.music); $('#vol').value = A.state.vol; };
  const F = { STOPS, stop, nextOpen, go, map, title, chrome, scene, closeAll, sheet, starRow, finish, log, score, splash }, X = window.Extras(F), G = window.Grown(F);
  $('#btnMenu').onclick = () => { A.click(); menu($('#menu').hidden); }; $('#btnMap').onclick = () => { A.start(); map(); }; $('#btnMusic').onclick = async () => { const was = A.state.music; await A.start(); A.set('music', !was); sync(); }; $('#vol').oninput = e => A.set('vol', +e.target.value);
  $('#menu').onclick = e => {
    const b = e.target.closest('[data-sw],[data-menu]'); if (!b) return; const k = b.dataset.sw; if (k === 'focus') document.body.classList.toggle('focus'); else if (k === 'ways') { S.ways = !S.ways; save(); document.dispatchEvent(new Event('ways')); } else if (k) A.set(k, !A.state[k]); else { menu(false); ({ home: splash, parents: G.parents, teacher: G.gate, story: intro, rules: P.rulesModal })[b.dataset.menu](); } sync();
  };
  document.addEventListener('pointerdown', e => { A.start(); if (!$('#menu').hidden && !e.target.closest('#menu,#btnMenu')) menu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); const m = $('.modal:not(.jam)'); if (m) m.remove(); if (document.body.classList.contains('focus')) { document.body.classList.remove('focus'); sync(); } } });
  sync(); stars(0); splash(); window.PQ = { go, map, splash, endless, review, teacher: G.teacher, parents: G.parents, jam: X.jam, words: X.words, ending: () => ending(newRun()) };
})();
