/* =========================================================
   games.js — five Year 1 warm-up games
   Each game: hook (+ predict) → tinker (build first) → 12 questions
   (easy → medium → hard) → name the rule.
   ctx contract (from app.js): stage, answers, options(opts, {label}), submit(v, label),
   coach(text, mood), ready(), alive(), local{}
   ========================================================= */
'use strict';

/* ---------- Friendly misconception messages (also tagged for the teacher view) ---------- */
const MIS = {
  near: { msg: 'So close! Is it one more, or one less? Have another look.', tag: 'Off by one (counting slip)' },
  'second-frame-only': { msg: 'You counted only the second frame! The first frame is FULL. That is 10.', tag: 'Did not use the full ten' },
  'counted-empty': { msg: 'Those are the EMPTY spots. Count the dots instead!', tag: 'Counted empty spaces' },
  'gave-part': { msg: 'That is how many Pip already HAS. How many MORE to fill the pouch?', tag: 'Gave the known part, not the missing part' },
  'added-instead': { msg: 'Take away makes it SMALLER. Let’s try again!', tag: 'Added instead of subtracting' },
  'by-ones': { msg: 'You counted on by ONE. Pip takes bigger hops!', tag: 'Skip counting: counted by ones' },
  'two-hops': { msg: 'Whoa, that is two hops! Just ONE more hop.', tag: 'Skip counting: overshot' },
  'wrong-way': { msg: 'Pip is hopping BACKWARDS here. The numbers get smaller!', tag: 'Skip counting: wrong direction' },
  'decade-snap': { msg: 'Look at the LAST digit of each number. It stays the same when Pip hops by 10!', tag: 'Skip by 10 off the decade' },
  'gave-number': { msg: 'That is where Pip LANDS. How many HOPS did it take?', tag: 'Confused number with count of hops' },
  'counted-start': { msg: 'Don’t count the start stone! Count the jumps.', tag: 'Counted the start as a hop' },
  'bigger-coin': { msg: 'That coin is BIGGER, but size does not tell value. Read the number!', tag: 'Thinks bigger coin = more value' },
  pattern: { msg: 'Hmm! Say the pattern out loud. What block keeps repeating?', tag: 'Pattern: repeating unit not yet identified' }
};

/* ---------- shared pieces ---------- */
function TenFrame({ size = 10, given = 0, on = 0, mode = 'static', onChange, label } = {}) {
  const el = h('div', { class: 'tenframe', role: mode === 'static' ? 'img' : 'group', 'aria-label': label || `ten frame with ${given + on} dots` });
  const cells = [];
  for (let i = 0; i < size; i++) {
    const btn = mode !== 'static';
    const c = h(btn ? 'button' : 'div', { class: 'tf-cell' + (i < given ? ' given' : '') + (i >= given && i < given + on ? ' on' : ''), type: btn ? 'button' : null, 'aria-label': btn ? `spot ${i + 1}` : null });
    if (btn) c.addEventListener('click', () => {
      if (api.locked) return;
      if (c.classList.contains('given')) { Sound.click(); return; }
      c.classList.remove('hint-empty');
      const cls = mode === 'fill' ? 'added' : 'on';
      const now = c.classList.toggle(cls);
      c.setAttribute('aria-pressed', now);
      c.classList.remove('ping'); void c.offsetWidth; c.classList.add('ping');
      onChange && onChange(api.count(), i, now);
    });
    cells.push(c); el.append(c);
  }
  const api = {
    el, cells, locked: false,
    count() { return api.dots().length; },
    added() { return cells.filter(c => c.classList.contains('added')).length; },
    dots() { return cells.filter(c => /given|\bon\b|added/.test(c.className)); },
    empties() { return cells.filter(c => !/given|\bon\b|added/.test(c.className)); }
  };
  return api;
}
async function countUp(els, ctx, { from = 0, say = true } = {}) {
  for (let i = 0; i < els.length; i++) {
    if (ctx && !ctx.alive()) return;
    const t = h('span', { class: 'tag' }, String(from + i + 1));
    els[i].append(t); Sound.xylo(i % 12);
    if (say) Voice.say(String(from + i + 1));
    await sleep(430);
  }
}
const fmtMoney = v => (v >= 100 ? `$${v / 100}` : `${v}c`);

/* =========================================================
   1) FLASH DOTS — subitising, 5-and, 10-and
   ========================================================= */
const DICE = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function drawDots(q) {
  if (q.layout === 'dice') {
    const pos = DICE[q.n]; const dots = [];
    const el = h('div', { class: 'dice', role: 'img', 'aria-label': `dice pattern` },
      Array.from({ length: 9 }, (_, i) => { if (!pos.includes(i)) return h('span'); const d = h('i', { style: 'position:relative;display:grid;place-items:center' }); dots.push(d); return d; }));
    return { el, dots };
  }
  if (q.layout === 'frame') { const f = TenFrame({ on: q.n }); return { el: f.el, dots: f.dots(), frames: [f] }; }
  const a = TenFrame({ on: 10 }), b = TenFrame({ on: q.n - 10 });
  return { el: h('div', { class: 'frames' }, a.el, b.el), dots: [...a.dots(), ...b.dots()], frames: [a, b] };
}
function messyDots(n) {
  const spots = [[12, 14], [58, 8], [30, 40], [70, 46], [16, 66], [48, 72], [78, 78], [40, 10], [8, 40]];
  return h('div', { class: 'messy', role: 'img', 'aria-label': 'messy dots' }, spots.slice(0, n).map(([x, y]) => h('i', { style: `left:${x}%;top:${y}%` })));
}

const GameDots = {
  id: 'dots', title: 'Flash Dots', icon: '👀', color: '#2ea8ff', skill: 'Quick look · ten-frames',
  outcome: 'Recognise small groups instantly (subitising) and see numbers to 20 as “5 and some more” and “10 and some more”.',
  hook: {
    title: 'QUICK EYES!', sfx: 'BLINK!',
    art() { const f = TenFrame({ on: 7 }); return h('div', { class: 'compare' }, messyDots(7), f.el); },
    say: 'Both boxes have the same dots. Which one is faster to count?',
    predict: { options: [{ label: '🌀 Messy', v: 'messy' }, { label: '🟦 Neat frame', v: 'frame' }], answer: 'frame',
      right: 'Yes! Neat rows of five help our eyes see it super fast.', wrong: 'Interesting! Let’s test it. Neat rows of five can be super fast to see.' }
  },
  tinkerSay: 'Tap the frame to add dots. Can you make 3?',
  tinker(board, ctx) {
    const targets = [3, 7, 10]; let ti = 0;
    const big = h('div', { class: 'bignum', 'aria-live': 'polite' }, '0');
    const parts = h('div', { class: 'parts' }, 'Tap a spot!');
    const tg = h('div', { class: 'targets' }, targets.map((t, i) => h('span', { class: 'target' + (i === 0 ? ' now' : '') }, `Make ${t}`)));
    const f = TenFrame({ mode: 'toggle', label: 'tap to add dots', onChange(n) {
      big.textContent = n; Sound.tap(n);
      parts.innerHTML = n === 0 ? 'Tap a spot!' : n === 10 ? 'A full frame: <b>10</b>!' : n > 5 ? `<b>5</b> and <b>${n - 5}</b> make <b>${n}</b>` : `<b>${n}</b>`;
      if (ti < targets.length && n === targets[ti]) {
        tg.children[ti].className = 'target done'; ti++;
        FX.pop(pick(['YES!', 'POP!', 'ZAP!'])); Sound.correct(ti);
        if (ti < targets.length) { tg.children[ti].classList.add('now'); ctx.coach(`Brilliant! Now make ${targets[ti]}.`, 'celebrate'); }
        else { ctx.coach('You built them all! See how 7 is 5 and 2? Ready to play?', 'celebrate'); ctx.ready(); }
      } else Voice.say(String(n));
    } });
    board.append(tg, h('div', { class: 'compare' }, f.el, h('div', { style: 'display:grid;gap:8px;justify-items:center' }, big, parts)));
  },
  make(c) {
    const qs = [];
    const mk = (tier, n, layout, flash) => {
      const dis = layout === 'two' ? [{ v: n - 10, mis: 'second-frame-only' }, { v: n + 1, mis: 'near' }, { v: n - 1, mis: 'near' }]
        : layout === 'frame' ? [{ v: n + 1, mis: 'near' }, { v: n - 1, mis: 'near' }, { v: 10 - n > 0 ? 10 - n : null, mis: 'counted-empty' }]
          : [{ v: n + 1, mis: 'near' }, { v: n - 1 > 0 ? n - 1 : null, mis: 'near' }];
      const explain = layout === 'dice' ? `${n} dots in a dice pattern — see it as one picture.`
        : layout === 'frame' ? (n === 10 ? 'A full frame is 10.' : `Top row is 5, plus ${n - 5} more: 5 and ${n - 5} make ${n}.`)
          : `First frame is full = 10, plus ${n - 10} more: 10 and ${n - 10} make ${n}.`;
      qs.push({ tier, n, layout, flash, text: 'How many dots?', answer: n, opts: buildOptions(n, dis, layout === 'dice' ? 3 : 4), explain });
    };
    pickN([2, 3, 4, 5, 6], c.easy || 0).forEach(n => mk('easy', n, 'dice', 2600));
    pickN([6, 7, 8, 9, 10], c.medium || 0).forEach(n => mk('medium', n, 'frame', 2000));
    pickN([11, 12, 13, 14, 15, 16, 17], c.hard || 0).forEach(n => mk('hard', n, 'two', 2200));
    return qs;
  },
  render(q, ctx) {
    const vis = drawDots(q);
    const cover = h('div', { class: 'flash-cover', 'aria-hidden': 'true' }, '?');
    ctx.stage.append(h('div', { class: 'flash-stage' }, vis.el, cover));
    const L = ctx.local; L.vis = vis; L.cover = cover;
    L.flash = async ms => { cover.classList.add('hide'); Sound.whoosh(); await sleep(ms); if (!L.reveal && ctx.alive()) { cover.classList.remove('hide'); Sound.pop(); } };
    const look = h('button', { class: 'btn btn-big glow', type: 'button' }, '👀 Look!');
    L.start = async () => { if (L.started) return; L.started = true; look.remove(); await L.flash(q.flash); if (ctx.alive()) { ctx.options(q.opts); ctx.coach('How many dots did you see?', 'think'); } };
    look.onclick = () => { Sound.click(); L.start(); };
    ctx.answers.append(look);
  },
  async hint(q, level, ctx) {
    const L = ctx.local;
    if (!L.started) { await L.start(); return 'Look closely!'; }
    if (level === 1) { L.flash(q.flash + 900); return q.layout === 'dice' ? 'Peek again! What shape do the dots make?' : 'Peek again! Look for a full row of 5.'; }
    L.reveal = true; L.cover.classList.add('hide');
    (L.vis.frames || []).forEach(f => f.el.classList.add('row5'));
    return q.layout === 'two' ? 'The first frame is full. That is 10! Now count the extra dots: 11, 12...' : q.layout === 'frame' ? 'The top row is 5. Count on from 5: 6, 7...' : 'Touch each dot as you count.';
  },
  async solve(q, ctx) {
    const L = ctx.local; L.reveal = true; L.cover.classList.add('hide');
    if (q.layout === 'two') { L.vis.frames[0].el.classList.add('row5'); Voice.say('Ten'); await sleep(700); await countUp(L.vis.frames[1].dots(), ctx, { from: 10, say: false }); }
    else await countUp(L.vis.dots, ctx, { say: false });
    return q.explain;
  },
  onCorrect(q, ctx) { ctx.local.reveal = true; ctx.local.cover && ctx.local.cover.classList.add('hide'); },
  rule: {
    big: 'QUICK LOOK!', term: 'Maths word: subitising (sub-it-eye-zing)',
    def: 'See how many without counting one by one. A full row is 5. 5 and 3 make 8.',
    example() { const f = TenFrame({ on: 8 }); f.el.classList.add('row5'); return f.el; },
    words: [{ w: 'five', i: '5' }, { w: 'ten', i: '10' }, { w: 'and', i: '➕' }], spell: 'five'
  }
};

/* =========================================================
   2) POUCH OF TEN — part-part-whole, bonds to 5, 10, 20
   ========================================================= */
const GameTen = {
  id: 'ten', title: 'Pouch of Ten', icon: '🌰', color: '#ff8a3d', skill: 'Make 10 · number bonds',
  outcome: 'Use part-part-whole thinking: bonds to 5 and 10, missing parts, linked take-away facts and a stretch to 20.',
  hook: {
    title: 'POUCH PUZZLE', sfx: 'BOING!',
    art() { const f = TenFrame({ given: 8 }); return h('div', { class: 'compare' }, h('div', { class: 'art' }, '🦘'), f.el); },
    say: 'Pip’s pouch holds exactly 10 gumnuts. Pip has 8. How many more fit?',
    predict: { options: [{ label: '1', v: 1 }, { label: '2', v: 2 }, { label: '3', v: 3 }], answer: 2,
      right: 'Great prediction! 2 empty spots. 8 and 2 make 10.', wrong: 'Good guess! Let’s explore and find out by filling the pouch.' }
  },
  tinkerSay: 'Tap spots to put gumnuts in the pouch. Find 3 different ways to make 10!',
  tinker(board, ctx) {
    const found = new Set();
    const eq = h('div', { class: 'parts', 'aria-live': 'polite' });
    const list = h('div', { class: 'targets' });
    const upd = n => { eq.innerHTML = `<b>${n}</b> gumnuts + <b>${10 - n}</b> empty = <b>10</b>`; };
    upd(0);
    const f = TenFrame({ mode: 'toggle', label: 'pouch ten frame', onChange(n) {
      upd(n); Sound.tap(n);
      if (n > 0 && n < 10 && !found.has(n)) {
        found.add(n); list.append(h('span', { class: 'target done' }, `${n} + ${10 - n}`));
        Sound.correct(found.size); Voice.say(`${n} and ${10 - n} make 10`);
        if (found.size === 3) { FX.pop('3 WAYS!'); ctx.coach('Three ways to make 10! Every way has two parts. Ready?', 'celebrate'); ctx.ready(); }
      }
    } });
    board.append(h('div', { class: 'compare' }, f.el), eq, h('div', { class: 'parts', style: 'font-size:20px' }, 'Ways found:'), list);
  },
  make(c) {
    const qs = [];
    pickN([1, 2, 3, 4], c.easy || 0).forEach(g => qs.push({ tier: 'easy', kind: 'build', size: 5, g, answer: 5 - g,
      text: 'Fill the mini pouch to make 5!', say: `Pip has ${g}. Tap the empty spots to make 5.`, explain: `${g} and ${5 - g} make 5.` }));
    pickN([3, 4, 5, 6, 7, 8, 9], c.medium || 0).forEach(g => qs.push({ tier: 'medium', kind: 'frame', size: 10, g, answer: 10 - g,
      text: `Pip has ${g}. How many more make 10?`, opts: buildOptions(10 - g, [{ v: g, mis: 'gave-part' }, { v: 11 - g, mis: 'near' }, { v: 9 - g, mis: 'near' }], 4),
      explain: `${g} + ${10 - g} = 10. There are ${10 - g} empty spots.` }));
    pickN(['g+?', '?+g', '10-k', 'g+?', 'bond20', '10-k'], c.hard || 0).forEach(form => {
      if (form === 'bond20') {
        const g = rnd(12, 18);
        qs.push({ tier: 'hard', kind: 'eq', form, g, total: 20, answer: 20 - g, eq: [g, '+', '?', '=', 20], text: `${g} + ? = 20`, say: `${g} plus what makes 20?`,
          opts: buildOptions(20 - g, [{ v: g - 10, mis: 'near' }, { v: 21 - g, mis: 'near' }, { v: 10, mis: 'near' }], 4), explain: `${g} is 10 and ${g - 10}. To make 20 we need ${20 - g} more: ${g} + ${20 - g} = 20.` });
      } else if (form === '10-k') {
        const k = rnd(2, 8);
        qs.push({ tier: 'hard', kind: 'eq', form, g: 10 - k, k, total: 10, answer: 10 - k, eq: [10, '−', k, '=', '?'], text: `10 − ${k} = ?`, say: `10 take away ${k} is what?`,
          opts: buildOptions(10 - k, [{ v: 10 + k, mis: 'added-instead' }, { v: k, mis: 'near' }, { v: 11 - k, mis: 'near' }], 4), explain: `${k} and ${10 - k} make 10, so 10 take away ${k} leaves ${10 - k}.` });
      } else {
        const g = rnd(2, 9), first = form === 'g+?';
        qs.push({ tier: 'hard', kind: 'eq', form, g, total: 10, answer: 10 - g, eq: first ? [g, '+', '?', '=', 10] : ['?', '+', g, '=', 10],
          text: first ? `${g} + ? = 10` : `? + ${g} = 10`, say: first ? `${g} plus what makes 10?` : `What plus ${g} makes 10?`,
          opts: buildOptions(10 - g, [{ v: g, mis: 'gave-part' }, { v: 11 - g, mis: 'near' }, { v: 9 - g, mis: 'near' }], 4), explain: `${g} and ${10 - g} make 10.` });
      }
    });
    return qs;
  },
  render(q, ctx) {
    const L = ctx.local;
    if (q.kind === 'build') {
      const gEl = h('span', {}, q.g), aEl = h('span', { class: 'box' }, '0'), tEl = h('span', {}, q.g);
      const f = TenFrame({ size: 5, given: q.g, mode: 'fill', label: 'mini pouch', onChange() {
        const a = f.added(); aEl.textContent = a; tEl.textContent = q.g + a; aEl.classList.toggle('filled', q.g + a === 5); Sound.tap(q.g + a); Voice.say(String(q.g + a));
        done.classList.toggle('glow', q.g + a === 5);
      } });
      const done = h('button', { class: 'btn btn-big btn-green', type: 'button', onclick: () => ctx.submit(f.added(), String(f.added())) }, '✔ Pouch full!');
      L.frame = f;
      ctx.stage.append(f.el, h('div', { class: 'equation' }, gEl, '+', aEl, '=', tEl));
      ctx.answers.append(done);
      return;
    }
    if (q.kind === 'frame') {
      const f = TenFrame({ given: q.g }); L.frame = f;
      ctx.stage.append(f.el, h('div', { class: 'equation' }, h('span', {}, q.g), '+', L.box = h('span', { class: 'box' }, '?'), '=', h('span', {}, '10')));
      ctx.options(q.opts);
      return;
    }
    L.box = h('span', { class: 'box' }, '?');
    const parts = q.eq.map(t => (t === '?' ? L.box : h('span', {}, t)));
    L.helper = h('div', { class: 'frames', style: 'min-height:10px' });
    ctx.stage.append(h('div', { class: 'equation' }, parts), L.helper);
    ctx.options(q.opts);
  },
  hint(q, level, ctx) {
    const L = ctx.local;
    if (q.kind === 'build') { L.frame.empties().forEach(c => c.classList.add('hint-empty')); return 'Tap every empty spot until the pouch is full.'; }
    if (q.kind === 'eq' && !L.frame) {
      if (q.form === '10-k') { const f = TenFrame({ given: 10 }); f.cells.slice(10 - q.k).forEach(c => { c.style.opacity = '.3'; }); L.frame = f; L.helper.append(f.el); return `Start with 10 gumnuts. ${q.k} roll away. How many are left?`; }
      if (q.form === 'bond20') { const a = TenFrame({ given: 10 }), b = TenFrame({ given: q.g - 10 }); L.frame = b; L.helper.append(a.el, b.el); return `${q.g} is a full ten and ${q.g - 10} more. How many empty spots?`; }
      const f = TenFrame({ given: q.g }); L.frame = f; L.helper.append(f.el); return `Here is ${q.g} in a ten frame. How many empty spots?`;
    }
    if (level >= 2 && q.form !== '10-k') { L.frame.empties().forEach((c, i) => { c.classList.add('hint-empty'); c.append(h('span', { class: 'tag' }, i + 1)); }); return 'Count the empty spots with me!'; }
    return q.form === '10-k' ? 'Count the gumnuts that stayed.' : 'Count the empty spots. That is how many more!';
  },
  async solve(q, ctx) {
    const L = ctx.local;
    if (!L.frame) await this.hint(q, 1, ctx);
    if (q.kind === 'build') { for (const c of L.frame.empties()) { if (!ctx.alive()) return; c.click(); await sleep(450); } L.frame.locked = true; }
    else if (q.form === '10-k') await countUp(L.frame.cells.slice(0, 10 - q.k), ctx, { say: false });
    else await countUp(L.frame.empties(), ctx, { say: false });
    return q.explain;
  },
  misFor(q, v) {
    if (q.kind === 'build' && v < q.answer) { const left = q.answer - v; return { msg: `Nearly! ${left} empty spot${left > 1 ? 's' : ''} left. Fill them up!`, tag: 'Stopped before the whole was full' }; }
    return null;
  },
  onCorrect(q, ctx) { if (ctx.local.frame) ctx.local.frame.locked = true; if (ctx.local.box) { ctx.local.box.textContent = q.answer; ctx.local.box.classList.add('filled'); } if (q.kind === 'frame') ctx.local.frame.empties().forEach(c => c.classList.add('added')); },
  rule: {
    big: 'MAKE TEN!', term: 'Maths words: part, part, whole',
    def: 'Two parts make a whole. 7 + 3 = 10. 6 + 4 = 10. The empty spots show the missing part!',
    example() { const f = TenFrame({ given: 7 }); f.empties().forEach(c => c.classList.add('added')); return f.el; },
    words: [{ w: 'ten', i: '10' }, { w: 'more', i: '➕' }, { w: 'make', i: '🛠️' }], spell: 'ten'
  }
};

/* =========================================================
   3) PATTERN BEATS — repeating patterns as music
   ========================================================= */
const ANIMALS = [
  { k: 'koala', e: '🐨', note: 'C4', col: '#9fd6ff' },
  { k: 'kangaroo', e: '🦘', note: 'E4', col: '#ffc07a' },
  { k: 'croc', e: '🐊', note: 'G4', col: '#9ce8a6' },
  { k: 'parrot', e: '🦜', note: 'A4', col: '#ffb0d4' }
];
const AN = Object.fromEntries(ANIMALS.map(a => [a.k, a]));
const names = keys => keys.map(k => AN[k].k).join(', ');
function ptile(key, extra = {}) {
  const a = AN[key];
  return h('button', Object.assign({ class: 'ptile', type: 'button', style: `--c:${a.col}`, 'aria-label': a.k, 'data-k': key }, extra), a.e);
}
async function playTiles(tiles, ctx, gap = 330) {
  for (const t of tiles) {
    if (ctx && !ctx.alive()) return;
    t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop');
    if (t.dataset.k) Sound.note(AN[t.dataset.k].note, 'kalimba'); else Sound.click();
    await sleep(gap);
  }
}

const GamePattern = {
  id: 'pattern', title: 'Pattern Beats', icon: '🎵', color: '#8b5cf6', skill: 'Repeating patterns',
  outcome: 'Recognise, continue and create repeating patterns; identify the repeating block (unit) and debug a broken pattern.',
  hook: {
    title: 'BEAT PATTERN', sfx: 'BOOM-TSS!',
    art() { return h('div', { class: 'seq' }, ['koala', 'kangaroo', 'koala', 'kangaroo', 'koala'].map(k => ptile(k)), h('div', { class: 'ptile slot' }, '?')); },
    say: 'Koala, kangaroo, koala, kangaroo, koala... What comes next?',
    predict: { options: [{ label: '🐨', v: 'koala' }, { label: '🦘', v: 'kangaroo' }, { label: '🐊', v: 'croc' }], answer: 'kangaroo',
      right: 'Yes! The block koala, kangaroo repeats. Patterns are like songs!', wrong: 'Ooh, let’s listen to the pattern. Koala, kangaroo, koala, kangaroo... it repeats!' }
  },
  tinkerSay: 'Build ONE block with 2 or 3 animals. Then press Repeat to hear your pattern!',
  tinker(board, ctx) {
    const unit = [];
    const box = h('div', { class: 'unit-box', 'aria-label': 'your block' }, h('span', { style: 'color:#8b5cf6;font-weight:700' }, 'Your block'));
    const out = h('div', { class: 'seq', 'aria-live': 'polite' });
    let plays = 0;
    const draw = () => { box.innerHTML = ''; if (!unit.length) box.append(h('span', { style: 'color:#8b5cf6;font-weight:700' }, 'Your block')); unit.forEach(k => box.append(ptile(k, { tabindex: -1 }))); box.classList.toggle('full', unit.length > 1); rep.disabled = unit.length < 2; };
    const pal = h('div', { class: 'palette' }, ANIMALS.map(a => { const t = ptile(a.k); t.onclick = () => { Sound.note(a.note); if (unit.length < 4) { unit.push(a.k); draw(); } }; return t; }));
    const rep = h('button', { class: 'btn btn-purple', type: 'button', disabled: true, onclick: async () => {
      out.innerHTML = ''; const tiles = [];
      for (let r = 0; r < 3; r++) unit.forEach(k => { const t = ptile(k); t.classList.add(r % 2 ? 'unitB' : 'unitA'); tiles.push(t); out.append(t); });
      await playTiles(tiles, null, 300); plays++;
      if (plays === 1) { FX.pop('BEAT!'); ctx.coach('Your block repeated 3 times! That is a repeating pattern. Make another one, or press Ready!', 'dance'); ctx.ready(); }
    } }, '🔁 Repeat ×3');
    const clr = h('button', { class: 'btn btn-white', type: 'button', onclick: () => { unit.length = 0; out.innerHTML = ''; draw(); Sound.click(); } }, '↺ Clear');
    board.append(pal, h('div', { class: 'compare' }, box, h('div', { class: 'btn-row' }, rep, clr)), out);
  },
  make(c) {
    const qs = [];
    const mk = (tier, unit, kind) => {
      const set = shuffle(ANIMALS).map(a => a.k);
      const map = { A: set[0], B: set[1], C: set[2] };
      const ukeys = unit.split('').map(l => map[l]);
      const U = unit.length;
      const q = { tier, unit, kind, ukeys };
      if (kind === 'next') {
        const L = U * 2 + rnd(0, U - 1) + (U === 2 ? rnd(0, 1) : 0);
        q.seq = Array.from({ length: L }, (_, i) => ukeys[i % U]); q.answer = ukeys[L % U];
        q.text = 'What comes next?';
      } else if (kind === 'missing') {
        const L = U * 3; q.seq = Array.from({ length: L }, (_, i) => ukeys[i % U]); q.blank = rnd(U, L - 2); q.answer = q.seq[q.blank];
        q.text = 'Which animal is missing?';
      } else if (kind === 'unit') {
        q.seq = Array.from({ length: U === 4 ? 10 : U * 3 }, (_, i) => ukeys[i % U]); q.answer = ukeys.join(',');
        const shortK = ukeys.slice(0, U - 1), longK = [...ukeys, ukeys[0]];
        q.opts = shuffle([{ v: q.answer, keys: ukeys }, { v: shortK.join(','), keys: shortK, msg: 'That block is too short! Try it: does it repeat all the way?', tag: 'Pattern: unit too short' },
          { v: longK.join(','), keys: longK, msg: 'That block is too long! Find the smallest block that repeats.', tag: 'Pattern: unit too long' }]);
        q.text = 'Which block repeats?';
      } else if (kind === 'bug') {
        const L = U * 3; q.seq = Array.from({ length: L }, (_, i) => ukeys[i % U]);
        q.bug = rnd(U, L - 1); const right = q.seq[q.bug];
        q.fix = right; q.seq = [...q.seq]; q.seq[q.bug] = pick(set.filter(k => k !== right).slice(0, 3)); q.answer = q.bug;
        q.text = 'Bug hunt! Tap the animal that breaks the pattern.';
      }
      if (kind === 'next' || kind === 'missing') {
        const pool = [...new Set(ukeys)]; if (tier !== 'easy') pool.push(set.find(k => !pool.includes(k)));
        q.opts = shuffle(pool.map(k => ({ v: k, mis: 'pattern' })));
        q.opts.find(o => o.v === q.answer).mis = undefined;
      }
      const blockTxt = names(ukeys);
      q.explain = kind === 'bug' ? `The block is ${blockTxt}. Spot ${q.bug + 1} should be ${AN[q.fix].k}, not ${AN[q.seq[q.bug]].k}.`
        : kind === 'unit' ? `The repeating block is ${blockTxt} (${U} animals).`
          : `The block ${blockTxt} repeats, so the answer is ${AN[q.answer].k}.`;
      qs.push(q);
    };
    pickN([2, 2, 2, 2], c.easy || 0).forEach(() => mk('easy', 'AB', 'next'));
    pickN([['ABB', 'next'], ['AAB', 'next'], ['ABC', 'next'], ['AB', 'missing'], ['ABB', 'missing']], c.medium || 0).forEach(([u, k]) => mk('medium', u, k));
    pickN([['ABC', 'unit'], ['AAB', 'unit'], ['ABB', 'bug'], ['ABC', 'bug'], ['ABCC', 'next'], ['AABB', 'unit']], c.hard || 0).forEach(([u, k]) => mk('hard', u, k));
    return qs;
  },
  render(q, ctx) {
    const L = ctx.local;
    L.tiles = q.seq.map((k, i) => {
      if (q.kind === 'missing' && i === q.blank) return h('div', { class: 'ptile slot', 'aria-label': 'missing' }, '?');
      const t = ptile(k);
      t.onclick = () => { if (q.kind === 'bug') { ctx.submit(i, `spot ${i + 1}`, t); } else Sound.note(AN[k].note); };
      return t;
    });
    if (q.kind === 'next') { L.slot = h('div', { class: 'ptile slot', 'aria-label': 'next' }, '?'); L.tiles.push(L.slot); }
    if (q.kind === 'missing') L.slot = L.tiles[q.blank];
    L.row = h('div', { class: 'seq' + (L.tiles.length > 9 ? ' long' : '') }, L.tiles);
    L.row.append(h('button', { class: 'btn btn-white', type: 'button', 'aria-label': 'Hear the pattern', onclick: () => playTiles(L.tiles, ctx) }, '▶ Hear'));
    ctx.stage.append(L.row);
    if (q.kind === 'unit') {
      ctx.options(q.opts, { cls: 'chunk', aria: o => `block: ${names(o.keys)}`, label: o => o.keys.map(k => h('span', { class: 'ptile', style: `--c:${AN[k].col}` }, AN[k].e)) });
    } else if (q.kind !== 'bug') {
      ctx.options(q.opts, { cls: 'ptile', style: o => `--c:${AN[o.v].col}`, label: o => AN[o.v].e, aria: o => AN[o.v].k, onPress: o => Sound.note(AN[o.v].note) });
    }
    setTimeout(() => ctx.alive() && playTiles(L.tiles, ctx, 300), 450);
  },
  shade(q, ctx) { ctx.local.tiles.forEach((t, i) => t.classList.add(Math.floor(i / q.unit.length) % 2 ? 'unitB' : 'unitA')); },
  hint(q, level, ctx) {
    this.shade(q, ctx); playTiles(ctx.local.tiles, ctx);
    if (level === 1) return q.kind === 'bug' ? 'I coloured each block. Which block looks different?' : `Listen! The block is ${q.unit.length} animals long. Say it with me.`;
    if (q.kind === 'next' || q.kind === 'missing') {
      const pos = (q.kind === 'next' ? q.seq.length : q.blank) % q.unit.length;
      const twin = ctx.local.tiles[pos]; twin.classList.add('bugged');
      return `Look at the first block. The ${['first', 'second', 'third', 'fourth'][pos]} animal in the block goes in the gap!`;
    }
    return q.kind === 'bug' ? `The block is ${names(q.ukeys)}. Check each block one at a time.` : `Say it: ${names(q.ukeys)}... then it starts again!`;
  },
  async solve(q, ctx) {
    this.shade(q, ctx);
    if (q.kind === 'bug') { const t = ctx.local.tiles[q.bug]; t.classList.add('bugged'); await sleep(700); t.textContent = AN[q.fix].e; t.dataset.k = q.fix; t.style.setProperty('--c', AN[q.fix].col); }
    else this.onCorrect(q, ctx);
    await playTiles(ctx.local.tiles, ctx);
    return q.explain;
  },
  misFor(q, v) {
    if (q.kind === 'bug') return { msg: 'That one fits the pattern! Say each block out loud and find the odd one.', tag: 'Pattern: debugging' };
    return null;
  },
  onCorrect(q, ctx) {
    const L = ctx.local;
    if (q.kind === 'next' || q.kind === 'missing') { const a = AN[q.answer]; const t = ptile(q.answer); L.slot.replaceWith(t); L.tiles[L.tiles.indexOf(L.slot)] = t; L.slot = t; t.classList.add('hop'); void a; }
    if (q.kind === 'bug') { const t = L.tiles[q.bug]; t.textContent = AN[q.fix].e; t.dataset.k = q.fix; t.style.setProperty('--c', AN[q.fix].col); t.classList.add('hop'); }
    if (q.kind === 'unit') this.shade(q, ctx);
    setTimeout(() => ctx.alive() && playTiles(L.tiles, ctx, 220), 300);
  },
  rule: {
    big: 'REPEATING PATTERN', term: 'Maths word: the repeating block is called the unit',
    def: 'Find the block that repeats. Say it, play it, then continue it!',
    example() { return h('div', { class: 'seq' }, ['croc', 'parrot', 'parrot', 'croc', 'parrot', 'parrot'].map((k, i) => { const t = ptile(k); t.classList.add(i < 3 ? 'unitA' : 'unitB'); return t; })); },
    words: [{ w: 'next', i: '➡️' }, { w: 'same', i: '🟰' }, { w: 'block', i: '🧱' }], spell: 'next'
  }
};

/* =========================================================
   4) KANGAROO HOPS — skip counting by 2s, 5s, 10s (forwards & back)
   ========================================================= */
function hopTrack(values, { blank = -1, step = 0, arcLabel } = {}) {
  const roo = h('div', { class: 'roo', 'aria-hidden': 'true' }, '🦘');
  const stones = values.map((v, i) => h('div', { class: 'stone' + (i === blank ? ' blank' : ''), 'aria-label': i === blank ? 'missing number' : String(v) },
    i === blank ? '?' : String(v), i > 0 ? h('span', { class: 'arc' }, arcLabel ? arcLabel(i) : `${step > 0 ? '+' : '−'}${Math.abs(step)}`) : null));
  const el = h('div', { class: 'track' }, roo, stones);
  const api = {
    el, stones, roo,
    place(i, instant) {
      const s = stones[i]; if (!s) return;
      if (instant) roo.style.transition = 'none';
      roo.style.transform = `translate(${s.offsetLeft + s.offsetWidth / 2 - roo.offsetWidth / 2}px, ${s.offsetTop - roo.offsetHeight + 8}px)`;
      if (instant) { void roo.offsetWidth; roo.style.transition = ''; }
    },
    async hopTo(upto, ctx, { speak = false, down = false } = {}) {
      api.place(0, true);
      for (let i = 0; i <= upto; i++) {
        if (ctx && !ctx.alive()) return;
        api.place(i); stones[i].classList.add('lit'); Sound.xylo(down ? 10 - i : i + 2);
        if (speak && !stones[i].classList.contains('blank')) Voice.say(stones[i].firstChild.textContent);
        await sleep(speak ? 650 : 380);
      }
    }
  };
  return api;
}

const GameHops = {
  id: 'hops', title: 'Kangaroo Hops', icon: '🦘', color: '#22c97a', skill: 'Skip counting 2s · 5s · 10s',
  outcome: 'Continue and create skip-counting sequences by 2s, 5s and 10s, forwards and backwards, including off the decade (7, 17, 27…).',
  hook: {
    title: 'BIG HOPS!', sfx: 'BOING!',
    art() { return h('div', { class: 'art' }, '🦘 ➜ ➜ ➜'); },
    say: 'Pip starts at zero and takes 3 big hops of 10. Where does Pip land?',
    predict: { options: [{ label: '3', v: 3 }, { label: '13', v: 13 }, { label: '30', v: 30 }], answer: 30,
      right: 'Yes! 10, 20, 30. Three hops of ten is thirty!', wrong: 'Interesting! Let’s hop and test it: 10, 20, 30!' }
  },
  tinkerSay: 'Pick a hop size, then press Hop! Listen: the notes go up as Pip hops.',
  tinker(board, ctx) {
    let size = 10, pos = 0, track = null; const tried = new Set();
    const wrap = h('div', { style: 'width:100%' });
    const build = () => { wrap.innerHTML = ''; track = hopTrack(Array.from({ length: 11 }, (_, i) => i * size), { step: size }); track.el.classList.add('show-arcs'); wrap.append(track.el); pos = 0; requestAnimationFrame(() => { track.place(0, true); track.stones[0].classList.add('lit'); }); };
    const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'hop size' }, [1, 2, 5, 10].map(s => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(s === size), onclick: e => {
      size = s; $$('.chip', chips).forEach(c => c.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); Sound.click(); build();
    } }, `by ${s}`)));
    const hop = h('button', { class: 'btn btn-big btn-green', type: 'button', onclick: () => {
      if (pos >= 10) { FX.pop('WOW!'); return; }
      pos++; track.place(pos); track.stones[pos].classList.add('lit'); Sound.xylo(pos + 1); Voice.say(String(pos * size));
      tried.add(size);
      if (pos === 10) { FX.pop(`${10 * size}!`); Sound.celebrate(); }
      if (tried.size >= 2 && !ctx.local.readied) { ctx.local.readied = true; ctx.coach('You hopped two different ways! Same jump every time: that is skip counting. Ready?', 'celebrate'); ctx.ready(); }
      else if (tried.size === 1 && pos === 3) ctx.coach('Now try a different hop size!', 'talk');
    } }, '🦘 Hop!');
    const back = h('button', { class: 'btn btn-white', type: 'button', onclick: () => { Sound.click(); build(); } }, '↺ Back to 0');
    board.append(chips, wrap, h('div', { class: 'btn-row' }, hop, back));
    build();
  },
  make(c) {
    const qs = [];
    const seqQ = (tier, start, step, len, blank, kind = 'seq') => {
      const seq = Array.from({ length: len }, (_, i) => start + i * step);
      const answer = seq[blank]; const prev = seq[blank - 1] ?? seq[blank + 1];
      const back = step < 0, a = Math.abs(step);
      const dis = [{ v: prev + (back ? -1 : 1), mis: 'by-ones' }, { v: answer + step, mis: 'two-hops' }];
      if (back) dis.unshift({ v: prev + a, mis: 'wrong-way' });
      if (start % 10 && a === 10) dis.unshift({ v: answer - (answer % 10), mis: 'decade-snap' });
      qs.push({ tier, kind, seq, blank, step, answer, opts: buildOptions(answer, dis, 4),
        text: blank === len - 1 ? (back ? 'Pip hops backwards. What comes next?' : 'Where does Pip land next?') : 'Which number is missing?',
        explain: `Each hop is ${back ? '−' : '+'}${a}: ${seq.map((v, i) => (i === blank ? `[${v}]` : v)).join(', ')}.` });
    };
    const easy = [() => seqQ('easy', pick([0, 10, 20]), 10, 4, 3), () => seqQ('easy', pick([0, 10]), 10, 5, 4), () => seqQ('easy', pick([0, 2, 4]), 2, 5, 4), () => seqQ('easy', pick([0, 5]), 5, 5, 4)];
    const med = [() => seqQ('medium', pick([20, 30, 40]), 5, 5, 2), () => seqQ('medium', pick([10, 12, 14]), 2, 5, 4), () => seqQ('medium', pick([50, 60]), 10, 5, 4),
      () => seqQ('medium', pick([30, 45, 55]), 5, 4, 3), () => seqQ('medium', pick([30, 40]), 10, 5, rnd(1, 3))];
    const hard = [() => seqQ('hard', pick([3, 4, 6, 7]), 10, 4, 3), () => seqQ('hard', pick([50, 70, 90]), -10, 4, 3), () => seqQ('hard', pick([20, 16, 14]), -2, 4, 3),
      () => seqQ('hard', pick([50, 40, 35]), -5, 4, 3),
      () => { const N = pick([40, 50, 60]); qs.push({ tier: 'hard', kind: 'count', seq: Array.from({ length: N / 10 + 1 }, (_, i) => i * 10), step: 10, N, answer: N / 10,
        text: `How many hops of 10 from 0 to ${N}?`, opts: buildOptions(N / 10, [{ v: N, mis: 'gave-number' }, { v: N / 10 + 1, mis: 'counted-start' }, { v: N / 10 - 1, mis: 'near' }], 4),
        explain: `Count the hops, not the stones: ${Array.from({ length: N / 10 }, (_, i) => (i + 1) * 10).join(', ')} is ${N / 10} hops.` }); },
      () => { const step = pick([2, 5, 10]); const start = step * rnd(1, 4); const seq = Array.from({ length: 4 }, (_, i) => start + i * step);
        qs.push({ tier: 'hard', kind: 'size', seq, step, answer: step, text: 'Pip hops by how many each time?',
          opts: buildOptions(step, [{ v: 1, mis: 'by-ones' }, { v: step * 2, mis: 'two-hops' }, { v: seq[0], mis: 'gave-number' }], 4), explain: `${seq[0]} to ${seq[1]} is +${step}. Every hop is ${step}.` }); }];
    pickN(easy, c.easy || 0).forEach(f => f());
    pickN(med, c.medium || 0).forEach(f => f());
    pickN(hard, c.hard || 0).forEach(f => f());
    return qs;
  },
  render(q, ctx) {
    const L = ctx.local;
    const arc = q.kind === 'count' ? () => '+10' : q.kind === 'size' ? () => '+?' : null;
    L.track = hopTrack(q.seq, { blank: q.kind === 'seq' ? q.blank : -1, step: q.step, arcLabel: arc });
    ctx.stage.append(L.track.el);
    ctx.options(q.opts);
    requestAnimationFrame(async () => {
      if (!ctx.alive()) return;
      L.track.place(0, true);
      const upto = q.kind === 'seq' ? q.blank - 1 : q.seq.length - 1;
      await sleep(300); await L.track.hopTo(Math.max(0, upto), ctx, { down: q.step < 0 });
    });
  },
  async hint(q, level, ctx) {
    const L = ctx.local;
    L.track.el.classList.add('show-arcs');
    if (level === 1) {
      L.track.stones.forEach(s => s.classList.remove('lit'));
      await L.track.hopTo(q.kind === 'seq' ? Math.max(0, q.blank - 1) : q.seq.length - 1, ctx, { speak: true, down: q.step < 0 });
      return q.kind === 'count' ? 'Count each jump: hop 1, hop 2...' : q.kind === 'size' ? `From ${q.seq[0]} to ${q.seq[1]}: how far is that?` : `Each hop is ${q.step > 0 ? 'plus' : 'minus'} ${Math.abs(q.step)}. Say the numbers with me!`;
    }
    if (q.kind === 'seq') { const prev = q.seq[q.blank - 1]; const b = L.track.stones[q.blank]; if (prev !== undefined) b.firstChild.textContent = `${prev}${q.step > 0 ? '+' : '−'}${Math.abs(q.step)}`; b.style.fontSize = '20px'; return prev !== undefined ? `What is ${prev} ${q.step > 0 ? 'plus' : 'minus'} ${Math.abs(q.step)}?` : 'Count back from the next stone.'; }
    if (q.kind === 'count') L.track.el.querySelectorAll('.arc').forEach((a, i) => { a.textContent = `hop ${i + 1}`; });
    return q.kind === 'count' ? 'Each pink label is one hop. Read the last label!' : `Count up from ${q.seq[0]} to ${q.seq[1]} on your fingers.`;
  },
  async solve(q, ctx) { this.onCorrect(q, ctx); ctx.local.track.el.classList.add('show-arcs'); if (q.kind !== 'seq') ctx.local.track.el.querySelectorAll('.arc').forEach((a, i) => { a.textContent = q.kind === 'count' ? `hop ${i + 1}` : `+${q.step}`; }); return q.explain; },
  onCorrect(q, ctx) {
    const L = ctx.local;
    if (q.kind === 'seq') { const b = L.track.stones[q.blank]; b.firstChild.textContent = q.answer; b.style.fontSize = ''; b.classList.remove('blank'); b.classList.add('filled'); L.track.place(q.blank); Sound.xylo(q.blank + 3); }
    if (q.kind === 'size') L.track.el.querySelectorAll('.arc').forEach(a => { a.textContent = `+${q.step}`; });
    L.track.el.classList.add('show-arcs');
  },
  rule: {
    big: 'SKIP COUNTING', term: 'Maths words: skip count, hop, pattern',
    def: 'Jump the SAME amount every time. 2, 4, 6, 8... 5, 10, 15, 20... 10, 20, 30, 40...',
    example() { const t = hopTrack([0, 5, 10, 15, 20], { step: 5 }); t.el.classList.add('show-arcs'); t.stones.forEach(s => s.classList.add('lit')); requestAnimationFrame(() => t.place(4, true)); return t.el; },
    words: [{ w: 'hop', i: '🦘' }, { w: 'five', i: '5' }, { w: 'ten', i: '10' }], spell: 'hop'
  }
};

/* =========================================================
   5) COIN SHOP — Australian coins: recognise, compare, order, make amounts
   (Generic coin drawings: real relative sizes, no copied coin artwork.)
   ========================================================= */
const COINS = {
  '5c': { v: 5, name: 'five cents', d: 19.4, metal: 'silver', fact: 'the smallest silver coin' },
  '10c': { v: 10, name: 'ten cents', d: 23.6, metal: 'silver', fact: 'a silver coin' },
  '20c': { v: 20, name: 'twenty cents', d: 28.5, metal: 'silver', fact: 'a big silver coin' },
  '50c': { v: 50, name: 'fifty cents', d: 31.5, metal: 'silver', poly: 12, fact: 'the biggest coin, with 12 sides' },
  '$1': { v: 100, name: 'one dollar', d: 25, metal: 'gold', fact: 'a gold coin' },
  '$2': { v: 200, name: 'two dollars', d: 20.5, metal: 'gold', fact: 'a small gold coin, but worth the most' }
};
const COIN_IDS = Object.keys(COINS);
function coinSVG(id) {
  const c = COINS[id], g = uid('g');
  const stops = c.metal === 'gold' ? ['#fff6c2', '#f4c84a', '#c88f1c'] : ['#ffffff', '#d5dbe3', '#99a3b0'];
  const shape = c.poly
    ? `<polygon points="${Array.from({ length: 12 }, (_, i) => { const a = (Math.PI * 2 * i) / 12 - Math.PI / 2; return `${50 + 46 * Math.cos(a)},${50 + 46 * Math.sin(a)}`; }).join(' ')}" fill="url(#${g})" stroke="#1c1a2e" stroke-width="5" stroke-linejoin="round"/>`
    : `<circle cx="50" cy="50" r="46" fill="url(#${g})" stroke="#1c1a2e" stroke-width="5"/>`;
  const fs = id.length > 2 ? 30 : 36;
  return `<svg viewBox="0 0 100 100" style="width:calc(${c.d} * var(--coin, 3.2px));height:auto" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${stops[0]}"/><stop offset=".55" stop-color="${stops[1]}"/><stop offset="1" stop-color="${stops[2]}"/></radialGradient></defs>
    ${shape}<circle cx="50" cy="50" r="36" fill="none" stroke="rgba(28,26,46,.28)" stroke-width="2.5" stroke-dasharray="3 4"/>
    <text x="50" y="${50 + fs * 0.36}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${fs}" fill="#1c1a2e">${id}</text></svg>`;
}
function coinBtn(id, { cap = true, onClick } = {}) {
  const b = h('button', { class: 'coin-btn', type: 'button', 'aria-label': COINS[id].name, 'data-id': id, html: coinSVG(id) });
  if (cap) b.append(h('span', { class: 'cap' }, id));
  b.addEventListener('click', () => { Sound.xylo(COIN_IDS.indexOf(id) * 2); onClick && onClick(b); });
  return b;
}
function makeSolution(t, coins) { // greedy works for these sets
  const vals = coins.map(id => [id, COINS[id].v]).sort((a, b) => b[1] - a[1]); const out = []; let left = t;
  for (const [id, v] of vals) while (left >= v) { out.push(id); left -= v; }
  return out;
}

const GameCoins = {
  id: 'coins', title: 'Coin Shop', icon: '🪙', color: '#ffd23f', skill: 'Australian coins · value',
  outcome: 'Recognise, describe and order Australian coins by value (not size) and make simple amounts.',
  hook: {
    title: 'COIN TRICK!', sfx: 'CLINK!',
    art() { return h('div', { class: 'coins' }, h('div', { html: coinSVG('50c') }), h('div', { class: 'art', style: 'font-size:48px' }, 'vs'), h('div', { html: coinSVG('$2') })); },
    say: 'The big 50 cent coin or the small 2 dollar coin. Which one is worth more?',
    predict: { options: [{ label: '50c', v: '50c' }, { label: '$2', v: '$2' }], answer: '$2',
      right: 'Yes! The small 2 dollar coin is worth more. Size can trick us!', wrong: 'Tricky! The 2 dollar coin is small, but it is worth MORE. Let’s explore why.' }
  },
  tinkerSay: 'Tap each coin to hear its name. Then try both line-up buttons. Listen to the music!',
  tinker(board, ctx) {
    const row = h('div', { class: 'coins' });
    const btns = Object.fromEntries(COIN_IDS.map(id => [id, coinBtn(id, { onClick: () => Voice.say(COINS[id].name) })]));
    shuffle(COIN_IDS).forEach(id => row.append(btns[id]));
    const done = new Set();
    const lineUp = async (by) => {
      const order = [...COIN_IDS].sort((a, b) => (by === 'size' ? COINS[a].d - COINS[b].d : COINS[a].v - COINS[b].v));
      order.forEach(id => row.append(btns[id]));
      for (const id of order) { btns[id].animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)' }, { transform: 'translateY(0)' }], { duration: 300 }); Sound.xylo(COIN_IDS.indexOf(id) * 2); await sleep(330); }
      done.add(by);
      ctx.coach(by === 'size' ? 'By size, the music jumps around! The 2 dollar coin is small.' : 'By value, the music climbs like stairs! 5 cents up to 2 dollars.', 'wow');
      if (done.size === 2 && !ctx.local.readied) { ctx.local.readied = true; setTimeout(() => { ctx.coach('Size and value are different! Ready for the shop?', 'celebrate'); ctx.ready(); }, 2600); }
    };
    board.append(row, h('div', { class: 'btn-row' },
      h('button', { class: 'btn btn-blue', type: 'button', onclick: () => lineUp('size') }, '📏 Line up by SIZE'),
      h('button', { class: 'btn btn-pink', type: 'button', onclick: () => lineUp('value') }, '💰 Line up by VALUE')));
  },
  make(c) {
    const qs = [];
    pickN(COIN_IDS, c.easy || 0).forEach(id => {
      const others = shuffle(COIN_IDS.filter(x => x !== id)).slice(0, 2);
      qs.push({ tier: 'easy', kind: 'find', target: id, coins: shuffle([id, ...others]), answer: id, text: `Tap the ${id} coin.`, say: `Tap the ${COINS[id].name} coin.`,
        explain: `The ${id} coin has ${id} on it. It is ${COINS[id].fact}.` });
    });
    const pairs = [['$2', '$1'], ['50c', '$1'], ['20c', '50c'], ['10c', '$2'], ['5c', '20c'], ['50c', '$2']];
    const mp = [pairs[0], ...pickN(pairs.slice(1), Math.max(0, (c.medium || 0) - 1))].slice(0, c.medium || 0);
    mp.forEach((p, i) => {
      const less = i % 2 === 1; const [a, b] = p; const hi = COINS[a].v > COINS[b].v ? a : b, lo = hi === a ? b : a;
      const answer = less ? lo : hi;
      qs.push({ tier: 'medium', kind: 'compare', coins: shuffle(p), less, answer, text: less ? 'Which coin is worth LESS?' : 'Which coin is worth MORE?',
        explain: `${hi} is worth more than ${lo}. Read the number, not the size${COINS[lo].d > COINS[hi].d ? ` — ${lo} is bigger but worth less` : ''}.` });
    });
    const hardKinds = pickN(['order', 'make', 'order', 'make'], c.hard || 0);
    const makes = pickN([{ t: 20, coins: ['5c', '10c'], item: '🍭' }, { t: 15, coins: ['5c', '10c'], item: '🍬' }, { t: 30, coins: ['10c', '20c'], item: '🍪' }, { t: 300, coins: ['$1', '$2'], item: '🧃' }, { t: 25, coins: ['5c', '10c', '20c'], item: '🍌' }], 4);
    let mi = 0;
    hardKinds.forEach(k => {
      if (k === 'order') {
        let set; do { set = shuffle(COIN_IDS).slice(0, 3); } while ([...set].sort((a, b) => COINS[a].d - COINS[b].d).join() === [...set].sort((a, b) => COINS[a].v - COINS[b].v).join() && Math.random() < 0.8);
        const answer = [...set].sort((a, b) => COINS[a].v - COINS[b].v).join(',');
        qs.push({ tier: 'hard', kind: 'order', coins: set, answer, text: 'Tap the coins from SMALLEST value to BIGGEST value.', explain: `By value: ${answer.split(',').join(' < ')}.` });
      } else {
        const m = makes[mi++ % makes.length]; const sol = makeSolution(m.t, m.coins);
        qs.push({ tier: 'hard', kind: 'make', target: m.t, coins: m.coins, item: m.item, sol, answer: m.t, text: `Pay exactly ${fmtMoney(m.t)}! Tap coins to pay.`,
          say: `This costs ${m.t >= 100 ? m.t / 100 + ' dollars' : m.t + ' cents'}. Tap coins to pay exactly.`, explain: `One way: ${sol.join(' + ')} = ${fmtMoney(m.t)}.` });
      }
    });
    return qs;
  },
  render(q, ctx) {
    const L = ctx.local;
    if (q.kind === 'find' || q.kind === 'compare') {
      L.btns = q.coins.map(id => coinBtn(id, { cap: q.kind === 'compare', onClick: b => ctx.submit(id, id, b) }));
      if (q.kind === 'compare') ctx.stage.style.setProperty('--coin', '5.2px');
      ctx.stage.append(h('div', { class: 'coins' }, L.btns));
      return;
    }
    if (q.kind === 'order') {
      ctx.stage.style.setProperty('--coin', '4.4px');
      L.seq = [];
      L.btns = q.coins.map(id => coinBtn(id, { onClick: b => {
        if (L.seq.includes(id)) return;
        L.seq.push(id); b.append(h('span', { class: 'badge' }, L.seq.length)); Voice.say(COINS[id].name);
        if (L.seq.length === q.coins.length) setTimeout(() => ctx.submit(L.seq.join(','), L.seq.join(' → ')), 350);
      } }));
      L.reset = () => { L.seq = []; L.btns.forEach(b => b.querySelector('.badge')?.remove()); };
      ctx.stage.append(h('div', { class: 'coins' }, L.btns));
      ctx.answers.append(h('button', { class: 'btn btn-white', type: 'button', onclick: () => { Sound.click(); L.reset(); } }, '↺ Start again'));
      return;
    }
    // make an amount
    ctx.stage.style.setProperty('--coin', '3.6px');
    L.tray = []; const tray = h('div', { class: 'tray', 'aria-label': 'payment tray' }, h('span', { style: 'color:#5b5872' }, 'Tray'));
    const total = h('div', { class: 'total', 'aria-live': 'polite' }, 'Total: 0c');
    const draw = () => {
      tray.innerHTML = ''; if (!L.tray.length) tray.append(h('span', { style: 'color:#5b5872' }, 'Tray'));
      L.tray.forEach((id, i) => tray.append(coinBtn(id, { cap: false, onClick: () => { L.tray.splice(i, 1); draw(); } })));
      const t = L.tray.reduce((s, id) => s + COINS[id].v, 0); total.textContent = `Total: ${fmtMoney(t)}`; L.total = t;
    };
    L.add = id => { L.tray.push(id); draw(); };
    L.total = 0; L.draw = draw;
    ctx.stage.append(h('div', { class: 'compare' }, h('div', { class: 'price-tag' }, q.item, fmtMoney(q.target)),
      h('div', { class: 'coins' }, q.coins.map(id => coinBtn(id, { onClick: () => L.add(id) })))), h('div', { class: 'compare' }, tray, total));
    ctx.answers.append(h('button', { class: 'btn btn-big btn-green', type: 'button', onclick: () => ctx.submit(L.total, fmtMoney(L.total)) }, '✔ Pay!'));
  },
  hint(q, level, ctx) {
    const L = ctx.local;
    if (q.kind === 'find') { if (level >= 2) L.btns.find(b => b.dataset.id === q.target).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 600, iterations: 3 }); return `Look for the number ${q.target} written on the coin.`; }
    if (q.kind === 'compare') return level === 1 ? 'Read the numbers! Size can trick you.' : 'Dollars are worth more than cents. Bigger number of cents is worth more.';
    if (q.kind === 'order') return level === 1 ? 'Look at the NUMBERS, not the size. Start with the cents!' : 'Cents first: 5, 10, 20, 50. Then dollars: 1 dollar, 2 dollars.';
    if (level === 1) return `Start with the biggest coin that fits into ${fmtMoney(q.target)}.`;
    return `Try ${q.sol.join(' + ')}.`;
  },
  async solve(q, ctx) {
    const L = ctx.local;
    if (q.kind === 'make') { L.tray = []; L.draw(); for (const id of q.sol) { L.add(id); Sound.xylo(COIN_IDS.indexOf(id) * 2); await sleep(400); } }
    else if (q.kind === 'order') { L.reset(); for (const id of q.answer.split(',')) { const b = L.btns.find(x => x.dataset.id === id); L.seq.push(id); b.append(h('span', { class: 'badge' }, L.seq.length)); Sound.xylo(COIN_IDS.indexOf(id) * 2); await sleep(500); } }
    else L.btns.find(b => b.dataset.id === q.answer)?.classList.add('right');
    return q.explain;
  },
  misFor(q, v) {
    if (q.kind === 'find') return { msg: `That one is ${v}. Look for ${q.target} on the coin.`, tag: 'Coin recognition' };
    if (q.kind === 'compare') { const other = v; const tricked = q.less ? COINS[other].d < COINS[q.answer].d : COINS[other].d > COINS[q.answer].d;
      return tricked ? (q.less ? { msg: 'That coin is SMALLER, but it is worth more! Read the number, not the size.', tag: MIS['bigger-coin'].tag } : MIS['bigger-coin']) : { msg: `${other} is worth ${q.less ? 'more' : 'less'}. Read both numbers again!`, tag: 'Comparing coin values' }; }
    if (q.kind === 'order') {
      setTimeout(() => ctx_reset(q), 900);
      const bySize = [...q.coins].sort((a, b) => COINS[a].d - COINS[b].d).join(',');
      return v === bySize ? { msg: 'You lined them up by SIZE! Line them up by the NUMBER on each coin.', tag: 'Thinks bigger coin = more value' } : { msg: 'Nearly! Look at the numbers again. Smallest value first.', tag: 'Ordering coin values' };
    }
    if (q.kind === 'make') return v > q.target ? { msg: `Too much! ${fmtMoney(v)} is more than ${fmtMoney(q.target)}. Tap a coin in the tray to take it out.`, tag: 'Making amounts: overshoot' }
      : { msg: `Not enough yet. You need ${fmtMoney(q.target - v)} more.`, tag: 'Making amounts: not enough' };
    return null;
  },
  onCorrect(q, ctx) { },
  rule: {
    big: 'VALUE!', term: 'Maths words: cents (c), dollars ($), value',
    def: 'The NUMBER on a coin tells what it is worth, not its size. 5c, 10c, 20c, 50c, then $1, $2.',
    example() { return h('div', { class: 'coins', style: '--coin:2.6px' }, COIN_IDS.map(id => h('div', { html: coinSVG(id) }))); },
    words: [{ w: 'coin', i: '🪙' }, { w: 'cents', i: 'c' }, { w: 'dollars', i: '$' }], spell: 'coin'
  }
};
/* order questions reset their badges after a wrong attempt */
function ctx_reset() { const L = App.ctx && App.ctx.local; if (L && L.reset && App.ctx.alive()) L.reset(); }

const GAMES = [GameDots, GameTen, GamePattern, GameHops, GameCoins];
