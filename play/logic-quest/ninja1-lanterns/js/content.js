/* Wording, lesson boards, levels and worked solutions. No DOM: also runs in Node for tests. */
(function (root) {
  const node = typeof module !== 'undefined', L = node ? require('./logic.js') : root.Logic, P = node ? require('./puzzles.js') : root.Puzzles;
  const name = (rows, i) => 'ABCDEFGHIJ'[i % rows[0].length] + (Math.floor(i / rows[0].length) + 1);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const names = (rows, a) => list(a.map(i => name(rows, i))), many = (a, one, more) => a.length === 1 ? one : more;

  const MOVES = {
    full: { name: 'Full wall', say: 'When a wall has all its lanterns, dot the squares left beside it. A 0 wall is full from the start.' },
    enough: { name: 'Just enough', say: 'When a wall needs as many lanterns as it has squares left, light them all.' },
    shadow: { name: 'Mark the shadows', say: 'Dot a square when a lantern there would steal the room a wall needs.' },
    only: { name: 'Only one can light it', say: 'Find a dark square with just one place its light can come from. Put a lantern there.' },
    whatif: { name: 'What if?', say: 'Try a lantern in your mind. If it leads to a dead end, that square must be dotted.' }
  };

  const endText = (rows, e) => e.why === 'dark' ? `${name(rows, e.cell)} could never be lit` : e.why === 'clash' ? `${names(rows, e.cells)} would clash` : e.why === 'over' ? `the ${L.shape(rows).num[e.wall]} wall at ${name(rows, e.wall)} would have too many` : `the ${L.shape(rows).num[e.wall]} wall at ${name(rows, e.wall)} could not get enough`;
  const brief = (rows, s) => s.v > 0 ? `${names(rows, s.cells)} would need ${many(s.cells, 'a lantern', 'lanterns')}` : `${names(rows, s.cells)} would be dotted`;
  function stepText(rows, s, st) { // one move in plain words
    const n = s.wall >= 0 ? L.shape(rows).num[s.wall] : 0, w = s.wall >= 0 ? `The ${n} wall at ${name(rows, s.wall)}` : '', c = names(rows, s.cells), on = st && s.wall >= 0 ? L.shape(rows).side[s.wall].filter(i => st[i] === 1).length : 0;
    if (s.why === 'full') return n === 0 ? `${w} wants no lanterns. Dot ${c}.` : `${w} has all its lanterns. Dot ${c}.`;
    if (s.why === 'enough') return `${w} needs ${n - on}${on ? ' more' : ''}, and only ${s.cells.length} ${many(s.cells, 'square is', 'squares are')} left. Light ${c}.`;
    if (s.why === 'only') return s.dark === s.cells[0] ? `No other square can light ${c}. So it needs its own lantern.` : `${name(rows, s.dark)} is dark, and only ${c} can light it. Light ${c}.`;
    if (s.why === 'shadow') return `A lantern at ${many(s.cells, c, 'any of ' + c)} would leave ${w.replace('The', 'the')} without enough room. Dot ${c}.`;
    const chain = s.chain.map(x => brief(rows, x)); return `What if ${c} ${s.try > 0 ? 'had a lantern' : 'had no lantern'}? ${chain.length ? `Then ${chain.join('. Then ')}. After that, ` : 'Then '}${endText(rows, s.end)}. So ${s.v > 0 ? `light ${c}` : `dot ${c}`}.`;
  }
  const walk = (rows, start, max = 3) => { const r = L.solve(rows, max, start), st = start ? start.slice() : L.blank(rows); return { ...r, texts: r.steps.map(s => { const t = stepText(rows, s, st); s.cells.forEach(i => { st[i] = s.v; }); return t; }) }; };
  const stateOf = s => [...s].map(x => +x - 1), placed = (rows, on) => { const s = L.blank(rows); on.forEach(i => { s[i] = 1; }); return s; };

  /* Follow one lantern to its dead end, for "find the slip". */
  function deadEnd(rows, st) {
    const s = st.slice(), out = []; let e;
    while (!(e = L.broken(rows, s))) { const k = L.nextStep(rows, s, 2); if (!k) break; out.push(stepText(rows, k, s)); k.cells.forEach(i => { s[i] = k.v; }); }
    if (e) out.push(`Now ${endText(rows, e)}. That is a dead end.`); return out;
  }
  function solution(q) { // answer and reasons for any question
    if (q.type === 'grid') { const w = L.solutions(q.b, 1)[0], k = walk(q.b); return { answer: `Lanterns at ${names(q.b, w)}.`, steps: k.texts, final: placed(q.b, w) }; }
    if (q.type === 'judge') {
      const W = L.solutions(q.b, 40), yes = W.find(w => w.includes(q.cell)), no = W.find(w => !w.includes(q.cell)), v = !no ? 1 : !yes ? -1 : 0, c = name(q.b, q.cell);
      if (!v) return { v, yes: placed(q.b, yes), no: placed(q.b, no), answer: `We can't tell yet about ${c}.`, steps: [`One way that works has a lantern at ${c}: ${names(q.b, yes)}.`, `Another way that works does not: ${names(q.b, no)}.`, 'Both follow every rule. So we can\'t tell yet.'] };
      const k = walk(q.b), at = k.steps.findIndex(s => s.cells.includes(q.cell)); return { v, answer: v > 0 ? `${c} must hold a lantern.` : `${c} can never hold a lantern.`, steps: at >= 0 ? k.texts.slice(0, at + 1) : [...k.texts, `So ${c} is already lit by another lantern. It can't hold one.`] };
    }
    if (q.type === 'slip') { const c = name(q.b, q.bad), w = L.solutions(q.b, 1)[0]; return { answer: `The slip is the lantern at ${c}.`, steps: [`Suppose ${c} is right.`, ...deadEnd(q.b, placed(q.b, q.on)), `So ${c} must go.`], final: placed(q.b, w) }; }
    if (q.type === 'next') { const st = stateOf(q.st), s = L.nextStep(q.b, st, 3); return { answer: `${name(q.b, q.good)} must hold a lantern now.`, steps: [stepText(q.b, s, st)], move: s }; }
    const k = q.counts.indexOf(1), rows = q.b.map(r => r.replace('?', String(k))); return { index: k, answer: `The hidden number is ${k}.`, steps: q.counts.map((n, i) => `With ${i}, ${n === 0 ? 'nothing works' : n === 1 ? 'there is exactly one answer' : `there are ${n === 9 ? '9 or more' : n} answers`}.`), final: placed(rows, L.solutions(rows, 1)[0]), rows };
  }

  const LEVELS = {
    easy: { id: 'easy', name: 'Paper Row', tag: 'Easy', qs: P.easy, size: 6, hard: 1 }, medium: { id: 'medium', name: 'Bridge Quarter', tag: 'Medium', qs: P.medium, size: 7, hard: 2 },
    hard: { id: 'hard', name: 'Tower Steps', tag: 'Hard', qs: P.hard, size: 8, hard: 3 }, boss: { id: 'boss', name: 'Master of Shadows', tag: 'Boss', qs: P.boss }
  };
  const LESSON = {
    street: [ // light every square with a set number of lanterns
      { b: ['##.##', '##.##', '.....', '##.##', '##.##'], k: 1, say: 'Two streets cross. Can one lantern light them all?' },
      { b: ['...##', '##.##', '##...', '####.', '####.'], k: 2, say: 'This street turns corners. Light it with two lanterns.' },
      { b: ['.....', '###.#', '.....', '#.###', '.....'], k: 3, say: 'Three long streets and two alleys. You have three lanterns.' }],
    clash: { b: ['...#.', '.....', '.#.#.', '.....', '.#...'], first: 12 },
    clashFill: ['..#..', '.....', '#.#.#', '.....', '..#..'],
    numbers: [{ b: ['...', '.4.', '...'], say: 'Use the number. Light every square.' }, { b: ['...', '.0.', '...'], say: 'What does 0 tell you? Light every square.' }, { b: ['.1..', '...#', '#...', '..2.'], say: 'Two numbers this time. Light every square.' }],
    examples: [{ b: ['....', '.2..', '...1', '....'] }, { b: ['...1', '.3..', '....', '0...'] }],
    moves: P.moves, youDo: P.youDo
  };
  const endless = (lv, seed) => { const l = LEVELS[lv]; return L.generate(l.size, l.hard, seed) || L.generate(6, 1, seed); };
  const C = { MOVES, LEVELS, LESSON, name, names, list, stepText, walk, stateOf, placed, deadEnd, solution, endless };
  if (node) module.exports = C; else root.Content = C;
})(typeof window !== 'undefined' ? window : globalThis);
