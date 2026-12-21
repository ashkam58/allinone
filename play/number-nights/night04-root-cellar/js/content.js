/* Root Cellar — maths helpers, lessons and the question bank.
   Pure data and functions (no DOM), so tools/test-night04.js can check every answer in Node. */
(function (root) {
  'use strict';

  /* ---------- maths ---------- */
  const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
  const isSquare = n => { const r = Math.round(Math.sqrt(n)); return r * r === n; };
  const flr = n => Math.floor(Math.sqrt(n) + 1e-12);                       // whole part of √n
  const up = a => a.slice().sort((x, y) => x - y);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const num = n => n.toLocaleString('en-US');
  const ten = t => (t / 10).toFixed(1);                                    // 32 → "3.2"
  const tenSq = t => (t * t / 100).toFixed(2);                             // 32 → "10.24", exact
  /* the first k decimal digits of √n, worked out with whole numbers so they are exact */
  function rootDigits(n, k) { let N = BigInt(n) * 10n ** BigInt(2 * k), x = BigInt(Math.floor(Math.sqrt(n))) * 10n ** BigInt(k) + 10n ** BigInt(k), y = (x + N / x) / 2n; while (y < x) { x = y; y = (x + N / x) / 2n; } const s = x.toString(); return s.slice(0, s.length - k) + '.' + s.slice(s.length - k); }
  /* long division: digits before the loop, the loop, and every remainder on the way */
  function divide(a, b) {
    const seen = {}, rem = [], dig = []; let r = a % b;
    while (r && seen[r] === undefined) { seen[r] = dig.length; rem.push(r); r *= 10; dig.push(Math.floor(r / b)); r %= b; }
    rem.push(r); const at = r ? seen[r] : dig.length;
    return { whole: Math.floor(a / b), pre: dig.slice(0, at), loop: r ? dig.slice(at) : [], rem, back: r ? at : -1 };
  }
  const digitAt = (a, b, k) => { let r = a % b, d = 0; for (let i = 0; i < k; i++) { r *= 10; d = Math.floor(r / b); r %= b; } return d; };
  const decimal = (a, b, k) => Math.floor(a / b) + '.' + range(1, k).map(i => digitAt(a, b, i)).join('');
  const fr = ([a, b]) => `${a}/${b}`;

  /* ---------- seeded random: a round always has the same questions, so teachers can print solutions ---------- */
  function Rng(seed) {
    let h = 2166136261; for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const next = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = { next, int: (a, b) => a + Math.floor(next() * (b - a + 1)), pick: a => a[Math.floor(next() * a.length)], sample: (a, k) => r.shuffle(a).slice(0, k),
      shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
    return r;
  }

  const SKILLS = { square: 'Square numbers', root: 'Square roots', between: 'Roots between whole numbers', digits: 'Closing in on a root', loops: 'Decimals that stop, loop or never end', tilt: 'Tilted squares' };

  /* ---------- chamber commands (see scenes.js) ---------- */
  const bed = (side, M) => ({ c: 'bed', side, M: M || Math.max(4, Math.ceil(side) + 1) });
  const crops = (n, sq) => ({ c: 'crops', n, square: !!sq });
  const big = t => ({ c: 'big', t: String(t) });
  const wheel = (a, b) => ({ c: 'wheel', a, b });
  const tilt = (a, b, o) => Object.assign({ c: 'tilt', a, b }, o);
  const line = (min, max, o) => Object.assign({ c: 'line', min, max }, o);

  /* ---------- question templates ----------
     kind: choice | pad | multi | line | order | tilt
     why(v): [message, misconception tag?] for a wrong answer v */
  const T = {};
  const add = (id, level, skill, title, make) => { T[id] = { id, level, skill, title, make }; };
  const HALF = 'Halves instead of finding the root', DOUBLE = 'Doubles instead of squaring', LEN = 'Mixes up side and area', DIG = 'Thinks a long decimal is exact', LOOP = 'Mixes up looping and endless decimals', ADD = 'Adds the steps instead of squaring them';

  /* ===== EASY ===== */
  add('square-e1', 'easy', 'square', 'Plant the bed', r => {
    const s = r.int(3, 12), a = s * s;
    return { kind: 'pad', prompt: `A **square** bed is **${s}** carrots wide. How many carrots fill it?`, answer: a, view: big(`${s} wide`), show: bed(s, s + 1), end: bed(s, s + 1),
      hints: ['A square is as tall as it is wide.', `That is ${s} rows of ${s}.`], steps: [`${s} rows with ${s} in each row.`, `${s} × ${s} = ${a}.`],
      why: v => v === 2 * s ? [`${v} is only two rows. You need ${s} rows.`, DOUBLE] : v === 4 * s ? ['That counts around the edge. Fill the inside too.', 'Finds the edge, not the area'] : [`Think of ${s} rows with ${s} in each.`] };
  });
  add('square-e2', 'easy', 'square', 'Perfect squares', r => {
    const a = up(r.sample([4, 9, 16, 25, 36, 49, 64, 81, 100], 4)), o = r.sample([6, 8, 12, 14, 18, 20, 24, 27, 32, 40, 48, 50, 60, 72, 90], 4);
    return { kind: 'multi', prompt: 'Tap **every** crop that fills a **perfect square** bed.', options: r.shuffle([...a, ...o]), answer: a, view: crops(12), show: crops(a[0], true), end: crops(a[3], true),
      hints: ['Squares come from a number times itself.', 'Go up: 1 × 1, 2 × 2, 3 × 3…'], steps: a.map(n => `${n} = ${flr(n)} × ${flr(n)}.`).concat('The others leave gaps or extras.'),
      why: v => { const x = v.find(n => !isSquare(n)); return x ? [`${x} is not a square: ${flr(x)} × ${flr(x)} = ${flr(x) ** 2} and ${flr(x) + 1} × ${flr(x) + 1} = ${(flr(x) + 1) ** 2}.`, x % 2 ? undefined : 'Thinks even numbers are squares'] : ['Those all work! There is more to find.']; } };
  });
  add('square-e3', 'easy', 'square', 'Left in the basket', r => {
    const k = r.int(3, 8), x = r.int(1, 2 * k), n = k * k + x;
    return { kind: 'pad', prompt: `You have **${n}** carrots. Plant the **biggest square** you can. How many are left over?`, answer: x, view: crops(n), show: crops(n, true), end: crops(n, true),
      hints: [`Try ${k - 1} × ${k - 1}. Can you go bigger?`, `${k} × ${k} = ${k * k} fits. ${k + 1} × ${k + 1} is too big.`], steps: [`The biggest square that fits is ${k} × ${k} = ${k * k}.`, `${n} − ${k * k} = ${x} left over.`],
      why: v => v === k ? [`${k} is the side of the bed. How many carrots are not in it?`, LEN] : v === k * k ? ['That is how many you planted. What is left?'] : v > 2 * k ? ['With that many left, you could grow a bigger square.', 'Stops before the biggest square'] : [`Plant ${k} × ${k}, then count what is left.`] };
  });
  add('root-e1', 'easy', 'root', 'How wide?', r => {
    const s = r.int(3, 12), a = s * s;
    return { kind: 'pad', prompt: `**${a}** carrots fill a square bed. How many carrots wide is it?`, answer: s, view: crops(a), show: crops(a, true), end: bed(s, s + 1),
      hints: ['Which number times itself makes that many?', `Is ${s - 1} × ${s - 1} = ${(s - 1) ** 2} enough?`], steps: [`Something × itself = ${a}.`, `${s} × ${s} = ${a}, so it is ${s} wide.`],
      why: v => v === a / 2 ? [`Half is not the side. ${v} × ${v} would be ${num(v * v)}!`, HALF] : v === a / 4 ? ['That splits the carrots around four edges. We need rows.', 'Divides by 4 for the side'] : v > 99 ? ['That is wider than the whole crop!'] : [`${v} × ${v} = ${v * v}. Go ${v < s ? 'bigger' : 'smaller'}.`] };
  });
  add('root-e2', 'easy', 'root', 'Pull the root', r => {
    const s = r.int(2, 12), a = s * s;
    return { kind: 'pad', prompt: `**√${a} = ?**`, answer: s, view: big(`√${a}`), show: crops(a, true), end: bed(s, s + 1),
      hints: ['√ asks: which number times itself?', `Try ${s > 3 ? s - 2 : 1} × ${s > 3 ? s - 2 : 1} and go up.`], steps: [`${s} × ${s} = ${a}.`, `So √${a} = ${s}.`],
      why: v => v * 2 === a ? [`${v} is half of ${a}. But ${v} × ${v} = ${num(v * v)}.`, HALF] : v === a * a ? ['That squares it again. √ goes backwards.', 'Squares instead of finding the root'] : v > 99 ? ['The root is much smaller than that.'] : [`${v} × ${v} = ${v * v}. Go ${v < s ? 'bigger' : 'smaller'}.`] };
  });
  const gap = r => { const k = r.int(2, 9); return { k, n: k * k + r.int(1, 2 * k) }; };
  add('between-e1', 'easy', 'between', 'Which two?', r => {
    const { k, n } = gap(r), P = x => `${x} and ${x + 1}`, h = Math.floor(n / 2), o = [P(k)]; for (const x of [h, k - 1, k + 1, k + 2, k + 3]) if (x > 0 && !o.includes(P(x)) && o.length < 4) o.push(P(x));
    return { kind: 'choice', prompt: `**√${n}** is between which two whole numbers?`, options: r.shuffle(o), answer: P(k), view: line(0, 10), show: line(0, 10, { squares: true }), end: line(0, 10, { root: n, squares: true }),
      hints: ['Find the square numbers on each side.', `${k} × ${k} = ${k * k}. What is the next square?`], steps: [`${k} × ${k} = ${k * k} and ${k + 1} × ${k + 1} = ${(k + 1) ** 2}.`, `${n} is between ${k * k} and ${(k + 1) ** 2}, so √${n} is between ${k} and ${k + 1}.`],
      why: v => { const x = +v.split(' ')[0]; return x === h ? [`Half of ${n} is not the root. ${x} × ${x} = ${num(x * x)}.`, HALF] : [`${x} × ${x} = ${x * x} and ${x + 1} × ${x + 1} = ${(x + 1) ** 2}. Is ${n} in there?`]; } };
  });
  add('between-e2', 'easy', 'between', 'Plant the flag', r => {
    const { k, n } = gap(r);
    return { kind: 'line', prompt: `Drag the flag to where **√${n}** lives.`, n, min: 0, max: 10, ok: [k + .01, k + .99], answer: Math.round(Math.sqrt(n) * 10) / 10, view: line(0, 10, { drag: true, flag: 5 }), show: line(0, 10, { squares: true, drag: true }), end: line(0, 10, { root: n, squares: true }),
      hints: ['Which two square numbers is it between?', `${k} × ${k} = ${k * k} and ${k + 1} × ${k + 1} = ${(k + 1) ** 2}.`], steps: [`${n} is between ${k * k} and ${(k + 1) ** 2}.`, `So the flag goes between ${k} and ${k + 1}, at about ${(Math.sqrt(n)).toFixed(1)}.`], why: flagWhy(n) };
  });
  function flagWhy(n) { return v => { const t = Math.round(v * 10); return [`You planted at ${ten(t)}. ${ten(t)} × ${ten(t)} = ${tenSq(t)}. Go ${t * t < n * 100 ? 'right' : 'left'}.`, v > 2 * Math.sqrt(n) - .6 ? HALF : undefined]; }; }
  const NS = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24, 26, 28, 30];
  const low = n => Math.floor(Math.sqrt(n * 100) + 1e-9);                    // tenths just below √n
  add('digits-e1', 'easy', 'digits', 'Too big or too small?', r => {
    const n = r.pick(NS), t = low(n) + r.int(0, 1), s = ten(t), small = t * t < n * 100, B = `Bigger than ${s}`, S = `Smaller than ${s}`;
    return { kind: 'choice', prompt: `**${s} × ${s} = ${tenSq(t)}.** So **√${n}** is…`, options: [S, `Exactly ${s}`, B], answer: small ? B : S, view: bed(t / 10), show: bed(t / 10), end: line(Math.floor(t / 10), Math.floor(t / 10) + 1, { root: n, fine: true }),
      hints: [`We want exactly ${n}. Is ${tenSq(t)} too much or too little?`, small ? 'The bed is too small. What must the side do?' : 'The bed is too big. What must the side do?'], steps: [`${tenSq(t)} is ${small ? 'less' : 'more'} than ${n}.`, `So the side must be ${small ? 'bigger' : 'smaller'} than ${s}.`],
      why: v => v.startsWith('Exactly') ? [`Close! But ${tenSq(t)} is not exactly ${n}.`, DIG] : [`${s} gives ${tenSq(t)}, which is too ${small ? 'small' : 'big'}. Which way should the side move?`] };
  });
  const LO = [[1, 3], [2, 3], [1, 9], [4, 9], [7, 9], [1, 11], [3, 11], [5, 11], [1, 7], [2, 7], [5, 37], [1, 27]];
  add('loops-e1', 'easy', 'loops', 'What comes next?', r => {
    const f = r.pick(LO), d = divide(...f), L = d.loop.length, k = L * 2 + r.int(0, L - 1), s = decimal(...f, k), a = digitAt(...f, k + 1);
    return { kind: 'pad', prompt: `**${fr(f)} = ${s}…** What is the **next** digit?`, answer: a, view: big(s + '…'), show: wheel(...f), end: wheel(...f),
      hints: ['Find the part that repeats.', `The loop is ${d.loop.join(' ')}.`], steps: [`The loop is ${d.loop.join(' ')}, over and over.`, `After ${s} comes ${a}.`], why: () => [`Say the digits aloud. The loop has ${L} digit${L > 1 ? 's' : ''}.`] };
  });
  const STOP = [[1, 2], [1, 4], [1, 5], [1, 8], [1, 10], [3, 4], [2, 5], [3, 8], [1, 20], [1, 25]], GO = [[1, 3], [1, 6], [1, 7], [1, 9], [1, 11], [2, 3], [5, 6], [2, 9], [1, 12], [1, 15]];
  const exact = f => decimal(...f, divide(...f).pre.length), loopy = f => { const d = divide(...f); return decimal(...f, d.pre.length + Math.max(3, d.loop.length * (d.loop.length > 3 ? 1 : 2))) + '…'; };
  add('loops-e2', 'easy', 'loops', 'Which one stops?', r => {
    const a = r.pick(STOP), o = r.sample(GO, 3);
    return { kind: 'choice', prompt: 'Turn each fraction into a decimal. Only one **stops**. Which?', options: r.shuffle([a, ...o]).map(fr), answer: fr(a), view: big('stop?'), show: wheel(...o[0]), end: wheel(...a),
      hints: ['Tenths and hundredths stop. Which fraction can become one of those?', 'Can the bottom number multiply up to 10, 100 or 1000?'], steps: [`${fr(a)} = ${exact(a)}. It stops.`, ...o.map(f => `${fr(f)} = ${loopy(f)}`)], why: v => { const f = v.split('/').map(Number); return [`${v} = ${loopy(f)} It loops for ever.`, LOOP]; } };
  });
  add('tilt-e1', 'easy', 'tilt', 'Measure a tilted bed', r => {
    const [a, b] = r.pick([[1, 1], [2, 1], [1, 2], [2, 2], [3, 1], [1, 3]]), A = a * a + b * b, s = a + b;
    return { kind: 'pad', prompt: 'This bed is **tilted**. What is its **area** in small squares?', answer: A, view: tilt(a, b), show: tilt(a, b, { box: true }), end: tilt(a, b, { box: true }),
      hints: [`Draw a straight ${s} × ${s} box around it.`, `Four corner triangles are outside. Together they cover ${2 * a * b}.`], steps: [`The box around it is ${s} × ${s} = ${s * s}.`, `The four corners cover ${2 * a * b}.`, `${s * s} − ${2 * a * b} = ${A}.`],
      why: v => v === s * s ? ['That is the box around it. Take away the corners.', 'Counts the box, not the bed'] : v === s ? ['Those are the steps along the edge. How many squares are inside?', ADD] : ['Put a straight box around it, then cut off the four corners.'] };
  });

  /* ===== MEDIUM ===== */
  add('square-m1', 'medium', 'square', 'Super-size it', r => {
    const k = r.int(2, 5), s = r.int(2, 6), W = { 2: 'twice', 3: '3 times', 4: '4 times', 5: '5 times' }[k];
    return { kind: 'pad', prompt: `A square bed grows **${W}** as wide. It stays square. How many times as many carrots fit?`, answer: k * k, view: bed(1, k + 1), show: bed(k, k + 1), end: bed(k, k + 1),
      hints: ['It gets wider AND taller.', `How many of the old beds fit inside the new one?`], steps: [`It is ${k} times as wide and ${k} times as tall.`, `${k} × ${k} = ${k * k} old beds fit inside.`, `Example: ${s} × ${s} = ${s * s}, and ${s * k} × ${s * k} = ${s * k * s * k}. That is ${k * k} times as many.`],
      why: v => v === k ? ['That only makes it wider. It grows taller too!', 'Scales the area like the side'] : [`Count how many old beds fit in a ${k} by ${k} block.`] };
  });
  add('square-m2', 'medium', 'square', 'One step bigger', r => {
    const s = r.int(4, 14), a = 2 * s + 1;
    return { kind: 'pad', prompt: `A **${s} × ${s}** bed grows to **${s + 1} × ${s + 1}**. How many **more** carrots do you need?`, answer: a, view: bed(s, s + 2), show: bed(s + 1, s + 2), end: bed(s + 1, s + 2),
      hints: ['Add one new row and one new column.', `The row needs ${s}, the column needs ${s}. What about the corner?`], steps: [`New row: ${s}. New column: ${s}. New corner: 1.`, `${s} + ${s} + 1 = ${a}.`, `Check: ${(s + 1) ** 2} − ${s * s} = ${a}.`],
      why: v => v === 2 * s ? ['So close! Who fills the corner?', 'Forgets the corner'] : v === (s + 1) ** 2 ? ['That is the whole new bed. How many are NEW?'] : ['Picture an L shape along two edges.'] };
  });
  add('root-m1', 'medium', 'root', 'Catch the mistake', r => {
    const s = r.pick([4, 6, 8, 10, 12]), n = s * s, h = n / 2, A = `${h} × ${h} is ${num(h * h)}, not ${n}`;
    return { kind: 'choice', prompt: `Midge says **√${n} = ${h}**. How can you prove her wrong?`, options: r.shuffle([A, `${h} is an even number`, `You should double ${n} instead`, `${n} has no square root`]), answer: A, view: big(`√${n} = ${h}?`), show: crops(n, true), end: big(`√${n} = ${s}`),
      hints: ['Check a root by multiplying it by itself.', `What is ${h} × ${h}?`], steps: [`${h} × ${h} = ${num(h * h)}. Far too big!`, `Midge halved ${n}. But ${s} × ${s} = ${n}, so √${n} = ${s}.`], why: () => ['That does not test her answer. Multiply it by itself!', HALF] };
  });
  add('root-m2', 'medium', 'root', 'Deep roots', r => {
    const s = r.pick([13, 14, 15, 16, 20, 25, 30, 40, 50]), n = s * s, t = Math.floor(s / 10) * 10;
    return { kind: 'pad', prompt: `**√${num(n)} = ?**`, answer: s, view: big(`√${num(n)}`), show: big(`${t} × ${t} = ${num(t * t)}`), end: big(`${s} × ${s}`),
      hints: ['Try a round number first, like 10 or 20.', `${t} × ${t} = ${num(t * t)}. Is that enough?`], steps: [`${t} × ${t} = ${num(t * t)}.`, s === t ? `So √${num(n)} = ${s}.` : `A little more: ${s} × ${s} = ${num(n)}.`],
      why: v => v === n / 2 ? ['That is half of it. Multiply your answer by itself to check.', HALF] : v > 999 ? ['Much too big!'] : [`${v} × ${v} = ${num(v * v)}. Go ${v < s ? 'bigger' : 'smaller'}.`] };
  });
  add('between-m1', 'medium', 'between', 'Nearest neighbour', r => {
    const { k, n } = gap(r), a = n <= k * k + k ? k : k + 1;
    return { kind: 'choice', prompt: `Which whole number is **√${n}** **closest** to?`, options: range(k - 1, k + 2), answer: a, view: line(0, 10), show: line(0, 10, { squares: true }), end: line(k, k + 1, { root: n, fine: true }),
      hints: [`It is between ${k} and ${k + 1}. Which side is nearer?`, `Halfway is ${k}.5, and ${k}.5 × ${k}.5 = ${(k * k + k + .25).toFixed(2)}.`], steps: [`√${n} is between ${k} and ${k + 1}.`, `Test the middle: ${k}.5 × ${k}.5 = ${(k * k + k + .25).toFixed(2)}.`, `${n} is ${a === k ? 'less' : 'more'} than that, so √${n} is closer to ${a}.`],
      why: v => v === k || v === k + 1 ? [`Good, it is next to ${v}. Now test the middle, ${k}.5.`] : [`${v} × ${v} = ${v * v}. That is too far from ${n}.`] };
  });
  add('between-m2', 'medium', 'between', 'Plant it precisely', r => {
    const n = r.pick(NS), k = flr(n), x = Math.sqrt(n), t = low(n);
    return { kind: 'line', prompt: `Zoom in! Put the flag on **√${n}**. Get within **0.1**.`, n, min: k, max: k + 1, ok: [x - .1, x + .1], answer: Math.round(x * 10) / 10, view: line(k, k + 1, { drag: true, flag: k + .5, fine: true }), show: line(k, k + 1, { drag: true, fine: true, squares: true }), end: line(k, k + 1, { root: n, fine: true }),
      hints: [`Start in the middle. ${k}.5 × ${k}.5 = ${(k * k + k + .25).toFixed(2)}.`, `Is ${n} closer to ${k * k} or to ${(k + 1) ** 2}?`], steps: [`${ten(t)} × ${ten(t)} = ${tenSq(t)}. Too small.`, `${ten(t + 1)} × ${ten(t + 1)} = ${tenSq(t + 1)}. Too big.`, `So √${n} is between ${ten(t)} and ${ten(t + 1)}.`], why: flagWhy(n) };
  });
  const orderWhy = vals => v => { const i = v.findIndex((x, j) => j && vals[v[j - 1]] > vals[x]); return [`Check ${v[i - 1]} and ${v[i]}. Square them both and compare.`, 'Compares the numbers without squaring']; };
  add('between-m3', 'medium', 'between', 'Line them up', r => {
    const k = r.int(2, 8), n1 = k * k + r.int(1, 2 * k), n2 = (k + 1) ** 2 + r.int(1, 2 * k + 2), a = [`${k}`, `√${n1}`, `${k + 1}`, `√${n2}`], vals = { [a[0]]: k * k, [a[1]]: n1, [a[2]]: (k + 1) ** 2, [a[3]]: n2 };
    let o; do o = r.shuffle(a); while (o.join() === a.join());
    return { kind: 'order', prompt: 'Tap from **smallest** to **biggest**.', options: o, answer: a, view: big(o.join('   ')), show: line(0, 10, { squares: true }), end: big(a.join(' < ')),
      hints: ['Turn the whole numbers into roots.', `${k} = √${k * k} and ${k + 1} = √${(k + 1) ** 2}.`], steps: [`${k} = √${k * k} and ${k + 1} = √${(k + 1) ** 2}.`, `Now compare: ${k * k}, ${n1}, ${(k + 1) ** 2}, ${n2}.`], why: orderWhy(vals) };
  });
  add('digits-m1', 'medium', 'digits', 'The next digit', r => {
    const n = r.pick(NS), t = low(n), a = `${ten(t)}…`;
    return { kind: 'choice', prompt: `${ten(t)} × ${ten(t)} = **${tenSq(t)}** and ${ten(t + 1)} × ${ten(t + 1)} = **${tenSq(t + 1)}**. How does **√${n}** start?`, options: up([t - 1, t, t + 1, t + 2]).map(x => ten(x) + '…'), answer: a, view: big(`√${n} = ?`), show: line(flr(n), flr(n) + 1, { fine: true, squares: true }), end: line(flr(n), flr(n) + 1, { root: n, fine: true }),
      hints: [`Which side is too small, and which is too big?`, `√${n} has passed ${ten(t)} but has not reached ${ten(t + 1)}.`], steps: [`${tenSq(t)} is less than ${n}, and ${tenSq(t + 1)} is more.`, `So √${n} has passed ${ten(t)} but not ${ten(t + 1)}. It starts ${a}`],
      why: v => v === `${ten(t + 1)}…` ? [`${ten(t + 1)} is already too big. √${n} never gets there.`, 'Rounds up past the root'] : ['Find the last number that is still too small.'] };
  });
  add('digits-m2', 'medium', 'digits', 'Exactly?', r => {
    const n = r.pick([2, 3, 5, 6, 7, 8, 10, 11, 13]), d = rootDigits(n, 9), o = [d.slice(0, 4), d.slice(0, 6), d], A = 'None of these';
    return { kind: 'choice', prompt: `Which one is **exactly √${n}**?`, options: [...o, A], answer: A, view: big(`√${n} = ?`), show: big('× itself = ?'), end: big(d + '…'),
      hints: [`Multiply ${o[0]} by itself. Do you get exactly ${n}?`, 'Remember the never-ending root.'], steps: [`${o[0]} × ${o[0]} = ${(Math.round(+o[0] * 100) ** 2 / 10000).toFixed(4)}. Close, but not ${n}.`, 'More digits get closer, but never exact.', `The digits of √${n} go on for ever.`], why: v => [`${v} is very close. But times itself, it is not quite ${n}.`, DIG] };
  });
  add('loops-m1', 'medium', 'loops', 'Jump ahead', r => {
    const f = r.pick([[1, 7], [2, 7], [3, 7], [1, 11], [3, 11], [7, 11], [1, 27], [1, 37], [5, 37], [1, 13]]), L = divide(...f).loop, k = r.int(15, 40), a = digitAt(...f, k), w = Math.floor(k / L.length), x = k % L.length;
    return { kind: 'pad', prompt: `**${fr(f)} = ${decimal(...f, L.length * 2)}…** What is digit number **${k}** after the point?`, answer: a, view: big(fr(f)), show: wheel(...f), end: wheel(...f),
      hints: [`The loop has ${L.length} digits: ${L.join(' ')}.`, `How many full loops fit in ${k}?`], steps: [`The loop ${L.join(' ')} has ${L.length} digits.`, x ? `${w} full loops use ${w * L.length} digits. Go ${x} more.` : `${k} is exactly ${w} full loops, so take the last digit of the loop.`, `Digit ${k} is ${a}.`],
      why: v => v > 9 ? ['A digit is just one number from 0 to 9.'] : [`Count in ${L.length}s until you are close to ${k}. Then step along the loop.`, 'Loses the place in the loop'] };
  });
  const FS = [[1, 2], [1, 4], [1, 5], [1, 8], [1, 10], [1, 16], [1, 20], [1, 25], [1, 40], [1, 50]], FL = [[1, 3], [1, 6], [1, 7], [1, 9], [1, 11], [1, 12], [1, 14], [1, 15], [1, 18], [1, 30]];
  add('loops-m2', 'medium', 'loops', 'Stoppers', r => {
    const a = r.sample(FS, 4).sort((x, y) => x[1] - y[1]), o = r.sample(FL, 4), bad = o.map(f => f[1]);
    return { kind: 'multi', prompt: 'Tap **every** fraction whose decimal **stops**.', options: r.shuffle([...a, ...o]).map(fr), answer: a.map(fr), view: big('stop or loop?'), show: wheel(1, 8), end: wheel(...a[3]),
      hints: ['10 is 2 × 5. Break each bottom number into primes.', 'Only 2s and 5s inside? It stops. Anything else? It loops.'], steps: [...a.map(f => `${fr(f)} = ${exact(f)}. Stops.`), `${list(bad.slice().sort((x, y) => x - y))} each have a 3, 7 or 11 inside, so they loop.`],
      why: v => { const x = v.find(s => bad.includes(+s.split('/')[1])); return x ? [`${x} = ${loopy(x.split('/').map(Number))} It loops.`, LOOP] : ['Those all stop. There is more to find.']; } };
  });
  const tiltWhy = n => v => { const [a, b] = v, A = a * a + b * b; return [a + b ? `Your bed has area ${A}. You need ${A < n ? 'more' : 'less'}.` : 'Drag the corner to make a bed.', a + b === n ? ADD : undefined]; };
  const PAIRS = n => { const o = []; for (let a = 0; a <= 4; a++) for (let b = 0; b <= 3; b++) if (a * a + b * b === n) o.push([a, b]); return o; };
  const tiltQ = (ns, r) => { const n = r.pick(ns), [a, b] = PAIRS(n)[0]; return { kind: 'tilt', target: n, prompt: `Drag the corner. Make a square bed with area **${n}**.`, answer: [a, b], view: tilt(1, 0, { drag: true }), show: tilt(a, 0, { drag: true }), end: tilt(a, b, { box: true }),
    hints: [`Which two square numbers add up to ${n}?`, `Go ${a} across first. Now how far up?`], steps: [`${a} × ${a} = ${a * a} and ${b} × ${b} = ${b * b}.`, `${a * a} + ${b * b} = ${n}, so go ${a} across and ${b} up.`, isSquare(n) ? `Its side is exactly ${flr(n)}.` : `Its side is exactly √${n}.`], why: tiltWhy(n) }; };
  add('tilt-e2', 'easy', 'tilt', 'Make a tilted bed', r => tiltQ([2, 5, 8, 10], r));
  add('tilt-m1', 'medium', 'tilt', 'Bigger tilts', r => tiltQ([13, 17, 18, 20, 25], r));
  add('tilt-m2', 'medium', 'tilt', 'No drawing needed', r => {
    const [a, b] = r.pick([[5, 2], [6, 1], [5, 3], [4, 3], [6, 2], [7, 1], [5, 4], [7, 2], [6, 3], [8, 1]]), A = a * a + b * b;
    return { kind: 'pad', prompt: `One edge of a tilted bed goes **${a} across** and **${b} up**. What is the bed's **area**?`, answer: A, view: big(`${a} across, ${b} up`), show: tilt(2, 1, { box: true }), end: big(`${a * a} + ${b * b} = ${A}`),
      hints: ['2 across and 1 up makes area 5. How do 4 and 1 help?', `Square each step: ${a} × ${a} and ${b} × ${b}.`], steps: [`${a} × ${a} = ${a * a}.`, `${b} × ${b} = ${b * b}.`, `${a * a} + ${b * b} = ${A}.`],
      why: v => v === (a + b) ** 2 ? ['You added first. Square each step, THEN add.', 'Adds before squaring'] : v === a + b || v === a * b ? ['Square each step, then add.', ADD] : ['Square the steps across. Square the steps up. Add.'] };
  });

  /* ===== HARD ===== */
  add('square-h1', 'hard', 'square', 'Square count', r => {
    const [a, b] = r.pick([[10, 90], [50, 150], [90, 200], [110, 300], [200, 390], [5, 130], [300, 600], [150, 420]]), s = range(flr(a) + 1, flr(b));
    return { kind: 'pad', prompt: `How many **square numbers** are between **${a}** and **${b}**?`, answer: s.length, view: big(`${a} … ${b}`), show: big(`${s[0]} × ${s[0]} = ${s[0] ** 2}`), end: big(`${s[0]}² … ${s[s.length - 1]}²`),
      hints: [`What is the first square after ${a}?`, `What is the last square before ${b}?`], steps: [`First: ${s[0]} × ${s[0]} = ${s[0] ** 2}. Last: ${s[s.length - 1]} × ${s[s.length - 1]} = ${s[s.length - 1] ** 2}.`, `Count from ${s[0]} to ${s[s.length - 1]}. That is ${s.length}.`],
      why: v => v === s.length - 1 ? ['Count both ends too.', 'Counts the gaps, not the numbers'] : ['Find the first and last squares. Then count the sides.'] };
  });
  add('square-h2', 'hard', 'square', 'Spare carrots', r => {
    const s = r.int(6, 24), e = 2 * s + 1;
    return { kind: 'pad', prompt: `Midge uses **exactly ${e}** extra carrots to grow a square bed by **one step** each way. How wide was the **old** bed?`, answer: s, view: big(`+${e}`), show: bed(4, 6), end: big(`${s} → ${s + 1}`),
      hints: ['The extra carrots make an L shape: a row, a column and a corner.', `Take away the corner. ${e} − 1 = ${e - 1}.`], steps: [`Take away the corner: ${e} − 1 = ${e - 1}.`, `The row and the column share the rest: ${e - 1} ÷ 2 = ${s}.`, `Check: ${(s + 1) ** 2} − ${s * s} = ${e}.`],
      why: v => v === s + 1 ? ['That is the new bed. How wide was the old one?', 'Answers with the new side'] : [`A bed ${v} wide would need ${2 * v + 1} extra.`] };
  });
  add('root-h1', 'hard', 'root', 'Split the root', r => {
    const a = r.pick([3, 4, 5, 6, 7, 8, 9, 11, 12]), b = r.pick([10, 10, 20, 100]), n = a * a * b * b;
    return { kind: 'pad', prompt: `**√${a * a} = ${a}** and **√${num(b * b)} = ${b}**. Use them to find **√${num(n)}**.`, answer: a * b, view: big(`√${num(n)}`), show: big(`${a * a} × ${num(b * b)}`), end: big(`${num(a * b)} × ${num(a * b)}`),
      hints: [`${num(n)} = ${a * a} × ${num(b * b)}.`, 'If you multiply the squares, what happens to the sides?'], steps: [`${num(n)} = ${a * a} × ${num(b * b)}.`, `So its root is ${a} × ${b} = ${num(a * b)}.`],
      why: v => v === a + b ? ['Adding the roots does not work here. Multiply back to check.', 'Adds roots instead of multiplying'] : v === a * b * 10 || v * 10 === a * b ? ['Count the zeros again. Multiply your answer by itself.', 'Place-value slip'] : ['Split the big number into two squares first.'] };
  });
  add('root-h2', 'hard', 'root', 'Root of a root', r => {
    const s = r.pick([2, 3, 4, 5, 6, 10]), m = s * s, n = m * m;
    return { kind: 'pad', prompt: `Pull the root **twice**: **√(√${num(n)}) = ?**`, answer: s, view: big(`√√${num(n)}`), show: big(`√${num(n)} = ${m}`), end: big(`√${m} = ${s}`),
      hints: ['Start from the inside.', `${m} × ${m} = ${num(n)}.`], steps: [`√${num(n)} = ${m}, because ${m} × ${m} = ${num(n)}.`, `√${m} = ${s}.`], why: v => v === m ? ['That is the first root. Pull once more!', 'Stops after one step'] : [`Find the inside root first.`] };
  });
  add('between-h1', 'hard', 'between', 'Crowded gap', r => {
    const k = r.int(3, 20);
    return { kind: 'pad', prompt: `How many whole numbers have a square root **between ${k} and ${k + 1}**? (Not ${k} or ${k + 1} themselves.)`, answer: 2 * k, view: line(0, 10), show: big(`${k}² … ${k + 1}²`), end: big(`${k * k + 1} to ${(k + 1) ** 2 - 1}`),
      hints: [`Which number has root ${k}? Which has root ${k + 1}?`, `Count the numbers between ${k * k} and ${(k + 1) ** 2}.`], steps: [`${k} = √${k * k} and ${k + 1} = √${(k + 1) ** 2}.`, `In between: ${k * k + 1} up to ${(k + 1) ** 2 - 1}.`, `That is ${(k + 1) ** 2 - 1} − ${k * k} = ${2 * k} numbers.`],
      why: v => v === 2 * k + 1 ? ['Don\'t count the end number.', 'Counts the end'] : v === 0 ? ['No whole ROOTS in there. But many whole numbers have a root in there.'] : [`Which numbers are between ${k * k} and ${(k + 1) ** 2}?`] };
  });
  add('between-h2', 'hard', 'between', 'Tight squeeze', r => {
    const k = r.int(3, 8), n1 = k * k + r.int(1, k - 1), n2 = k * k + r.int(k + 1, 2 * k), a = [`√${n1}`, `${k}.5`, `√${n2}`, `${k + 1}`], vals = { [a[0]]: n1, [a[1]]: k * k + k + .25, [a[2]]: n2, [a[3]]: (k + 1) ** 2 };
    let o; do o = r.shuffle(a); while (o.join() === a.join());
    return { kind: 'order', prompt: 'A tight squeeze! Tap from **smallest** to **biggest**.', options: o, answer: a, view: big(o.join('   ')), show: line(k, k + 1, { fine: true }), end: big(a.join(' < ')),
      hints: ['Square every number.', `${k}.5 × ${k}.5 = ${(k * k + k + .25).toFixed(2)}.`], steps: [`${k}.5 × ${k}.5 = ${(k * k + k + .25).toFixed(2)} and ${k + 1} × ${k + 1} = ${(k + 1) ** 2}.`, `Compare: ${n1}, ${(k * k + k + .25).toFixed(2)}, ${n2}, ${(k + 1) ** 2}.`], why: orderWhy(vals) };
  });
  add('digits-h1', 'hard', 'digits', 'The last digit', r => {
    const d = r.int(2, 9), s = rootDigits(2, 4) + r.int(1, 9) + d, a = d * d % 10;
    return { kind: 'pad', prompt: `Imagine **${s} × ${s}**, with every decimal written out. What is its **last** digit?`, answer: a, view: big(`…${d} × …${d}`), show: big(`${d} × ${d} = ${d * d}`), end: big('never 0!'),
      hints: ['Only the last digits matter.', `What is ${d} × ${d}?`], steps: [`${d} × ${d} = ${d * d}, so the answer ends in ${a}.`, 'It does not end in 0, so it cannot be 2.000…0.', 'That is why no decimal that stops can be exactly √2.'], why: v => v > 9 ? ['Just the last digit, from 0 to 9.'] : [`You only need ${d} × ${d}. How does it end?`] };
  });
  add('digits-h2', 'hard', 'digits', 'Closest bed', r => {
    const n = r.pick(NS), t = low(n), a = 100 * n - t * t < (t + 1) ** 2 - 100 * n ? t : t + 1;
    return { kind: 'choice', prompt: `You want a square bed with area **${n}**. Which side gets the **closest**?`, options: [t - 1, t, t + 1, t + 2].map(ten), answer: ten(a), view: bed(flr(n)), show: bed(t / 10), end: bed(a / 10),
      hints: ['Square each side.', `${ten(t)} × ${ten(t)} = ${tenSq(t)}. Now try ${ten(t + 1)}.`], steps: [`${ten(t)} × ${ten(t)} = ${tenSq(t)}, which is ${((100 * n - t * t) / 100).toFixed(2)} too small.`, `${ten(t + 1)} × ${ten(t + 1)} = ${tenSq(t + 1)}, which is ${(((t + 1) ** 2 - 100 * n) / 100).toFixed(2)} too big.`, `${ten(a)} is closer.`],
      why: v => { const x = Math.round(+v * 10); return [`${v} × ${v} = ${tenSq(x)}. Another one gets closer to ${n}.`]; } };
  });
  add('loops-h1', 'hard', 'loops', 'How long can it loop?', r => {
    const d = r.pick([7, 11, 13, 17, 19, 21, 23, 29]);
    return { kind: 'pad', prompt: `Dividing by **${d}**, only so many remainders are possible. What is the **longest** loop **1/${d}** could have?`, answer: d - 1, view: big(`1/${d}`), show: wheel(1, 7), end: wheel(1, d),
      hints: [`A remainder is always smaller than ${d}.`, 'If the remainder is 0, the decimal stops. So leave 0 out.'], steps: [`The remainders can be 1 up to ${d - 1}.`, `When one comes back, the digits loop.`, `So the loop has at most ${d - 1} digits.`], why: v => v === d ? ['Remainder 0 would stop it. Leave that one out.', 'Counts remainder 0'] : [`How many remainders are there, from 1 up?`] };
  });
  add('loops-h2', 'hard', 'loops', 'Find the wild ones', r => {
    const a = r.sample([2, 3, 5, 6, 7, 8, 10, 11, 12, 15, 18, 20], 4).sort((x, y) => x - y).map(n => `√${n}`), o = [...r.sample([4, 9, 16, 25, 36, 49, 100], 2).map(n => `√${n}`), ...r.sample(['1/3', '2/7', '0.25', '5/6', '3.5', '1/11'], 2)];
    return { kind: 'multi', prompt: 'Tap every **irrational** number. Its decimal never stops **and** never loops.', options: r.shuffle([...a, ...o]), answer: a, view: big('wild?'), show: big('√9 = 3'), end: big(`${a[0]} = ${rootDigits(+a[0].slice(1), 8)}…`),
      hints: ['Every fraction stops or loops, so fractions are not wild.', 'Some roots are whole numbers in disguise, like √9 = 3.'], steps: [...o.map(x => x[0] === '√' ? `${x} = ${Math.sqrt(+x.slice(1))}. Not wild.` : x.includes('/') ? `${x} is a fraction, so it loops or stops.` : `${x} stops.`), `${list(a)} never stop and never loop.`],
      why: v => { const x = v.find(s => !a.includes(s)); return x ? (x[0] === '√' ? [`${x} is just ${Math.sqrt(+x.slice(1))}.`, 'Thinks every root is irrational'] : x.includes('/') ? [`${x} is a fraction. Fractions always stop or loop.`, LOOP] : [`${x} stops.`, LOOP]) : ['All wild so far! Find the rest.']; } };
  });
  add('loops-h3', 'hard', 'loops', 'Name that loop', r => {
    const nine = r.next() < .4, b = nine ? 9 : 11, k = nine ? r.pick([1, 2, 4, 5, 7]) : r.int(1, 9), d = decimal(k, b, 6) + '…', D = nine ? `${k}/10` : `${9 * k}/100`, opts = [fr([k, b]), fr([k + 1, b]), D, nine ? `${k}/11` : `${k}/9`];
    return { kind: 'choice', prompt: `Which fraction is **${d}**?`, options: r.shuffle(opts), answer: opts[0], view: big(d), show: big(nine ? '1/9 = 0.111…' : '1/11 = 0.0909…'), end: wheel(k, b),
      hints: [nine ? '1/9 = 0.1111… Now multiply.' : '1/11 = 0.090909… Now multiply.', `How many times does ${nine ? '0.1111…' : '0.0909…'} go into it?`], steps: [nine ? '1/9 = 0.1111…' : '1/11 = 0.090909…', `${k} times that is ${d}`, `So it is ${k}/${b}.`], why: v => v === D ? [`${v} stops. This one never does.`, LOOP] : ['Turn that one into a decimal to check.'] };
  });
  const CAN = [1, 2, 4, 5, 8, 9, 10, 13, 16, 17, 18, 20], CANT = [3, 6, 7, 11, 12, 14, 15, 19];
  add('tilt-h1', 'hard', 'tilt', 'Possible beds', r => {
    const a = up(r.sample(CAN, 4)), o = r.sample(CANT, 4), sp = n => { for (let x = 0; x < 5; x++) for (let y = 0; y <= x; y++) if (x * x + y * y === n) return `${x * x} + ${y * y}`; };
    return { kind: 'multi', prompt: 'Corners must sit on pegs. Tap every **area** a square bed can have.', options: r.shuffle([...a, ...o]), answer: a, view: tilt(2, 1), show: tilt(1, 1, { box: true }), end: tilt(...(PAIRS(a[3])[0])),
      hints: ['Add two squares from 0, 1, 4, 9, 16.', 'Straight beds count too. For those, add 0.'], steps: [`Possible: ${a.map(n => `${n} = ${sp(n)}`).join(', ')}.`, `${list(up(o))} are never two squares added together.`], why: v => { const x = v.find(n => CANT.includes(n)); return x ? [`Try to make ${x} from two of 0, 1, 4, 9 and 16. You can't!`] : ['Good so far. Straight beds count as well.', 'Forgets straight squares']; } };
  });
  add('tilt-h2', 'hard', 'tilt', 'Short cut', r => {
    const [a, b] = r.pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [9, 12], [8, 15]]), A = a * a + b * b, c = Math.sqrt(A);
    return { kind: 'pad', prompt: `Midge tunnels straight to a spot **${a} across** and **${b} down**. How long is her tunnel?`, answer: c, view: big(`${a} across, ${b} down`), show: big(`${a * a} + ${b * b} = ${A}`), end: big(`√${A} = ${c}`),
      hints: ['Imagine a tilted square on that tunnel. What is its area?', `${a} × ${a} + ${b} × ${b} = ${A}. Now pull the root.`], steps: [`A square on the tunnel has area ${a * a} + ${b * b} = ${A}.`, `Its side is √${A} = ${c}.`], why: v => v === a + b ? ['That is walking round the corner. Straight through is shorter!', ADD] : v === A ? ['That is the area of the square. Now pull the root.', LEN] : ['Square both steps, add, then pull the root.'] };
  });

  /* ===== BOSS ===== */
  const BOSS = [
    { skill: 'square', title: 'Hidden squares', kind: 'pad', prompt: 'A **4 × 4** grid has squares of every size hiding in it. How many squares **altogether**?', answer: 30, view: bed(4, 5), show: bed(2, 5), end: big('16+9+4+1'), hints: ['Count by size. There are 16 tiny ones.', 'How many places can a 2 × 2 square sit? 3 across and 3 down.'], steps: ['1 × 1 squares: 16.', '2 × 2 squares: 9. 3 × 3 squares: 4.', '4 × 4 square: 1.', '16 + 9 + 4 + 1 = 30.'], why: v => v === 16 ? ['Those are the small ones. Bigger squares are hiding too!', 'Counts one size only'] : v === 17 ? ['You have the smallest and the biggest. What about 2 × 2 and 3 × 3?', 'Counts one size only'] : ['Work size by size: 1 × 1, 2 × 2, 3 × 3, 4 × 4.'] },
    { skill: 'loops', title: 'The nines', kind: 'choice', prompt: '**0.9999…** with nines that never end. How does it compare with **1**?', options: ['They are the same number', 'It is a tiny bit less than 1', 'It is a tiny bit more than 1', 'It is not a real number'], answer: 'They are the same number', view: big('0.9999…'), show: big('1/3 = 0.333…'), end: big('0.999… = 1'), hints: ['1/3 = 0.3333… for ever.', 'What do you get if you take it 3 times?'], steps: ['1/3 = 0.3333…', '3 × 1/3 = 1. And 3 × 0.3333… = 0.9999…', 'Same sum, same answer. They are equal!'], why: v => v.includes('less') ? ['If it were less, there would be a gap. How big is the gap?', 'Thinks 0.999… is less than 1'] : ['Try 1/3 = 0.3333… and take it 3 times.'] },
    { skill: 'square', title: 'Odd tower', kind: 'pad', prompt: 'Add the first ten **odd** numbers: 1 + 3 + 5 + … + 19. Now take the **square root**. What do you get?', answer: 10, view: big('1+3+5+…+19'), show: bed(3, 5), end: big('√100 = 10'), hints: ['Start small. 1 + 3 = 4. 1 + 3 + 5 = 9. What are those?', 'Each odd number is the next L around a square bed.'], steps: ['1 = 1 × 1. 1 + 3 = 2 × 2. 1 + 3 + 5 = 3 × 3.', 'Ten odd numbers make 10 × 10 = 100.', '√100 = 10.'], why: v => v === 100 ? ['That is the total. Now pull the root!', 'Stops after one step'] : ['Try the first 2 odd numbers, then 3. Spot the pattern.'] },
    { skill: 'digits', title: 'Why never?', kind: 'choice', prompt: 'Why can\'t a decimal that **stops** be exactly **√2**?', options: ['Its last digit, times itself, never ends in 0', 'Nobody has found enough digits yet', '2 is an even number', 'Computers are not fast enough'], answer: 'Its last digit, times itself, never ends in 0', view: big('√2 = 1.41…?'), show: big('…7 × …7 = …9'), end: big('never 2.000'), hints: ['To be exact, the square must be 2.000…0.', 'Square the digits 1 to 9. Which answers end in 0?'], steps: ['The last digit is 1 to 9 (we drop zeros at the end).', 'Squares of 1 to 9 end in 1, 4, 9, 6, 5, 6, 9, 4, 1. Never 0.', 'So the square is never exactly 2.000…0.'], why: v => v.startsWith('Nobody') || v.startsWith('Comp') ? ['More digits will never help. It is impossible, not just hard!', 'Thinks more digits will finish it'] : ['4 is even too, and √4 is exactly 2.'] },
    { skill: 'tilt', title: 'On the diagonal', kind: 'pad', prompt: 'A square has side **5**. Build a new square on its **diagonal**. What is the new square\'s **area**?', answer: 50, view: bed(5, 6), show: tilt(1, 1, { box: true }), end: big('2 × 25 = 50'), hints: ['On a 1 × 1 square, the diagonal square had area 2.', 'The new square is always twice the old one.'], steps: ['The old square has area 5 × 5 = 25.', 'The diagonal goes 5 across and 5 up: 25 + 25.', 'That makes 50.'], why: v => v === 25 ? ['That is the old square. The new one is bigger.'] : v === 100 ? ['That doubles the side. Here the AREA doubles.', 'Scales the area like the side'] : ['5 across and 5 up. Square each step, then add.'] },
    { skill: 'root', title: 'Half an octave', kind: 'pad', prompt: 'Half an octave up makes a note vibrate **√2 times** as fast. Go up **6** of those jumps. How many times as fast?', answer: 8, view: { c: 'strings' }, show: big('√2 × √2 = 2'), end: big('2 × 2 × 2 = 8'), hints: ['Two jumps make one octave: √2 × √2 = ?', 'So 6 jumps are 3 doublings.'], steps: ['√2 × √2 = 2, so two jumps double the speed.', '6 jumps are 3 pairs.', '2 × 2 × 2 = 8.'], why: v => v === 6 || v === 12 ? ['The jumps multiply. They don\'t add.', 'Adds when growth multiplies'] : ['Put the jumps in pairs. Each pair doubles it.'] },
    { skill: 'root', title: 'Break the claim', kind: 'choice', prompt: 'Midge says: "A square root is **always smaller** than the number." Which number proves her **wrong**?', options: ['4', '0.25', '100', '9'], answer: '0.25', view: big('√n < n ?'), show: big('0.5 × 0.5 = ?'), end: big('√0.25 = 0.5'), hints: ['Try a number smaller than 1.', 'What is 0.5 × 0.5?'], steps: ['0.5 × 0.5 = 0.25, so √0.25 = 0.5.', '0.5 is bigger than 0.25!', 'Below 1, the root is bigger than the number.'], why: v => [`√${v} = ${Math.sqrt(+v)}, which is smaller. ${v} agrees with Midge.`, 'Needs practice with counterexamples'] },
    { skill: 'root', title: 'Don\'t mix the roots', kind: 'pad', prompt: 'Midge writes **√9 + √16 = √25 = 5**. What is **√9 + √16** really?', answer: 7, view: big('√9 + √16'), show: big('3 + ?'), end: big('3 + 4 = 7'), hints: ['Pull each root first.', '√9 = 3. What is √16?'], steps: ['√9 = 3 and √16 = 4.', '3 + 4 = 7.', 'So you can\'t add under the root. 7 is not 5!'], why: v => v === 5 ? ['That is Midge\'s trap! Pull each root first.', 'Adds under the root'] : v === 25 ? ['Pull the roots before you add.', 'Adds under the root'] : ['√9 is 3. Now √16.'] },
    { skill: 'square', title: 'Last digits', kind: 'multi', prompt: 'Which digits can a **square number end in**? Tap them all.', options: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], answer: [0, 1, 4, 5, 6, 9], view: big('…? × …?'), show: big('7 × 7 = 49'), end: big('0 1 4 5 6 9'), hints: ['Only the last digit of the side matters.', 'Square 0, 1, 2, up to 9, and look at the endings.'], steps: ['0, 1, 4, 9, 16, 25, 36, 49, 64, 81.', 'The endings are 0, 1, 4, 5, 6 and 9.', 'So 4,827 can\'t be a square. No calculator needed!'], why: v => { const x = v.find(d => [2, 3, 7, 8].includes(d)); return x !== undefined ? [`No side from 0 to 9 gives a square ending in ${x}.`] : ['Good so far. Check 4, 5 and 10 as sides.', 'Stops before checking every case']; } },
    { skill: 'loops', title: 'Digit one hundred', kind: 'pad', prompt: '**1/7 = 0.142857142857…** What is digit number **100** after the point?', answer: 8, view: big('1/7'), show: wheel(1, 7), end: wheel(1, 7), hints: ['The loop 1 4 2 8 5 7 has 6 digits.', '16 loops use 96 digits.'], steps: ['6 × 16 = 96, so 96 digits are full loops.', '4 more: 1, 4, 2, 8.', 'Digit 100 is 8.'], why: v => v > 9 ? ['A digit is just one number from 0 to 9.'] : ['How many full loops of 6 fit into 100? Then step along.', 'Loses the place in the loop'] }
  ].map((q, i) => Object.assign(q, { id: 'boss-' + (i + 1), level: 'boss' }));

  /* ---------- sets ---------- */
  function make(id, seed) { if (id.startsWith('boss-')) return BOSS[+id.slice(5) - 1]; const t = T[id]; return t ? Object.assign(t.make(Rng(id + '|' + seed)), { id, level: t.level, skill: t.skill, title: t.title, seed }) : null; }
  const LEVELS = ['easy', 'medium', 'hard'];
  function levelSet(level, round) {
    const o = Rng(level + round).shuffle(Object.keys(T).filter(k => T[k].level === level));
    for (let i = 1; i < o.length; i++) if (T[o[i]].skill === T[o[i - 1]].skill) { const j = o.findIndex((x, k) => k > i && T[x].skill !== T[o[i - 1]].skill); if (j > 0) [o[i], o[j]] = [o[j], o[i]]; }
    return o.map(id => make(id, level + '-r' + round));
  }
  const TRACK_Q = { square: ['square-e1', 'square-e2', 'square-e3', 'square-m1', 'square-m2'], root: ['root-e1', 'root-e2', 'root-m1', 'root-m2', 'root-h1'], between: ['between-e1', 'between-e2', 'between-m1', 'between-m3', 'between-m2'],
    digits: ['digits-e1', 'digits-m1', 'digits-m2', 'digits-h2', 'digits-h1'], loops: ['loops-e1', 'loops-e2', 'loops-m2', 'loops-m1', 'loops-h2'], tilt: ['tilt-e1', 'tilt-e2', 'tilt-m2', 'tilt-m1', 'tilt-h2'] };
  const trackSet = (id, visit) => TRACK_Q[id].map((t, i) => make(t, `track-${visit || 1}-${i}`));
  function judge(q, v) {
    if (q.kind === 'multi') return v.slice().map(String).sort().join() === q.answer.map(String).sort().join();
    if (q.kind === 'order') return v.join() === q.answer.join();
    if (q.kind === 'line') return v >= q.ok[0] && v <= q.ok[1];
    if (q.kind === 'tilt') return v[0] ** 2 + v[1] ** 2 === q.target;
    return v === q.answer;
  }
  const answerText = q => q.kind === 'multi' ? list(q.answer) : q.kind === 'order' ? q.answer.join(' < ') : q.kind === 'line' ? `about ${q.answer}` : q.kind === 'tilt' ? `${q.answer[0]} across, ${q.answer[1]} up` : typeof q.answer === 'number' ? num(q.answer) : q.answer;
  const plain = s => String(s).replace(/\*\*/g, '');

  /* ---------- the six layers ---------- */
  const TRACKS = [
    { id: 'square', name: 'Square Beds', color: '#FF8A3D', idea: 'Grow beds that are as tall as they are wide',
      predict: { prompt: 'A **3 × 3** bed holds 9 carrots. Make it **twice as wide**, and keep it square. How many now?', options: ['12', '18', '36'], answer: '36', view: bed(3, 7), reveal: bed(6, 7), yes: 'Yes! Twice as wide and twice as tall makes 4 times as many.', no: 'Look: it grew wider and taller. 6 × 6 = 36. Four old beds fit inside!' },
      rule: { title: 'Squaring a number', steps: [{ t: 'A square bed is **as tall as it is wide**.', do: bed(4, 6) }, { t: '4 rows of 4 is **4 × 4 = 16**. We write **4²** and say "4 squared".', do: bed(4, 6) }, { t: 'One step bigger adds a **row**, a **column** and a **corner**.', do: bed(5, 6) }, { t: '1, 4, 9, 16, 25… are the **square numbers**.', do: crops(25, true) }] }, found: 'You can grow any square bed and count it in a flash.' },
    { id: 'root', name: 'Pull the Root', color: '#FF6A8E', idea: 'Know the area? Find the side',
      predict: { prompt: 'Midge says **√36** is **18**, because 18 is half of 36. Is she right?', options: ['Yes, it is 18', 'No, it is 6', 'No, it is 72'], answer: 'No, it is 6', view: big('√36 = ?'), reveal: crops(36, true), yes: 'Right! 6 × 6 = 36. Half has nothing to do with it.', no: 'Check it: 18 × 18 = 324! But 6 × 6 = 36.' },
      rule: { title: 'The square root', steps: [{ t: 'Squaring goes from **side to area**: 6 becomes 36.', do: bed(6, 7) }, { t: 'The **square root** goes back, from **area to side**: 36 becomes 6.', do: crops(36, true) }, { t: 'We write it **√36 = 6**.', do: big('√36 = 6') }, { t: 'Check a root by **multiplying it by itself**.', do: big('6 × 6 = 36') }] }, found: 'You can pull the root out of a square number.' },
    { id: 'between', name: 'In-Between Roots', color: '#FFCB2E', idea: 'What if the crop is not a perfect square?',
      predict: { prompt: 'Where does **√40** live?', options: ['Between 5 and 6', 'Between 6 and 7', 'Exactly 20'], answer: 'Between 6 and 7', view: line(0, 10), reveal: line(0, 10, { root: 40, squares: true }), yes: 'Yes! 36 is too small and 49 is too big.', no: 'Use the squares: 6 × 6 = 36 and 7 × 7 = 49. 40 is in between.' },
      rule: { title: 'Trap the root', steps: [{ t: 'For √20, find the squares on **each side**: 16 and 25.', do: line(0, 10, { squares: true }) }, { t: 'So √20 is **between 4 and 5**.', do: line(0, 10, { root: 20, squares: true }) }, { t: 'Now test **tenths**. 4.4 is too small and 4.5 is too big.', do: line(4, 5, { root: 20, fine: true }) }, { t: 'You can always **squeeze closer**. But do you ever arrive?', do: big('4.47213…?') }] }, found: 'You can trap any root between two numbers.' },
    { id: 'digits', name: 'The Endless Root', color: '#57C7FF', idea: 'Hunt for a bed with area exactly 2',
      predict: { prompt: 'If we keep digging, will the digits of **√2** ever **stop**?', options: ['Yes, after a lot of digits', 'No, never', 'Nobody knows'], answer: 'No, never', view: big('1.41421356…'), reveal: big('never stops!'), yes: 'Never! And we can prove it. Come and see.', no: 'It never stops, and we don\'t even need a computer to prove it!' },
      rule: { title: 'Why it never stops', steps: [{ t: 'Say it stops at some last digit, like **…7**.', do: big('1.41…7') }, { t: 'Times itself, the answer ends like **7 × 7 = 49**. It ends in **9**.', do: big('…7 × …7 = …9') }, { t: 'Try 1 to 9. The endings are 1, 4, 9, 6, 5, 6, 9, 4, 1. **Never 0!**', do: big('never 0') }, { t: 'So it can\'t be **2.000**. A decimal that stops is never exactly √2.', do: big('≠ 2.000') }] }, found: 'You proved something with no calculator at all.' },
    { id: 'loops', name: 'Looping Vines', color: '#7FDB6A', idea: 'Some decimals stop, some loop, some run wild',
      predict: { game: 'sort', items: [['1/4', 'Stops'], ['1/3', 'Loops'], ['1/8', 'Stops'], ['1/7', 'Loops'], ['√9', 'Stops'], ['√2', 'Wild']] },
      rule: { title: 'Rational and irrational', steps: [{ t: 'Dividing by 7, the remainder is **always less than 7**.', do: wheel(1, 7) }, { t: 'So one **has to come back**. Then the digits loop.', do: wheel(1, 7) }, { t: 'Every fraction **stops or loops**. These numbers are **rational**.', do: wheel(1, 8) }, { t: '√2 never stops and **never loops**. So it is **not a fraction**. It is **irrational**.', do: big('√2 ≠ ?/?') }, { t: 'Greek thinkers proved it more than **2,000 years ago**.', do: big('wild!') }] }, found: 'You can tell a looping number from a wild one.' },
    { id: 'tilt', name: 'The Tilted Bed', color: '#C79BFF', idea: 'You can\'t write √2, but you can draw it',
      predict: { prompt: 'Corners must sit on pegs. Can you make a square bed with area **3**?', options: ['Yes, if you tilt it right', 'No, it is impossible'], answer: 'No, it is impossible', view: tilt(1, 1), reveal: big('? + ? = 3'), yes: 'Right! You need two squares that add to 3. There are none.', no: 'You need two square numbers that add to 3. From 0, 1 and 4, you can\'t!' },
      rule: { title: 'Squares on a slant', steps: [{ t: 'Go **1 across, 1 up**. The bed has area 1 + 1 = **2**.', do: tilt(1, 1, { box: true }) }, { t: 'So its side is **exactly √2**. It is the diagonal of a small square!', do: tilt(1, 1) }, { t: 'Go 2 across, 1 up. Area is **4 + 1 = 5**. The side is √5.', do: tilt(2, 1, { box: true }) }, { t: 'You can **hear** √2 too. It is the note exactly halfway up an octave.', do: { c: 'strings', play: true } }] }, found: 'You drew a number that nobody can ever finish writing.' }
  ];

  const WORDS = [
    { w: 'square', say: 'square', m: 'A shape with four equal sides. Or a number times itself.', ex: '5 squared is 25.', tip: 'The middle is "qua", like "quack".' },
    { w: 'root', say: 'root', m: 'The number that makes another number when you multiply it by itself.', ex: 'The square root of 25 is 5.', tip: 'Two o\'s in the middle, like "moon".' },
    { w: 'area', say: 'air · ee · a', m: 'How much flat space a shape covers.', ex: 'A 3 by 3 bed has an area of 9.', tip: 'It starts and ends with the same letter.' },
    { w: 'decimal', say: 'dess · i · mal', m: 'A number with a point in it.', ex: '1.4 is a decimal.', tip: 'The "c" sounds like "s".' },
    { w: 'diagonal', say: 'die · ag · o · nal', m: 'A line from corner to corner.', ex: 'The diagonal of a 1 by 1 square is root 2.', tip: 'Start with "dia", then "gonal".' },
    { w: 'irrational', say: 'ir · rash · un · al', m: 'A number whose decimal never stops and never loops.', ex: 'Root 2 is irrational.', tip: 'It has a double "r" near the start.' }
  ];
  /* square quilts: fill the plot with square beds. best = fewest possible (checked by the test) */
  const QUILTS = [{ w: 3, h: 2, best: 3 }, { w: 5, h: 3, best: 4 }, { w: 5, h: 4, best: 5 }, { w: 6, h: 5, best: 5 }, { w: 7, h: 6, best: 5 }, { w: 9, h: 7, best: 6 }, { w: 13, h: 11, best: 6 }];

  const api = { range, isSquare, flr, list, num, rootDigits, divide, digitAt, decimal, Rng, SKILLS, TEMPLATES: T, BOSS, LEVELS, make, levelSet, TRACK_Q, trackSet, judge, answerText, plain, TRACKS, WORDS, QUILTS, exact, loopy };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RC = api;
})(typeof window !== 'undefined' ? window : this);
