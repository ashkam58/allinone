/* The five question types. Each returns a promise with what happened: {tries, hints, shown, slips, given}. */
(function () {
  const C = window.Content, L = window.Logic, A = window.Sound, U = window.UI;
  const { $, $$, h, sleep, anim, icon, img, S, say, Board, mini, screen, sayHTML } = U, M = C.MOVES;
  const slip = k => { S.slips[k] = (S.slips[k] || 0) + 1; U.save(); }, fresh = () => ({ tries: 0, hints: 0, shown: false, slips: [], given: '' });
  const button = (id, ic, text, cls = '') => `<button class="btn ${cls}" data-${id}>${icon(ic)}<span>${text}</span></button>`;
  const RULES = [['lantern', 'Light every square. Light stops at walls.'], ['x', 'No lantern may shine on another.'], ['2', 'A number counts the lanterns touching that wall.']];
  const rulesHTML = `<ul class="rules">${RULES.map(r => `<li><i>${r[0] === 'lantern' ? img('lantern') : r[0] === 'x' ? icon('x') : `<b>${r[0]}</b>`}</i><span>${r[1]}</span></li>`).join('')}</ul>`;
  const layout = (side = '') => `${sayHTML}<div class="play"><aside class="side">${side}${rulesHTML}</aside><div class="boardbox"></div></div><div class="bar"></div>`;
  function rulesModal() { const el = h(`<div class="modal" role="dialog" aria-modal="true" aria-label="Rules and moves"><div class="panel"><button class="round" data-x aria-label="Close">${icon('close')}</button><h2>Rules</h2>${rulesHTML}<h3>Ninja moves</h3><dl class="moves">${Object.values(M).map(m => `<dt>${m.name}</dt><dd>${m.say}</dd>`).join('')}</dl></div></div>`); document.body.append(el); $('[data-x]', el).onclick = () => { A.click(); el.remove(); }; $('[data-x]', el).focus(); }

  function nudge(rows, st, s, level) { // name the move, then show the place
    const n = s.wall >= 0 ? L.shape(rows).num[s.wall] : 0, w = s.wall >= 0 ? `the ${n} wall at ${C.name(rows, s.wall)}` : '';
    if (level === 1) return `Try the move "${M[s.why].name}". ` + { full: `Look at ${w}.`, enough: `Look at ${w}.`, only: `Look at the dark square ${s.dark >= 0 ? C.name(rows, s.dark) : ''}.`, shadow: `Look near ${w}.`, whatif: `Test ${C.names(rows, s.cells)} in your mind.` }[s.why];
    return { full: 'It has all it needs. What about the glowing squares?', enough: 'Count what it still needs. Then count the glowing squares.', only: 'Where could its light come from?', shadow: 'What would a lantern in the glowing square take away?', whatif: `Suppose ${C.names(rows, s.cells)} ${s.try > 0 ? 'had a lantern' : 'stayed empty'}. What goes wrong?` }[s.why];
  }
  const place = s => [...(s.wall >= 0 ? [s.wall] : []), ...(s.why === 'only' && s.dark !== s.cells[0] ? [s.dark] : [])];

  /* Shows a whole solution one small step at a time. */
  async function walk(el, g, steps, texts, t) {
    const bar = $('.bar', el); for (let k = 0; k < steps.length; k++) {
      const s = steps[k]; g.mark(place(s), 'look'); g.mark(s.cells); say(texts[k]); await sleep(U.calm ? 30 : 420); for (const i of s.cells) { if (!U.alive(t)) return; g.put(i, s.v); await sleep(U.calm ? 5 : 150); } const last = k === steps.length - 1;
      bar.innerHTML = `<span class="count">Step ${k + 1} of ${steps.length}</span>${last || steps.length < 8 ? '' : button('end', 'next', 'Show the end', 'ghost')}${button('go', 'next', last ? 'Done' : 'Next step', 'main')}`;
      const end = await new Promise(r => { $('[data-go]', bar).onclick = () => r(false); const e = $('[data-end]', bar); if (e) e.onclick = () => r(true); $('[data-go]', bar).focus({ preventScroll: true }); }); A.click(); g.unmark(); g.unmark('look'); if (end) { steps.slice(k + 1).forEach(x => x.cells.forEach(i => { g.st[i] = x.v; })); g.paint(); return; }
    }
  }

  /* ---------- 1. Light the board ---------- */
  function grid(q, t, o = {}) {
    const R = fresh(), rows = q.b, el = screen(layout('<div class="left"><b></b><span>dark squares</span></div>'), 'qgrid'), bar = $('.bar', el);
    return new Promise(res => {
      let level = 0, over = false, wrongTold = false; const best = L.solutions(rows, 2), answer = best.length === 1 ? best[0] : null;
      const g = new Board(rows, { onChange, auto: () => S.auto && S.done.easy }); $('.boardbox', el).append(g.el); const num = $('.left b', el);
      bar.innerHTML = button('undo', 'undo', 'Undo', 'ghost') + button('clear', 'close', 'Clear', 'ghost') + (S.done.easy ? `<button class="btn ghost" data-auto aria-pressed="${S.auto}" title="When a wall is full, dot its other squares for me"><span>Quick dots:&nbsp;<b>${S.auto ? 'on' : 'off'}</b></span></button>` : '') + button('rules', 'book', 'Rules', 'ghost') + button('hint', 'bulb', 'Hint', 'main');
      const count = () => { const n = g.view.dark.length; if (num.textContent !== String(n)) { num.textContent = n; anim(num, [{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 260 }); } }; count();
      say(q.say || (S.log.filter(x => x.type === 'grid').length < 3 ? 'Light every square. Tap for a lantern. Tap again for a dot.' : `Light every square. ${rows.length} by ${rows.length}.`));
      function onChange(i, clash) {
        if (over) return; level = 0; g.unmark(); g.unmark('look'); g.unmark('check'); count(); if (clash) { slip('clash'); if (g.clashes <= 3) R.slips.push(`Clash at ${C.name(rows, i)}`); say('Clash! Those lanterns shine on each other. Move one.', 'no'); return; }
        const v = g.view; if (v.solved) { finish(); return; } if (i >= 0 && g.st[i] === 1) { const w = v.over.find(x => g.S.side[x].includes(i)); if (w !== undefined) { slip('number'); R.slips.push(`Too many at the ${g.S.num[w]} wall, ${C.name(rows, w)}`); A.oops(); say(`The ${g.S.num[w]} wall at ${C.name(rows, w)} has too many lanterns now.`, 'no'); return; } }
        if (!v.dark.length && !v.clash.length && !wrongTold) { wrongTold = true; const w = v.short[0]; say(`Everything is lit! But the ${g.S.num[w]} wall at ${C.name(rows, w)} still wants more. Something has to move.`, 'think'); } if (v.dark.length) wrongTold = false;
      }
      async function finish() { over = true; R.tries = 1 + Math.max(0, g.clashes - 1); R.given = C.names(rows, g.S.cells.filter(i => g.st[i] === 1)); g.o.locked = true; $$('button', bar).forEach(b => { b.disabled = true; }); U.mood('joy'); g.el.classList.add('won'); await sleep(U.calm ? 20 : 380); await g.sweep(); res(R); }
      async function watch() { R.shown = true; over = true; g.o.locked = true; g.st = L.blank(rows); g.paint(); const w = C.walk(rows); await walk(el, g, w.steps, w.texts, t); if (U.alive(t)) { count(); finish(); } }
      const offer = () => { if ($('[data-watch]', bar)) return; $('[data-clear]', bar).outerHTML = button('watch', 'next', 'Show me how', 'ghost'); $('[data-watch]', bar).onclick = watch; };
      $('[data-undo]', bar).onclick = () => { if (!g.undo()) A.click(); }; $('[data-clear]', bar).onclick = () => g.clear(); $('[data-rules]', bar).onclick = () => { A.click(); rulesModal(); };
      const au = $('[data-auto]', bar); if (au) au.onclick = () => { S.auto = !S.auto; U.save(); A.click(); au.setAttribute('aria-pressed', S.auto); $('b', au).textContent = S.auto ? 'on' : 'off'; };
      $('[data-hint]', bar).onclick = () => {
        if (over) return; R.hints++; A.pop(); if (R.hints >= 4) offer(); level++; g.unmark('check');
        if (answer) { const lamp = g.S.cells.find(i => g.st[i] === 1 && !answer.includes(i)), dot = g.S.cells.find(i => g.st[i] === -1 && answer.includes(i)), x = lamp ?? dot; if (x !== undefined) { const c = C.name(rows, x); g.mark([x], 'check'); if (level === 1) say(lamp !== undefined ? `Check the lantern at ${c}. Follow it. Does it cause trouble?` : `Check the dot at ${c}. Are you sure nothing can go there?`, 'think'); else { slip('guess'); R.slips.push(`Wrong ${lamp !== undefined ? 'lantern' : 'dot'} at ${c}`); const why = lamp !== undefined ? C.deadEnd(rows, C.placed(rows, [x])) : []; g.past.push(g.st.slice()); g.put(x, 0); level = 0; count(); say(why.length && why.length < 3 ? `${why.join(' ')} So I took it away.` : `${c} leads to a dead end later. So I cleared it.`, 'think'); } return; } }
        const s = L.nextStep(rows, g.st, 3); if (!s) { say('Look for a dark square and follow its row and column.', 'think'); return; } g.mark(place(s), 'look'); if (level >= 2) g.mark(s.cells);
        if (level >= 3) { g.past.push(g.st.slice()); const text = C.stepText(rows, s, g.st); s.cells.forEach(i => g.put(i, s.v)); g.unmark(); level = 0; count(); if (g.view.solved) finish(); else say(text); } else say(nudge(rows, g.st, s, level), 'think');
      };
      if (o.onReady) o.onReady(g);
    });
  }

  /* ---------- 2. Sure or maybe? ---------- */
  function judge(q, t) {
    const R = fresh(), sol = C.solution(q), el = screen(layout(), 'qjudge'), bar = $('.bar', el), g = new Board(q.b, { locked: true }), c = C.name(q.b, q.cell); $('.boardbox', el).append(g.el); g.mark([q.cell], 'ask');
    say(`Look at ${c}. Must it hold a lantern?`); bar.innerHTML = `<div class="choices three"><button class="btn no" data-v="-1">${icon('x')}<span>No, never</span></button><button class="btn maybe" data-v="0"><b class="q">?</b><span>Can't tell yet</span></button><button class="btn yes" data-v="1">${icon('v')}<span>Yes, it must</span></button></div>`;
    return new Promise(res => bar.onclick = async e => {
      const b = e.target.closest('[data-v]'); if (!b || b.disabled) return; R.tries++; b.disabled = true;
      if (+b.dataset.v === sol.v) { R.given = $('span', b).textContent; bar.onclick = null; $$('button', bar).forEach(x => { x.disabled = true; }); b.classList.add('right'); g.unmark('ask'); if (sol.v) g.put(q.cell, sol.v); A.good(2); await sleep(U.calm ? 30 : 650); res(R); return; }
      A.oops(); R.slips.push(`Chose "${$('span', b).textContent}"`);
      if (sol.v === 0) { slip('guess'); if (!$('.two', el)) $('.side', el).prepend(h(`<div class="two"><div><p>One way</p>${mini(q.b, sol.yes, { ring: q.cell })}</div><div><p>Another way</p>${mini(q.b, sol.no, { ring: q.cell })}</div></div>`)); say('Let\'s test it. Both of these boards follow every rule. So are we sure?', 'think'); } else { slip('missed'); const k = C.walk(q.b), s = k.steps.find(x => x.cells.includes(q.cell)) || k.steps[0]; g.mark(place(k.steps[0]), 'look'); say(`Something is certain here. Start with "${M[k.steps[0].why].name}", then follow it to ${c}.`, 'think'); if (R.tries > 1 && s) say(sol.steps[sol.steps.length - 1], 'think'); }
    });
  }

  /* ---------- 3. Find the slip ---------- */
  function slipQ(q, t) {
    const R = fresh(), sol = C.solution(q), el = screen(layout(), 'qslip'), bar = $('.bar', el); bar.innerHTML = button('hint', 'bulb', 'Hint', 'main'); let over = false;
    const end = (() => { const s = C.placed(q.b, q.on); let e; while (!(e = L.broken(q.b, s))) { const k = L.nextStep(q.b, s, 2); if (!k) break; k.cells.forEach(i => { s[i] = k.v; }); } return e; })();
    return new Promise(res => {
      const g = new Board(q.b, { st: C.placed(q.b, q.on), async onTap(i) { if (over) return; if (g.st[i] !== 1) { A.click(); say('That square has no lantern. Tap a lantern.', 'think'); return; } R.tries++; if (i === q.bad) { over = true; R.given = C.name(q.b, i); g.put(i, 0); A.good(2); g.unmark('look'); await sleep(U.calm ? 30 : 700); res(R); } else { slip('checking'); R.slips.push(`Tapped ${C.name(q.b, i)}`); A.oops(); g.shake(i); say(`The lantern at ${C.name(q.b, i)} is fine. Follow another one to its end.`, 'think'); } } });
      $('.boardbox', el).append(g.el); say('One of these lanterns is wrong. It leads to a dead end. Tap it.');
      $('[data-hint]', bar).onclick = () => { if (over) return; R.hints++; A.pop(); if (R.hints === 1) say('Keep solving from here. Where do you get stuck?', 'think'); else if (R.hints === 2 && end) { g.mark([end.wall ?? end.cell ?? end.cells[0]], 'look'); say('The trouble shows up at the marked spot. Which lantern causes it?', 'think'); } else say(sol.steps.slice(1, -1).join(' '), 'think'); };
    });
  }

  /* ---------- 4. Choose the next move ---------- */
  function next(q, t) {
    const R = fresh(), st = C.stateOf(q.st), move = C.solution(q).move, el = screen(layout(), 'qnext'), bar = $('.bar', el); bar.innerHTML = button('hint', 'bulb', 'Hint', 'main'); let over = false;
    return new Promise(res => {
      const g = new Board(q.b, { st, async onTap(i) {
        if (over) return; if (!q.options.includes(i)) { A.click(); say('Choose one of the glowing squares.', 'think'); return; } R.tries++;
        if (i === q.good) { over = true; R.given = C.name(q.b, i); g.unmark('ask'); g.unmark('look'); g.put(i, 1); A.good(2); await sleep(U.calm ? 30 : 700); res(R); return; }
        slip('missed'); R.slips.push(`Chose ${C.name(q.b, i)}`); A.oops(); g.shake(i); g.cells[i].classList.remove('ask'); const s = st.slice(); s[i] = 1; const why = C.deadEnd(q.b, s); say(why.length && why.length <= 2 ? `Try ${C.name(q.b, i)} in your mind. ${why.join(' ')}` : `Nothing forces a lantern at ${C.name(q.b, i)}. Look for a square with no choice.`, 'think');
      } }); $('.boardbox', el).append(g.el); g.mark(q.options, 'ask'); say('Four squares glow. Only one must hold a lantern right now. Which one?');
      $('[data-hint]', bar).onclick = () => { if (over) return; R.hints++; A.pop(); g.mark(place(move), 'look'); say(nudge(q.b, st, move, Math.min(2, R.hints)), 'think'); };
    });
  }

  /* ---------- 5. Fix the puzzle ---------- */
  function fix(q, t) {
    const R = fresh(), sol = C.solution(q), show = n => n === 9 ? '9+' : n, el = screen(layout('<div class="left"><b>?</b><span>answers</span></div>'), 'qfix'), bar = $('.bar', el); let g = new Board(q.b, { locked: true }), over = false; const box = $('.boardbox', el), num = $('.left b', el); box.append(g.el); g.mark([q.wall], 'ask');
    say('A number has worn away. Which number gives this puzzle exactly one answer?'); bar.innerHTML = `<div class="choices">${q.options.map(n => `<button class="btn num" data-n="${n}">${n}</button>`).join('')}</div>${button('hint', 'bulb', 'Hint', 'soft')}`;
    return new Promise(res => bar.onclick = async e => {
      if (over) return; if (e.target.closest('[data-hint]')) { R.hints++; A.pop(); say(R.hints === 1 ? 'Try a number in your mind. Does it leave no way, one way, or many ways?' : `It isn't ${q.counts.findIndex((c, i) => c !== 1)}. Try each number and watch the answers.`, 'think'); return; }
      const b = e.target.closest('[data-n]'); if (!b || b.disabled) return; const n = +b.dataset.n, c = q.counts[n]; R.tries++; num.textContent = show(c); anim(num, [{ transform: 'scale(1.5)' }, { transform: 'none' }]); $('b', g.cells[q.wall]).textContent = n;
      if (c === 1) { over = true; R.given = String(n); $$('button', bar).forEach(x => { x.disabled = true; }); b.classList.add('right'); g.el.remove(); g = new Board(sol.rows, { st: sol.final, locked: true }); box.append(g.el); A.good(3); await g.sweep(); res(R); } else { slip('enough'); R.slips.push(`Chose ${n}`); b.disabled = true; A.oops(); say(c === 0 ? `With ${n}, nothing works. Try another number.` : `With ${n}, there are ${c === 9 ? '9 or more' : c} answers. A fair puzzle has just one.`, 'think'); }
    });
  }

  const types = { grid, judge, slip: slipQ, next, fix };
  window.Play = { ...types, walk, layout, button, place, nudge, slip, rulesModal, ask: (q, t, o) => types[q.type](q, t, o) };
})();
