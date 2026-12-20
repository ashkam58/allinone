// Integer generators (Captain Integer's world)
import { int, pick, chance, shuffle, sample, nz, distinctInts, fmt, sgn, par, mcq, mcqText, mcqFixed, cmp, symbolWord, MINUS } from './util.js';

const R = (level) => [10, 20, 30][level - 1];
function lineFor(vals, level, extra = {}) {
  const lo = Math.min(...vals, 0), hi = Math.max(...vals, 0);
  let min = Math.floor((lo - 2) / 5) * 5, max = Math.ceil((hi + 2) / 5) * 5;
  if (max - min < 20) { const pad = Math.ceil((20 - (max - min)) / 10) * 5; min -= pad; max += pad; }
  return { type: 'numberline', min, max, labelEvery: max - min > 30 ? 5 : 1, char: 'captain', ...extra };
}
function jumpsFor(a, b) { return b === 0 ? [] : [{ from: a, by: b > 0 ? 1 : -1, count: Math.abs(b) }]; }
function bigJumps(a, b) { if (Math.abs(b) <= 12) return jumpsFor(a, b); const s = Math.sign(b), t = Math.floor(Math.abs(b) / 5); const r = Math.abs(b) - 5 * t; const out = [{ from: a, by: 5 * s, count: t }]; if (r) out.push({ from: a + 5 * s * t, by: s, count: r }); return out; }

const CONTEXTS = [
  { pos: (n) => `${n} degrees above zero`, neg: (n) => `${n} degrees below zero` },
  { pos: (n) => `${n} metres above sea level`, neg: (n) => `${n} metres below sea level` },
  { pos: (n) => `a deposit of ₹${n}`, neg: (n) => `a withdrawal of ₹${n}` },
  { pos: (n) => `${n} floors above the ground floor`, neg: (n) => `${n} floors below the ground floor` },
  { pos: (n) => `a gain of ${n} points`, neg: (n) => `a loss of ${n} points` },
  { pos: (n) => `${n} steps forward`, neg: (n) => `${n} steps backward` },
];
export const positiveNegative = [
  { id: 'context', w: 2, make: () => {
    const c = pick(CONTEXTS), n = int(2, 40), neg = chance(0.6), v = neg ? -n : n;
    return { format: 'mcq', ...mcq(v, [-v, v + (v > 0 ? 10 : -10), neg ? -(n + 1) : n + 1], { f: sgn, min: -Infinity }), layout: 'row',
      prompt: `Which integer shows "${neg ? c.neg(n) : c.pos(n)}"?`, viz: lineFor([v], 2, { reveal: [v] }),
      hint: 'Words like below, loss, withdrawal, backward mean negative. Above, gain, deposit, forward mean positive.',
      explain: `"${neg ? c.neg(n) : c.pos(n)}" is ${neg ? 'less than zero' : 'more than zero'}, so it is ${neg ? 'negative' : 'positive'}: ${sgn(v)}.`, praise: `Yes! That is ${sgn(v)}.` };
  } },
  { id: 'opposite', lv: [1, 2], make: ({ level }) => {
    const v = nz(-R(level), R(level));
    return { format: 'number', answer: -v, prompt: `What is the opposite of ${fmt(v)}?`, viz: lineFor([v, -v], level, { points: [{ v }], reveal: [-v], distance: [0, v], mirror: true }),
      hint: 'The opposite is the same distance from 0, on the other side.', explain: `${fmt(v)} is ${Math.abs(v)} steps ${v < 0 ? 'left' : 'right'} of 0.\nIts opposite is ${Math.abs(v)} steps on the other side: ${fmt(-v)}.`, praise: 'Mirror image found!' };
  } },
  { id: 'thermo', lv: [1, 2], make: () => {
    const v = int(-15, 25);
    return { format: 'number', answer: v, unit: '°C', prompt: 'What temperature does the thermometer show?', vis: true, viz: { type: 'thermo', value: v, min: -20, max: 30 },
      hint: 'Find 0 first. Below 0 the numbers are negative.', explain: `The red liquid stops at ${fmt(v)}${v < 0 ? ' — that is below zero, so it is negative' : ''}.\nThe temperature is ${fmt(v)}°C.`, praise: `Yes, ${fmt(v)}°C!` };
  } },
  { id: 'change', lv: [2, 3], make: () => {
    const a = int(-12, 8), by = nz(-12, 12), b = a + by; if (b < -20 || b > 30) return null;
    return { format: 'number', answer: b, unit: '°C', prompt: `The temperature was ${fmt(a)}°C. It ${by > 0 ? 'rose' : 'fell'} by ${Math.abs(by)}°C. What is the temperature now?`,
      viz: { type: 'thermo', value: a, min: -20, max: 30, change: by }, hint: by > 0 ? 'Rising means move up (add).' : 'Falling means move down (subtract).',
      explain: `${fmt(a)} ${by > 0 ? '+' : '−'} ${Math.abs(by)} = ${fmt(b)}.\nThe temperature is now ${fmt(b)}°C.`, praise: 'Weather wizard!' };
  } },
  { id: 'tap-neg', lv: [1, 2], make: ({ level }) => {
    const nums = distinctInts(8, -R(level), R(level), (v) => v !== 0);
    if (!nums.some((v) => v < 0) || nums.every((v) => v < 0)) return null;
    return { format: 'tap', items: nums.map((v) => ({ label: fmt(v), value: String(v) })), answer: nums.filter((v) => v < 0).map(String), prompt: 'Tap all the negative numbers.', viz: null,
      hint: 'Negative numbers have a minus sign and sit to the left of 0.', explain: `Negative numbers are less than 0: ${nums.filter((v) => v < 0).map(fmt).join(', ')}.`, praise: 'Negative number spotter!' };
  } },
];

export const integerNumberLine = [
  { id: 'watch-jump', lv: [1, 1], w: 2, make: ({ level }) => {
    const a = int(-6, 6), b = nz(-6, 6), r = a + b; if (Math.abs(r) > 10) return null;
    const right = b > 0;
    return { format: 'mcq', ...mcq(r, [a - b, -r, r + (right ? 1 : -1)], { f: fmt, min: -Infinity }), layout: 'row', preDemo: true,
      prompt: `What is ${fmt(a)} ${right ? '+' : '−'} ${Math.abs(b)}?`, sub: `Watch Captain Integer start at ${fmt(a)} and jump ${Math.abs(b)} to the ${right ? 'right' : 'left'}. Where did we land?`,
      viz: lineFor([a, r], level, { marker: a, jumps: jumpsFor(a, b) }),
      hint: right ? 'Moving right makes the number bigger.' : 'Moving left makes the number smaller.',
      explain: `Start at ${fmt(a)}. ${right ? 'Adding' : 'Subtracting'} ${Math.abs(b)} means ${Math.abs(b)} jumps to the ${right ? 'right' : 'left'}.\n${fmt(a)} ${right ? '+' : '−'} ${Math.abs(b)} = ${fmt(r)}.`,
      praise: `Fantastic! You moved ${Math.abs(b)} steps to the ${right ? 'right' : 'left'} and reached ${sgn(r)}!` };
  } },
  { id: 'move', w: 3, make: ({ level }) => {
    const L = R(level); const a = int(-L + 3, L - 3), b = nz(-Math.min(12, L), Math.min(12, L)), r = a + b; if (Math.abs(r) > L) return null;
    const plus = b > 0 || chance(0.5);
    const shown = plus ? `${fmt(a)} + ${par(b)}` : `${fmt(a)} − ${par(-b)}`;
    return { format: 'viz', prompt: `What is ${shown}? Move Captain Integer to the answer.`, sub: `Start at ${fmt(a)}. Drag the Captain, tap a number, or use the jump buttons.`,
      viz: lineFor([a, r], level, { marker: a, jumps: bigJumps(a, b) }), solution: r, check: (v) => v === r, answerText: fmt(r),
      hint: b > 0 ? `${plus ? 'Adding a positive' : 'Subtracting a negative'} moves you RIGHT ${Math.abs(b)} steps.` : `${plus ? 'Adding a negative' : 'Subtracting a positive'} moves you LEFT ${Math.abs(b)} steps.`,
      explain: `Start at ${fmt(a)}.\n${shown} means move ${Math.abs(b)} step${Math.abs(b) > 1 ? 's' : ''} to the ${b > 0 ? 'right' : 'left'}.\nYou land on ${fmt(r)}.`,
      praise: `Fantastic! You moved ${Math.abs(b)} steps to the ${b > 0 ? 'right' : 'left'} and reached ${sgn(r)}!` };
  } },
  { id: 'subtract', lv: [2, 3], make: ({ level }) => {
    const L = [8, 12, 18][level - 1]; const a = nz(-L, L), b = int(2, [8, 12, 15][level - 1]), r = a - b;
    return { format: 'mcq', ...mcq(r, [b - a, a + b, -r], { f: fmt, min: -Infinity }), layout: 'row', prompt: `What is ${fmt(a)} − ${b}?`,
      viz: lineFor([a, r], level, { marker: a, jumps: bigJumps(a, -b) }), hint: 'Subtracting means jump to the LEFT.',
      explain: `Start at ${fmt(a)} and jump ${b} to the left.\n${fmt(a)} − ${b} = ${fmt(r)}.`, praise: `Fantastic! You moved ${b} steps to the left and reached ${fmt(r)}!` };
  } },
  { id: 'land', lv: [2, 3], make: ({ level }) => {
    const L = R(level); const a = int(-L + 4, L - 4), n = int(3, Math.min(15, L)), right = chance(0.5), r = right ? a + n : a - n; if (Math.abs(r) > L) return null;
    return { format: 'number', answer: r, prompt: `Start at ${fmt(a)}. Jump ${n} to the ${right ? 'right' : 'left'}. Where do you land?`,
      viz: lineFor([a, r], level, { marker: a, jumps: bigJumps(a, right ? n : -n) }), hint: right ? 'Right means add.' : 'Left means subtract.',
      explain: `${fmt(a)} ${right ? '+' : '−'} ${n} = ${fmt(r)}.`, praise: `You landed on ${fmt(r)}!` };
  } },
  { id: 'which-point', lv: [1, 2], make: ({ level }) => {
    const L = R(level); const v = nz(-L + 1, L - 1); if (v % 5 === 0) return null;
    return { format: 'number', answer: v, prompt: 'What number is Captain Integer standing on?', vis: true,
      viz: { type: 'numberline', min: -L, max: L, marker: v, labelOnly: Array.from({ length: (2 * L) / 5 + 1 }, (_, i) => -L + 5 * i), char: 'captain' },
      hint: 'Find the nearest labelled number, then count the small steps.', explain: `The nearest label is ${fmt(Math.round(v / 5) * 5)}. Count ${Math.abs(v - Math.round(v / 5) * 5)} step(s) ${v > Math.round(v / 5) * 5 ? 'right' : 'left'}.\nThe Captain is on ${fmt(v)}.`, praise: 'Sharp eyes!' };
  } },
  { id: 'compare', lv: [1, 2], make: ({ level }) => {
    const L = R(level); const a = int(-L, L); let b; do { b = int(-L, L); } while (b === a);
    const s = cmp(a, b);
    return { format: 'mcq', ...mcqFixed(['<', '=', '>'], s), layout: 'symbols', prompt: `Which symbol makes this true?\n${fmt(a)} [[box]] ${fmt(b)}`,
      viz: lineFor([a, b], level, { points: [{ v: a }, { v: b }] }), hint: 'On a number line, the number further RIGHT is greater.',
      explain: `${fmt(a)} is ${s === '<' ? 'to the left of' : 'to the right of'} ${fmt(b)}, so ${fmt(a)} ${symbolWord[s]} ${fmt(b)}.\n${fmt(a)} ${s} ${fmt(b)}`, praise: 'Correct comparison!' };
  } },
  { id: 'abs', lv: [2, 2], make: ({ level }) => {
    const v = nz(-R(level), R(level));
    return { format: 'number', answer: Math.abs(v), prompt: `What is |${fmt(v)}|?`, sub: 'The bars mean absolute value: the distance from 0.',
      viz: lineFor([v], level, { points: [{ v }], distance: [0, v] }), hint: `How many steps is ${fmt(v)} from 0?`,
      explain: `${fmt(v)} is ${Math.abs(v)} steps from 0.\nDistance is never negative, so |${fmt(v)}| = ${Math.abs(v)}.`, praise: 'Absolute-ly right!' };
  } },
  { id: 'distance', lv: [2, 3], make: ({ level }) => {
    const L = R(level); const a = int(-L, -1), b = int(1, L);
    return { format: 'number', answer: b - a, prompt: `How far apart are ${fmt(a)} and ${fmt(b)} on the number line?`,
      viz: lineFor([a, b], level, { points: [{ v: a }, { v: b }], distance: [a, b] }), hint: `Distance from ${fmt(a)} to 0, plus distance from 0 to ${b}.`,
      explain: `${fmt(a)} to 0 is ${-a} steps. 0 to ${b} is ${b} steps.\n${-a} + ${b} = ${b - a}. (Or ${b} − (${fmt(a)}) = ${b - a}.)`, praise: 'Distance measured!' };
  } },
  { id: 'halfway', lv: [3, 3], make: ({ level }) => {
    const L = R(level); const a = int(-L, -2); let b = int(0, L); if ((a + b) % 2) b++;
    const m = (a + b) / 2;
    return { format: 'number', answer: m, prompt: `Which number is exactly halfway between ${fmt(a)} and ${fmt(b)}?`,
      viz: lineFor([a, b], level, { points: [{ v: a }, { v: b }], reveal: [m], distance: [a, b] }), hint: `The distance is ${b - a}. Half of that is ${(b - a) / 2}.`,
      explain: `${fmt(a)} to ${fmt(b)} is ${b - a} steps. Half is ${(b - a) / 2}.\n${fmt(a)} + ${(b - a) / 2} = ${fmt(m)}.`, praise: 'Right in the middle!' };
  } },
  { id: 'order', lv: [2, 3], make: ({ level }) => {
    const nums = distinctInts(5, -R(level), R(level));
    const sorted = [...nums].sort((x, y) => x - y);
    return { format: 'order', items: shuffle(nums).map((v) => ({ label: fmt(v), value: String(v) })), answer: sorted.map(String), dir: ['least', 'greatest'],
      prompt: 'Put these integers in order from least to greatest.', viz: lineFor(nums, level, { reveal: nums }), hint: 'The most negative number is the least. Think of where each sits on the number line.',
      explain: `From left to right on the number line: ${sorted.map(fmt).join(' < ')}.`, praise: 'Perfect order!' };
  } },
];

export const comparingIntegers = [
  { id: 'symbol', w: 3, make: ({ level }) => {
    const L = R(level); const a = int(-L, L); let b; do { b = level > 1 ? int(-L, 0) : int(-L, L); } while (b === a);
    const [x, y] = chance(0.5) ? [a, b] : [b, a]; const s = cmp(x, y);
    return { format: 'mcq', ...mcqFixed(['<', '=', '>'], s), layout: 'symbols', prompt: `Which symbol makes this true?\n${fmt(x)} [[box]] ${fmt(y)}`,
      viz: lineFor([x, y], level, { points: [{ v: x }, { v: y }] }), hint: 'Further right = greater. −2 is greater than −8!',
      explain: `On the number line ${fmt(Math.max(x, y))} is to the right of ${fmt(Math.min(x, y))}.\nSo ${fmt(x)} ${s} ${fmt(y)}.`, praise: 'Integer comparison champion!' };
  } },
  { id: 'extreme', lv: [1, 2], make: ({ level }) => {
    const nums = distinctInts(4, -R(level), R(level) / 2); const most = chance(0.5);
    const ans = most ? Math.max(...nums) : Math.min(...nums);
    return { format: 'mcq', choices: nums.map((v) => ({ label: fmt(v), value: String(v) })), answer: String(ans), layout: 'row', prompt: `Which number is the ${most ? 'greatest' : 'least'}?`,
      viz: lineFor(nums, level, { reveal: nums }), hint: most ? 'The greatest is furthest right.' : 'The least is furthest left (the most negative).',
      explain: `In order: ${[...nums].sort((a, b) => a - b).map(fmt).join(' < ')}.\nThe ${most ? 'greatest' : 'least'} is ${fmt(ans)}.`, praise: 'Correct!' };
  } },
  { id: 'order', lv: [2, 3], make: ({ level }) => {
    const nums = distinctInts(5, -R(level), R(level)); const desc = level === 3 && chance(0.5);
    const sorted = [...nums].sort((x, y) => (desc ? y - x : x - y));
    return { format: 'order', items: shuffle(nums).map((v) => ({ label: fmt(v), value: String(v) })), answer: sorted.map(String), dir: desc ? ['greatest', 'least'] : ['least', 'greatest'],
      prompt: `Order from ${desc ? 'greatest to least' : 'least to greatest'}.`, viz: lineFor(nums, level, { reveal: nums }), hint: 'Picture each number on a number line.',
      explain: sorted.map(fmt).join(desc ? ' > ' : ' < '), praise: 'Perfectly ordered!' };
  } },
  { id: 'abs-compare', lv: [3, 3], make: () => {
    const a = int(-15, -2), b = int(2, 15); if (-a === b) return null;
    const A = `|${fmt(a)}|`, B = `|${b}|`; const ans = -a > b ? A : B;
    return { format: 'mcq', ...mcqFixed([A, B, 'They are equal'], ans), prompt: `Which is greater: ${A} or ${B}?`, viz: lineFor([a, b], 2, { points: [{ v: a }, { v: b }], distance: [0, a] }),
      hint: 'Absolute value is distance from 0.', explain: `${A} = ${-a} and ${B} = ${b}.\n${Math.max(-a, b)} is greater, so ${ans} is greater — even though ${fmt(a)} < ${b}!`, praise: 'Tricky one — well done!' };
  } },
  { id: 'true-false', lv: [2, 3], make: () => {
    const a = int(-15, -1), b = int(-15, -1); if (a === b) return null;
    const shown = pick(['<', '>']); const ok = cmp(a, b) === shown;
    return { format: 'mcq', ...mcqFixed(['True', 'False'], ok ? 'True' : 'False'), prompt: `True or false?\n${fmt(a)} ${shown} ${fmt(b)}`, viz: lineFor([a, b], 2, { points: [{ v: a }, { v: b }] }),
      hint: 'With negatives, the number closer to 0 is greater.', explain: `${fmt(Math.max(a, b))} is closer to 0, so it is greater.\n${fmt(a)} ${cmp(a, b)} ${fmt(b)}, so the statement is ${ok ? 'true' : 'false'}.`, praise: 'Nicely reasoned!' };
  } },
];

function addViz(terms, level) {
  if (terms.length === 2 && Math.abs(terms[0]) <= 8 && Math.abs(terms[1]) <= 8 && level === 1) return { type: 'zeropairs', a: terms[0], b: terms[1] };
  const [a, b] = terms; const r = a + b;
  if (terms.length === 2 && Math.max(Math.abs(a), Math.abs(r)) <= 30) return lineFor([a, r], level, { marker: a, jumps: bigJumps(a, b) });
  let acc = terms[0]; const lines = [terms.map((t, i) => (i ? ` + ${par(t)}` : fmt(t))).join('')];
  for (let i = 1; i < terms.length; i++) { acc += terms[i]; lines.push(`= ${fmt(acc)}${terms.slice(i + 1).map((t) => ` + ${par(t)}`).join('')}`); }
  return { type: 'steps', lines, start: 1 };
}
function addExplain(a, b) {
  const r = a + b;
  if (Math.sign(a) === Math.sign(b)) return `Both have the same sign, so add the sizes and keep the sign: ${Math.abs(a)} + ${Math.abs(b)} = ${Math.abs(r)} → ${fmt(r)}.`;
  return `The signs are different, so subtract the sizes: ${Math.max(Math.abs(a), Math.abs(b))} − ${Math.min(Math.abs(a), Math.abs(b))} = ${Math.abs(r)}.\nThe bigger size was ${Math.abs(a) > Math.abs(b) ? fmt(a) : fmt(b)}, so the answer is ${r === 0 ? '0' : r > 0 ? 'positive' : 'negative'}: ${fmt(r)}.`;
}
export const addingIntegers = [
  { id: 'add', w: 3, make: ({ level }) => {
    if (level === 3 && chance(0.4)) {
      const t = [nz(-15, 15), nz(-15, 15), nz(-15, 15)]; if (!t.some((x) => x < 0)) t[1] = -Math.abs(t[1]);
      const r = t[0] + t[1] + t[2];
      return { format: 'number', answer: r, prompt: `What is ${t.map((x, i) => (i ? ` + ${par(x)}` : fmt(x))).join('')}?`, viz: addViz(t, level),
        hint: 'Add two numbers at a time. Or add all the positives, add all the negatives, then combine.', explain: `Positives: ${t.filter((x) => x > 0).join(' + ') || '0'} = ${t.filter((x) => x > 0).reduce((s, x) => s + x, 0)}.\nNegatives: ${t.filter((x) => x < 0).map(fmt).join(' + ')} = ${fmt(t.filter((x) => x < 0).reduce((s, x) => s + x, 0))}.\nCombine: ${fmt(r)}.`, praise: `Yes! The total is ${fmt(r)}.` };
    }
    const L = [8, 20, 50][level - 1]; let a = nz(-L, L), b = nz(-L, L); if (a > 0 && b > 0) b = -b;
    return { format: 'number', answer: a + b, prompt: `What is ${fmt(a)} + ${par(b)}?`, viz: addViz([a, b], level),
      hint: level === 1 ? 'Each + and − counter pair makes zero. Cancel the pairs and count what is left.' : 'Same signs: add and keep the sign. Different signs: subtract and take the sign of the bigger size.',
      explain: addExplain(a, b), praise: `Correct! ${fmt(a)} + ${par(b)} = ${fmt(a + b)}.` };
  } },
  { id: 'sign', lv: [1, 2], make: () => {
    const a = nz(-15, 15), b = nz(-15, 15); const r = a + b;
    const ans = r > 0 ? 'Positive' : r < 0 ? 'Negative' : 'Zero';
    return { format: 'mcq', ...mcqFixed(['Positive', 'Negative', 'Zero'], ans), prompt: `Without working it out exactly: is ${fmt(a)} + ${par(b)} positive, negative or zero?`,
      viz: addViz([a, b], 2), hint: 'Which number is further from 0? Its sign wins.', explain: addExplain(a, b), praise: 'Great number sense!' };
  } },
  { id: 'missing', lv: [3, 3], make: () => {
    const a = int(-12, 12), r = int(-12, 12), b = r - a; if (b === 0) return null;
    return { format: 'number', answer: b, prompt: `${fmt(a)} + [[box]] = ${fmt(r)}\nWhat number is in the box?`, viz: lineFor([a, r], 2, { marker: a, points: [{ v: r }], distance: [a, r] }),
      hint: `How do you get from ${fmt(a)} to ${fmt(r)}? Which way, and how far?`, explain: `From ${fmt(a)} to ${fmt(r)} is ${Math.abs(b)} steps to the ${b > 0 ? 'right' : 'left'}, so the box is ${fmt(b)}.\nCheck: ${fmt(a)} + ${par(b)} = ${fmt(r)}.`, praise: 'Mystery solved!' };
  } },
  { id: 'word', lv: [2, 3], make: () => {
    const kind = pick(['diver', 'lift', 'bank', 'game']);
    if (kind === 'diver') { const a = -int(5, 30), u = int(3, 20), r = a + u; return { format: 'number', answer: r, unit: 'm', prompt: `A diver is at ${fmt(a)} m (below sea level). She swims up ${u} m. What is her new position?`, viz: lineFor([a, r], 3, { marker: a, jumps: bigJumps(a, u) }), hint: 'Up means add.', explain: `${fmt(a)} + ${u} = ${fmt(r)}. She is at ${fmt(r)} m.`, praise: 'Splashing success!' }; }
    if (kind === 'lift') { const a = int(-3, 8), d = -int(2, 10), r = a + d; return { format: 'number', answer: r, prompt: `A lift is on floor ${fmt(a)}. It goes down ${-d} floors. Which floor is it on now? (Basement floors are negative.)`, viz: lineFor([a, r], 2, { marker: a, jumps: jumpsFor(a, d) }), hint: 'Down means add a negative.', explain: `${fmt(a)} + (${fmt(d)}) = ${fmt(r)}.`, praise: 'Going down — correctly!' }; }
    if (kind === 'bank') { const a = int(-200, 300), d = pick([-1, 1]) * 10 * int(2, 30), r = a + d; return { format: 'number', answer: r, unit: '₹', prompt: `A bank balance is ₹${fmt(a)}. Then ${d > 0 ? `₹${d} is deposited` : `₹${-d} is withdrawn`}. What is the new balance?`, viz: { type: 'steps', lines: [`${fmt(a)} + ${par(d)}`, `= ${fmt(r)}`], start: 1 }, hint: d > 0 ? 'A deposit adds money.' : 'A withdrawal takes money away.', explain: `${fmt(a)} + ${par(d)} = ${fmt(r)}.`, praise: 'Banking brilliance!' }; }
    const a = int(-10, 10), d = nz(-12, 12), r = a + d; return { format: 'number', answer: r, prompt: `In a game you have ${fmt(a)} points. You ${d > 0 ? 'gain' : 'lose'} ${Math.abs(d)} points. What is your score now?`, viz: lineFor([a, r], 2, { marker: a, jumps: jumpsFor(a, d) }), hint: d > 0 ? 'Gain means add.' : 'Lose means subtract.', explain: `${fmt(a)} + ${par(d)} = ${fmt(r)}.`, praise: 'Game on!' };
  } },
];

export const subtractingIntegers = [
  { id: 'sub', w: 3, make: ({ level }) => {
    const L = [8, 15, 30][level - 1]; const a = int(-L, L), b = nz(-L, L), r = a - b;
    return { format: 'number', answer: r, prompt: `What is ${fmt(a)} − ${par(b)}?`,
      viz: Math.max(Math.abs(a), Math.abs(r)) <= 30 ? lineFor([a, r], level, { marker: a, jumps: bigJumps(a, -b) }) : { type: 'steps', lines: [`${fmt(a)} − ${par(b)}`, `= ${fmt(a)} + ${par(-b)}`, `= ${fmt(r)}`], start: 1 },
      hint: b < 0 ? `Subtracting a negative is the same as adding: ${fmt(a)} − ${par(b)} = ${fmt(a)} + ${-b}.` : `Subtracting ${b} means move ${b} to the left.`,
      explain: `Change subtraction into adding the opposite:\n${fmt(a)} − ${par(b)} = ${fmt(a)} + ${par(-b)}.\n${addExplain(a, -b)}`, praise: `Yes! ${fmt(a)} − ${par(b)} = ${fmt(r)}.` };
  } },
  { id: 'rewrite', lv: [1, 2], make: () => {
    const a = nz(-9, 9), b = int(2, 9), neg = chance(0.6);
    const good = neg ? `${fmt(a)} + ${b}` : `${fmt(a)} + (${MINUS}${b})`;
    const opts = [`${fmt(a)} + ${b}`, `${fmt(a)} − ${b}`, `${fmt(-a)} + ${b}`, `${fmt(-a)} − ${b}`, `${fmt(a)} + (${MINUS}${b})`];
    return { format: 'mcq', ...mcqText(good, opts.filter((o) => o !== good && !(neg && o === `${fmt(a)} + (${MINUS}${b})`) && !(!neg && o === `${fmt(a)} − ${b}`))), layout: 'list',
      prompt: `Which is the same as ${fmt(a)} − ${neg ? `(${MINUS}${b})` : b}?`, viz: lineFor([a, neg ? a + b : a - b], 1, { marker: a, jumps: jumpsFor(a, neg ? b : -b) }),
      hint: 'Subtracting a number is the same as adding its opposite.', explain: `Keep the first number, change − to +, and flip the sign of the second number.\n${fmt(a)} − ${neg ? `(${MINUS}${b})` : b} = ${good}.`, praise: 'Keep, change, flip — perfect!' };
  } },
  { id: 'difference', lv: [2, 3], make: () => {
    const lo = int(-15, -1), hi = int(1, 30);
    const kind = pick(['temp', 'height']);
    const prompt = kind === 'temp' ? `At night it was ${fmt(lo)}°C. In the afternoon it was ${hi}°C. How many degrees warmer was the afternoon?` : `A bird flies ${hi} m above sea level. A fish swims ${-lo} m below sea level (${fmt(lo)} m). How far apart are they vertically?`;
    return { format: 'number', answer: hi - lo, unit: kind === 'temp' ? '°C' : 'm', prompt, viz: kind === 'temp' ? { type: 'thermo', value: lo, min: -20, max: 30, change: hi - lo } : lineFor([lo, hi], 3, { points: [{ v: lo }, { v: hi }], distance: [lo, hi] }),
      hint: `Difference = higher − lower = ${hi} − (${fmt(lo)}).`, explain: `${hi} − (${fmt(lo)}) = ${hi} + ${-lo} = ${hi - lo}.`, praise: 'Difference found!' };
  } },
  { id: 'missing', lv: [3, 3], make: () => {
    const a = int(-10, 10), b = nz(-10, 10), r = a - b;
    return { format: 'number', answer: a, prompt: `[[box]] − ${par(b)} = ${fmt(r)}\nWhat number is in the box?`, viz: { type: 'steps', lines: [`[[box]] − ${par(b)} = ${fmt(r)}`, `[[box]] = ${fmt(r)} + ${par(b)}`, `[[box]] = ${fmt(a)}`], start: 1 },
      hint: 'Undo the subtraction by adding.', explain: `[[box]] = ${fmt(r)} + ${par(b)} = ${fmt(a)}.\nCheck: ${fmt(a)} − ${par(b)} = ${fmt(r)}.`, praise: 'Box cracked!' };
  } },
];

const signRule = (a, b) => (Math.sign(a) === Math.sign(b) ? 'Same signs → positive answer.' : 'Different signs → negative answer.');
export const integerMultiplication = [
  { id: 'mult', w: 3, make: ({ level }) => {
    const L = [6, 12, 15][level - 1]; let a = nz(-L, L), b = nz(-L, L); if (a > 0 && b > 0) b = -b;
    const r = a * b;
    const viz = level === 1 && a > 0 && Math.abs(r) <= 30 ? lineFor([0, r], 2, { marker: 0, jumps: [{ from: 0, by: b, count: a }] }) : { type: 'steps', lines: [`${par(a)} × ${par(b)}`, `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(r)}`, signRule(a, b), `= ${fmt(r)}`], start: 1 };
    return { format: 'number', answer: r, prompt: `What is ${par(a)} × ${par(b)}?`, viz, hint: signRule(a, b),
      explain: `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(r)}.\n${signRule(a, b)} So the answer is ${fmt(r)}.${a > 0 && b < 0 ? `\n(${a} jumps of ${fmt(b)} from 0 land on ${fmt(r)}.)` : ''}`, praise: `Yes! ${par(a)} × ${par(b)} = ${fmt(r)}.` };
  } },
  { id: 'sign', lv: [1, 1], make: () => {
    const a = nz(-12, 12), b = nz(-12, 12); const pos = a * b > 0;
    return { format: 'mcq', ...mcqFixed(['Positive', 'Negative'], pos ? 'Positive' : 'Negative'), prompt: `Is ${par(a)} × ${par(b)} positive or negative?`,
      viz: { type: 'steps', lines: [`${a > 0 ? '+' : '−'} × ${b > 0 ? '+' : '−'}`, signRule(a, b)], start: 0, hideUntilDemo: true }, hint: 'Same signs give positive; different signs give negative.', explain: signRule(a, b) + ` (${par(a)} × ${par(b)} = ${fmt(a * b)})`, praise: 'Sign sense!' };
  } },
  { id: 'pattern', lv: [2, 2], make: () => {
    const b = -int(2, 6);
    const lines = [3, 2, 1, 0, -1].map((k) => `${par(k)} × ${par(b)} = ${k === -1 ? '?' : fmt(k * b)}`);
    return { format: 'number', answer: -b, prompt: 'Look at the pattern. What is the missing answer?', viz: { type: 'steps', lines, start: 5 },
      hint: `Each answer goes up by ${-b}.`, explain: `Each time the first number goes down by 1, the answer goes up by ${-b}.\n0 → ${-b}, so (−1) × ${par(b)} = ${-b}.\nThat is why negative × negative = positive!`, praise: 'You discovered the rule!' };
  } },
  { id: 'three', lv: [3, 3], make: () => {
    const t = [nz(-6, 6), nz(-5, 5), nz(-4, 4)]; const r = t[0] * t[1] * t[2]; const negs = t.filter((x) => x < 0).length;
    return { format: 'number', answer: r, prompt: `What is ${t.map(par).join(' × ')}?`, viz: { type: 'steps', lines: [t.map(par).join(' × '), `= ${fmt(t[0] * t[1])} × ${par(t[2])}`, `= ${fmt(r)}`], start: 1 },
      hint: 'Count the negative signs: even → positive, odd → negative.', explain: `${negs} negative sign${negs === 1 ? '' : 's'} → ${negs % 2 ? 'negative' : 'positive'} answer.\n${Math.abs(t[0])} × ${Math.abs(t[1])} × ${Math.abs(t[2])} = ${Math.abs(r)}, so the answer is ${fmt(r)}.`, praise: 'Triple threat handled!' };
  } },
  { id: 'power', lv: [3, 3], g: [8, 8], make: () => {
    const b = -int(2, 5), e = int(2, 4); const r = b ** e;
    return { format: 'number', answer: r, prompt: `What is (${fmt(b)})${'²³⁴'[e - 2]}?`, viz: { type: 'steps', lines: [Array(e).fill(par(b)).join(' × '), `= ${fmt(r)}`], start: 1 },
      hint: `Write out ${e} copies of ${par(b)} multiplied together.`, explain: `${Array(e).fill(par(b)).join(' × ')} = ${fmt(r)}.\nAn ${e % 2 ? 'odd' : 'even'} number of negatives gives a ${e % 2 ? 'negative' : 'positive'} answer.`, praise: 'Power player!' };
  } },
];

export const integerDivision = [
  { id: 'div', w: 3, make: ({ level }) => {
    const L = [6, 10, 15][level - 1]; let q = nz(-L, L), b = nz(-L, L); if (q > 0 && b > 0) b = -b; const a = q * b;
    return { format: 'number', answer: q, prompt: `What is ${fmt(a)} ÷ ${par(b)}?`, viz: { type: 'steps', lines: [`${fmt(a)} ÷ ${par(b)}`, `Think: ${par(b)} × ? = ${fmt(a)}`, `${par(b)} × ${par(q)} = ${fmt(a)}`, `So the answer is ${fmt(q)}`], start: 1 },
      hint: signRule(a, b), explain: `${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)}.\n${signRule(a, b)} So ${fmt(a)} ÷ ${par(b)} = ${fmt(q)}.`, praise: `Yes! ${fmt(a)} ÷ ${par(b)} = ${fmt(q)}.` };
  } },
  { id: 'sign', lv: [1, 1], make: () => {
    const q = nz(-9, 9), b = nz(-9, 9), a = q * b; const pos = q > 0;
    return { format: 'mcq', ...mcqFixed(['Positive', 'Negative'], pos ? 'Positive' : 'Negative'), prompt: `Is ${fmt(a)} ÷ ${par(b)} positive or negative?`, viz: { type: 'steps', lines: [`${a > 0 ? '+' : '−'} ÷ ${b > 0 ? '+' : '−'}`, signRule(a, b)], start: 0, hideUntilDemo: true },
      hint: 'Division follows the same sign rules as multiplication.', explain: signRule(a, b) + ` (${fmt(a)} ÷ ${par(b)} = ${fmt(q)})`, praise: 'Sign sense!' };
  } },
  { id: 'missing', lv: [2, 3], make: () => {
    const q = nz(-9, 9), b = nz(-9, 9), a = q * b;
    return { format: 'number', answer: a, prompt: `[[box]] ÷ ${par(b)} = ${fmt(q)}\nWhat number is in the box?`, viz: { type: 'steps', lines: [`[[box]] = ${fmt(q)} × ${par(b)}`, `[[box]] = ${fmt(a)}`], start: 0, hideUntilDemo: true },
      hint: 'Multiplication undoes division.', explain: `[[box]] = ${fmt(q)} × ${par(b)} = ${fmt(a)}.\nCheck: ${fmt(a)} ÷ ${par(b)} = ${fmt(q)}.`, praise: 'Solved!' };
  } },
  { id: 'word', lv: [3, 3], make: () => {
    const h = int(2, 8), per = -int(2, 6), total = h * per;
    return { format: 'number', answer: per, unit: '°C', prompt: `The temperature fell ${-total}°C steadily over ${h} hours. What was the change per hour? (Use a negative number for a fall.)`,
      viz: { type: 'thermo', value: 10, min: -20, max: 30, change: total }, hint: `Total change is ${fmt(total)}. Share it over ${h} hours.`, explain: `${fmt(total)} ÷ ${h} = ${fmt(per)}°C each hour.`, praise: 'Steady thinking!' };
  } },
  { id: 'mixed', lv: [3, 3], make: () => {
    const q = nz(-8, 8), b = nz(-6, 6), c = nz(-5, 5), a = q * b; const r = q * c;
    return { format: 'number', answer: r, prompt: `What is (${fmt(a)} ÷ ${par(b)}) × ${par(c)}?`, viz: { type: 'steps', lines: [`(${fmt(a)} ÷ ${par(b)}) × ${par(c)}`, `= ${par(q)} × ${par(c)}`, `= ${fmt(r)}`], start: 1 },
      hint: 'Brackets first.', explain: `${fmt(a)} ÷ ${par(b)} = ${fmt(q)}.\n${par(q)} × ${par(c)} = ${fmt(r)}.`, praise: 'Two operations, zero mistakes!' };
  } },
];

export default {
  'positive-negative': positiveNegative, 'integer-number-line': integerNumberLine, 'comparing-integers': comparingIntegers,
  'adding-integers': addingIntegers, 'subtracting-integers': subtractingIntegers, 'integer-multiplication': integerMultiplication, 'integer-division': integerDivision,
};
