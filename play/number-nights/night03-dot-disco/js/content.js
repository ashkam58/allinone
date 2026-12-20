/* Dot Disco — maths helpers, lessons and the question bank.
   Pure data and functions (no DOM), so tools/test-night03.js can check every answer in Node. */
(function (root) {
  'use strict';

  /* ---------- maths ---------- */
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const range = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
  const divisors = n => range(1, n).filter(d => n % d === 0);
  const smallestFactor = n => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
  const primeFactors = n => { const o = []; while (n > 1) { const f = smallestFactor(n); o.push(f); n /= f; } return o; };
  const primesBetween = (a, b) => range(a + 1, b - 1).filter(isPrime);      // ends not included
  const primePairs = n => range(2, Math.floor(n / 2)).filter(p => isPrime(p) && isPrime(n - p)).map(p => [p, n - p]);
  const nextPrime = n => { do n++; while (!isPrime(n)); return n; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const lcm = (...a) => a.reduce((x, y) => x * y / gcd(x, y));
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const are = n => n === 1 ? '1 is' : `${n} are`;
  const up = a => a.slice().sort((x, y) => x - y);
  const num = n => n.toLocaleString('en-US');

  /* ---------- seeded random: the same round always has the same questions,
     so the teacher page can print full solutions for any round ---------- */
  function Rng(seed) {
    let h = 2166136261;
    for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const next = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = {
      next, int: (a, b) => a + Math.floor(next() * (b - a + 1)), pick: a => a[Math.floor(next() * a.length)],
      shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      sample: (a, k) => r.shuffle(a).slice(0, k)
    };
    return r;
  }

  const SKILLS = {
    split: 'Neat splits and remainders', zero: 'Dividing with zero', prime: 'Primes and prime factors',
    sieve: 'The sieve', pair: 'Adding primes', double: 'A prime before the double'
  };

  /* ---------- question templates ----------
     kind: choice | pad | multi | pair | smash
     view / show / end: commands for the dance floor (see floor.js)
     why(v): [message, misconception tag?] for a wrong answer v */
  const T = {};
  const add = (id, level, skill, title, make) => { T[id] = { id, level, skill, title, make }; };
  const swarm = n => ({ c: 'swarm', n }), shape = n => ({ c: 'shape', n });
  const byCount = (n, g) => ({ c: 'split', n, count: g }), bySize = (n, g) => ({ c: 'split', n, size: g });
  const big = t => ({ c: 'big', t: String(t) });
  const splitLine = (n, g) => { const q = Math.floor(n / g), r = n % g; return r ? `${n} ÷ ${g} = ${q}, with ${r} left over.` : `${n} ÷ ${g} = ${q}, and nobody is left over.`; };
  const breakLine = n => isPrime(n) ? `${n} is prime.` : `${n} = ${smallestFactor(n)} × ${n / smallestFactor(n)}, so it breaks.`;
  const ODD = 'Thinks odd means prime', EVEN = 'Misses even factors', REM = 'Misses the remainder', RANGE = 'Misses the range';
  const breaks = v => [breakLine(v), v % 2 ? ODD : EVEN];
  const sumWhy = target => v => { const s = v.reduce((a, b) => a + b, 0); return [`${v.join(' + ')} = ${s}. You need ${Math.abs(target - s)} ${s < target ? 'more' : 'fewer'}.`]; };

  /* ===== EASY ===== */
  add('split-e1', 'easy', 'split', 'Neat or not?', r => {
    const g = r.int(3, 6); let n = r.int(13, 40); if (r.next() < .5) n = g * r.int(3, 7);
    const rem = n % g, Y = 'Yes, nobody is left over', N = 'No, someone is left over';
    return {
      kind: 'choice', prompt: `**${n}** dancers. Can they make **${g}** equal groups?`, options: [Y, N], answer: rem ? N : Y,
      view: swarm(n), show: byCount(n, g), end: byCount(n, g),
      hints: [`Count up in ${g}s: ${range(1, 3).map(k => k * g).join(', ')}…`, `Do you land exactly on ${n}?`],
      steps: [`${g} × ${Math.floor(n / g)} = ${n - rem}.`, rem ? `That leaves ${n} − ${n - rem} = ${rem} over, so the split is not neat.` : `That is all ${n} dancers, so the split is neat.`],
      why: () => rem ? [`Count in ${g}s. You reach ${n - rem}, and ${are(rem)} still waiting.`, REM] : [`Count in ${g}s again. You land exactly on ${n}.`]
    };
  });
  add('split-e2', 'easy', 'split', 'Who is left over?', r => {
    const g = r.int(3, 7), q = r.int(3, 6), rem = r.int(1, g - 1), n = g * q + rem;
    return {
      kind: 'pad', prompt: `**${n}** dancers make groups of **${g}**. How many are left over?`, answer: rem,
      view: swarm(n), show: bySize(n, g), end: bySize(n, g),
      hints: [`Fill groups of ${g} until you can't fill another.`, `${g} × ${q} = ${g * q}. How far is that from ${n}?`],
      steps: [`${g} × ${q} = ${g * q} is the closest without going over ${n}.`, `${n} − ${g * q} = ${rem} left over.`],
      why: v => v === q ? [`${q} is the number of full groups. Who is still waiting?`, 'Mixes up quotient and remainder'] : v >= g ? [`${v} left over could make another group of ${g}!`, 'Remainder bigger than the group'] : [`Count in ${g}s and stop just before ${n}.`]
    };
  });
  add('split-e3', 'easy', 'split', 'Find every neat split', r => {
    const n = r.pick([8, 10, 12, 14, 15, 16, 18, 20, 21, 24]), options = range(2, 9), answer = options.filter(d => n % d === 0);
    return {
      kind: 'multi', prompt: `Tap **every** number of groups that splits **${n}** neatly.`, options, answer,
      view: swarm(n), show: byCount(n, answer[0]), end: shape(n),
      hints: [`Start with 2. Is ${n} even?`, `Neat splits come in partners: ${answer[0]} × ${n / answer[0]} = ${n}.`],
      steps: answer.map(d => `${n} ÷ ${d} = ${n / d}. Neat!`).concat('The others leave someone over.'),
      why: v => { const x = v.find(d => n % d); return x ? [`${splitLine(n, x)} So ${x} is not neat.`, REM] : ['Those all work! There is at least one more.', 'Stops before finding every factor']; }
    };
  });
  add('zero-e1', 'easy', 'zero', 'Take away, again and again', r => {
    const d = r.int(2, 6), q = r.int(3, 6), n = d * q;
    return {
      kind: 'pad', prompt: `**${n}** dancers. **${d}** go home every minute. How many minutes until the floor is empty?`, answer: q,
      view: swarm(n), show: { c: 'take', n, d }, end: { c: 'take', n, d },
      hints: [`Count down from ${n} in ${d}s.`, `This is the same as ${n} ÷ ${d}.`],
      steps: [`Count down: ${range(0, q).map(k => n - k * d).join(', ')}.`, `That is ${q} trips, so ${n} ÷ ${d} = ${q}.`],
      why: v => v === n - d ? ['That is who is left after one minute. Keep going!', 'One subtraction instead of division'] : [`Count down from ${n} in ${d}s, and count the jumps.`]
    };
  });
  add('zero-e2', 'easy', 'zero', 'Spot the glitch', r => {
    const n = r.int(3, 19), answer = `${n} ÷ 0`, options = r.shuffle([`0 ÷ ${n}`, `${n} ÷ ${n}`, `${n} ÷ 1`, answer]);
    return {
      kind: 'choice', prompt: 'One of these has **no answer** at all. Which one?', options, answer,
      view: big('? ÷ ?'), show: big(`? × 0 = ${n}`), end: big(`${n} ÷ 0`),
      hints: ['Division asks: how many times can I take this much away?', 'Which one takes away nothing, forever?'],
      steps: [`0 ÷ ${n} = 0, because 0 × ${n} = 0.`, `${n} ÷ ${n} = 1 and ${n} ÷ 1 = ${n}.`, `${n} ÷ 0 would need ? × 0 = ${n}. No number does that.`],
      why: v => v === `0 ÷ ${n}` ? [`0 dancers in ${n} groups is fine: 0 in each group.`, 'Mixes up 0 ÷ n and n ÷ 0'] : ['That one works. Look for the one that divides BY zero.']
    };
  });
  add('prime-e1', 'easy', 'prime', 'One big ring', r => {
    const p = r.pick([5, 7, 11, 13, 17, 19, 23]), o = r.sample([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 25], 3);
    return {
      kind: 'choice', prompt: 'Which crew can **only** dance in one big ring?', options: r.shuffle([p, ...o]), answer: p,
      view: big('○ ?'), show: shape(up(o)[0]), end: shape(p),
      hints: ['Cross out the even numbers bigger than 2. They split in half.', 'Now try 3 equal groups on what is left.'],
      steps: [...up(o).map(breakLine), `${p} has no neat split except 1 and ${p}. It is prime.`],
      why: v => [`${v} can split: ${smallestFactor(v)} groups of ${v / smallestFactor(v)}.`, v % 2 ? ODD : EVEN]
    };
  });
  add('prime-e2', 'easy', 'prime', 'Tap the primes', r => {
    const ps = r.sample([2, 3, 5, 7, 11, 13, 17, 19, 23, 29], 4), cs = r.sample([1, 4, 6, 9, 10, 14, 15, 18, 21, 25, 27], 4), answer = up(ps);
    return {
      kind: 'multi', prompt: 'Tap **every prime** number.', options: r.shuffle([...ps, ...cs]), answer,
      view: big('prime?'), show: shape(up(cs).find(x => x > 1)), end: shape(answer[3]),
      hints: ['A prime has exactly two neat splits: 1 and itself.', 'Careful: odd does not always mean prime. Test 3 on each odd one.'],
      steps: [...up(cs).map(x => x === 1 ? '1 has only one neat split, so it is not prime.' : breakLine(x)), `The primes are ${list(answer)}.`],
      why: v => {
        const x = v.find(d => !isPrime(d));
        if (x === 1) return ['1 has only ONE neat split. A prime needs exactly two.', 'Thinks 1 is prime'];
        if (x) return breaks(x);
        return answer.includes(2) && !v.includes(2) ? ['All correct so far! Is there an even prime hiding?', 'Forgets that 2 is prime'] : ['All correct so far! There is more to find.'];
      }
    };
  });
  add('prime-e3', 'easy', 'prime', 'Break the crew', r => {
    const n = r.pick([9, 15, 21, 25, 27, 33, 35, 39, 49]), answer = smallestFactor(n), pool = [2, 4, 6, 8, 3, 5, 7, 9, 11].filter(d => n % d);
    return {
      kind: 'choice', prompt: `**${n}** is odd, but it still breaks! How many equal groups can it make?`, options: up([answer, ...r.sample(pool, 3)]), answer,
      view: swarm(n), show: byCount(n, answer), end: shape(n),
      hints: ['An odd number never splits into an even number of groups.', `Count in ${answer}s. Do you land on ${n}?`],
      steps: ['Even numbers of groups never work for an odd crew.', `${n} ÷ ${answer} = ${n / answer}. Neat!`, `So ${n} = ${answer} × ${n / answer}.`],
      why: v => v % 2 === 0 ? [`${n} is odd, so ${v} equal groups can't work.`, 'Even factor of an odd number'] : [splitLine(n, v) + ' Try another.', REM]
    };
  });
  add('sieve-e1', 'easy', 'sieve', 'Next stomp', r => {
    const k = r.int(2, 7), m = r.int(3, 6), answer = k * (m + 1), o = [];
    for (const x of r.shuffle([answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer + 5])) if (x % k && o.length < 3) o.push(x);
    return {
      kind: 'choice', prompt: `The **${k}**-hopper stomps ${[m - 2, m - 1, m].map(x => x * k).join(', ')}… Which lamp is next?`, options: up([answer, ...o]), answer,
      view: { c: 'spiral', max: 50, outs: [] }, show: { c: 'stomp', k }, end: { c: 'stomp', k },
      hints: [`Each hop is ${k} long.`, `${k * m} + ${k} = ?`],
      steps: [`The hopper moves ${k} each time.`, `${k * m} + ${k} = ${answer}.`],
      why: v => [`From ${k * m}, hop exactly ${k}. ${v} is ${Math.abs(v - k * m)} away.`]
    };
  });
  add('sieve-e2', 'easy', 'sieve', 'Next lamp still lit', r => {
    const n = r.pick([8, 14, 20, 24, 32, 38, 44]), answer = nextPrime(n);
    return {
      kind: 'pad', prompt: `The sieve is finished. Walking up from **${n}**, which lit lamp (prime) comes first?`, answer,
      view: { c: 'spiral', max: 50, outs: [] }, show: { c: 'spiral', max: 50, outs: [2, 3] }, end: { c: 'spiral', max: 50, outs: [2, 3, 5, 7] },
      hints: ['Skip the even numbers. They are all out.', `Test each odd number after ${n} with 3, 5 and 7.`],
      steps: [...range(n + 1, answer - 1).map(breakLine), `${answer} is prime. Its lamp is lit!`],
      why: v => v <= n || v > 200 ? [`Start at ${n} and walk up.`, RANGE] : isPrime(v) ? [`${v} is prime, but another one comes sooner after ${n}.`] : breaks(v)
    };
  });
  add('pair-e1', 'easy', 'pair', 'Two rings', r => {
    const target = r.pick([8, 10, 12, 14, 16, 18, 20]), options = range(2, 19).filter(p => isPrime(p) && p < target), ps = primePairs(target);
    return {
      kind: 'pair', count: 2, target, prompt: `Join **two primes** to make **${target}**.`, options, answer: ps[0],
      view: swarm(target), show: { c: 'rings', a: [ps[0][0]] }, end: null,
      hints: [`Choose one prime. What is missing to reach ${target}?`, `Try starting with ${ps[0][0]}.`],
      steps: [`Start with ${ps[0][0]}.`, `${target} − ${ps[0][0]} = ${ps[0][1]}, and ${ps[0][1]} is prime.`, `All the ways: ${ps.map(p => p.join(' + ')).join(', ')}.`],
      why: sumWhy(target)
    };
  });
  add('double-e1', 'easy', 'double', 'Who is in the beam?', r => {
    const n = r.int(4, 15), inside = primesBetween(n, 2 * n), answer = r.pick(inside);
    const wrong = [...r.sample(range(n + 1, 2 * n - 1).filter(x => !isPrime(x)), 2), r.pick(range(2, n).filter(isPrime)), nextPrime(2 * n)];
    return {
      kind: 'choice', prompt: `The beam shines between **${n}** and **${2 * n}**. Which **prime** is inside?`, options: up([answer, ...[...new Set(wrong)].slice(0, 3)]), answer,
      view: { c: 'beam', n, max: 40 }, show: { c: 'beam', n, max: 40, lit: true }, end: { c: 'beam', n, max: 40, lit: true },
      hints: [`First find the numbers bigger than ${n} and smaller than ${2 * n}.`, 'Then look for the one that does not break.'],
      steps: [`Primes between ${n} and ${2 * n}: ${list(inside)}.`, `So ${answer} is in the beam.`],
      why: v => v <= n || v >= 2 * n ? [`${v} is outside the beam.`, RANGE] : breaks(v)
    };
  });

  /* ===== MEDIUM ===== */
  add('split-m1', 'medium', 'split', 'Call for more dancers', r => {
    const g = r.int(4, 9), need = r.int(1, g - 1), n = g * r.int(4, 8) - need;
    return {
      kind: 'pad', prompt: `**${n}** dancers want **${g}** equal groups. What is the **fewest** who must join to make it neat?`, answer: need,
      view: swarm(n), show: byCount(n, g), end: byCount(n + need, g),
      hints: ['How many are left over now?', `What is the next number after ${n} in the ${g} times table?`],
      steps: [splitLine(n, g), `The next number that splits neatly is ${n + need}.`, `${n + need} − ${n} = ${need} more.`],
      why: v => v === n % g ? [`${v} is how many are left over. How many more fill the gap?`, 'Gives the remainder, not the gap'] : [`Try ${n} + ${v} = ${n + v}. Is that the next one in the ${g} times table?`]
    };
  });
  add('split-m2', 'medium', 'split', 'Count the splits', r => {
    const n = r.pick([16, 18, 20, 24, 28, 30, 36, 40, 42, 48]), d = divisors(n), prs = d.filter(x => x * x <= n);
    return {
      kind: 'pad', prompt: `How many different numbers split **${n}** neatly? Count **1** and **${n}** too.`, answer: d.length,
      view: swarm(n), show: shape(n), end: shape(n),
      hints: [`List partners: 1 × ${n}, 2 × ${n / 2}…`, n === 16 || n === 36 ? 'One number is its own partner. Count it once.' : 'Stop when the partners meet in the middle.'],
      steps: [`Partners: ${prs.map(x => `${x} × ${n / x}`).join(', ')}.`, `The factors are ${list(d)}.`, `That is ${d.length}.`],
      why: v => v === d.length - 2 ? [`Don't forget 1 and ${n}.`, 'Forgets 1 and itself'] : v === prs.length ? ['You counted the pairs. Count each number in them.', 'Counts pairs, not factors'] : ['List them in partners so none can hide.', 'Stops before finding every factor']
    };
  });
  add('zero-m1', 'medium', 'zero', 'Catch the mistake', r => {
    const n = r.int(4, 25), claim = r.pick([0, n]), answer = `${claim} × 0 is 0, not ${n}`;
    return {
      kind: 'choice', prompt: `Nox says **${n} ÷ 0 = ${claim}**. Which check shows this can't be right?`,
      options: r.shuffle([answer, `${n} is too big to divide`, `You must do 0 ÷ ${n} first`, claim === 0 ? `The answer should be ${n}` : 'The answer should be 0']), answer,
      view: big(`${n} ÷ 0 = ${claim}`), show: big(`${claim} × 0 = ?`), end: big(`${claim} × 0 = 0`),
      hints: ['You can check any division by multiplying back.', 'For example 12 ÷ 3 = 4, because 4 × 3 = 12.'],
      steps: [`If ${n} ÷ 0 = ${claim}, then ${claim} × 0 must equal ${n}.`, `But ${claim} × 0 = 0.`, `No number works, so ${n} ÷ 0 has no answer.`],
      why: v => v.startsWith('The answer should be') ? ['Multiply that back by 0. Does it work?', 'Thinks n ÷ 0 is 0 or n'] : ['Try multiplying back to check the division.']
    };
  });
  add('zero-m2', 'medium', 'zero', 'Which one is true?', r => {
    const n = r.int(3, 18), m = r.int(3, 9), answer = `0 ÷ ${n} = 0`;
    return {
      kind: 'choice', prompt: 'Only **one** of these is true. Which one?', options: r.shuffle([answer, `${n} ÷ 0 = 0`, `${n} ÷ 0 = ${n}`, `0 ÷ ${m} = ${m}`]), answer,
      view: big('true?'), show: big(`0 × ${n} = 0`), end: big(answer),
      hints: ['Check each one by multiplying back.', `Nobody came to the party. Share 0 dancers into ${n} groups.`],
      steps: [`0 ÷ ${n} = 0, because 0 × ${n} = 0. True.`, `${n} ÷ 0 has no answer, so both of those are false.`, `0 ÷ ${m} is 0, not ${m}.`],
      why: v => v.includes('÷ 0') ? ['Dividing BY zero never gives an answer.', 'Thinks n ÷ 0 is 0 or n'] : [`Share 0 dancers into ${m} groups. How many in each?`, 'Mixes up 0 ÷ n and n ÷ 0']
    };
  });
  add('prime-m1', 'medium', 'prime', 'Three fakes', r => {
    const p = r.pick([41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]), o = r.sample([39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93], 3);
    return {
      kind: 'choice', prompt: 'All four **look** prime. Only one really is. Which?', options: r.shuffle([p, ...o]), answer: p,
      view: big('real or fake?'), show: shape(o[0]), end: shape(p),
      hints: ['Add the digits. If the total is in the 3 times table, so is the number.', 'Test what is left with 7.'],
      steps: [...up(o).map(breakLine), `${p} does not split by 2, 3, 5 or 7. It is prime.`],
      why: v => [`${v} = ${smallestFactor(v)} × ${v / smallestFactor(v)}. Good disguise!`, ODD]
    };
  });
  const smashSteps = n => { const o = []; let m = n; for (const p of primeFactors(n)) { if (m === p) break; o.push(`${m} = ${p} × ${m / p}.`); m /= p; } o.push(`So ${n} = ${primeFactors(n).join(' × ')}.`); return o; };
  const smashWhy = v => [`${v.rem} does not split by ${v.p}. Try another prime.`, REM];
  add('prime-m2', 'medium', 'prime', 'Smash it to primes', r => {
    const n = r.pick([24, 28, 30, 36, 40, 42, 44, 45, 50, 54, 56, 60, 66, 70]);
    return {
      kind: 'smash', n, prompt: `Smash **${n}** until only **primes** are left.`, options: [2, 3, 5, 7, 11], answer: primeFactors(n),
      view: swarm(n), show: shape(n), end: shape(n),
      hints: ['Start with 2 if the number is even.', `The smallest prime that splits ${n} is ${smallestFactor(n)}.`], steps: smashSteps(n), why: smashWhy
    };
  });
  add('prime-m3', 'medium', 'prime', 'Biggest prime below', r => {
    const n = r.pick([30, 36, 40, 42, 50, 52, 58, 60, 66, 70, 78, 88, 96]); let p = n - 1; while (!isPrime(p)) p--;
    return {
      kind: 'pad', prompt: `What is the **biggest prime** smaller than **${n}**?`, answer: p,
      view: big(`? < ${n}`), show: swarm(n - 1), end: shape(p),
      hints: [`Walk down from ${n}. Skip the evens.`, 'Test each odd number with 3, 5 and 7.'],
      steps: [...range(p + 1, n - 1).reverse().map(breakLine), `${p} is prime. Found it!`],
      why: v => v >= n ? [`It must be smaller than ${n}.`, RANGE] : v < 2 ? ['Primes start at 2.', 'Thinks 1 is prime'] : isPrime(v) ? [`${v} is prime, but there is a bigger one below ${n}.`] : breaks(v)
    };
  });
  add('sieve-m1', 'medium', 'sieve', 'Who stomps first?', r => {
    const n = r.pick([15, 21, 25, 27, 33, 35, 39, 42, 45, 49, 50, 55]), answer = smallestFactor(n), m = Math.max(n, 50);
    return {
      kind: 'choice', prompt: `Hoppers go in order: 2, then 3, then 5, then 7. Who stomps lamp **${n}** first?`, options: [2, 3, 5, 7], answer,
      view: { c: 'spiral', max: m, outs: [], mark: n }, show: { c: 'stomp', k: 2 }, end: { c: 'spiral', max: m, outs: [2, 3, 5, 7], mark: n },
      hints: ['Test the hoppers in order. Start with 2.', `Is ${n} even? If not, is it in the 3 times table?`],
      steps: [...[2, 3, 5, 7].filter(k => k < answer).map(k => `The ${k}-hopper misses it: ${splitLine(n, k)}`), `${n} = ${answer} × ${n / answer}, so the ${answer}-hopper gets there first.`],
      why: v => n % v ? [`The ${v}-hopper never lands on ${n}.`, REM] : [`${v} does reach ${n}, but a smaller hopper got there first.`, 'Finds a factor, not the smallest']
    };
  });
  add('sieve-m2', 'medium', 'sieve', 'Still lit?', r => {
    const a = r.sample([31, 37, 41, 43, 47, 53, 59, 61], 3), tricky = r.pick([49, 77]), o = r.sample([33, 35, 39, 45, 51, 55, 57, 65], 4), answer = up([...a, tricky]);
    return {
      kind: 'multi', prompt: 'Only the 2, 3 and 5 hoppers have finished. Tap every lamp that is **still lit**.', options: r.shuffle([...answer, ...o]), answer,
      view: big('2 · 3 · 5 done'), show: { c: 'spiral', max: 80, outs: [2, 3] }, end: { c: 'spiral', max: 80, outs: [2, 3, 5], mark: tricky },
      hints: ['Cross out anything in the 3 or 5 times tables.', `The 7-hopper has not hopped yet! What does that mean for ${tricky}?`],
      steps: [...up(o).map(x => `${x} = ${smallestFactor(x)} × ${x / smallestFactor(x)}. Out.`), `${tricky} = 7 × ${tricky / 7}. The 7-hopper has not come yet, so it is still lit for now.`, `Still lit: ${list(answer)}.`],
      why: v => { const x = v.find(d => o.includes(d)); return x ? [`${x} is out: the ${smallestFactor(x)}-hopper landed on it.`, REM] : v.includes(tricky) ? ['Good so far. There is more still lit.'] : [`${tricky} is not prime, but has anyone stomped it yet?`, 'Assumes lit always means prime']; }
    };
  });
  add('pair-m1', 'medium', 'pair', 'Bigger pairs', r => {
    const target = 2 * r.int(12, 25), ps = primePairs(target), a = r.pick(ps);
    return {
      kind: 'pair', count: 2, target, prompt: `Join **two primes** to make **${target}**.`, answer: a,
      options: up([...new Set([...a, ...r.sample(range(2, target - 2).filter(p => isPrime(p) && !a.includes(p)), 6)])]),
      view: swarm(target), show: { c: 'rings', a: [a[0]] }, end: null,
      hints: ['Pick one prime, then work out what is missing.', `Try starting with ${a[0]}.`],
      steps: [`Start with ${a[0]}.`, `${target} − ${a[0]} = ${a[1]}, which is prime.`, `All the ways: ${ps.map(p => p.join(' + ')).join(', ')}.`],
      why: sumWhy(target)
    };
  });
  add('pair-m2', 'medium', 'pair', 'The missing partner', r => {
    const n = 2 * r.int(13, 30), known = r.pick(r.pick(primePairs(n))), answer = n - known;
    return {
      kind: 'pad', prompt: `**${n} = ${known} + ?** Find the missing prime.`, answer,
      view: { c: 'rings', a: [known] }, show: { c: 'rings', a: [known, answer] }, end: { c: 'rings', a: [known, answer] },
      hints: [`What is ${n} − ${known}?`, 'Take away the tens first, then the ones.'],
      steps: [`${n} − ${known} = ${answer}.`, `${answer} is prime, so it fits.`],
      why: v => [`${known} + ${v} = ${known + v}. You need ${n}.`, 'Subtraction slip']
    };
  });
  add('double-m1', 'medium', 'double', 'Count the beam', r => {
    const n = r.int(6, 15), p = primesBetween(n, 2 * n);
    return {
      kind: 'pad', prompt: `How many **primes** are between **${n}** and **${2 * n}**?`, answer: p.length,
      view: { c: 'beam', n, max: 40 }, show: { c: 'beam', n, max: 40, lit: true }, end: { c: 'beam', n, max: 40, lit: true },
      hints: [`Write the odd numbers between ${n} and ${2 * n}.`, 'Cross out the ones in the 3 and 5 times tables.'],
      steps: [`Primes inside: ${list(p)}.`, `That makes ${p.length}.`],
      why: v => v > p.length ? ['Too many. Did an odd number that breaks sneak in?', ODD] : ['There are more. List the odd numbers and test each one.', 'Stops before finding every prime']
    };
  });
  add('double-m2', 'medium', 'double', 'First prime in the beam', r => {
    const n = r.pick([24, 32, 48, 54, 62, 74, 84, 90]), answer = nextPrime(n), max = 2 * n + 8;
    return {
      kind: 'pad', prompt: `The beam goes from **${n}** to **${2 * n}**. What is the **first** prime in it?`, answer,
      view: { c: 'beam', n, max }, show: { c: 'beam', n, max, lit: true }, end: { c: 'beam', n, max, lit: true },
      hints: [`Walk up from ${n}. Skip the evens.`, 'Test each odd number with 3, 5 and 7.'],
      steps: [...range(n + 1, answer - 1).map(breakLine), `${answer} is prime, and it comes well before ${2 * n}.`],
      why: v => v <= n || v >= 2 * n ? [`${v} is outside the beam.`, RANGE] : isPrime(v) ? [`${v} is prime, but another one comes first.`] : breaks(v)
    };
  });

  /* ===== HARD ===== */
  add('split-h1', 'hard', 'split', 'Mystery crew', r => {
    const [a, b] = r.pick([[3, 5], [4, 5], [3, 7], [4, 7], [5, 6], [5, 7]]); let x; do x = r.int(b + 1, a * b - 1); while (!(x % a) || !(x % b));
    const cand = range(1, a * b - 1).filter(k => k % b === x % b);
    return {
      kind: 'pad', prompt: `Fewer than **${a * b}** dancers. Groups of **${a}** leave **${x % a}** over. Groups of **${b}** leave **${x % b}** over. How many dancers?`, answer: x,
      view: big('? dancers'), show: big(cand.join('  ')), end: bySize(x, b),
      hints: [`List the numbers that leave ${x % b} over in groups of ${b}.`, `Now test each one with groups of ${a}.`],
      steps: [`Numbers that leave ${x % b} in groups of ${b}: ${cand.join(', ')}.`, `Which of these leaves ${x % a} in groups of ${a}? Only ${x}.`, `Check: ${splitLine(x, a)} ${splitLine(x, b)}`],
      why: v => v >= a * b ? [`It must be fewer than ${a * b}.`, RANGE] : v % a !== x % a ? [`${v} in groups of ${a} leaves ${v % a}, not ${x % a}.`, 'Checks only one clue'] : [`${v} in groups of ${b} leaves ${v % b}, not ${x % b}.`, 'Checks only one clue']
    };
  });
  add('split-h2', 'hard', 'split', 'A crew that fits every song', r => {
    const s = r.pick([[2, 3, 4], [3, 4, 6], [4, 6, 8], [2, 5, 6], [3, 4, 5], [4, 5, 6], [6, 8, 9], [4, 6, 9], [3, 5, 6], [2, 4, 7]]), answer = lcm(...s), m = s[2], prod = s[0] * s[1] * s[2];
    return {
      kind: 'pad', prompt: `One song needs groups of **${s[0]}**. The next needs **${s[1]}**. The last needs **${s[2]}**. What is the **smallest** crew that fits all three?`, answer,
      view: big(s.join(' · ')), show: big(range(1, 5).map(k => k * m).filter(x => x < answer).slice(0, 4).join('  ') + ' …'), end: shape(answer),
      hints: [`Count in ${m}s. They already fit groups of ${m}.`, `Test each one with ${s[0]} and ${s[1]}.`],
      steps: [`Count in ${m}s: ${range(1, answer / m).map(k => k * m).join(', ')}.`, `${answer} is the first one that also splits by ${s[0]} and ${s[1]}.`],
      why: v => !v ? ['An empty floor can\'t dance! Try a real crew.'] : s.every(k => v % k === 0) ? [`${v} works, but a smaller crew works too.`, v === prod ? 'Multiplies instead of finding the smallest' : undefined] : [`${v} does not split by ${s.find(k => v % k)}.`, 'Checks only one clue']
    };
  });
  add('zero-h1', 'hard', 'zero', 'The strangest glitch', r => {
    const n = r.pick([0, 0, r.int(5, 40)]), A = 'Every number works, so there is no single answer', B = 'No number works at all', answer = n ? B : A;
    return {
      kind: 'choice', prompt: `What fits the gap? **? × 0 = ${n}**. So what is wrong with **${n} ÷ 0**?`, options: r.shuffle([A, B, 'Only 0 works', 'Only 1 works']), answer,
      view: big(`? × 0 = ${n}`), show: big('5 × 0   9 × 0'), end: big(`${n} ÷ 0 ✗`),
      hints: ['Try 5 in the gap. Then try 9.', 'Division should give exactly one answer.'],
      steps: [n ? `Anything times 0 is 0, never ${n}.` : '5 × 0 = 0. 9 × 0 = 0. Every number works!', n ? `So nothing fits the gap, and ${n} ÷ 0 has no answer.` : 'A division must give one answer. 0 ÷ 0 could be anything, so we can\'t use it.'],
      why: v => v === 'Only 0 works' ? [n ? `0 × 0 = 0, not ${n}.` : '0 works. Does 5 work as well?', 'Thinks n ÷ 0 is 0 or n'] : v === 'Only 1 works' ? [n ? `1 × 0 = 0, not ${n}.` : '1 works. Does 5 work as well?', 'Thinks 0 ÷ 0 is 1'] : [n ? `Try 5 × 0. Is it ${n}?` : 'Try 5 × 0. Does it fit?']
    };
  });
  add('prime-h1', 'hard', 'prime', 'Stop testing!', r => {
    const n = r.pick([53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167]);
    const L = ['2, 3, 5', '2, 3, 5, 7', '2, 3, 5, 7, 11', '2, 3, 5, 7, 11, 13'], k = n > 121 ? 2 : 1, last = k === 2 ? 11 : 7, nx = k === 2 ? 13 : 11;
    return {
      kind: 'choice', prompt: `You want to be **sure** that **${n}** is prime. What is the shortest list you must test?`, options: L, answer: L[k],
      view: big(`${n}?`), show: big(`${last} × ${last} = ${last * last}`), end: n <= 120 ? shape(n) : big(`${n} ✓`),
      hints: ['If a number breaks, one of its parts is small.', `${last} × ${last} = ${last * last}. ${nx} × ${nx} = ${nx * nx}. Which side is ${n} on?`],
      steps: [`${last} × ${last} = ${last * last}, which is smaller than ${n}. So test ${last}.`, `${nx} × ${nx} = ${nx * nx}, which is bigger than ${n}. No need to test ${nx}.`, `So 2 up to ${last} is enough.`],
      why: v => v.length > L[k].length ? [`That works, but it is longer than you need. Is ${nx} × ${nx} bigger than ${n}?`, 'Tests too many primes'] : [`${last} × ${last} = ${last * last} is below ${n}, so ${last} could still break it.`, 'Stops testing too early']
    };
  });
  add('prime-h2', 'hard', 'prime', 'The impostor', r => {
    const f = r.pick([91, 119, 133, 143, 161, 169, 187, 203, 209, 221]), o = r.sample([83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223], 3), s = smallestFactor(f);
    return {
      kind: 'choice', prompt: 'Three of these are prime. One is an **impostor**. Who breaks?', options: r.shuffle([f, ...o]), answer: f,
      view: big('impostor?'), show: big('7 · 11 · 13'), end: f <= 100 ? shape(f) : big(`${s} × ${f / s}`),
      hints: ['None of them split by 2, 3 or 5. Start with 7.', `The impostor is in the ${s} times table.`],
      steps: [`${f} = ${s} × ${f / s}. Impostor!`, `${list(up(o))} don't split by any smaller prime.`],
      why: v => [`${v} really is prime. Nothing splits it.`, 'Guesses without testing 7, 11, 13']
    };
  });
  add('prime-h3', 'hard', 'prime', 'Mega smash', r => {
    const n = r.pick([72, 84, 90, 96, 108, 110, 120, 126, 132, 140, 150, 154, 168, 180, 198, 210]), ok = n <= 120;
    return {
      kind: 'smash', n, prompt: `Mega smash! Break **${n}** into **primes** only.`, options: [2, 3, 5, 7, 11], answer: primeFactors(n),
      view: ok ? swarm(n) : big(n), show: ok ? shape(n) : big(`${n} = 2 × ${n / 2}`), end: ok ? shape(n) : big(primeFactors(n).join(' × ')),
      hints: ['Keep using 2 while the number is even.', 'If the digits add to a multiple of 3, then 3 works.'], steps: smashSteps(n), why: smashWhy
    };
  });
  add('prime-h4', 'hard', 'prime', 'Prime twins', r => {
    const n = r.pick([20, 24, 32, 36, 44, 50, 62, 66, 74, 84, 90]); let p = n; do p = nextPrime(p); while (!isPrime(p + 2));
    const lone = range(n + 1, p - 1).filter(isPrime);
    return {
      kind: 'pad', prompt: `**Twin primes** are 2 apart, like 11 and 13. Find the first twins after **${n}**. Type the **smaller** one.`, answer: p,
      view: big('11 & 13'), show: { c: 'rings', a: [11, 13] }, end: p < 60 ? { c: 'rings', a: [p, p + 2] } : big(`${p} & ${p + 2}`),
      hints: [`List the primes after ${n}.`, 'Look for two with just one number between them.'],
      steps: [lone.length ? `${list(lone)} ${lone.length > 1 ? 'are' : 'is'} prime, but the number 2 above ${lone.length > 1 ? 'each one' : 'it'} is not.` : `Walk up from ${n}.`, `${p} and ${p + 2} are both prime. Twins!`],
      why: v => v === p + 2 ? ['You found the twins! Type the smaller one.'] : v <= n ? [`Start after ${n}.`, RANGE] : !isPrime(v) ? breaks(v) : isPrime(v + 2) ? ['Those are twins, but an earlier pair exists.'] : [`${v} is prime, but ${v + 2} is not.`, 'Checks only one of the two primes']
    };
  });
  add('sieve-h1', 'hard', 'sieve', 'Fresh stomps', r => {
    const L = r.pick([30, 36, 40, 45, 50, 54, 60]), f = range(4, L).filter(x => x % 3 === 0 && x % 2), all = range(4, L).filter(x => x % 3 === 0).length;
    return {
      kind: 'pad', prompt: `Lamps 2 to **${L}**. The 2-hopper is done. How many lamps does the 3-hopper put out that were **still lit**?`, answer: f.length,
      view: { c: 'spiral', max: L, outs: [2] }, show: { c: 'stomp', k: 3 }, end: { c: 'spiral', max: L, outs: [2, 3] },
      hints: ['6, 12 and 18 are already out. Why?', 'Only count the odd numbers in the 3 times table, after 3.'],
      steps: ['The 3-hopper lands on 6, 9, 12, 15…', 'The even ones are already out.', `Fresh stomps: ${f.join(', ')}. That is ${f.length}.`],
      why: v => v === all ? ['Some of those were already out. Skip the even ones.', 'Counts a number twice'] : v === f.length + 1 ? ['3 itself stays lit. Don\'t count it.', 'Puts out the prime itself'] : ['List 9, 15, 21… and stop at the last lamp.']
    };
  });
  add('sieve-h2', 'hard', 'sieve', 'First fresh stomp', r => {
    const p = r.pick([5, 7, 11, 13]), b = range(2, p - 1).filter(isPrime), m = p * p <= 50;
    return {
      kind: 'pad', prompt: `The smaller hoppers (${b.join(', ')}) are done. What is the **first lit lamp** the **${p}**-hopper puts out?`, answer: p * p,
      view: m ? { c: 'spiral', max: 50, outs: b } : big(`${p}-hopper`), show: m ? { c: 'stomp', k: p } : big(`${p} × 2, ${p} × 3…`), end: m ? { c: 'spiral', max: 50, outs: [...b, p], mark: p * p } : big(`${p} × ${p} = ${p * p}`),
      hints: [`${p} × 2 is even, so it is already out. What about ${p} × 3?`, `Which partner of ${p} has no smaller prime inside it?`],
      steps: [`${p} × 2, ${p} × 3 … up to ${p} × ${p - 1} all have a smaller prime inside. Already out.`, `The first new one is ${p} × ${p} = ${p * p}.`],
      why: v => v === p ? [`${p} itself stays lit. It is prime.`, 'Puts out the prime itself'] : v && v % p === 0 && v < p * p ? [`${v} = ${p} × ${v / p}. The ${smallestFactor(v)}-hopper already got it.`, 'Counts a number twice'] : v && v % p === 0 ? [`The ${p}-hopper puts out a lit lamp before ${v}.`] : [`It must be in the ${p} times table.`]
    };
  });
  add('pair-h1', 'hard', 'pair', 'Every possible pair', r => {
    const n = r.pick([16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 40, 42, 48]), ps = primePairs(n);
    return {
      kind: 'pad', prompt: `How many ways can two primes make **${n}**? (A swapped pair, like 3 + 5 and 5 + 3, counts as **one** way.)`, answer: ps.length,
      view: swarm(n), show: { c: 'rings', a: ps[0] }, end: { c: 'rings', a: ps[ps.length - 1] },
      hints: ['Go through the primes in order: 3, 5, 7, 11…', `Stop when you pass ${n / 2}.`],
      steps: [`Test each prime up to ${n / 2}.`, `The ways: ${ps.map(p => p.join(' + ')).join(', ')}.`, `That is ${ps.length}.`],
      why: v => v === 2 * ps.length || v === 2 * ps.length - 1 ? ['You counted some twice. Swapped pairs are the same pair.', 'Counts swapped pairs twice'] : v < ps.length ? ['There are more. Go in order so none can hide.', 'Stops before finding every pair'] : ['Too many. Check that both numbers are prime.', ODD]
    };
  });
  add('pair-h2', 'hard', 'pair', 'Three rings', r => {
    const target = 2 * r.int(8, 18) + 1, P = range(2, target - 4).filter(isPrime), tr = [];
    for (const a of P) for (const b of P) if (a <= b && target - a - b >= b && isPrime(target - a - b)) tr.push([a, b, target - a - b]);
    const a = r.pick(tr);
    return {
      kind: 'pair', count: 3, target, prompt: `**${target}** is odd. Join **three primes** to make it. You can use a prime twice.`, answer: a,
      options: up([...new Set([...a, ...r.sample(P.filter(p => !a.includes(p)), 5)])]),
      view: swarm(target), show: { c: 'rings', a: [a[0]] }, end: null,
      hints: ['Choose one prime first. Now you need two primes for the rest.', `Try starting with ${a[0]}.`],
      steps: [`Start with ${a[0]}. That leaves ${target - a[0]}.`, `${target - a[0]} = ${a[1]} + ${a[2]}.`, `So ${a.join(' + ')} = ${target}.`],
      why: sumWhy(target)
    };
  });
  add('pair-h3', 'hard', 'pair', 'The odd total', r => {
    const p = r.pick([29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]), n = p + 2;
    return {
      kind: 'pad', prompt: `**Two** primes add up to **${n}**, an **odd** number. Type the bigger prime.`, answer: p,
      view: big(`? + ? = ${n}`), show: big('odd = odd + even'), end: { c: 'rings', a: [2, p] },
      hints: ['Two odd numbers always add to an even number.', 'So one of the primes is even. There is only one even prime!'],
      steps: ['Odd = odd + even, so one prime is even.', 'The only even prime is 2.', `${n} − 2 = ${p}.`],
      why: v => v === 2 ? ['2 is the smaller one. What is the bigger?'] : v >= n ? [`It must be smaller than ${n}.`, RANGE] : v < 2 ? ['Primes start at 2.', 'Thinks 1 is prime'] : !isPrime(v) ? breaks(v) : [`${n} − ${v} = ${n - v}. Is that prime?`, 'Checks only one of the two primes']
    };
  });
  add('double-h1', 'hard', 'double', 'Is there always another?', r => {
    const p = r.pick([101, 499, 997, 1009, 7919]), answer = `Yes, there is always one before ${num(2 * p)}`;
    return {
      kind: 'choice', prompt: `**${num(p)}** is prime. Must there be **another** prime before **${num(2 * p)}**?`,
      options: r.shuffle([answer, 'No, primes run out when numbers get big', 'Only if you are lucky', 'Nobody knows yet']), answer,
      view: big(`${num(p)} → ${num(2 * p)}`), show: { c: 'beam', n: 20, max: 44, lit: true }, end: big(`next: ${num(nextPrime(p))}`),
      hints: ['Remember the beam you could never empty.', 'That rule was proved, not just checked.'],
      steps: ['The beam rule: between any number above 1 and its double, there is a prime.', `Here the next prime is ${num(nextPrime(p))}, long before ${num(2 * p)}.`, 'So the primes never run out!'],
      why: v => v === 'Nobody knows yet' ? ['That is the two-ring mystery. The beam rule has been proved.', 'Mixes up proved and unproved'] : ['Use the beam rule. It works for every number above 1.', 'Thinks primes run out']
    };
  });

  /* ===== BOSS: ten fixed questions ===== */
  const BOSS = [
    { skill: 'prime', title: 'Product detective', kind: 'pad', prompt: 'Two primes **multiply** to make **91**. What do they **add** to?', answer: 20, view: big('? × ? = 91'), show: shape(91), end: { c: 'rings', a: [7, 13] },
      hints: ['91 is not in the 2, 3 or 5 times tables.', 'Try 7.'], steps: ['91 ÷ 7 = 13.', 'So the primes are 7 and 13.', '7 + 13 = 20.'],
      why: v => v === 7 || v === 13 ? ['That is one of the primes. Now add them both.'] : v === 92 ? ['1 is not prime, so 1 × 91 does not count.', 'Thinks 1 is prime'] : ['First find which prime splits 91.'] },
    { skill: 'split', title: 'Exactly three splits', kind: 'multi', prompt: 'Tap every number with **exactly three** neat splits.', options: [4, 6, 8, 9, 15, 16, 25, 49], answer: [4, 9, 25, 49], view: shape(9), show: shape(4), end: shape(49),
      hints: ['4 has three: 1, 2 and 4.', 'Factors come in partners. When is the count odd?'], steps: ['4: 1, 2, 4. And 9: 1, 3, 9.', '25: 1, 5, 25. And 49: 1, 7, 49.', 'These are all a prime times itself.', '16 has five: 1, 2, 4, 8, 16. The others have four.'],
      why: v => v.includes(16) ? ['16 has five: 1, 2, 4, 8, 16.', 'Thinks every square has three factors'] : v.some(x => [6, 8, 15].includes(x)) ? ['List the factors of each one you chose. Is it exactly three?'] : ['Good so far. Which others are a prime times itself?'] },
    { skill: 'prime', title: 'The prime machine', kind: 'choice', prompt: '2 × 3 × 5 × 7 = 210. Add 1 to get **211**. Why can\'t 2, 3, 5 or 7 split 211?', options: ['Each one leaves 1 over', '211 is odd', '211 is too big', 'They can split it'], answer: 'Each one leaves 1 over', view: big('210 + 1'), show: big('211 ÷ 5 = ?'), end: big('211 ✓'),
      hints: ['All four split 210 neatly. What about one more?', 'Try 211 ÷ 5. What is left over?'], steps: ['210 splits neatly by 2, 3, 5 and 7.', '211 is one more, so each of them leaves 1 over.', 'This trick always leads to a prime that was not on your list. So primes never run out!'],
      why: v => v === '211 is odd' ? ['That explains 2. What about 3, 5 and 7?', 'Reason covers only one case'] : v === 'They can split it' ? ['Try 211 ÷ 5. Is anyone left over?', REM] : ['Big numbers can split too, like 1000 = 2 × 500.'] },
    { skill: 'sieve', title: 'The prime desert', kind: 'pad', prompt: '**90 to 96** is a desert: seven numbers in a row with no prime. Which prime comes just **after** it?', answer: 97, view: big('90 … 96'), show: shape(91), end: shape(97),
      hints: ['What is the next odd number after 96?', 'Test it with 2, 3, 5 and 7.'], steps: ['The next number is 97.', '97 is not in the 2, 3, 5 or 7 times tables.', '11 × 11 = 121 is already too big, so 97 is prime.'],
      why: v => v === 89 ? ['89 is just before the desert. Look after it.', RANGE] : v === 91 ? ['91 = 7 × 13. It is inside the desert.', ODD] : ['Look just after 96.'] },
    { skill: 'sieve', title: 'Mirror primes', kind: 'multi', prompt: 'Flip the digits of 13 and you get 31. Both are prime! Tap every prime whose **flip is prime too**.', options: [17, 19, 23, 37, 41, 43, 53, 79], answer: [17, 37, 79], view: big('13 ⇄ 31'), show: big('19 ⇄ 91'), end: big('37 ⇄ 73'),
      hints: ['If the first digit is even, the flip is even.', '53 flips to 35. Is that prime?'], steps: ['17 ⇄ 71, 37 ⇄ 73 and 79 ⇄ 97 are all prime.', '19 flips to 91 = 7 × 13.', '53 flips to 35 = 5 × 7.', '23, 41 and 43 flip to 32, 14 and 34, which are even.'],
      why: v => v.includes(19) ? ['19 flips to 91, and 91 = 7 × 13.', ODD] : v.some(x => [23, 41, 43, 53].includes(x)) ? ['Flip each one you chose. Does the flip break?', 'Checks only one clue'] : ['Good so far. Keep flipping!'] },
    { skill: 'pair', title: 'The hundred', kind: 'pair', count: 2, target: 100, prompt: 'Join **two primes** to make **100**.', options: [3, 7, 13, 17, 23, 41, 59, 83], answer: [17, 83], view: swarm(100), show: { c: 'rings', a: [17] }, end: null,
      hints: ['The last digits must add to 10.', 'Try starting with 17.'], steps: ['3 needs 97. Not on the shelf.', '17 needs 83. Both are prime.', '41 needs 59. That works too!'], why: sumWhy(100) },
    { skill: 'pair', title: 'Break the claim', kind: 'choice', prompt: 'Lily says: "Every **odd** number above 4 is two primes added together." Which number proves her **wrong**?', options: [9, 11, 13, 15], answer: 11, view: big('odd = p + q ?'), show: big('2 + ?'), end: big('11 = 2 + 9 ✗'),
      hints: ['An odd total needs one even prime. That is always 2.', 'Take 2 away from each number. Is the rest prime?'], steps: ['Odd = 2 + something.', '9 = 2 + 7, 13 = 2 + 11, 15 = 2 + 13. These all work.', '11 = 2 + 9, but 9 breaks. One counterexample is enough!'],
      why: v => [`${v} = 2 + ${v - 2}, and ${v - 2} is prime. So ${v} agrees with Lily.`, 'Needs practice with counterexamples'] },
    { skill: 'split', title: 'One always left', kind: 'pad', prompt: 'Groups of 2, 3, 4, 5 or 6 **always** leave exactly **1** dancer over. What is the smallest crew bigger than 1?', answer: 61, view: big('always 1 left'), show: big('crew − 1'), end: shape(61),
      hints: ['Send that 1 dancer home. Now every split is neat!', 'What is the smallest number that 2, 3, 4, 5 and 6 all split?'], steps: ['Without the extra dancer, 2, 3, 4, 5 and 6 all split the crew.', 'The smallest number like that is 60.', '60 + 1 = 61.'],
      why: v => v === 60 ? ['60 splits neatly. Now bring back the one left over.', 'Forgets the last step'] : v > 61 && v % 60 === 1 ? ['That works, but a smaller crew works too.', 'Multiplies instead of finding the smallest'] : ['Check your crew with groups of 4 and 5. Is exactly 1 left?'] },
    { skill: 'zero', title: 'The fake proof', kind: 'choice', prompt: 'Nox writes: 1 × 0 = 0 and 2 × 0 = 0. "So divide both by 0, and **1 = 2**!" What went wrong?', options: ['You can\'t divide by 0', '1 × 0 is not 0', '2 × 0 is not 0', 'Nothing. 1 = 2'], answer: 'You can\'t divide by 0', view: big('1 = 2 ?!'), show: big('then ÷ 0 …'), end: big('1 ≠ 2'),
      hints: ['The two multiplications are correct.', 'Look at the step after them.'], steps: ['1 × 0 = 0 and 2 × 0 = 0 are both true.', 'Then Nox divides by 0, which has no answer.', 'One illegal step can "prove" anything!'],
      why: v => v.startsWith('Nothing') ? ['If 1 = 2, then one pizza is two pizzas! A step must be broken.'] : ['Anything times 0 is 0, so that line is fine. Look at the next step.', 'Unsure about multiplying by 0'] },
    { skill: 'double', title: 'Know or think?', kind: 'choice', prompt: 'One of these is still an **unsolved mystery**, even for the best mathematicians. Which?', options: ['Every even number above 2 is two primes added together', 'There is a prime between any number above 1 and its double', 'The primes never run out', '51 is not prime'], answer: 'Every even number above 2 is two primes added together', view: big('proved?'), show: big('checked ≠ proved'), end: big('unsolved!'),
      hints: ['Which one did we only check?', 'It is the two-ring game.'], steps: ['Computers have checked it up to 4,000,000,000,000,000,000.', 'But checking is not proving. The next one could fail!', 'It is called Goldbach\'s conjecture, and it is from 1742.'],
      why: () => ['That one has been proved. Which did we only check?', 'Mixes up proved and unproved'] }
  ].map((q, i) => Object.assign(q, { id: 'boss-' + (i + 1), level: 'boss' }));

  /* ---------- building sets ---------- */
  function make(id, seed) {
    if (id.startsWith('boss-')) return BOSS[+id.slice(5) - 1];
    const t = T[id]; if (!t) return null;
    return Object.assign(t.make(Rng(id + '|' + seed)), { id, level: t.level, skill: t.skill, title: t.title, seed });
  }
  const LEVELS = ['easy', 'medium', 'hard'];
  function levelSet(level, round) {
    const order = Rng(level + round).shuffle(Object.keys(T).filter(k => T[k].level === level));
    // avoid the same skill twice in a row where possible
    for (let i = 1; i < order.length; i++) if (T[order[i]].skill === T[order[i - 1]].skill) { const j = order.findIndex((x, k) => k > i && T[x].skill !== T[order[i - 1]].skill); if (j > 0) [order[i], order[j]] = [order[j], order[i]]; }
    return order.map(id => make(id, level + '-r' + round));
  }
  const TRACK_Q = {
    split: ['split-e1', 'split-e2', 'split-e3', 'split-m1', 'split-m2'], zero: ['zero-e1', 'zero-e2', 'zero-m2', 'zero-m1', 'zero-h1'],
    prime: ['prime-e1', 'prime-e3', 'prime-e2', 'prime-m2', 'prime-m1'], sieve: ['sieve-e1', 'sieve-e2', 'sieve-m1', 'sieve-m2', 'sieve-h2'],
    pair: ['pair-e1', 'pair-m1', 'pair-m2', 'pair-h3', 'pair-h2'], double: ['double-e1', 'double-m1', 'double-m2', 'double-e1', 'double-h1']
  };
  const trackSet = (id, visit) => TRACK_Q[id].map((t, i) => make(t, `track-${visit || 1}-${i}`));

  function judge(q, v) {
    if (q.kind === 'choice' || q.kind === 'pad') return v === q.answer;
    if (q.kind === 'multi') return up(v).join() === up(q.answer).join();
    if (q.kind === 'pair') return v.length === q.count && v.every(isPrime) && v.reduce((a, b) => a + b, 0) === q.target;
    if (q.kind === 'smash') return Array.isArray(v) && v.every(isPrime) && v.reduce((a, b) => a * b, 1) === q.n;
    return false;
  }
  const answerText = q => q.kind === 'multi' ? list(up(q.answer)) : q.kind === 'pair' ? q.answer.join(' + ') : q.kind === 'smash' ? q.answer.join(' × ') : typeof q.answer === 'number' ? num(q.answer) : q.answer;
  const plain = s => String(s).replace(/\*\*/g, '');

  /* ---------- the six tracks ---------- */
  const spiral = (...outs) => ({ c: 'spiral', max: 50, outs });
  const TRACKS = [
    { id: 'split', name: 'Split Squad', color: '#FFD02E', idea: 'Split a crew into equal groups',
      predict: { prompt: '**18** dancers want **4** equal groups. What will happen?', options: ['A neat split', '2 are left over', '4 are left over'], answer: '2 are left over', view: swarm(18), reveal: byCount(18, 4), yes: 'You saw it coming! 4 × 4 = 16, and 2 are left.', no: 'Watch: 4 groups of 4 is 16. Two dancers are still waiting.' },
      rule: { title: 'The neat split', steps: [
        { t: 'A split is **neat** when nobody is left over.', do: byCount(18, 3) },
        { t: '3 groups of 6 make 18. So **18 ÷ 3 = 6**.', do: byCount(18, 3) },
        { t: 'Try 5 groups. **3 are left over.** That is the remainder.', do: byCount(18, 5) },
        { t: 'Numbers that split neatly are called **factors**. 18 has 1, 2, 3, 6, 9 and 18.', do: shape(18) }] },
      found: 'You can find every factor of a number.' },
    { id: 'zero', name: 'The Zero Glitch', color: '#FF8673', idea: 'What happens if you divide by zero?',
      predict: { prompt: 'So what is **12 ÷ 0**?', options: ['0', '12', 'It has no answer'], answer: 'It has no answer', view: big('12 ÷ 0'), reveal: big('? × 0 = 12'), yes: 'Yes! No number times 0 can make 12.', no: 'Check it: your answer × 0 should make 12. But anything × 0 is 0!' },
      rule: { title: 'Never divide by zero', steps: [
        { t: 'Division asks: **how many times can I take this away?**', do: { c: 'take', n: 12, d: 4 } },
        { t: 'Take away **0**, and 12 is still 12. You never finish.', do: { c: 'take', n: 12, d: 0, cap: 12 } },
        { t: 'Check by multiplying: **? × 0 = 12**. Nothing fits!', do: big('? × 0 = 12') },
        { t: 'But **0 ÷ 12 = 0** is fine. Nobody came, so each group has 0.', do: big('0 ÷ 12 = 0') }] },
      found: 'You know why dividing by zero breaks maths.' },
    { id: 'prime', name: 'Lone Rings', color: '#2BD4C4', idea: 'Find the numbers that refuse to split',
      predict: { game: 'rings', numbers: [9, 11, 2, 15, 19, 1] },
      rule: { title: 'Prime numbers', steps: [
        { t: '**15** can dance as equal groups. It is called **composite**.', do: shape(15) },
        { t: '**13** only fits in one ring. It is called **prime**.', do: shape(13) },
        { t: 'A prime has **exactly two** factors: 1 and itself.', do: shape(7) },
        { t: 'So **1 is not prime**. It has only one factor.', do: shape(1) },
        { t: 'Break any composite number far enough and you reach primes: **60 = 2 × 2 × 3 × 5**.', do: shape(60) }] },
      found: 'You can tell a prime from a fake.' },
    { id: 'sieve', name: 'Stomp Spiral', color: '#BDA3FF', idea: 'Put out every lamp that is not prime',
      predict: { prompt: 'Hoppers 2, 3, 5 and 7 are done. Does **11** need to hop on lamps up to 50?', options: ['Yes, 22, 33 and 44 are left', 'No, its lamps are already out'], answer: 'No, its lamps are already out', view: spiral(2, 3, 5, 7), reveal: { c: 'stomp', k: 11 }, yes: 'Right! 2 and 3 already stomped 22, 33 and 44.', no: 'Watch 11 hop: 22, 33, 44. All of them are dark already!' },
      rule: { title: 'The sieve', steps: [
        { t: 'Start with every lamp lit. **2** stays lit and stomps its multiples.', do: spiral(2) },
        { t: 'The next lit lamp is always **prime**. Now it is 3.', do: spiral(2, 3) },
        { t: 'Then **5**, then **7**.', do: spiral(2, 3, 5, 7) },
        { t: 'Stop when the hopper times itself is too big: **11 × 11 = 121**.', do: big('11 × 11 = 121') },
        { t: 'A Greek thinker called **Eratosthenes** used this over 2,000 years ago.', do: spiral(2, 3, 5, 7) }] },
      found: 'You can find all the primes up to 50 with four hoppers.' },
    { id: 'pair', name: 'Perfect Pairs', color: '#A6E84F', idea: 'Build even numbers from two primes',
      predict: { prompt: 'Can **every** even number above 2 be made from two primes?', options: ['Yes, it is proved', 'No, some fail', 'Nobody knows for sure'], answer: 'Nobody knows for sure', view: big('even = p + q ?'), reveal: big('checked ≠ proved'), yes: 'Exactly. It has never failed, but nobody has proved it.', no: 'It has worked every time so far. But nobody on Earth has proved it!' },
      rule: { title: 'A real unsolved mystery', steps: [
        { t: 'Take an even number above 2. Two primes seem to make it: **28 = 5 + 23**.', do: { c: 'rings', a: [5, 23] } },
        { t: 'Often there is more than one way: **28 = 11 + 17**.', do: { c: 'rings', a: [11, 17] } },
        { t: 'Computers have checked up to **4 million million million**. It always works.', do: big('checked ✓') },
        { t: 'It is called **Goldbach\'s conjecture**, from 1742. A conjecture is a claim nobody has proved yet.', do: big('proof?') }] },
      found: 'You played with a mystery that nobody has solved.' },
    { id: 'double', name: 'Double Beam', color: '#62C6FF', idea: 'Try to find a place with no primes',
      predict: { prompt: 'What about between **1,000** and **2,000**? Will there be a prime?', options: ['Yes, for sure', 'Maybe not', 'No, they have run out'], answer: 'Yes, for sure', view: big('1,000 → 2,000'), reveal: big('135 primes!'), yes: 'Yes! There are 135 of them in there.', no: 'There are 135 primes in there. The beam is never empty.' },
      rule: { title: 'The beam rule', steps: [
        { t: 'Pick any number above 1. Now **double** it.', do: { c: 'beam', n: 8, max: 60 } },
        { t: 'There is **always** a prime in between.', do: { c: 'beam', n: 8, max: 60, lit: true } },
        { t: 'Move up, and it still works. So the primes **never run out**.', do: { c: 'beam', n: 25, max: 60, lit: true } },
        { t: 'This one **is proved**. Pafnuty Chebyshev did it in 1852.', do: big('proved ✓') }] },
      found: 'You know a rule about primes that is proved for ever.' }
  ];

  const WORDS = [
    { w: 'factor', say: 'fac · tor', m: 'A number that splits another number neatly.', ex: '3 is a factor of 12, because 12 ÷ 3 = 4.', tip: 'It ends in "or", like "doctor".' },
    { w: 'remainder', say: 're · main · der', m: 'What is left over after a split.', ex: '14 ÷ 4 = 3, remainder 2.', tip: 'Find the word "main" in the middle.' },
    { w: 'prime', say: 'prime', m: 'A number with exactly two factors: 1 and itself.', ex: '7 is prime. So are 2, 3, 5 and 11.', tip: 'The silent "e" makes the "i" say its name.' },
    { w: 'composite', say: 'com · pos · ite', m: 'A number that breaks into smaller equal groups.', ex: '15 is composite: 3 × 5.', tip: 'Three beats: com, pos, ite.' },
    { w: 'sieve', say: 'siv', m: 'A tool that lets some things through and keeps the rest.', ex: 'The sieve keeps primes and drops their multiples.', tip: 'It sounds like "siv". The "i" comes before the "e".' },
    { w: 'multiple', say: 'mul · ti · ple', m: 'A number in a times table.', ex: '6, 9 and 12 are multiples of 3.', tip: 'It ends in "ple", like "apple".' }
  ];

  const api = { isPrime, range, divisors, smallestFactor, primeFactors, primesBetween, primePairs, nextPrime, lcm, list, Rng, SKILLS, TEMPLATES: T, BOSS, LEVELS, make, levelSet, TRACK_Q, trackSet, judge, answerText, plain, TRACKS, WORDS, splitLine };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DD = api;
})(typeof window !== 'undefined' ? window : this);
