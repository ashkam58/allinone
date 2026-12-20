/* The seven question types. Each returns a promise with what happened: {tries, hints, shown, slips, given}. */
(function () {
  const C = window.Content, L = window.Logic, A = window.Sound, U = window.UI;
  const { $, $$, h, sleep, anim, icon, img, S, say, Board, mini, screen, sayHTML } = U, M = C.MOVES;
  const slip = k => { S.slips[k] = (S.slips[k] || 0) + 1; U.save(); }, fresh = () => ({ tries: 0, hints: 0, shown: false, slips: [], given: '' }), ms = n => U.calm ? 30 : n;
  const button = (id, ic, text, cls = '') => `<button class="btn ${cls}" data-${id}>${icon(ic)}<span>${text}</span></button>`;
  const RULES = [['<b>3</b>', 'The number says how many bridges touch that island.'], ['<b>1–2</b>', 'Two islands can share 1 or 2 bridges.'], [icon('x'), 'Bridges go straight and never cross.'], [icon('flag'), 'The parade must reach every island.']];
  const rulesHTML = `<ul class="rules">${RULES.map(r => `<li><i>${r[0]}</i><span>${r[1]}</span></li>`).join('')}</ul>`;
  const layout = (side = '') => `${sayHTML}<div class="play"><aside class="side">${side}${rulesHTML}</aside><div class="boardbox"></div></div><div class="bar"></div>`;
  const show = (html, cls) => screen(html, 'qboard ' + cls), counter = (n, text) => `<div class="left"><b>${n}</b><span>${text}</span></div>`;
  const bump = (el, v) => { if (el.textContent === String(v)) return; el.textContent = v; anim(el, [{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 260 }); };
  function rulesModal() {
    const el = h(`<div class="modal" role="dialog" aria-modal="true" aria-label="Rules and moves"><div class="panel"><button class="round" data-x aria-label="Close">${icon('close')}</button><h2>Rules</h2>${rulesHTML}<h3>How to build</h3><ul><li>Drag from one island to the next. Or tap two islands.</li><li>Do it again for a double bridge. Once more takes it away.</li><li>Use a buoy to mark a way that is closed.</li><li>On a keyboard: arrows move, Enter picks an island, then an arrow builds.</li></ul><h3>Thinking moves</h3><dl class="moves">${Object.values(M).map(m => `<dt>${m.name}</dt><dd>${m.say}</dd>`).join('')}</dl></div></div>`);
    document.body.append(el); $('[data-x]', el).onclick = () => { A.click(); el.remove(); }; $('[data-x]', el).focus();
  }

  /* ---------- hints: name the move, then show the place, then do one step ---------- */
  const where = k => k.isle !== undefined ? [k.isle] : k.isles || [], links = k => [...k.put.map(p => p[0]), ...(k.cap ? [k.cap[0]] : [])];
  function nudge(rows, k, level) {
    if (level === 1) return `Try the move "${M[k.why].name}". ` + (k.isle !== undefined ? `Look at ${C.isle(rows, k.isle)}.` : k.why === 'cut' ? `Look at ${C.names(rows, k.isles)}.` : `Test the way between ${C.link(rows, k.link)}.`);
    return { allin: 'Count what its ways can hold. Then look at its number.', each: 'What if one glowing way got no bridge? Could the other ways hold them all?', full: 'Some neighbours can\'t take more. Count only what still fits.', blocked: 'One way is blocked by a bridge. Count the ways that are left.', cut: k.cap ? 'What would happen to these islands if the glowing way were filled up?' : 'How else could these islands reach everyone?', whatif: `Suppose there were ${k.try ? 'a bridge' : 'no bridge'} on the glowing way. What goes wrong?` }[k.why];
  }
  const point = (g, k, deep) => { g.mark(where(k), [], 'look'); if (deep) g.mark([], links(k)); };

  /* Shows a whole solution one small step at a time. */
  async function walk(el, g, steps, texts, t) {
    const bar = $('.bar', el); for (let k = 0; k < steps.length; k++) {
      point(g, steps[k], true); say(texts[k]); await sleep(ms(520)); if (!U.alive(t)) return; g.step(steps[k]); const last = k === steps.length - 1;
      bar.innerHTML = `<span class="count">Step ${k + 1} of ${steps.length}</span>${last || steps.length < 8 ? '' : button('end', 'next', 'Show the end', 'ghost')}${button('go', 'next', last ? 'Done' : 'Next step', 'main')}`;
      const end = await new Promise(r => { $('[data-go]', bar).onclick = () => r(false); const e = $('[data-end]', bar); if (e) e.onclick = () => r(true); $('[data-go]', bar).focus({ preventScroll: true }); }); A.click(); g.unmark(); g.unmark('look'); if (end) { steps.slice(k + 1).forEach(x => L.apply(g.st, x)); g.paint(); return; }
    }
  }

  /* ---------- 1. Build it ---------- */
  function build(q, t, o = {}) {
    const R = fresh(), rows = q.b, el = show(layout(counter('', 'islands still wobble')), 'qbuild'), bar = $('.bar', el), num = $('.left b', el), box = $('.boardbox', el);
    return new Promise(res => {
      let level = 0, over = false, busy = false, crossed = 0, tooMany = 0, tricked = 0; const best = L.solutions(rows, 2), answer = best.length === 1 ? best[0] : null;
      const g = new Board(rows, { onChange, ways: () => S.ways, third: o.third }); box.append(g.el);
      bar.innerHTML = button('undo', 'undo', 'Undo', 'ghost tiny') + button('clear', 'close', 'Clear', 'ghost tiny') + `<button class="btn ghost" data-buoy aria-pressed="false" title="Mark a way as closed">${icon('buoy')}<span>Buoy</span></button>` + button('parade', 'flag', 'Parade', 'soft') + button('hint', 'bulb', 'Hint', 'main');
      const count = () => bump(num, g.view.short.length + g.view.over.length), calmDown = () => ['glow', 'look', 'check', 'wave', 'lit'].forEach(c => g.unmark(c)); count();
      say(q.say || (S.log.filter(x => x.type === 'build').length < 3 ? 'Drag between islands. Give each one its number of bridges.' : `Join all ${g.S.N} islands. Start where you are sure.`));
      function onChange(e, kind) {
        if (over) return; level = 0; calmDown(); count(); if (kind === 'cross') { crossed++; slip('cross'); if (crossed < 3) R.slips.push(`Tried to cross between ${C.link(rows, e)}`); say('Bonk! Bridges can\'t cross. The flashing bridge is in the way.', 'no'); return; }
        const v = g.view; if (v.solved) { finish(); return; }
        if (kind === 'build') { const l = g.S.links[e], i = v.over.find(x => x === l.a || x === l.b); if (i !== undefined) { tooMany++; slip('number'); R.slips.push(`Too many at ${C.isle(rows, i)}`); A.oops(); say(`${C.up(C.isle(rows, i))} has ${C.bridges(L.have(g.S, g.st, i))} now. Which one could go?`, 'no'); return; } }
        if (v.numbers && kind !== 'buoy') { tricked++; slip('cut'); R.slips.push('Numbers met, islands left out'); march(); }
      }
      async function march() { // the parade test
        if (busy || over) return; busy = true; g.pick(-1); const was = g.o.lock; g.o.lock = true; say(g.view.numbers ? 'All the numbers work! Now, can the parade reach everyone?' : 'Here comes the parade! How far can it go?'); const out = await g.parade(0); busy = false; g.o.lock = was; if (!U.alive(t) || over) return; setTimeout(() => g.unmark('lit'), 900);
        say(out.length ? g.view.numbers ? `The parade can't reach ${C.names(rows, out)}. They need a bridge to everyone else.` : `The parade got stuck. ${out.length} ${out.length === 1 ? 'island is' : 'islands are'} still waiting.` : 'The parade reaches everyone! Now check the numbers.', 'think');
      }
      async function finish() { over = true; R.tries = 1 + tricked + Math.max(0, tooMany - 1); R.given = C.answerText(rows, g.st.v); g.pick(-1); g.o.lock = true; $$('button', bar).forEach(b => { b.disabled = true; }); U.mood('joy'); g.el.classList.add('won'); await sleep(ms(420)); if (!U.alive(t)) return; await g.parade(0); res(R); }
      async function watch() { R.shown = true; over = true; g.o.lock = true; g.pick(-1); calmDown(); g.st = L.blank(rows); g.paint(); const w = C.walk(rows); await walk(el, g, w.steps, w.texts, t); if (U.alive(t)) { count(); finish(); } }
      const offer = () => { if ($('[data-watch]', bar)) return; $('[data-clear]', bar).outerHTML = button('watch', 'next', 'Show me', 'ghost'); $('[data-watch]', bar).onclick = () => { if (!busy) watch(); }; }, free = f => () => { if (!busy && !over) f(); };
      $('[data-undo]', bar).onclick = free(() => { if (!g.undo()) A.click(); }); $('[data-clear]', bar).onclick = free(() => g.clear()); $('[data-parade]', bar).onclick = free(() => { calmDown(); march(); });
      $('[data-buoy]', bar).onclick = free(() => { g.buoyMode = !g.buoyMode; g.pick(-1); A.click(); $('[data-buoy]', bar).setAttribute('aria-pressed', g.buoyMode); g.el.classList.toggle('buoying', g.buoyMode); if (g.buoyMode) say('Tap the water between two islands to mark that way as closed. Tap Buoy again to go back to building.'); });
      $('[data-hint]', bar).onclick = free(() => {
        R.hints++; A.pop(); if (R.hints >= 4) offer(); level++; g.unmark('check'); g.unmark('wave');
        if (answer) {
          const extra = answer.findIndex((n, e) => g.st.v[e] > n), shut = answer.findIndex((n, e) => g.st.m[e] < n), x = extra >= 0 ? extra : shut;
          if (x >= 0) {
            g.mark([], [x], 'check'); const at = C.link(rows, x); if (level === 1) { say(extra >= 0 ? `Check the bridge between ${at}. Follow it. Does it cause trouble?` : `Check the buoy between ${at}. Are you sure that way is closed?`, 'think'); return; }
            slip('guess'); R.slips.push(`Wrong ${extra >= 0 ? 'bridge' : 'buoy'} between ${at}`); const s = L.blank(rows); if (extra >= 0) s.v[x] = answer[x] + 1; const why = extra >= 0 ? C.deadEnd(rows, s) : []; g.past.push(L.copy(g.st)); if (extra >= 0) g.put(x, answer[x]); g.st.m[x] = 2; g.paint(); level = 0; count(); g.unmark('check');
            if (g.view.solved) finish(); else say(why.length && why.length < 3 ? `${why.join(' ')} So I took it away.` : `${extra >= 0 ? 'That bridge' : 'That buoy'} leads to a dead end later. So I took it away.`, 'think'); return;
          }
        }
        const k = L.nextStep(rows, g.st, 3); if (!k) { say('Look for an island that still wobbles. Count its open ways.', 'think'); return; } point(g, k, level >= 2);
        if (level >= 3) { g.past.push(L.copy(g.st)); const text = C.stepText(rows, k, g.st); g.step(k); g.unmark(); g.unmark('look'); level = 0; count(); if (g.view.solved) finish(); else say(text); } else say(nudge(rows, k, level), 'think');
      });
      if (o.onReady) o.onReady(g);
    });
  }

  /* ---------- 2. Sure or maybe? ---------- */
  function judge(q, t) {
    const R = fresh(), sol = C.solution(q), el = show(layout(), 'qjudge'), bar = $('.bar', el), g = new Board(q.b, { lock: true }), at = C.link(q.b, q.link); $('.boardbox', el).append(g.el); g.mark([], [q.link], 'ask');
    say(`Look at the way between ${at}. Must there be a bridge?`); bar.innerHTML = `<div class="choices three"><button class="btn no" data-v="-1">${icon('x')}<span>No, never</span></button><button class="btn maybe" data-v="0"><b class="q">?</b><span>Can't tell yet</span></button><button class="btn yes" data-v="1">${icon('v')}<span>Yes, it must</span></button></div>`;
    return new Promise(res => bar.onclick = async e => {
      const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; R.tries++; b.disabled = true;
      if (+b.dataset.v === sol.v) { R.given = $('span', b).textContent; bar.onclick = null; $$('button', bar).forEach(x => { x.disabled = true; }); b.classList.add('right'); g.unmark('ask'); if (sol.v > 0) g.put(q.link, 1); if (sol.v < 0) { g.st.m[q.link] = 0; g.paint(); } A.good(2); await sleep(ms(700)); res(R); return; }
      A.oops(); R.slips.push(`Chose "${$('span', b).textContent}"`);
      if (sol.v === 0) { slip('guess'); if (!$('.two', el)) $('.side', el).prepend(h(`<div class="two"><div><p>One way</p>${mini(q.b, sol.yes, { ring: q.link })}</div><div><p>Another way</p>${mini(q.b, sol.no, { ring: q.link })}</div></div>`)); say('Let\'s test it. Both of these boards follow every rule. So can we be sure?', 'think'); }
      else { slip('missed'); const k = C.walk(q.b, null, 2).steps[0]; g.mark(where(k), [], 'look'); say(R.tries > 1 ? sol.steps[sol.steps.length - 1] : `Something is certain here. Start with "${M[k.why].name}", then follow it to ${at}.`, 'think'); }
    });
  }

  /* ---------- 3. Find the slip ---------- */
  function slipQ(q, t) {
    const R = fresh(), sol = C.solution(q), el = show(layout(), 'qslip'), bar = $('.bar', el); bar.innerHTML = button('hint', 'bulb', 'Hint', 'main'); let over = false;
    const end = (() => { const s = C.stateOf(q.v); let e; while (!(e = L.broken(q.b, s))) { const k = L.nextStep(q.b, s, 2); if (!k) break; L.apply(s, k); } return e; })();
    return new Promise(res => {
      const g = new Board(q.b, { st: C.stateOf(q.v), onIsle(i) { if (over) return; A.note(g.pitch(i)); say('Tap a bridge, not an island.', 'think'); }, async onLink(e) {
        if (over) return; if (!g.st.v[e]) { A.click(); say('There is no bridge there. Tap a bridge.', 'think'); return; } R.tries++;
        if (e === q.bad) { over = true; R.given = C.link(q.b, e); g.unmark('look'); g.put(e, 0); A.good(2); await sleep(ms(800)); res(R); return; } slip('checking'); R.slips.push(`Tapped ${C.link(q.b, e)}`); A.oops(); g.shake(g.links[e]); say(`The bridge between ${C.link(q.b, e)} is fine. Follow another one to its end.`, 'think');
      } });
      $('.boardbox', el).append(g.el); say('One of these bridges is wrong. It leads to a dead end. Tap it.');
      $('[data-hint]', bar).onclick = () => { if (over) return; R.hints++; A.pop(); if (R.hints === 1) say('Keep building in your mind. Which island gets into trouble?', 'think'); else if (R.hints === 2 && end) { g.mark(end.isle !== undefined ? [end.isle] : end.isles, [], 'look'); say('The trouble shows up at the marked spot. Which bridge causes it?', 'think'); } else say(sol.steps[Math.min(R.hints - 2, sol.steps.length - 2)], 'think'); }; // one step of the dead end at a time
    });
  }

  /* ---------- 4. Choose the next move ---------- */
  function next(q, t) {
    const R = fresh(), st = C.stateOf(q.v, q.m), move = C.solution(q).move, el = show(layout(), 'qnext'), bar = $('.bar', el); bar.innerHTML = button('hint', 'bulb', 'Hint', 'main'); let over = false;
    return new Promise(res => {
      const g = new Board(q.b, { st, onIsle(i) { if (over) return; A.note(g.pitch(i)); say('Tap one of the glowing ways.', 'think'); }, async onLink(e) {
        if (over) return; if (!q.options.includes(e)) { A.click(); say('Choose one of the glowing ways.', 'think'); return; } R.tries++;
        if (e === q.good) { over = true; R.given = C.link(q.b, e); g.unmark('ask'); g.unmark('look'); g.put(e, g.st.v[e] + 1); A.good(2); await sleep(ms(800)); res(R); return; }
        slip('missed'); R.slips.push(`Chose ${C.link(q.b, e)}`); A.oops(); g.shake(g.links[e]); g.links[e].classList.remove('ask'); const s = L.copy(st); s.v[e]++; const why = C.deadEnd(q.b, s); say(why.length && why.length <= 2 ? `Try it in your mind. ${why.join(' ')}` : `Nothing forces a bridge between ${C.link(q.b, e)}. Look for an island with no choice.`, 'think');
      } });
      $('.boardbox', el).append(g.el); g.mark([], q.options, 'ask'); say(`${['', '', 'Two', 'Three', 'Four'][q.options.length]} ways glow. Only one must get a bridge right now. Which one?`);
      $('[data-hint]', bar).onclick = () => { if (over) return; R.hints++; A.pop(); g.mark(where(move), [], 'look'); say(R.hints > 2 ? C.stepText(q.b, move, st) : nudge(q.b, move, R.hints), 'think'); };
    });
  }

  /* ---------- 5. Parade check ---------- */
  function parade(q, t) {
    const R = fresh(), sol = C.solution(q), from = C.name(q.b, 0), el = show(layout(), 'qparade'), bar = $('.bar', el); bar.innerHTML = button('all', 'v', 'It reaches everyone', 'yes') + button('hint', 'bulb', 'Hint', 'main'); let over = false;
    return new Promise(res => {
      const win = async text => { over = true; R.given = text; $$('button', bar).forEach(b => { b.disabled = true; }); g.unmark('look'); await g.parade(0); A.good(2); await sleep(ms(700)); res(R); }, miss = (what, text) => { R.tries++; slip('cut'); R.slips.push(what); A.oops(); say(text, 'think'); };
      const g = new Board(q.b, { st: C.stateOf(q.v), onLink() { if (!over) { A.click(); say('Tap an island, not a bridge.', 'think'); } }, onIsle(i) { if (over) return; if (sol.out.includes(i)) { R.tries++; win(`Left out: ${C.name(q.b, i)}`); } else { miss(`Tapped ${C.name(q.b, i)}`, `The parade does get to ${C.name(q.b, i)}. Trace the bridges with your finger.`); g.shake(g.isles[i]); } } });
      $('.boardbox', el).append(g.el); g.isles[0].classList.add('start'); g.isles[0].append(h(`<span class="flagpin">${img('flag')}</span>`)); say(`All the numbers work. The parade starts at ${from}. Tap an island it can't reach, or say it reaches everyone.`);
      $('[data-all]', bar).onclick = () => { if (over) return; if (!sol.out.length) { R.tries++; win('It reaches everyone'); } else miss('Said it reaches everyone', `Not everyone! Start at ${from} and walk over every bridge. Who is left?`); };
      $('[data-hint]', bar).onclick = () => { if (over) return; R.hints++; A.pop(); const near = g.S.isl[0].ways.filter(e => g.st.v[e]).map(e => g.S.other(e, 0)); if (R.hints === 1) { g.mark([0, ...near], [], 'look'); say('These islands are joined to the start. Keep going from each one.', 'think'); } else { g.mark(g.S.isl.map((_, i) => i).filter(i => !sol.out.includes(i)), [], 'look'); say(sol.out.length ? 'The parade can reach all the marked islands. Who is not marked?' : 'The parade can reach all the marked islands. Is anyone missing?', 'think'); } };
    });
  }

  /* ---------- 6. Missing number ---------- */
  function hidden(q, t) {
    const R = fresh(), sol = C.solution(q), el = show(layout(counter('?', 'answers')), 'qhidden'), bar = $('.bar', el), box = $('.boardbox', el), num = $('.left b', el); let g = new Board(q.b, { lock: true }), over = false; box.append(g.el); g.mark([q.isle], [], 'ask');
    say('A number has washed away. Which number gives this board exactly one answer?'); bar.innerHTML = `<div class="choices">${q.options.map((n, i) => `<button class="btn num" data-n="${i}">${n}</button>`).join('')}</div>${button('hint', 'bulb', 'Hint', 'soft')}`;
    return new Promise(res => bar.onclick = async e => {
      if (over) return; const sum = L.shape(q.b).total; if (e.target.closest('[data-hint]')) { R.hints++; A.pop(); say(R.hints === 1 ? `The other numbers add up to ${sum}. Every bridge has two ends. So what kind of total do we need?` : `The total must be even. ${sum} is ${sum % 2 ? 'odd' : 'even'}, so the hidden number is ${sum % 2 ? 'odd' : 'even'} too.`, 'think'); return; }
      const b = e.target.closest('[data-n]'); if (!b || b.disabled) return; const i = +b.dataset.n, n = q.options[i], c = q.counts[i]; R.tries++; bump(num, c === 9 ? '9+' : c); $('b', g.isles[q.isle]).textContent = n;
      if (c === 1) { over = true; R.given = String(n); $$('button', bar).forEach(x => { x.disabled = true; }); b.classList.add('right'); await sleep(ms(350)); if (!U.alive(t)) return; g.el.remove(); g = new Board(sol.rows, { st: sol.final, lock: true }); box.append(g.el); A.good(3); await g.parade(0); res(R); }
      else { slip('enough'); R.slips.push(`Chose ${n}`); b.disabled = true; A.oops(); say(`With ${n}, ${C.hiddenText(q, i)}${c > 1 ? ' A fair puzzle has just one.' : ''}`, 'think'); }
    });
  }

  /* ---------- 7. Can it exist? ---------- */
  function exist(q, t) {
    const R = fresh(), V = L.shape(q.b), el = show(layout(), 'qexist'), bar = $('.bar', el), g = new Board(q.b, { ways: () => S.ways, onChange(e, kind) { if (kind === 'cross') say('Bonk! Bridges can\'t cross.', 'no'); } }); $('.boardbox', el).append(g.el);
    const most = V.isl.reduce((a, p, i) => p.n / p.ways.length > V.isl[a].n / V.isl[a].ways.length ? i : a, 0); let over = false;
    bar.innerHTML = `<div class="choices reasons">${Object.entries(C.REASON).map(([k, text]) => `<button class="btn ${k === 'ok' ? 'yes' : 'maybe'}" data-r="${k}"><span>${k === 'ok' ? 'Yes. It can be built' : 'No. ' + text}</span></button>`).join('')}</div>${button('hint', 'bulb', 'Hint', 'main')}`; say('Can this board be finished? If not, why not? You can build on it to test your ideas.');
    const back = { ok: 'Try to finish it. Something always goes wrong. Is it the numbers, or the joining?', much: `The fullest island is ${C.name(q.b, most)}. It wants ${V.isl[most].n}, and its ways can hold ${2 * V.isl[most].ways.length}. So that fits.`, odd: `Add up all the numbers. The total is ${V.total}. Is that odd?`, cut: q.reason === 'odd' ? 'There is a quicker reason. Try adding up all the numbers.' : 'Are you sure? There may be a way to join everyone.' };
    return new Promise(res => bar.onclick = async e => {
      if (over) return; if (e.target.closest('[data-hint]')) { R.hints++; A.pop(); say(['First check the biggest numbers. Can each island hold that many?', `Now add up all the numbers. You should get ${V.total}. Is it even?`, q.reason === 'cut' ? 'The numbers are fine. Now build it. Does anyone end up in a group of their own?' : q.reason === 'ok' ? 'Nothing is wrong so far. Build it and see.' : 'Every bridge has two ends, so the total must be even.'][Math.min(2, R.hints - 1)], 'think'); return; }
      const b = e.target.closest('[data-r]'); if (!b || b.disabled) return; R.tries++; const r = b.dataset.r;
      if (r === q.reason) { over = true; R.given = C.REASON[r]; g.pick(-1); g.o.lock = true; $$('button', bar).forEach(x => { x.disabled = true; }); b.classList.add('right'); A.good(3); const f = C.solution(q).final; if (f) { g.st = L.copy(f); g.paint(); await g.parade(0); } await sleep(ms(500)); res(R); } else { slip('exist'); R.slips.push(`Chose "${C.REASON[r]}"`); b.disabled = true; A.oops(); say(back[r], 'think'); }
    });
  }

  const types = { build, judge, slip: slipQ, next, parade, hidden, exist };
  window.Play = { ...types, walk, layout, show, counter, bump, button, point, where, links, slip, rulesModal, ask: (q, t, o) => types[q.type](q, t, o) };
})();
