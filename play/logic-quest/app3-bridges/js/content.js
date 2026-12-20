/* Wording, lesson boards, levels and worked solutions. No DOM: also runs in Node for tests. */
(function (root) {
  const node = typeof module !== 'undefined', L = node ? require('./logic.js') : root.Logic, P = node ? require('./puzzles.js') : root.Puzzles;
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1], S = rows => L.shape(rows);
  const name = (rows, i) => { const p = S(rows).isl[i]; return 'ABCDEFG'[p.x] + (p.y + 1); }, names = (rows, a) => list(a.map(i => name(rows, i)));
  const isle = (rows, i) => { const n = S(rows).isl[i].n; return n === null ? `the island at ${name(rows, i)}` : `the ${n} at ${name(rows, i)}`; }, up = t => t[0].toUpperCase() + t.slice(1);
  const link = (rows, e) => { const l = S(rows).links[e]; return `${name(rows, l.a)} and ${name(rows, l.b)}`; }, bridges = n => n === 1 ? '1 bridge' : `${n} bridges`;

  const MOVES = {
    allin: { name: 'All in', say: 'When an island needs every bridge its ways can hold, build them all. If it has one way to go, all its bridges go there.' },
    each: { name: 'One each way', say: 'When the other ways can\'t hold all the bridges, at least one has to go this way.' },
    full: { name: 'Full up', say: 'An island that has all its bridges can\'t take more. A small number fills up fast. Count only what still fits.' },
    blocked: { name: 'Blocked way', say: 'Bridges can\'t cross. When a bridge is in the way, count the ways again.' },
    cut: { name: 'Don\'t cut them off', say: 'Never finish a little group while other islands are still waiting. Everyone must be joined.' },
    whatif: { name: 'What if?', say: 'Try a bridge in your mind and follow it. If it ends in trouble, it can\'t be right.' }
  };

  /* ---------- one move in plain words (s is the position before the move) ---------- */
  const building = (rows, k, i) => { const V = S(rows), by = {}; k.put.forEach(([e, n]) => (by[n] = by[n] || []).push(name(rows, V.other(e, i)))); return list(Object.entries(by).map(([n, to]) => `${bridges(+n)} to ${to.length > 1 ? (to.length === 2 ? 'both ' : 'each of ') : ''}${list(to)}`)); };
  function stepText(rows, k, s) {
    const V = S(rows), i = k.isle;
    if (i !== undefined) {
      const n = L.need(V, s, i), had = L.have(V, s, i), ways = V.isl[i].ways, open = ways.filter(e => L.room(V, s, e)), more = had ? `needs ${n} more` : `needs ${n}`, who = up(isle(rows, i)), go = building(rows, k, i);
      if (k.why === 'allin') return open.length === 1 ? `${who} ${more}, and it has only one way to go. Build ${go}.` : `${who} ${more}. That is the most its ways can hold. Build ${go}.`;
      if (k.why === 'each') return `${who} ${more}. Skip one of these ways, and the others can't hold them all. Build ${go}.`;
      if (k.why === 'full') {
        const tight = ways.filter(e => s.v[e] < 2 && !L.crossed(V, s, e) && L.room(V, s, e) < Math.min(2 - s.v[e], n)), say = tight.map(e => { const j = V.other(e, i), r = L.room(V, s, e); return r ? `${name(rows, j)} can take only ${r}${L.have(V, s, j) ? ' more' : ''}` : s.m[e] <= s.v[e] && L.need(V, s, j) > 0 ? `no more can go to ${name(rows, j)}` : `${name(rows, j)} is full`; });
        return `${who} ${more}. ${say.length ? up(list(say)) + '. ' : ''}So build ${go}.`;
      }
      const shut = ways.filter(e => L.crossed(V, s, e)); return `${who} ${more}. A bridge blocks its way to ${list(shut.map(e => name(rows, V.other(e, i))))}. Count the ways that are left, and build ${go}.`;
    }
    if (k.why === 'cut') return k.cap ? `${k.cap[1] ? 'A double bridge' : 'A bridge'} between ${link(rows, k.link)} would cut off ${names(rows, k.isles)} from the rest. So ${k.cap[1] ? 'one bridge is the most' : 'no bridge can go'} there.` : `${names(rows, k.isles)} ${k.isles.length > 1 ? 'have' : 'has'} only one way left to reach everyone else. Build 1 bridge between ${link(rows, k.link)}.`;
    const t = k.try === 2 ? 'a double bridge' : k.try ? (s.v[k.link] ? 'one more bridge' : 'a bridge') : s.v[k.link] ? 'no more bridges' : 'no bridge', st = L.copy(s); if (k.try) st.v[k.link] += k.try; else st.m[k.link] = st.v[k.link];
    const chain = k.chain.map(x => { const text = brief(rows, x); L.apply(st, x); return text; });
    return `What if there ${/^no more/.test(t) ? 'were' : 'was'} ${t} between ${link(rows, k.link)}? ${chain.length ? `Then ${chain.join('. Then ')}. After that, ` : 'Then '}${endText(rows, k.end)}. So ${k.put.length ? 'a bridge must go there' : k.cap[1] ? 'one bridge is the most there' : 'no bridge can go there'}.`;
  }
  const brief = (rows, k) => k.isle !== undefined ? `${name(rows, k.isle)} would need ${building(rows, k, k.isle)}` : k.put.length ? `a bridge would have to join ${link(rows, k.link)}` : `${k.cap[1] ? 'only one bridge' : 'no bridge'} could join ${link(rows, k.link)}`;
  const endText = (rows, e) => e.why === 'cut' ? `${names(rows, e.isles)} could never be reached` : e.why === 'over' ? `${isle(rows, e.isle)} would have too many bridges` : `${isle(rows, e.isle)} could not get enough bridges`;
  const walk = (rows, start, max = 3) => { const s = start ? L.copy(start) : L.blank(rows), r = L.solve(rows, max, start); return { ...r, texts: r.steps.map(k => { const t = stepText(rows, k, s); L.apply(s, k); return t; }) }; };
  const stateOf = (v, m) => ({ v: [...v].map(Number), m: m ? [...m].map(Number) : [...v].map(() => 2) });
  const answerText = (rows, v) => { const V = S(rows); return list(v.map((n, e) => n ? `${name(rows, V.links[e].a)}–${name(rows, V.links[e].b)}${n > 1 ? ' (double)' : ''}` : '').filter(Boolean)); };

  function deadEnd(rows, start) { // follow a wrong bridge to its dead end
    const s = L.copy(start), out = []; let e; while (!(e = L.broken(rows, s))) { const k = L.nextStep(rows, s, 2); if (!k) break; out.push(stepText(rows, k, s)); L.apply(s, k); } if (e) out.push(`Now ${endText(rows, e)}. That is a dead end.`); return out;
  }
  const REASON = { ok: 'It can be built', much: 'One island asks for too much', odd: 'The numbers add up to an odd total', cut: 'Someone will always be left out' };
  const oddText = t => `The numbers add up to ${t}. Every bridge has two ends, so it is counted twice. The total has to be even.`;
  function solution(q) { // answer and reasons for any question
    const V = S(q.b);
    if (q.type === 'build') { const v = L.solutions(q.b, 1)[0], k = walk(q.b); return { answer: `Bridges: ${answerText(q.b, v)}.`, steps: k.texts, final: L.filled(v) }; }
    if (q.type === 'judge') {
      const W = L.solutions(q.b, 60), yes = W.find(w => w[q.link]), no = W.find(w => !w[q.link]), v = !no ? 1 : !yes ? -1 : 0, at = link(q.b, q.link);
      if (!v) return { v, yes: L.filled(yes), no: L.filled(no), answer: `We can't tell yet about ${at}.`, steps: ['One board that works has a bridge there.', 'Another board that works does not.', 'Both follow every rule. So we can\'t tell yet.'] };
      const k = walk(q.b, null, 2), s = L.blank(q.b), steps = []; for (let j = 0; j < k.steps.length; j++) { steps.push(k.texts[j]); L.apply(s, k.steps[j]); if (v > 0 ? s.v[q.link] : !L.room(V, s, q.link)) break; }
      if (v < 0) { const l = V.links[q.link], full = [l.a, l.b].filter(i => !L.need(V, s, i)); steps.push(L.crossed(V, s, q.link) ? `Now a bridge crosses the way between ${at}. No bridge can go there.` : full.length ? `Now ${names(q.b, full)} ${full.length > 1 ? 'are' : 'is'} full. No bridge can go between ${at}.` : `So no bridge can go between ${at}.`); }
      return { v, answer: v > 0 ? `There must be a bridge between ${at}.` : `There can never be a bridge between ${at}.`, steps };
    }
    if (q.type === 'slip') { const st = stateOf(q.v), v = L.solutions(q.b, 1)[0]; return { answer: `The wrong bridge is between ${link(q.b, q.bad)}.`, steps: [`Suppose the bridge between ${link(q.b, q.bad)} is right.`, ...deadEnd(q.b, st), 'So that bridge must go.'], final: L.filled(v) }; }
    if (q.type === 'next') { const st = stateOf(q.v, q.m), k = L.nextStep(q.b, st, 3); return { answer: `A bridge must go between ${link(q.b, q.good)} now.`, steps: [stepText(q.b, k, st)], move: k }; }
    if (q.type === 'parade') { const st = stateOf(q.v), g = L.groups(V, st), out = g.filter(x => !x.includes(0)).flat().sort((a, b) => a - b); return { out, answer: out.length ? `The parade can't reach ${names(q.b, out)}.` : 'The parade reaches everyone.', steps: [`Start at ${name(q.b, 0)} and follow the bridges.`, `The parade visits ${names(q.b, g.find(x => x.includes(0)))}.`, out.length ? `No bridge leads from there to ${names(q.b, out)}. The numbers are right, but the islands are not joined.` : 'That is every island.'], final: st }; }
    if (q.type === 'hidden') { const k = q.counts.indexOf(1), n = q.options[k], rows = q.b.map(r => r.replace('?', n)); return { index: k, n, rows, answer: `The hidden number is ${n}.`, steps: q.options.map((o, i) => `With ${o}: ${hiddenText(q, i)}`), final: L.filled(L.solutions(rows, 1)[0]) }; }
    const v = L.solutions(q.b, 1)[0], big = V.isl.findIndex(p => p.n > 2 * p.ways.length);
    if (q.reason === 'ok') return { answer: 'Yes, it can be built.', steps: walk(q.b).texts, final: L.filled(v) };
    if (q.reason === 'much') return { answer: 'No. One island asks for too much.', steps: [`${up(isle(q.b, big))} has ${V.isl[big].ways.length} ways to go. Each way holds 2 at most, so it can never have more than ${2 * V.isl[big].ways.length}.`] };
    if (q.reason === 'odd') return { answer: 'No. The total is odd.', steps: [oddText(V.total), `${V.total} is odd. So no one can ever finish this board.`] };
    const loose = L.solutions(q.b, 1, null, true)[0]; return { answer: 'No. Someone will always be left out.', steps: [`The total is ${V.total}, which is even. The numbers can even be made to work.`, 'But every way of doing it leaves the islands in separate groups.', `For example, ${names(q.b, L.groups(V, L.filled(loose)).sort((a, b) => a.length - b.length)[0])} would be left out.`], final: L.filled(loose), caption: 'Closest try' };
  }
  function hiddenText(q, i) { const c = q.counts[i], total = S(q.b).total + q.options[i]; return c === 1 ? 'there is exactly one answer.' : total % 2 ? `the total is ${total}, an odd number. Nothing works, because every bridge is counted twice.` : c === 0 ? 'nothing works. Some islands can\'t be joined.' : `there are ${c === 9 ? '9 or more' : c} answers.`; }

  /* ---------- levels ---------- */
  const ONLY = u => !u.blocked && !u.cut && !u.whatif, KIND = {
    easy: { sizes: [[5, 5, 6], [6, 6, 8], [6, 6, 9]], want: { test: s => ONLY(s.used) } }, medium: { sizes: [[6, 6, 9], [7, 7, 11], [7, 7, 12]], want: { test: s => (s.used.blocked || s.used.cut) && !s.used.whatif } },
    hard: { sizes: [[7, 8, 15], [7, 9, 16], [7, 9, 18]], want: { test: s => s.used.cut && !s.used.whatif } }, boss: { sizes: [[7, 9, 18], [7, 9, 19]], want: { whatif: true, test: s => s.used.whatif } }
  };
  const LEVELS = {
    easy: { id: 'easy', name: 'Pebble Cove', tag: 'Easy', qs: P.easy }, medium: { id: 'medium', name: 'Lantern Lagoon', tag: 'Medium', qs: P.medium },
    hard: { id: 'hard', name: 'Stormy Straits', tag: 'Hard', qs: P.hard }, boss: { id: 'boss', name: 'The Great Span', tag: 'Boss', qs: P.boss }
  };
  const endless = (lv, seed) => { const k = KIND[lv]; return L.generate(k.sizes[seed % k.sizes.length], k.want, seed) || L.generate([5, 5, 6], KIND.easy.want, seed); };
  const skillOf = (b, max = 3) => { const u = L.solve(b, max).used; return MOVES[L.ORDER.slice().reverse().find(w => u[w])].name; };

  const LESSON = {
    pier: P.pier, code: ['Islands next to it', 'Bridges that touch it', 'Steps to the next island'], cross: ['..1..', '.....', '1...1', '.....', '..1..'], planks: P.planks,
    ring: { b: ['2.2', '...', '2.2'], v: '2002' }, paradeBoard: P.paradeBoard, moves: P.moves, youDo: P.youDo, even: P.even
  };
  const WORDS = [
    { w: 'island', say: 'An island is land with water all around it.', tip: 'The letter s is silent. Say is-land in your head to spell it.' }, { w: 'bridge', say: 'A bridge joins two places.', tip: 'It ends with d, g, e. Those three letters make one sound.' },
    { w: 'connect', say: 'To connect means to join together.', tip: 'It has a double n in the middle.' }, { w: 'neighbour', say: 'A neighbour is next to you.', tip: 'The letters e, i, g, h make a long a sound.' },
    { w: 'double', say: 'Double means two of the same.', tip: 'The letters o, u make a short u sound.' }, { w: 'even', say: 'An even number splits into two equal parts.', tip: 'Two e\'s, with a v between them.' },
    { w: 'certain', say: 'Certain means you are sure.', tip: 'The c makes an s sound.' }, { w: 'reason', say: 'A reason tells why.', tip: 'The letters e, a make a long e sound.' }
  ];
  const C = { MOVES, LEVELS, LESSON, WORDS, KIND, REASON, name, names, isle, link, list, bridges, up, stepText, endText, walk, stateOf, answerText, deadEnd, solution, hiddenText, oddText, endless, skillOf };
  if (node) module.exports = C; else root.Content = C;
})(typeof window !== 'undefined' ? window : globalThis);
