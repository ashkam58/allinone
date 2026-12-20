// Number Sense generators
import { int, pick, chance, shuffle, sample, nz, distinctInts, fmt, mcq, mcqText, mcqFixed, cmp, symbolWord, byGrade, words, cap, fix } from './util.js';

const ICONS = ['apple', 'star', 'heart', 'ball', 'fish', 'flower', 'candy', 'block'];
const PLURAL = { apple: 'apples', star: 'stars', heart: 'hearts', ball: 'balls', fish: 'fish', flower: 'flowers', candy: 'sweets', block: 'blocks' };
const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions'];
const symQ = (a, b) => `Which symbol makes this true?\n${fmt(a)} [[box]] ${fmt(b)}`;
const lineRange = (vals, pad = 2) => {
  const lo = Math.min(...vals), hi = Math.max(...vals);
  let min = Math.floor((lo - pad) / 5) * 5, max = Math.ceil((hi + pad) / 5) * 5;
  if (min < 0 && lo >= 0) min = 0;
  return { min, max };
};

export const counting = [
  { id: 'count-objects', make: ({ level, grade }) => {
    const max = grade === 0 ? [5, 10, 15][level - 1] : [10, 20, 30][level - 1];
    const n = int(Math.max(2, Math.ceil(max / 3)), max);
    const icon = pick(ICONS);
    const q = { prompt: `How many ${PLURAL[icon]} are there?`, sub: 'Tap each one as you count.', vis: true,
      viz: { type: 'objects', groups: [{ count: n, icon }], countable: true },
      hint: 'Tap each one as you count so you never count the same one twice.',
      explain: `Point to each ${icon} once and count: 1, 2, 3 … ${n}.\n${n > 10 ? 'Tip: count the full rows of ten first, then the extras.\n' : ''}The last number you say tells you how many: ${n}.`,
      praise: `Yes! There are ${n} ${PLURAL[icon]}.` };
    return level === 1 ? { ...q, format: 'mcq', ...mcq(n, [n - 1, n + 1, n + 2]) } : { ...q, format: 'number', answer: n };
  } },
  { id: 'count-on', lv: [2, 3], make: ({ level, grade }) => {
    const top = grade === 0 ? 10 : 20;
    const k = int(2, level === 3 ? 6 : 4), s = int(1, top - k);
    return { format: 'number', answer: s + k, prompt: `Start at ${s}. Count on ${k} more. Where do you land?`,
      viz: { type: 'numberline', min: 0, max: top, marker: s, jumps: [{ from: s, by: 1, count: k }], char: 'digit' },
      hint: `Put your finger on ${s}. Now hop forward ${k} times.`,
      explain: `Start at ${s} and count on ${k}: ${Array.from({ length: k }, (_, i) => s + i + 1).join(', ')}.\nYou land on ${s + k}.`,
      praise: `Great hopping! ${s} and ${k} more is ${s + k}.` };
  } },
  { id: 'one-more-less', lv: [1, 2], make: ({ grade, level }) => {
    const step = grade >= 1 && level === 2 && chance(0.5) ? 10 : 1;
    const more = chance(0.5), top = grade === 0 ? 10 : step === 10 ? 89 : 30;
    const n = int(step === 10 ? 10 : 1, top - 1), ans = more ? n + step : n - step;
    const word = step === 10 ? 'ten' : 'one';
    return { format: 'mcq', ...mcq(ans, [more ? n - step : n + step, n, ans + 1, ans - 1]),
      prompt: `What number is ${word} ${more ? 'more' : 'less'} than ${n}?`,
      viz: { type: 'numberline', min: Math.max(0, Math.floor((n - 12) / 5) * 5), max: Math.floor((n - 12) / 5) * 5 + 30 > n + 12 ? Math.max(0, Math.floor((n - 12) / 5) * 5) + 30 : n + 15, marker: n, jumps: [{ from: n, by: more ? step : -step, count: 1 }], char: 'digit', labelEvery: step === 10 ? 5 : 1 },
      hint: `${word === 'one' ? 'One' : 'Ten'} ${more ? 'more means jump forward (to the right)' : 'less means jump back (to the left)'}.`,
      explain: `${word === 'one' ? 'One' : 'Ten'} ${more ? 'more' : 'less'} than ${n}: ${more ? 'jump right' : 'jump left'} ${step === 1 ? 'one step' : 'one ten'}.\n${n} ${more ? '+' : '−'} ${step} = ${ans}.`,
      praise: `Yes! ${ans} is ${word} ${more ? 'more' : 'less'} than ${n}.` };
  } },
  { id: 'before-after', make: ({ grade, level }) => {
    const top = grade === 0 ? 20 : [30, 60, 100][level - 1];
    const n = int(2, top - 2), kind = pick(['after', 'before', ...(level > 1 ? ['between'] : [])]);
    const ans = kind === 'after' ? n + 1 : kind === 'before' ? n - 1 : n;
    const prompt = kind === 'between' ? `What number comes between ${n - 1} and ${n + 1}?` : `What number comes just ${kind} ${n}?`;
    return { format: 'mcq', ...mcq(ans, [ans + 1, ans - 1, ans + 2, ans + 10]), prompt,
      viz: { type: 'numberline', min: Math.max(0, n - 5), max: Math.max(0, n - 5) + 10, points: [{ v: kind === 'between' ? n - 1 : n }, ...(kind === 'between' ? [{ v: n + 1 }] : [])], reveal: [ans], char: 'digit' },
      hint: kind === 'after' ? 'Count forward by one.' : kind === 'before' ? 'Count backward by one.' : 'Count forward from the first number.',
      explain: kind === 'between' ? `${n - 1}, ${n}, ${n + 1}. The number in the middle is ${n}.` : `Count ${kind === 'after' ? 'forward' : 'back'}: ${kind === 'after' ? `${n}, ${n + 1}` : `${n}, ${n - 1}`}. The answer is ${ans}.`,
      praise: `Correct! ${ans} it is.` };
  } },
  { id: 'count-tens', lv: [2, 3], g: [1, 1], make: () => {
    const t = int(1, 4), o = int(1, 9), n = t * 10 + o;
    return { format: 'number', answer: n, prompt: 'How many blocks are there?', sub: 'Count the groups of ten first.', vis: true,
      viz: { type: 'objects', groups: [...Array(t).fill(0).map(() => ({ count: 10, icon: 'block', color: '#7B4DFF' })), { count: o, icon: 'block', color: '#FF7A59' }], frames: true },
      hint: 'Each full frame has 10. Count by tens: 10, 20, 30… then count the rest.',
      explain: `There are ${t} full frame${t > 1 ? 's' : ''} of ten: ${Array.from({ length: t }, (_, i) => (i + 1) * 10).join(', ')}.\nThen ${o} more: ${t * 10} + ${o} = ${n}.`,
      praise: `Smart counting! ${t} tens and ${o} ones make ${n}.` };
  } },
  { id: 'skip-count', lv: [3, 3], make: ({ grade }) => {
    const step = grade === 0 ? 10 : pick([2, 5, 10]);
    const start = step * int(1, 3), seq = Array.from({ length: 5 }, (_, i) => start + i * step), miss = int(2, 4);
    return { format: 'number', answer: seq[miss], prompt: `Count by ${step}s. What number is missing?`,
      viz: { type: 'sequence', items: seq, missing: miss },
      hint: `Add ${step} each time.`,
      explain: `Skip counting by ${step}s means adding ${step} each time: ${seq.join(', ')}.\nThe missing number is ${seq[miss]}.`,
      praise: `You can skip count by ${step}s!` };
  } },
];

const cmpRange = (g, level) => byGrade(g, { 0: 10, 1: [20, 60, 100][level - 1], 2: 1000, 3: 10000, 4: 1000000 });
function closePair(max, level) {
  if (max <= 20) { const a = int(0, max); let b; do { b = int(0, max); } while (b === a && !chance(0.1)); return [a, b]; }
  const a = int(Math.floor(max / 10), max - 1);
  if (chance(0.08)) return [a, a];
  const digits = String(a).length;
  const swap = level >= 2 && digits >= 2 && chance(0.4);
  if (swap) { // swap two digits -> same digits, tricky compare
    const s = String(a).split(''); const i = int(1, s.length - 1), j = i - 1;
    [s[i], s[j]] = [s[j], s[i]]; const b = Number(s.join(''));
    if (b !== a && String(b).length === digits) return [a, b];
  }
  const spread = Math.max(1, Math.floor(max / (level === 1 ? 4 : 40)));
  let b; do { b = a + nz(-spread, spread); } while (b < 0 || b === a);
  return [a, b];
}
function compareViz(nums) {
  const max = Math.max(...nums.map(Math.abs));
  if (max <= 100) { const r = lineRange(nums, 2); return { type: 'numberline', ...r, points: nums.map((v) => ({ v })), labelEvery: r.max - r.min > 30 ? 5 : 1 }; }
  return { type: 'compare', nums };
}
function compareExplain(a, b) {
  const s = cmp(a, b);
  if (s === '=') return `Both numbers are ${fmt(a)}, so they are equal: ${fmt(a)} = ${fmt(b)}.`;
  const A = String(a), B = String(b);
  if (A.length !== B.length) return `${fmt(a)} has ${A.length} digits and ${fmt(b)} has ${B.length} digits. More digits means a bigger number.\nSo ${fmt(a)} ${s} ${fmt(b)}.`;
  let i = 0; while (A[i] === B[i]) i++;
  const place = PLACES[A.length - 1 - i];
  return `${i ? `The digits match until the ${place} place. ` : ''}Compare the ${place}: ${A[i]} ${cmp(+A[i], +B[i])} ${B[i]}.\nSo ${fmt(a)} ${symbolWord[s]} ${fmt(b)}: ${fmt(a)} ${s} ${fmt(b)}.\nTip: the open mouth of the symbol always faces the bigger number.`;
}

export const comparingNumbers = [
  { id: 'symbol', w: 3, make: ({ grade, level }) => {
    const [a, b] = closePair(cmpRange(grade, level), level), s = cmp(a, b);
    return { format: 'mcq', ...mcqFixed(['<', '=', '>'], s), layout: 'symbols', prompt: symQ(a, b),
      viz: grade === 0 ? { type: 'objects', groups: [{ count: a, icon: 'star' }, { count: b, icon: 'heart' }], side: true } : compareViz([a, b]),
      hint: grade === 0 ? 'Count each group. Which has more?' : 'Which number is further to the right on the number line? That one is bigger.',
      explain: compareExplain(a, b), praise: `Yes! ${fmt(a)} ${s} ${fmt(b)}.` };
  } },
  { id: 'more-group', lv: [1, 2], g: [0, 1], make: ({ grade }) => {
    const top = grade === 0 ? 10 : 20; const a = int(1, top); let b; do { b = int(1, top); } while (b === a);
    const [i1, i2] = sample(ICONS, 2); const ans = a > b ? `The ${PLURAL[i1]}` : `The ${PLURAL[i2]}`;
    return { format: 'mcq', ...mcqFixed([`The ${PLURAL[i1]}`, `The ${PLURAL[i2]}`], ans), prompt: `Are there more ${PLURAL[i1]} or more ${PLURAL[i2]}?`, vis: true,
      viz: { type: 'objects', groups: [{ count: a, icon: i1 }, { count: b, icon: i2 }], side: true, countable: true },
      hint: 'Count each group. The bigger number means more.',
      explain: `There are ${a} ${PLURAL[i1]} and ${b} ${PLURAL[i2]}.\n${Math.max(a, b)} is more than ${Math.min(a, b)}, so there are more ${a > b ? PLURAL[i1] : PLURAL[i2]}.`,
      praise: 'Great comparing!' };
  } },
  { id: 'greatest', lv: [2, 3], make: ({ grade, level }) => {
    const max = cmpRange(grade, level), base = int(Math.floor(max / 10), max - 1), spread = Math.max(3, Math.floor(max / (level === 3 ? 50 : 8)));
    const nums = distinctInts(4, Math.max(0, base - spread), Math.min(max, base + spread));
    if (nums.length < 4) return null;
    const most = chance(0.5), ans = most ? Math.max(...nums) : Math.min(...nums);
    return { format: 'mcq', choices: shuffle(nums).map((v) => ({ label: fmt(v), value: String(v) })), answer: String(ans),
      prompt: `Which number is the ${most ? 'greatest' : 'least'}?`, viz: { ...compareViz(nums), hideUntilDemo: true },
      hint: 'Compare the biggest place value first (the leftmost digit).',
      explain: `Line the numbers up by place value and compare from the left.\nIn order: ${[...nums].sort((x, y) => x - y).map(fmt).join(' < ')}.\nThe ${most ? 'greatest' : 'least'} is ${fmt(ans)}.`,
      praise: `Correct! ${fmt(ans)} is the ${most ? 'greatest' : 'least'}.` };
  } },
  { id: 'true-false', lv: [3, 3], g: [1, 4], make: ({ grade, level }) => {
    const [a, b] = closePair(cmpRange(grade, level), level); const real = cmp(a, b);
    const shown = chance(0.5) ? real : real === '<' ? '>' : '<';
    const ok = shown === real;
    return { format: 'mcq', ...mcqFixed(['True', 'False'], ok ? 'True' : 'False'), prompt: `True or false?\n${fmt(a)} ${shown} ${fmt(b)}`,
      viz: compareViz([a, b]), hint: 'Read it out loud: "' + fmt(a) + ' ' + symbolWord[shown] + ' ' + fmt(b) + '". Is that right?',
      explain: compareExplain(a, b) + `\nThe statement says ${fmt(a)} ${shown} ${fmt(b)}, which is ${ok ? 'true' : 'false'}.`,
      praise: 'Sharp eyes!' };
  } },
];

export const orderingNumbers = [
  { id: 'order', w: 3, make: ({ grade, level }) => {
    const max = byGrade(grade, { 1: 100, 2: 1000, 3: 10000, 4: 100000 });
    const n = level === 1 ? 4 : 5, spread = level === 3 ? Math.max(10, Math.floor(max / 50)) : Math.floor(max / 2);
    const base = int(Math.floor(max / 10), max - spread);
    const nums = distinctInts(n, base, base + spread);
    if (nums.length < n) return null;
    const asc = level === 1 || chance(0.6);
    const sorted = [...nums].sort((a, b) => (asc ? a - b : b - a));
    return { format: 'order', items: shuffle(nums).map((v) => ({ label: fmt(v), value: String(v) })), answer: sorted.map(String),
      prompt: `Put these numbers in order from ${asc ? 'least to greatest' : 'greatest to least'}.`, dir: asc ? ['least', 'greatest'] : ['greatest', 'least'],
      viz: max <= 100 ? { type: 'numberline', min: 0, max: 100, labelEvery: 10, reveal: nums } : { type: 'compare', nums, hideUntilDemo: true },
      hint: 'Find the smallest number first. Compare digits from the left.',
      explain: `Compare the digits from the left (biggest place first).\n${sorted.map(fmt).join(asc ? ' < ' : ' > ')}`,
      praise: 'Perfectly ordered!' };
  } },
  { id: 'between', lv: [2, 2], make: ({ grade }) => {
    const max = byGrade(grade, { 1: 100, 2: 1000, 3: 10000, 4: 100000 }), gap = Math.max(6, Math.floor(max / 100));
    const a = int(1, max - gap - 1), b = a + gap, ans = int(a + 1, b - 1);
    const d = [a - int(1, gap), b + int(1, gap), b + gap + int(1, 5)];
    return { format: 'mcq', ...mcq(ans, d), prompt: `Which number is between ${fmt(a)} and ${fmt(b)}?`,
      viz: max <= 100 ? { type: 'numberline', ...lineRange([a, b], 3), points: [{ v: a }, { v: b }] } : { type: 'compare', nums: [a, b] },
      hint: `It must be bigger than ${fmt(a)} but smaller than ${fmt(b)}.`,
      explain: `${fmt(a)} < ${fmt(ans)} < ${fmt(b)}, so ${fmt(ans)} sits between them.`, praise: 'Right in the middle!' };
  } },
  { id: 'digits', lv: [3, 3], g: [2, 4], make: ({ grade }) => {
    const n = grade === 2 ? 3 : 4;
    const ds = sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], n);
    const big = chance(0.5);
    const sorted = [...ds].sort((a, b) => (big ? b - a : a - b));
    if (!big && sorted[0] === 0) { const k = sorted.findIndex((d) => d > 0); [sorted[0], sorted[k]] = [sorted[k], sorted[0]]; }
    const ans = Number(sorted.join(''));
    return { format: 'number', answer: ans, prompt: `Use each digit once: ${ds.join(', ')}.\nWhat is the ${big ? 'greatest' : 'smallest'} number you can make?`,
      viz: { type: 'placevalue', value: ans, cols: n, mode: 'chart', hideUntilDemo: true },
      hint: big ? 'Put the biggest digit in the biggest place.' : 'Put the smallest digit in the biggest place — but a number cannot start with 0!',
      explain: big ? `Biggest digits go in the biggest places: ${sorted.join(' ')} → ${fmt(ans)}.` : `Smallest digits go first${ds.includes(0) ? ', but 0 cannot be the first digit, so use the next smallest first' : ''}: ${fmt(ans)}.`,
      praise: `Brilliant! ${fmt(ans)} is the ${big ? 'greatest' : 'smallest'}.` };
  } },
];

function patternSeq(grade, level) {
  if (level === 3 && grade >= 3 && chance(0.5)) {
    if (chance(0.5)) { const r = pick([2, 3]), s = int(1, 4); return { seq: Array.from({ length: 5 }, (_, i) => s * r ** i), rule: `multiply by ${r}`, kind: 'mul', r }; }
    const s = int(1, 10); const seq = [s]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + i);
    return { seq, rule: 'add 1, then 2, then 3… (the jump grows by 1 each time)', kind: 'grow' };
  }
  const steps = byGrade(grade, { 0: [1, 2], 1: [1, 2, 5, 10, -1, -2], 2: [2, 5, 10, 100, -2, -5, -10], 3: [3, 4, 6, 25, 50, -3, -4, -25], 4: [6, 7, 8, 9, 11, 12, 15, -6, -7, -9, -11, -15] });
  const d = pick(steps), len = 6;
  const top = byGrade(grade, { 0: 20, 1: 100, 2: 500, 3: 1000, 4: 2000 });
  const start = d > 0 ? int(0, Math.max(1, Math.floor(top / 4))) : int(-d * (len - 1), Math.max(-d * (len - 1), top));
  return { seq: Array.from({ length: len }, (_, i) => start + i * d), rule: d > 0 ? `add ${d}` : `subtract ${-d}`, kind: 'add', d };
}
export const numberPatterns = [
  { id: 'missing', w: 3, make: ({ grade, level }) => {
    const p = patternSeq(grade, level), seq = p.seq;
    const miss = level === 1 ? seq.length - 1 : int(1, seq.length - 1);
    const ans = seq[miss];
    return { format: 'number', answer: ans, prompt: 'What number is missing from the pattern?', viz: { type: 'sequence', items: seq, missing: miss, rule: p.kind === 'add' ? p.d : null },
      hint: 'How does each number change to get the next one?',
      explain: `The rule is: ${p.rule}.\n${seq.map((v, i) => (i === miss ? `[${fmt(v)}]` : fmt(v))).join(', ')}\nSo the missing number is ${fmt(ans)}.`,
      praise: `Pattern detective! The rule is "${p.rule}".` };
  } },
  { id: 'rule', lv: [2, 3], g: [1, 5], make: ({ grade, level }) => {
    const p = patternSeq(grade, Math.min(level, 2)); if (p.kind !== 'add') return null;
    const d = p.d, good = d > 0 ? `Add ${d}` : `Subtract ${-d}`;
    const opts = [good, d > 0 ? `Subtract ${d}` : `Add ${-d}`, d > 0 ? `Add ${d + 1}` : `Subtract ${-d + 1}`, `Multiply by ${Math.abs(d) === 1 ? 2 : Math.abs(d)}`];
    return { format: 'mcq', ...mcqText(good, opts.slice(1)), prompt: `What is the rule for this pattern?\n${p.seq.slice(0, 5).map(fmt).join(', ')}, …`,
      viz: { type: 'sequence', items: p.seq.slice(0, 5), rule: d },
      hint: `Find the difference between ${fmt(p.seq[0])} and ${fmt(p.seq[1])}. Check it works for the next pair too.`,
      explain: `${fmt(p.seq[0])} → ${fmt(p.seq[1])} → ${fmt(p.seq[2])}: each step ${d > 0 ? 'goes up' : 'goes down'} by ${Math.abs(d)}.\nThe rule is "${good}".`, praise: 'You cracked the rule!' };
  } },
  { id: 'shapes', lv: [1, 2], g: [0, 1], make: () => {
    const pool = shuffle([['circle', '#FF7A59'], ['square', '#3BB3FF'], ['triangle', '#2ED9A3'], ['star', '#FFD93D'], ['heart', '#FF5FA2']]);
    const unit = pick([[0, 1], [0, 0, 1], [0, 1, 2], [0, 1, 1]]).map((i) => pool[i]);
    const len = unit.length * 2 + int(1, unit.length);
    const items = Array.from({ length: len + 1 }, (_, i) => unit[i % unit.length]);
    const ans = items[len];
    const name = (s) => `${colorName(s[1])} ${s[0]}`;
    const opts = [...new Map(pool.slice(0, 3).concat(unit).map((s) => [name(s), s])).values()];
    const choices = shuffle(opts.slice(0, 3).some((s) => name(s) === name(ans)) ? opts.slice(0, 3) : [ans, ...opts.filter((s) => name(s) !== name(ans)).slice(0, 2)]);
    return { format: 'mcq', choices: choices.map((s) => ({ label: name(s), value: name(s), shape: { kind: s[0], color: s[1] } })), answer: name(ans), layout: 'shapes',
      prompt: 'What comes next in the pattern?', vis: true, viz: { type: 'sequence', items: items.slice(0, len).map((s) => ({ shape: s[0], color: s[1] })).concat([{ shape: ans[0], color: ans[1] }]), missing: len },
      hint: 'Say the pattern out loud. Which part repeats?',
      explain: `The part that repeats is: ${unit.map(name).join(', ')}.\nAfter ${name(items[len - 1])} comes ${name(ans)}.`, praise: 'Pattern pro!' };
  } },
  { id: 'odd-one-out', lv: [3, 3], g: [2, 5], make: ({ grade }) => {
    const p = patternSeq(grade, 2); if (p.kind !== 'add') return null;
    const seq = p.seq.slice(0, 5), k = int(1, 3), bad = seq[k] + pick([1, -1, 2]) * (Math.abs(p.d) > 2 ? 1 : 1);
    if (seq.includes(bad)) return null;
    const shown = [...seq]; shown[k] = bad;
    return { format: 'mcq', choices: shown.map((v) => ({ label: fmt(v), value: String(v) })), answer: String(bad), layout: 'row',
      prompt: 'One number does not belong in this pattern. Which one?', viz: { type: 'sequence', items: shown, rule: null },
      hint: 'Look at the jumps between numbers. Which jump is different?',
      explain: `The rule should be "${p.rule}": ${seq.map(fmt).join(', ')}.\n${fmt(bad)} breaks the rule — it should be ${fmt(seq[k])}.`, praise: 'Great detective work!' };
  } },
];
export function colorName(hex) { return { '#FF7A59': 'orange', '#3BB3FF': 'blue', '#2ED9A3': 'green', '#FFD93D': 'yellow', '#FF5FA2': 'pink', '#7B4DFF': 'purple' }[hex] || 'coloured'; }

export const evenOdd = [
  { id: 'is-even', w: 2, make: ({ grade, level }) => {
    const top = byGrade(grade, { 1: 20, 2: 100, 3: 1000 }) * (level === 3 ? 10 : 1);
    const n = int(1, level === 1 ? Math.min(20, top) : top), even = n % 2 === 0;
    return { format: 'mcq', ...mcqFixed(['Even', 'Odd'], even ? 'Even' : 'Odd'), prompt: `Is ${fmt(n)} even or odd?`,
      viz: n <= 20 ? { type: 'pairs', n } : { type: 'numberline', min: Math.max(0, n - 6), max: Math.max(0, n - 6) + 12, points: [{ v: n }], evens: true },
      hint: n <= 20 ? 'Try to put the dots in pairs. Is one left over?' : 'Look only at the ones digit. Is it 0, 2, 4, 6 or 8?',
      explain: n <= 20 ? `${n} dots make ${Math.floor(n / 2)} pairs${even ? ' with none left over' : ' with 1 left over'}.\nSo ${n} is ${even ? 'even' : 'odd'}.` : `The ones digit of ${fmt(n)} is ${n % 10}. Numbers ending in 0, 2, 4, 6 or 8 are even.\nSo ${fmt(n)} is ${even ? 'even' : 'odd'}.`,
      praise: `Yes, ${fmt(n)} is ${even ? 'even' : 'odd'}!` };
  } },
  { id: 'tap', lv: [2, 3], make: ({ grade, level }) => {
    const top = byGrade(grade, { 1: 30, 2: 100, 3: 999 }) * (level === 3 ? 3 : 1);
    const nums = distinctInts(8, 1, top), want = chance(0.5) ? 0 : 1;
    if (!nums.some((v) => v % 2 === want) || nums.every((v) => v % 2 === want)) return null;
    const word = want === 0 ? 'even' : 'odd';
    return { format: 'tap', items: nums.map((v) => ({ label: fmt(v), value: String(v) })), answer: nums.filter((v) => v % 2 === want).map(String),
      prompt: `Tap all the ${word} numbers.`, viz: null,
      hint: `${cap(word)} numbers end in ${want === 0 ? '0, 2, 4, 6 or 8' : '1, 3, 5, 7 or 9'}.`,
      explain: `Check the ones digit of each number.\nThe ${word} numbers are: ${nums.filter((v) => v % 2 === want).map(fmt).join(', ')}.`, praise: `You found every ${word} number!` };
  } },
  { id: 'sum-parity', lv: [3, 3], make: ({ grade }) => {
    const top = byGrade(grade, { 1: 20, 2: 50, 3: 500 });
    const a = int(3, top), b = int(3, top), s = a + b, even = s % 2 === 0;
    const pe = (x) => (x % 2 ? 'odd' : 'even');
    return { format: 'mcq', ...mcqFixed(['Even', 'Odd'], even ? 'Even' : 'Odd'), prompt: `Without adding, is ${fmt(a)} + ${fmt(b)} even or odd?`,
      viz: { type: 'steps', lines: [`${fmt(a)} is ${pe(a)}, ${fmt(b)} is ${pe(b)}`, `${pe(a)} + ${pe(b)} = ${pe(s)}`, `Check: ${fmt(a)} + ${fmt(b)} = ${fmt(s)}`], start: 0 },
      hint: 'even + even = even, odd + odd = even, odd + even = odd.',
      explain: `${fmt(a)} is ${pe(a)} and ${fmt(b)} is ${pe(b)}.\n${cap(pe(a))} + ${pe(b)} always gives ${pe(s)}. (${fmt(a)} + ${fmt(b)} = ${fmt(s)})`, praise: 'Super reasoning!' };
  } },
  { id: 'next-even', lv: [2, 2], make: ({ grade }) => {
    const n = int(3, byGrade(grade, { 1: 30, 2: 100, 3: 500 })), want = pick(['even', 'odd']);
    let ans = n + 1; if ((ans % 2 === 0) !== (want === 'even')) ans++;
    return { format: 'number', answer: ans, prompt: `What is the next ${want} number after ${fmt(n)}?`,
      viz: { type: 'numberline', min: Math.max(0, n - 4), max: Math.max(0, n - 4) + 10, points: [{ v: n }], evens: true },
      hint: `${want === 'even' ? 'Even' : 'Odd'} numbers go every 2 steps on the number line.`,
      explain: `Count up from ${fmt(n)}: ${n + 1} is ${(n + 1) % 2 ? 'odd' : 'even'}${ans === n + 2 ? `, ${n + 2} is ${want}` : ''}.\nThe next ${want} number is ${fmt(ans)}.`, praise: 'Correct!' };
  } },
];

function roundTo(v, base) { return Math.round(v / base) * base; }
export const rounding = [
  { id: 'round', w: 3, make: ({ grade, level }) => {
    const base = grade === 3 ? [10, 10, 100][level - 1] : grade === 4 ? [10, 100, 1000][level - 1] : [100, 1000, pick([1000, 10000])][level - 1];
    const top = base * 100;
    let v; do { v = int(base, top - 1); } while (v % base === 0);
    if (chance(0.15)) v = Math.floor(v / base) * base + base / 2; // exactly halfway
    const lo = Math.floor(v / base) * base, hi = lo + base, ans = roundTo(v, base);
    const halfway = lo + base / 2;
    return { format: 'mcq', ...mcq(ans, [ans === hi ? lo : hi, roundTo(v, base * 10) === ans ? ans + base * 10 : roundTo(v, base * 10), roundTo(v, base / 10 >= 1 ? base / 10 : 1)]),
      prompt: `Round ${fmt(v)} to the nearest ${{ 10: 'ten', 100: 'hundred', 1000: 'thousand', 10000: 'ten thousand' }[base]}.`,
      viz: { type: 'numberline', min: lo, max: hi, step: base / 10, labelEvery: 5, points: [{ v, label: fmt(v) }], roundTo: base },
      hint: `${fmt(v)} is between ${fmt(lo)} and ${fmt(hi)}. Which one is it closer to? Halfway is ${fmt(halfway)}.`,
      explain: `${fmt(v)} is between ${fmt(lo)} and ${fmt(hi)}. Halfway is ${fmt(halfway)}.\n${v === halfway ? `${fmt(v)} is exactly halfway — we round up.` : v > halfway ? `${fmt(v)} is past halfway, so it rounds up.` : `${fmt(v)} is before halfway, so it rounds down.`}\n${fmt(v)} → ${fmt(ans)}.`,
      praise: `Yes! ${fmt(v)} rounds to ${fmt(ans)}.` };
  } },
  { id: 'which-rounds', lv: [3, 3], make: ({ grade }) => {
    const base = grade === 3 ? pick([10, 100]) : pick([100, 1000]);
    const target = base * int(2, 9), good = target - base / 2 + int(0, base - 1);
    const bad = [target - base / 2 - int(1, base / 2), target + base / 2 + int(0, base / 2 - 1), target + base + int(1, base / 2 - 1)];
    const word = { 10: 'ten', 100: 'hundred', 1000: 'thousand' }[base];
    return { format: 'mcq', ...mcq(good, bad), prompt: `Which number rounds to ${fmt(target)} when rounded to the nearest ${word}?`,
      viz: { type: 'numberline', min: target - base, max: target + base, step: base / 10, labelEvery: 5, points: [{ v: target, label: fmt(target) }], roundTo: base },
      hint: `Numbers from ${fmt(target - base / 2)} up to ${fmt(target + base / 2 - 1)} round to ${fmt(target)}.`,
      explain: `Numbers that round to ${fmt(target)} are from ${fmt(target - base / 2)} to ${fmt(target + base / 2 - 1)}.\n${fmt(good)} is in that range.`, praise: 'Expert rounding!' };
  } },
  { id: 'round-decimal', lv: [2, 3], g: [5, 5], make: ({ level }) => {
    const tenth = level === 3; const scale = tenth ? 100 : 10;
    let k; do { k = int(scale + 1, scale * 20 - 1); } while (k % 10 === 0);
    const v = k / scale, base = tenth ? 0.1 : 1, ans = fix(Math.round(v / base) * base);
    const lo = fix(Math.floor(v / base) * base), hi = fix(lo + base);
    return { format: 'number', answer: ans, prompt: `Round ${fmt(v)} to the nearest ${tenth ? 'tenth' : 'whole number'}.`,
      viz: { type: 'numberline', min: lo, max: hi, step: fix(base / 10), labelEvery: 5, points: [{ v, label: fmt(v) }], roundTo: base, decimals: tenth ? 2 : 1 },
      hint: `Is ${fmt(v)} closer to ${fmt(lo)} or ${fmt(hi)}? Look at the next digit: 5 or more rounds up.`,
      explain: `${fmt(v)} is between ${fmt(lo)} and ${fmt(hi)}.\nThe digit after the ${tenth ? 'tenths' : 'ones'} place is ${String(k).slice(-1)}, which is ${+String(k).slice(-1) >= 5 ? '5 or more → round up' : 'less than 5 → round down'}.\n${fmt(v)} → ${fmt(ans)}.`, praise: 'Nicely rounded!' };
  } },
];

export const estimation = [
  { id: 'sum', w: 2, make: ({ grade, level }) => {
    const base = grade <= 2 ? 10 : grade === 3 ? pick([10, 100]) : pick([100, 1000]);
    const digits = base * 10;
    const sub = level >= 2 && chance(0.5);
    let a = int(base * 1.2, digits * 0.9), b = int(base * 1.2, digits * 0.9);
    if (sub && b > a) [a, b] = [b, a];
    if (a % base === 0) a += int(1, base / 2 - 1 || 1); if (b % base === 0) b += int(1, base / 2 - 1 || 1);
    const ra = roundTo(a, base), rb = roundTo(b, base), est = sub ? ra - rb : ra + rb;
    if (sub && est <= 0) return null;
    const op = sub ? '−' : '+';
    const word = base === 10 ? 'ten' : base === 100 ? 'hundred' : 'thousand';
    return { format: 'mcq', ...mcq(est, [est + base, est - base, est + 2 * base]), prompt: `Estimate ${fmt(a)} ${op} ${fmt(b)} by rounding each number to the nearest ${word}.`,
      viz: { type: 'steps', lines: [`${fmt(a)} → ${fmt(ra)}`, `${fmt(b)} → ${fmt(rb)}`, `${fmt(ra)} ${op} ${fmt(rb)} = ${fmt(est)}`], start: 0 },
      hint: `First round ${fmt(a)} to the nearest ${word}.`,
      explain: `${fmt(a)} rounds to ${fmt(ra)} and ${fmt(b)} rounds to ${fmt(rb)}.\n${fmt(ra)} ${op} ${fmt(rb)} = ${fmt(est)}.\nThe exact answer (${fmt(sub ? a - b : a + b)}) is close to ${fmt(est)}.`, praise: 'Great estimate!' };
  } },
  { id: 'product', lv: [2, 3], g: [4, 6], make: () => {
    let a = int(12, 98), b = int(12, 98); if (a % 10 === 0) a++; if (b % 10 === 0) b++;
    const ra = roundTo(a, 10), rb = roundTo(b, 10), est = ra * rb;
    return { format: 'mcq', ...mcq(est, [est * 10, est / 10, (ra + 10) * rb]), prompt: `Estimate ${a} × ${b} by rounding each number to the nearest ten.`,
      viz: { type: 'steps', lines: [`${a} → ${ra}`, `${b} → ${rb}`, `${ra} × ${rb} = ${fmt(est)}`], start: 0 },
      hint: `Round both numbers, then multiply. ${ra / 10} × ${rb / 10} = ${ra * rb / 100}, then add two zeros.`,
      explain: `${a} ≈ ${ra} and ${b} ≈ ${rb}.\n${ra} × ${rb}: ${ra / 10} × ${rb / 10} = ${(ra / 10) * (rb / 10)}, then add the two zeros → ${fmt(est)}.`, praise: 'Smart estimating!' };
  } },
  { id: 'reasonable', lv: [3, 3], make: ({ grade }) => {
    const base = grade <= 3 ? 100 : 1000;
    const a = int(base * 1.1, base * 8.8), b = int(base * 1.1, base * 8.8);
    const real = a + b, ok = chance(0.5), shown = ok ? real : real + pick([-1, 1]) * base;
    const est = roundTo(a, base) + roundTo(b, base);
    const [name] = sample(['Riya', 'Kabir', 'Meera', 'Arjun'], 1);
    return { format: 'mcq', ...mcqFixed(['Reasonable', 'Not reasonable'], ok ? 'Reasonable' : 'Not reasonable'),
      prompt: `${name} says ${fmt(a)} + ${fmt(b)} = ${fmt(shown)}.\nUse estimation: is this answer reasonable?`,
      viz: { type: 'steps', lines: [`${fmt(a)} ≈ ${fmt(roundTo(a, base))}`, `${fmt(b)} ≈ ${fmt(roundTo(b, base))}`, `Estimate ≈ ${fmt(est)}`], start: 0 },
      hint: `Round both numbers to the nearest ${base === 100 ? 'hundred' : 'thousand'} and add.`,
      explain: `Estimate: ${fmt(roundTo(a, base))} + ${fmt(roundTo(b, base))} = ${fmt(est)}.\n${fmt(shown)} is ${ok ? 'close to' : 'far from'} ${fmt(est)}, so it is ${ok ? 'reasonable' : 'not reasonable'}. (Exact: ${fmt(real)})`, praise: 'Estimation saves the day!' };
  } },
];

function pvNumber(grade) {
  const n = byGrade(grade, { 1: 2, 2: 3, 3: 4, 4: 6, 5: 7 });
  const ds = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 0]).slice(0, n);
  if (ds[0] === 0) [ds[0], ds[1]] = [ds[1], ds[0]];
  return Number(ds.join(''));
}
export const placeValue = [
  { id: 'digit-value', w: 2, make: ({ grade }) => {
    const v = pvNumber(grade), s = String(v), i = int(0, s.length - 1), d = +s[i], p = s.length - 1 - i;
    if (d === 0) return null;
    const val = d * 10 ** p, opts = [0, 1, 2, 3, 4, 5].filter((k) => k < Math.max(s.length, 4) && k !== p).slice(0, 3).map((k) => d * 10 ** k);
    return { format: 'mcq', ...mcq(val, opts), prompt: `What is the value of the digit ${d} in ${fmt(v)}?`,
      viz: { type: 'placevalue', value: v, cols: s.length, mode: s.length > 4 ? 'chart' : 'blocks', highlight: p, hideUntilDemo: s.length > 4 ? false : true },
      hint: `Which place is the ${d} in? Say the place name, then think how much it is worth.`,
      explain: `In ${fmt(v)}, the ${d} is in the ${PLACES[p]} place.\nSo it is worth ${d} × ${fmt(10 ** p)} = ${fmt(val)}.`, praise: `Yes! The ${d} is worth ${fmt(val)}.` };
  } },
  { id: 'which-digit', lv: [1, 2], make: ({ grade }) => {
    const v = pvNumber(grade), s = String(v), p = int(0, s.length - 1), d = +s[s.length - 1 - p];
    return { format: 'mcq', choices: [...new Set(s.split(''))].map((c) => ({ label: c, value: c })), answer: String(d), layout: 'row',
      prompt: `In ${fmt(v)}, which digit is in the ${PLACES[p]} place?`,
      viz: { type: 'placevalue', value: v, cols: s.length, mode: 'chart', highlight: p, hideUntilDemo: true },
      hint: 'Start from the right: ones, tens, hundreds, thousands…',
      explain: `From the right the places are ${PLACES.slice(0, s.length).join(', ')}.\nThe ${PLACES[p]} digit of ${fmt(v)} is ${d}.`, praise: 'Place value pro!' };
  } },
  { id: 'from-blocks', lv: [1, 2], g: [1, 3], make: ({ grade }) => {
    const cols = byGrade(grade, { 1: 2, 2: 3, 3: 4 }), v = int(10 ** (cols - 1), 10 ** cols - 1);
    return { format: 'number', answer: v, prompt: 'What number do the blocks show?', vis: true,
      viz: { type: 'placevalue', value: v, cols, mode: 'blocks' },
      hint: 'Count each kind of block. Rods are tens, flats are hundreds, big cubes are thousands.',
      explain: String(v).split('').map((c, i, a) => `${c} ${PLACES[a.length - 1 - i]}`).join(', ') + `\n= ${fmt(v)}`, praise: `Yes! The blocks show ${fmt(v)}.` };
  } },
  { id: 'build', lv: [2, 3], g: [1, 3], make: ({ grade }) => {
    const cols = byGrade(grade, { 1: 2, 2: 3, 3: 4 }), v = int(10 ** (cols - 1), 10 ** cols - 1);
    return { format: 'viz', prompt: `Build the number ${fmt(v)} with place value blocks.`, sub: 'Use + and − on each column, then press Check.',
      viz: { type: 'placevalue', value: 0, cols, mode: 'blocks' }, solution: v, check: (x) => x === v, answerText: fmt(v),
      hint: `${fmt(v)} has ${String(v).split('').map((c, i, a) => `${c} ${PLACES[a.length - 1 - i]}`).join(', ')}.`,
      explain: String(v).split('').map((c, i, a) => `${c} ${PLACES[a.length - 1 - i]}`).join(' + ') + ` = ${fmt(v)}`, praise: 'Master builder!' };
  } },
  { id: 'expanded', lv: [2, 3], make: ({ grade }) => {
    let v = pvNumber(grade); const s = String(v);
    if (s.length >= 3 && chance(0.5)) { const a = s.split(''); a[int(1, a.length - 2)] = '0'; v = Number(a.join('')); }
    const parts = (num, shift = 0) => String(num).split('').map((c, i, a) => (+c ? fmt(+c * 10 ** Math.max(0, a.length - 1 - i + shift)) : null)).filter(Boolean).join(' + ');
    const good = parts(v);
    const ds = String(v).split('');
    const nz = ds.map((c, i) => [c, i]).filter(([c]) => +c);
    const wrong1 = nz.map(([c, i], k) => fmt(+c * 10 ** Math.max(0, ds.length - 1 - i - (k === nz.length - 1 ? 0 : 1)))).join(' + ');
    const wrong2 = nz.map(([c, i], k) => fmt(+c * 10 ** (ds.length - 1 - i + (k === nz.length - 1 ? 1 : 0)))).join(' + ');
    const wrong3 = ds.map((c, i) => fmt(+c * 10 ** (ds.length - 1 - i))).join(' + ');
    const wrong4 = parts(v, -1);
    const opts = [wrong1, wrong2, wrong3, wrong4].filter((w) => w !== good);
    if (opts.length < 2) return null;
    return { format: 'mcq', ...mcqText(good, opts), layout: 'list', prompt: `Which shows ${fmt(v)} in expanded form?`,
      viz: { type: 'placevalue', value: v, cols: String(v).length, mode: String(v).length > 4 ? 'chart' : 'blocks', hideUntilDemo: true },
      hint: 'Expanded form adds up the value of each digit.',
      explain: `Each digit is worth digit × place value:\n${fmt(v)} = ${good}`, praise: 'Expanded like an expert!' };
  } },
  { id: 'regroup', lv: [3, 3], g: [1, 3], make: ({ grade }) => {
    const big = grade >= 2 && chance(0.6);
    const t = big ? int(11, 19) : int(1, 4), o = big ? int(0, 9) : int(11, 18);
    const v = t * 10 + o;
    return { format: 'number', answer: v, prompt: `${t} tens and ${o} ones make what number?`,
      viz: { type: 'placevalue', counts: [o, t, 0], cols: 3, mode: 'blocks', regroup: true },
      hint: big ? '10 tens make 1 hundred.' : '10 ones make 1 ten.',
      explain: big ? `${t} tens = ${t * 10}. (10 tens regroup into 1 hundred.)\n${t * 10} + ${o} = ${v}.` : `${o} ones = 1 ten and ${o - 10} ones.\nSo we have ${t + 1} tens and ${o - 10} ones = ${v}.`, praise: 'Regrouping champion!' };
  } },
  { id: 'ten-more', lv: [2, 3], make: ({ grade, level }) => {
    const v = pvNumber(Math.max(grade, 2)), step = pick(level === 3 ? [100, 1000] : [10, 100]), more = chance(0.5);
    const ans = more ? v + step : v - step; if (ans < 0) return null;
    return { format: 'number', answer: ans, prompt: `What is ${fmt(step)} ${more ? 'more' : 'less'} than ${fmt(v)}?`,
      viz: { type: 'placevalue', value: v, cols: String(Math.max(v, ans)).length, mode: 'chart', highlight: String(step).length - 1 },
      hint: `Only the ${PLACES[String(step).length - 1]} digit changes (unless it needs to regroup).`,
      explain: `${fmt(step)} ${more ? 'more' : 'less'} changes the ${PLACES[String(step).length - 1]} digit by 1.\n${fmt(v)} ${more ? '+' : '−'} ${fmt(step)} = ${fmt(ans)}.`, praise: 'Correct!' };
  } },
];

export default {
  counting, 'comparing-numbers': comparingNumbers, 'ordering-numbers': orderingNumbers, 'number-patterns': numberPatterns,
  'even-odd': evenOdd, rounding, estimation, 'place-value': placeValue,
};
