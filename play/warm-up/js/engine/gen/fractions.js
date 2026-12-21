// Fractions, decimals, percent and ratio generators
import { int, pick, chance, shuffle, sample, fmt, mcq, mcqText, mcqFixed, cmp, symbolWord, byGrade, gcd, lcm, simplify, fr, frSimple, mixed, fix, NAMES, words, money } from './util.js';

const STYLE = () => pick(['pizza', 'bar']);
const fstr = (n, d) => `${n}/${d}`;
const unitName = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 8: 'eighth', 10: 'tenth', 12: 'twelfth' };
const frac = (n, d, extra = {}) => ({ format: 'fraction', answer: { n, d }, ...extra });
const fChoices = (list, correct) => {
  const seen = new Set(); const out = [];
  for (const [n, d] of [correct, ...list]) { const k = fstr(n, d); if (d > 0 && n >= 0 && !seen.has(k)) { seen.add(k); out.push({ label: fr(n, d), value: k }); } if (out.length >= 4) break; }
  return { choices: shuffle(out), answer: fstr(...correct) };
};

export const understanding = [
  { id: 'identify', w: 3, make: ({ grade, level }) => {
    const ds = byGrade(grade, { 1: [2, 4], 2: [2, 3, 4], 3: [2, 3, 4, 6, 8], 4: [3, 4, 5, 6, 8, 10, 12] });
    const d = pick(ds), n = int(1, d - 1), style = STYLE();
    const obj = style === 'pizza' ? 'pizza' : 'chocolate bar';
    const base = { prompt: `What fraction of the ${obj} is shaded?`, vis: true, viz: { type: 'fraction', models: [{ parts: d, shaded: n, style }] },
      hint: 'Count the shaded parts (top number), then count all the equal parts (bottom number).',
      explain: `The ${obj} has ${d} equal parts. ${n} ${n === 1 ? 'is' : 'are'} shaded.\nShaded parts over total parts = ${fr(n, d)}.`, praise: `Yes! ${fr(n, d)} is shaded.` };
    if (grade <= 2 || level === 1) return { ...base, format: 'mcq', ...fChoices([[d, n], [d - n, d], [n, d + 1], [n + 1, d]], [n, d]) };
    return { ...base, ...frac(n, d) };
  } },
  { id: 'shade', lv: [2, 3], make: ({ grade }) => {
    const ds = byGrade(grade, { 1: [2, 4], 2: [3, 4, 6], 3: [4, 6, 8], 4: [5, 6, 8, 10, 12] });
    const d = pick(ds), n = int(1, d - 1), style = STYLE();
    return { format: 'viz', prompt: `Shade ${fr(n, d)} of the ${style === 'pizza' ? 'pizza' : 'chocolate bar'}.`, sub: 'Tap the parts to shade them, then press Check.',
      viz: { type: 'fraction', models: [{ parts: d, shaded: 0, style }] }, solution: { n, d }, check: (v) => v.n === n, answerText: `${n} of ${d} parts shaded`,
      hint: `The bottom number (${d}) tells how many equal parts. The top number tells how many to shade: ${n}.`,
      explain: `${fr(n, d)} means ${n} out of ${d} equal parts.\nShade exactly ${n} part${n > 1 ? 's' : ''}.`, praise: `Perfect! That shows ${fr(n, d)}.` };
  } },
  { id: 'name-part', lv: [1, 1], g: [1, 2], make: ({ grade }) => {
    const d = pick(grade === 1 ? [2, 4] : [2, 3, 4]), opts = ['one half', 'one third', 'one quarter', 'one fifth'];
    const good = `one ${unitName[d]}`;
    return { format: 'mcq', ...mcqText(good, opts.filter((o) => o !== good)), prompt: `A pizza is cut into ${d} equal slices. What is one slice called?`,
      viz: { type: 'fraction', models: [{ parts: d, shaded: 1, style: 'pizza' }] }, hint: `${d} equal parts → each part is one ${d === 2 ? 'half' : d === 3 ? 'third' : 'quarter or fourth'}.`,
      explain: `When something is cut into ${d} equal parts, each part is one ${unitName[d]}: ${fr(1, d)}.`, praise: `Yes! One slice is ${fr(1, d)}.` };
  } },
  { id: 'of-set', lv: [3, 3], g: [2, 4], make: () => {
    const d = int(4, 10), n = int(1, d - 1);
    return { ...frac(n, d), prompt: 'What fraction of the balls are orange?', vis: true,
      viz: { type: 'objects', groups: [{ count: n, icon: 'ball', color: '#FF7A59' }, { count: d - n, icon: 'ball', color: '#3BB3FF' }], inline: true },
      hint: 'Count the orange balls for the top number and ALL the balls for the bottom number.', explain: `${n} of the ${d} balls are orange.\nSo ${fr(n, d)} of the balls are orange.`, praise: 'Fraction of a set — nailed it!' };
  } },
  { id: 'unit-compare', lv: [2, 2], make: ({ grade }) => {
    const [a, b] = sample(byGrade(grade, { 1: [2, 4], 2: [2, 3, 4, 6], 3: [2, 3, 4, 5, 6, 8], 4: [3, 4, 5, 6, 8, 10, 12] }), 2);
    const big = Math.min(a, b);
    return { format: 'mcq', choices: [{ label: fr(1, a), value: fstr(1, a) }, { label: fr(1, b), value: fstr(1, b) }], answer: fstr(1, big), layout: 'row',
      prompt: `Which is bigger: ${fr(1, a)} or ${fr(1, b)}?`, viz: { type: 'fraction', models: [{ parts: a, shaded: 1, style: 'bar' }, { parts: b, shaded: 1, style: 'bar' }], hideUntilDemo: true },
      hint: 'Would you rather share a chocolate bar with fewer friends or more friends?', explain: `Cutting into fewer parts makes each part bigger.\n${big} parts is fewer than ${Math.max(a, b)} parts, so ${fr(1, big)} > ${fr(1, Math.max(a, b))}.`, praise: 'Fewer parts, bigger pieces!' };
  } },
  { id: 'on-line', lv: [3, 3], g: [3, 4], make: () => {
    const d = pick([2, 3, 4, 5, 6, 8]), n = int(1, d - 1);
    return { ...frac(n, d), prompt: 'What fraction is marked on the number line?', vis: true,
      viz: { type: 'numberline', min: 0, max: 1, step: 1 / d, fracDen: d, labelOnly: [0, 1], marker: n / d, char: 'chef' },
      hint: 'Count how many equal jumps there are from 0 to 1. That is the bottom number.', explain: `From 0 to 1 is split into ${d} equal parts.\nThe marker is ${n} part${n > 1 ? 's' : ''} from 0, so it is at ${fr(n, d)}.`, praise: 'Number line navigator!' };
  } },
];

const BASES = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 8], [5, 8]];
export const equivalent = [
  { id: 'missing', w: 3, make: ({ grade, level }) => {
    const [a, b] = pick(BASES.filter(([, d]) => d <= (grade <= 3 ? 4 : 8))), m = int(2, level === 1 ? 3 : 5);
    const topMissing = chance(0.6), ans = topMissing ? a * m : b * m;
    const right = topMissing ? `[[f:?/${b * m}]]` : `[[f:${a * m}/?]]`;
    return { format: 'number', answer: ans, prompt: `${fr(a, b)} = ${right}\nWhat is the missing number?`,
      viz: { type: 'fraction', models: [{ parts: b, shaded: a, style: 'bar' }, { parts: b * m, shaded: a * m, style: 'bar' }], hideSecond: true },
      hint: topMissing ? `The bottom went from ${b} to ${b * m}. What was it multiplied by? Do the same to the top.` : `The top went from ${a} to ${a * m}. Multiply the bottom by the same number.`,
      explain: `${topMissing ? `${b} × ${m} = ${b * m}` : `${a} × ${m} = ${a * m}`}, so multiply top and bottom by ${m}.\n${fr(a, b)} = ${fr(a * m, b * m)}. The pieces are smaller, but the shaded amount is the same.`, praise: 'Equivalent fraction found!' };
  } },
  { id: 'which', lv: [2, 3], make: ({ grade }) => {
    const [a, b] = pick(BASES.filter(([, d]) => d <= (grade <= 3 ? 4 : 6))), m = int(2, 4);
    return { format: 'mcq', ...fChoices([[a + m, b + m], [a * m, b], [b * m, a * m], [a * m, b * m + 1]], [a * m, b * m]), prompt: `Which fraction is equivalent to ${fr(a, b)}?`,
      viz: { type: 'fraction', models: [{ parts: b, shaded: a, style: 'bar' }, { parts: b * m, shaded: a * m, style: 'bar' }], hideSecond: true },
      hint: 'Equivalent fractions multiply the top AND bottom by the same number.', explain: `${fr(a, b)} = ${fr(a, b)} × ${fr(m, m)} = ${fr(a * m, b * m)}.\nAdding the same number to top and bottom does NOT work.`, praise: 'Same amount, different name!' };
  } },
  { id: 'simplify', lv: [2, 3], g: [4, 6], make: () => {
    const [a, b] = pick(BASES), m = int(2, 6);
    return { ...frac(a, b, { simplest: true }), prompt: `Write ${fr(a * m, b * m)} in simplest form.`,
      viz: { type: 'fraction', models: [{ parts: b * m, shaded: a * m, style: 'bar' }, { parts: b, shaded: a, style: 'bar' }], hideSecond: true },
      hint: `Find a number that divides both ${a * m} and ${b * m}. The biggest one is ${m}.`, explain: `The greatest common factor of ${a * m} and ${b * m} is ${m}.\n${a * m} ÷ ${m} = ${a}, ${b * m} ÷ ${m} = ${b}.\nSimplest form: ${fr(a, b)}.`, praise: 'Simplified like a pro!' };
  } },
  { id: 'match', lv: [2, 2], make: () => {
    const picks = sample(BASES.filter(([, d]) => d <= 6), 4);
    const pairs = picks.map(([a, b]) => { const m = int(2, 4); return { l: { label: fr(a, b), value: fstr(a, b) }, r: { label: fr(a * m, b * m), value: fstr(a, b) } }; });
    return { format: 'match', pairs, prompt: 'Match each fraction to an equivalent fraction.', viz: null, hint: 'Simplify the fractions on the right to see which one they equal.', explain: pairs.map((p) => `${p.l.label} = ${p.r.label}`).join('\n'), praise: 'Matching master!' };
  } },
  { id: 'yes-no', lv: [1, 1], make: () => {
    const [a, b] = pick(BASES.filter(([, d]) => d <= 6)), m = int(2, 3), eq = chance(0.5);
    const [c, d] = eq ? [a * m, b * m] : [a * m + 1, b * m];
    if (!eq && gcd(c, d) > 1 && c / d === a / b) return null;
    return { format: 'mcq', ...mcqFixed(['Yes', 'No'], eq ? 'Yes' : 'No'), prompt: `Are ${fr(a, b)} and ${fr(c, d)} equivalent?`,
      viz: { type: 'fraction', models: [{ parts: b, shaded: a, style: 'bar' }, { parts: d, shaded: c, style: 'bar' }] },
      hint: 'Compare the shaded lengths of the two bars.', explain: eq ? `${fr(a, b)} × ${fr(m, m)} = ${fr(c, d)}, so yes — the bars are shaded the same amount.` : `${fr(a, b)} = ${fr(a * m, b * m)}, not ${fr(c, d)}. The shaded amounts are different.`, praise: 'Great comparing!' };
  } },
];

const fval = ([n, d]) => n / d;
export const comparing = [
  { id: 'same-den', lv: [1, 2], make: ({ grade }) => {
    const d = pick(grade <= 3 ? [4, 5, 6, 8] : [6, 8, 9, 10, 12]); const [a, b] = sample(Array.from({ length: d - 1 }, (_, i) => i + 1), 2);
    const s = cmp(a, b);
    return { format: 'mcq', ...mcqFixed(['<', '=', '>'], s), layout: 'symbols', prompt: `Which symbol makes this true?\n${fr(a, d)} [[box]] ${fr(b, d)}`,
      viz: { type: 'fraction', models: [{ parts: d, shaded: a, style: 'bar' }, { parts: d, shaded: b, style: 'bar' }] }, hint: 'The parts are the same size. Who has more parts?',
      explain: `Both are cut into ${d} equal parts, so compare the tops: ${a} ${s} ${b}.\n${fr(a, d)} ${s} ${fr(b, d)}.`, praise: 'Correct!' };
  } },
  { id: 'same-num', lv: [2, 2], make: () => {
    const n = int(1, 3); const [d1, d2] = sample([4, 5, 6, 7, 8, 9, 10].filter((d) => d > n), 2);
    const s = cmp(n / d1, n / d2);
    return { format: 'mcq', ...mcqFixed(['<', '=', '>'], s), layout: 'symbols', prompt: `Which symbol makes this true?\n${fr(n, d1)} [[box]] ${fr(n, d2)}`,
      viz: { type: 'fraction', models: [{ parts: d1, shaded: n, style: 'bar' }, { parts: d2, shaded: n, style: 'bar' }] }, hint: 'Same number of pieces. Which pieces are bigger?',
      explain: `Both have ${n} piece${n > 1 ? 's' : ''}. Fewer parts in the whole means bigger pieces.\n${fr(n, d1)} ${s} ${fr(n, d2)}.`, praise: 'Smart thinking about piece size!' };
  } },
  { id: 'unlike', lv: [2, 3], g: [4, 6], make: () => {
    const [p, q] = sample(BASES, 2); const L = lcm(p[1], q[1]); const s = cmp(fval(p), fval(q));
    return { format: 'mcq', ...mcqFixed(['<', '=', '>'], s), layout: 'symbols', prompt: `Which symbol makes this true?\n${fr(...p)} [[box]] ${fr(...q)}`,
      viz: { type: 'fraction', models: [{ parts: p[1], shaded: p[0], style: 'bar' }, { parts: q[1], shaded: q[0], style: 'bar' }] }, hint: `Write both with denominator ${L}.`,
      explain: `Use a common denominator ${L}:\n${fr(...p)} = ${fr(p[0] * L / p[1], L)} and ${fr(...q)} = ${fr(q[0] * L / q[1], L)}.\n${p[0] * L / p[1]} ${s} ${q[0] * L / q[1]}, so ${fr(...p)} ${s} ${fr(...q)}.`, praise: 'Common denominators for the win!' };
  } },
  { id: 'half', lv: [3, 3], make: () => {
    const big = pick(BASES.filter((f) => fval(f) > 0.5)); const small = sample(BASES.filter((f) => fval(f) < 0.5), 3);
    const choices = shuffle([big, ...small]).map((f) => ({ label: fr(...f), value: fstr(...f) }));
    return { format: 'mcq', choices, answer: fstr(...big), layout: 'row', prompt: `Which fraction is greater than ${fr(1, 2)}?`,
      viz: { type: 'fraction', models: [{ parts: big[1], shaded: big[0], style: 'bar' }, { parts: 2, shaded: 1, style: 'bar' }], hideUntilDemo: true },
      hint: 'A fraction is more than a half if its top number is more than half of its bottom number.', explain: `Half of ${big[1]} is ${fmt(big[1] / 2)}. ${big[0]} > ${fmt(big[1] / 2)}, so ${fr(...big)} > ${fr(1, 2)}.\nThe others have tops smaller than half their bottoms.`, praise: 'Benchmark brilliance!' };
  } },
  { id: 'order', lv: [3, 3], g: [4, 6], make: () => {
    const fs = []; const vals = new Set();
    for (const f of shuffle(BASES)) { const v = fval(f).toFixed(6); if (!vals.has(v)) { vals.add(v); fs.push(f); } if (fs.length === 4) break; }
    const sorted = [...fs].sort((a, b) => fval(a) - fval(b));
    return { format: 'order', items: shuffle(fs).map((f) => ({ label: fr(...f), value: fstr(...f) })), answer: sorted.map((f) => fstr(...f)), dir: ['least', 'greatest'],
      prompt: 'Put these fractions in order from least to greatest.', viz: { type: 'fraction', models: sorted.map((f) => ({ parts: f[1], shaded: f[0], style: 'strip' })), hideUntilDemo: true },
      hint: 'Compare each to 0, ½ and 1 first. Or turn them into decimals.', explain: sorted.map((f) => `${fr(...f)} ≈ ${fval(f).toFixed(2)}`).join('\n') + `\nSo: ${sorted.map((f) => fr(...f)).join(' < ')}`, praise: 'Fraction order expert!' };
  } },
];

function story(p, q, op, res) {
  const L = lcm(p[1], q[1]);
  const frames = [{ models: [{ parts: p[1], shaded: p[0], style: 'bar' }, { parts: q[1], shaded: q[0], style: 'bar', color: '#FF7A59' }], caption: `${fr(...p)} ${op} ${fr(...q)}` }];
  if (p[1] !== q[1]) frames.push({ models: [{ parts: L, shaded: p[0] * L / p[1], style: 'bar' }, { parts: L, shaded: q[0] * L / q[1], style: 'bar', color: '#FF7A59' }], caption: `Cut into ${L}ths: ${fr(p[0] * L / p[1], L)} ${op} ${fr(q[0] * L / q[1], L)}` });
  const rn = op === '+' ? p[0] * L / p[1] + q[0] * L / q[1] : p[0] * L / p[1] - q[0] * L / q[1];
  const wholes = Math.max(1, Math.ceil(rn / L));
  frames.push({ models: Array.from({ length: wholes }, (_, i) => ({ parts: L, shaded: Math.max(0, Math.min(L, rn - i * L)), style: 'bar', color: '#2ED9A3' })), caption: `= ${fr(rn, L)}${gcd(rn, L) > 1 ? ' = ' + frSimple(rn, L) : ''}` });
  return frames;
}
function fracOp(p, q, op) { const L = lcm(p[1], q[1]); const n = op === '+' ? p[0] * L / p[1] + q[0] * L / q[1] : p[0] * L / p[1] - q[0] * L / q[1]; return [n, L]; }
export const addSub = [
  { id: 'same-den', w: 2, make: ({ grade, level }) => {
    const d = pick([5, 6, 7, 8, 9, 10, 12]), sub = level > 1 && chance(0.5);
    let a = int(1, d - 1), b = int(1, d - 1);
    if (sub && b > a) [a, b] = [b, a];
    if (sub && a === b) return null;
    if (!sub && grade === 4 && a + b > d) b = d - a; if (b < 1) return null;
    const n = sub ? a - b : a + b; if (n % d === 0) return null;
    const op = sub ? '−' : '+';
    return { ...frac(n, d), prompt: `What is ${fr(a, d)} ${op} ${fr(b, d)}?`, viz: { type: 'fraction', story: story([a, d], [b, d], op) },
      hint: `The denominators match, so ${sub ? 'subtract' : 'add'} the numerators and keep ${d} on the bottom.`,
      explain: `Same-size pieces (${d}ths), so just ${sub ? 'subtract' : 'add'} the tops: ${a} ${op} ${b} = ${n}.\n${fr(a, d)} ${op} ${fr(b, d)} = ${fr(n, d)}${gcd(n, d) > 1 ? ` = ${frSimple(n, d)}` : ''}.`, praise: `Yes! The answer is ${frSimple(n, d)}.` };
  } },
  { id: 'related', lv: [2, 3], g: [5, 7], make: () => {
    const [d1, d2] = pick([[2, 4], [2, 6], [3, 6], [2, 8], [4, 8], [5, 10], [3, 9], [4, 12], [3, 12]]);
    const p = [int(1, d1 - 1), d1], q = [int(1, d2 - 1), d2];
    const sub = chance(0.4) && fval(p) > fval(q); const op = sub ? '−' : '+';
    const [n, L] = fracOp(p, q, op); if (n <= 0 || n % L === 0) return null;
    return { ...frac(n, L), prompt: `What is ${fr(...p)} ${op} ${fr(...q)}?`, viz: { type: 'fraction', story: story(p, q, op) },
      hint: `Change ${fr(...p)} into ${d2}ths first.`, explain: `${fr(...p)} = ${fr(p[0] * d2 / d1, d2)}.\n${fr(p[0] * d2 / d1, d2)} ${op} ${fr(...q)} = ${fr(n, L)}${gcd(n, L) > 1 ? ` = ${frSimple(n, L)}` : ''}.`, praise: 'Common denominator champion!' };
  } },
  { id: 'unlike', lv: [3, 3], g: [6, 7], make: () => {
    const [d1, d2] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [6, 8], [3, 8], [5, 6]]);
    const p = [int(1, d1 - 1), d1], q = [int(1, d2 - 1), d2];
    const sub = chance(0.4) && fval(p) > fval(q); const op = sub ? '−' : '+';
    const [n, L] = fracOp(p, q, op); if (n <= 0 || n % L === 0) return null;
    return { ...frac(n, L), prompt: `What is ${fr(...p)} ${op} ${fr(...q)}?`, viz: { type: 'fraction', story: story(p, q, op) },
      hint: `Find a common denominator: ${L} works for both ${d1} and ${d2}.`,
      explain: `Common denominator: ${L}.\n${fr(...p)} = ${fr(p[0] * L / d1, L)}, ${fr(...q)} = ${fr(q[0] * L / d2, L)}.\n${p[0] * L / d1} ${op} ${q[0] * L / d2} = ${n}, so the answer is ${fr(n, L)}${gcd(n, L) > 1 ? ` = ${frSimple(n, L)}` : ''}.`, praise: 'Brilliant fraction work!' };
  } },
  { id: 'mixed', lv: [3, 3], g: [6, 7], make: () => {
    const d = pick([3, 4, 5, 6, 8]), w1 = int(1, 4), w2 = int(1, 3), a = int(1, d - 1), b = int(1, d - 1);
    const total = (w1 * d + a) + (w2 * d + b), W = Math.floor(total / d), R = total % d;
    if (R === 0) return null;
    const show = (w, n) => (n ? mixed(w, n, d) : String(w));
    const good = show(W, R);
    return { format: 'mcq', ...mcqText(good, [show(w1 + w2, (a + b) % d || 1), `${w1 + w2} ${fr(a + b, d + d)}`, show(W + 1, R), show(W, (R + 1) % d || 1)]), layout: 'row',
      prompt: `What is ${mixed(w1, a, d)} + ${mixed(w2, b, d)}?`, viz: { type: 'fraction', story: [{ models: [{ parts: d, shaded: a, style: 'pizza' }, { parts: d, shaded: b, style: 'pizza', color: '#FF7A59' }], caption: `Wholes: ${w1} + ${w2} = ${w1 + w2}. Parts: ${fr(a, d)} + ${fr(b, d)} = ${fr(a + b, d)}` }, { models: [{ parts: d, shaded: d, style: 'pizza', color: '#2ED9A3' }, ...(a + b > d ? [{ parts: d, shaded: a + b - d, style: 'pizza', color: '#2ED9A3' }] : [])], caption: `= ${good}` }] },
      hint: 'Add the whole numbers, then add the fractions. If the fraction is more than 1, carry a whole.',
      explain: `Wholes: ${w1} + ${w2} = ${w1 + w2}.\nFractions: ${fr(a, d)} + ${fr(b, d)} = ${fr(a + b, d)}${a + b >= d ? ` = 1 ${fr(a + b - d, d)}, so carry 1 whole` : ''}.\nTotal: ${good}.`, praise: 'Mixed number master!' };
  } },
  { id: 'word', lv: [2, 3], g: [4, 7], make: ({ grade }) => {
    const d = pick(grade <= 4 ? [4, 6, 8] : [4, 6, 8, 10, 12]), a = int(1, d - 2), b = int(1, d - a - 1); const [n1, n2] = sample(NAMES, 2);
    const n = a + b;
    return { ...frac(n, d), prompt: `${n1} ate ${fr(a, d)} of a pizza and ${n2} ate ${fr(b, d)} of the same pizza. What fraction of the pizza did they eat altogether?`,
      viz: { type: 'fraction', story: [{ models: [{ parts: d, shaded: a, style: 'pizza' }, { parts: d, shaded: b, style: 'pizza', color: '#FF7A59' }], caption: `${n1}: ${fr(a, d)}   ${n2}: ${fr(b, d)}` }, { models: [{ parts: d, shaded: n, style: 'pizza', color: '#2ED9A3' }], caption: `Together: ${fr(n, d)}` }] },
      hint: '"Altogether" means add. The slices are the same size.', explain: `${fr(a, d)} + ${fr(b, d)} = ${fr(n, d)}${gcd(n, d) > 1 ? ` = ${frSimple(n, d)}` : ''} of the pizza.`, praise: 'Delicious maths!' };
  } },
];

function decNum(grade, level) { const dp = grade >= 5 && level === 3 ? 3 : pick([1, 2]); const v = int(10 ** dp + 1, 10 ** dp * 99) / 10 ** dp; return { v: fix(v), dp }; }
const DPLACES = ['tenths', 'hundredths', 'thousandths'];
export const decimalPV = [
  { id: 'digit-value', w: 2, make: ({ grade, level }) => {
    let { v } = decNum(grade, level); const s = v.toString(); const di = s.indexOf('.'); const frac = s.slice(di + 1);
    const k = int(0, frac.length - 1), dgt = +frac[k]; if (!dgt) return null;
    const val = fix(dgt / 10 ** (k + 1));
    return { format: 'mcq', ...mcq(val, [dgt, fix(dgt / 10 ** (k + 2)), fix(dgt / 10 ** k), dgt * 10].filter((x) => x !== val)), prompt: `What is the value of the digit ${dgt} in ${s}?`,
      viz: { type: 'placevalue', value: v, mode: 'chart', decimals: frac.length, highlight: -(k + 1) }, hint: 'After the decimal point come tenths, then hundredths, then thousandths.',
      explain: `In ${s}, the ${dgt} is in the ${DPLACES[k]} place.\nSo it is worth ${dgt} ${DPLACES[k]} = ${fmt(val)}.`, praise: 'Decimal place value pro!' };
  } },
  { id: 'grid', lv: [1, 2], make: ({ level }) => {
    const k = level === 1 ? 10 * int(1, 9) : int(11, 99);
    return { format: 'number', answer: k / 100, prompt: 'What decimal does the shaded part of the grid show?', sub: 'The whole grid is 1.', vis: true,
      viz: { type: 'grid100', shaded: k }, hint: 'Each column is one tenth (0.1). Each small square is one hundredth (0.01).',
      explain: `${k} out of 100 squares are shaded: ${fr(k, 100)}.\n${Math.floor(k / 10)} columns (tenths) and ${k % 10} single squares (hundredths) = ${fmt(k / 100)}.`, praise: `Yes! It shows ${fmt(k / 100)}.` };
  } },
  { id: 'shade', lv: [2, 3], make: () => {
    const k = int(11, 89);
    return { format: 'viz', prompt: `Shade ${fmt(k / 100)} of the grid.`, sub: 'Tap a square to shade up to it. Then press Check.', viz: { type: 'grid100', shaded: 0 },
      solution: k, check: (v) => v === k, answerText: `${k} squares`, hint: `${fmt(k / 100)} = ${Math.floor(k / 10)} tenths and ${k % 10} hundredths = ${k} small squares.`,
      explain: `${fmt(k / 100)} means ${k} hundredths, so shade ${k} of the 100 squares.`, praise: 'Perfect shading!' };
  } },
  { id: 'compare', lv: [2, 3], make: () => {
    const a = int(1, 9) / 10, b = fix(a + nzSmall());
    if (b <= 0 || b >= 1) return null;
    const s = cmp(a, b);
    return { format: 'mcq', ...mcqFixed(['<', '=', '>'], s), layout: 'symbols', prompt: `Which symbol makes this true?\n${fmt(a)} [[box]] ${fmt(b)}`,
      viz: { type: 'compare', nums: [a, b], decimals: 2 }, hint: 'Line up the decimal points. Compare tenths first, then hundredths.',
      explain: `Write both with 2 decimal places: ${a.toFixed(2)} and ${b.toFixed(2)}.\nCompare: ${Math.round(a * 100)} hundredths ${s} ${Math.round(b * 100)} hundredths.\nSo ${fmt(a)} ${s} ${fmt(b)}. A longer decimal is not always bigger!`, praise: 'Decimal detective!' };
  } },
  { id: 'words', lv: [2, 2], make: () => {
    const w = int(1, 15), h = int(1, 9), tenthsOnly = chance(0.4);
    const v = tenthsOnly ? fix(w + h / 10) : fix(w + h / 100);
    const name = `${words(w)} and ${words(h)} ${tenthsOnly ? (h === 1 ? 'tenth' : 'tenths') : h === 1 ? 'hundredth' : 'hundredths'}`;
    return { format: 'mcq', ...mcq(v, tenthsOnly ? [fix(w + h / 100), fix(w * 10 + h), fix(w + h / 1000)] : [fix(w + h / 10), fix(w + h / 1000), fix(w * 100 + h)]),
      prompt: `Which number is ${name}?`, viz: { type: 'placevalue', value: v, mode: 'chart', decimals: 2, hideUntilDemo: true },
      hint: 'Tenths are the first digit after the point; hundredths are the second.', explain: `${words(w)} → ${w} before the point.\n${words(h)} ${tenthsOnly ? 'tenths' : 'hundredths'} → ${tenthsOnly ? `${h} in the first place after the point` : `0 tenths and ${h} hundredths`}.\nSo the number is ${fmt(v)}.`, praise: 'Well read!' };
  } },
  { id: 'order', lv: [3, 3], make: () => {
    const base = int(1, 8) / 10; const vals = [...new Set([base, fix(base + int(1, 9) / 100), fix(base + 0.1), fix(base + int(1, 9) / 1000), fix(base - 0.05)].filter((x) => x > 0))].slice(0, 4);
    if (vals.length < 4) return null;
    const sorted = [...vals].sort((a, b) => a - b);
    return { format: 'order', items: shuffle(vals).map((v) => ({ label: fmt(v), value: String(v) })), answer: sorted.map(String), dir: ['least', 'greatest'],
      prompt: 'Order these decimals from least to greatest.', viz: { type: 'compare', nums: vals, decimals: 3, hideUntilDemo: true }, hint: 'Add zeros so they all have 3 decimal places, then compare.',
      explain: sorted.map((v) => v.toFixed(3)).join(' < ') + `\nSo: ${sorted.map(fmt).join(' < ')}`, praise: 'Decimals in perfect order!' };
  } },
];
function nzSmall() { return pick([-0.05, 0.05, -0.03, 0.04, 0.01, -0.09, 0.08, 0.15, -0.15]) ; }

function decPair(grade, level) {
  const dp = grade === 5 && level === 1 ? 1 : pick([1, 2]);
  const s = 10 ** dp; return [int(s, s * (grade >= 6 ? 99 : 30)) / s, int(s / 2, s * 20) / s].map(fix);
}
export const decimalOps = [
  { id: 'add-sub', w: 3, make: ({ grade, level }) => {
    let [a, b] = decPair(grade, level); const sub = chance(0.5); if (sub && b > a) [a, b] = [b, a];
    const r = fix(sub ? a - b : a + b), op = sub ? '−' : '+';
    return { format: 'number', answer: r, prompt: `What is ${fmt(a)} ${op} ${fmt(b)}?`, viz: { type: 'column', a, b, op, decimals: 2 },
      hint: 'Line up the decimal points! Fill empty places with zeros.', explain: `Line up the decimal points:\n${a.toFixed(2)}\n${op} ${b.toFixed(2)}\n= ${r.toFixed(2)}\nSo ${fmt(a)} ${op} ${fmt(b)} = ${fmt(r)}.`, praise: 'Decimal points lined up perfectly!' };
  } },
  { id: 'power10', lv: [1, 2], make: () => {
    const v = fix(int(101, 9999) / pick([10, 100, 1000])), p = pick([10, 100, 1000]), mul = chance(0.6);
    const r = fix(mul ? v * p : v / p), places = String(p).length - 1;
    return { format: 'number', answer: r, prompt: `What is ${fmt(v)} ${mul ? '×' : '÷'} ${fmt(p)}?`,
      viz: { type: 'steps', lines: [`${fmt(v)} ${mul ? '×' : '÷'} ${fmt(p)}`, `Every digit moves ${places} place${places > 1 ? 's' : ''} to the ${mul ? 'left' : 'right'}`, `= ${fmt(r)}`], start: 1 },
      hint: `${mul ? 'Multiplying' : 'Dividing'} by ${fmt(p)} moves each digit ${places} place${places > 1 ? 's' : ''} ${mul ? 'left (bigger)' : 'right (smaller)'}.`,
      explain: `${fmt(p)} has ${places} zero${places > 1 ? 's' : ''}, so each digit moves ${places} place${places > 1 ? 's' : ''} ${mul ? 'left' : 'right'}.\n${fmt(v)} ${mul ? '×' : '÷'} ${fmt(p)} = ${fmt(r)}.`, praise: 'Power of ten power-up!' };
  } },
  { id: 'multiply', lv: [2, 3], make: ({ grade, level }) => {
    const both = grade >= 6 && level === 3;
    const a = int(2, 9) / 10, b = both ? int(2, 9) / 10 : int(3, 12);
    const r = fix(a * b), ai = Math.round(a * 10), bi = both ? Math.round(b * 10) : b;
    return { format: 'number', answer: r, prompt: `What is ${fmt(a)} × ${fmt(b)}?`,
      viz: both ? { type: 'grid100', shaded: 0, rect: { w: ai, h: bi } } : { type: 'steps', lines: [`${fmt(a)} × ${b}`, `= ${ai} tenths × ${b}`, `= ${ai * b} tenths`, `= ${fmt(r)}`], start: 1 },
      hint: both ? `Multiply ${ai} × ${bi}, then count the decimal places (2 in total).` : `Think of ${fmt(a)} as ${ai} tenths. ${ai} × ${b} tenths = ?`,
      explain: both ? `${ai} × ${bi} = ${ai * bi}.\nThere are 2 decimal places in total (one in each number), so the answer is ${fmt(r)}.` : `${fmt(a)} = ${ai} tenths. ${ai} × ${b} = ${ai * b} tenths = ${fmt(r)}.`, praise: 'Decimal multiplication done!' };
  } },
  { id: 'divide', lv: [3, 3], g: [6, 7], make: () => {
    const d = int(2, 6), q = fix(int(11, 99) / 10), a = fix(q * d);
    return { format: 'number', answer: q, prompt: `What is ${fmt(a)} ÷ ${d}?`, viz: { type: 'steps', lines: [`${fmt(a)} ÷ ${d}`, `= ${Math.round(a * 10)} tenths ÷ ${d}`, `= ${Math.round(q * 10)} tenths`, `= ${fmt(q)}`], start: 1 },
      hint: `Divide as if there were no decimal point, then put it back: ${Math.round(a * 10)} ÷ ${d}.`, explain: `${fmt(a)} = ${Math.round(a * 10)} tenths.\n${Math.round(a * 10)} ÷ ${d} = ${Math.round(q * 10)} tenths = ${fmt(q)}.`, praise: 'Super division!' };
  } },
  { id: 'money', lv: [2, 3], make: () => {
    const p = fix(int(5, 60) + pick([0.25, 0.5, 0.75])), k = int(2, 5), n = pick(NAMES);
    return { format: 'number', answer: fix(p * k), prompt: `A pen costs ${money(p)}. ${n} buys ${k} pens. How many rupees is that?`, unit: '₹',
      viz: { type: 'steps', lines: [`${money(p)} × ${k}`, `= ₹${fmt(Math.floor(p) * k)} + ₹${fix((p - Math.floor(p)) * k)}`, `= ${money(p * k)}`], start: 1 },
      hint: `Multiply the rupees and the paise separately, then add.`, explain: `${money(p)} × ${k}: rupees ${Math.floor(p)} × ${k} = ${Math.floor(p) * k}, paise part ${fix(p - Math.floor(p))} × ${k} = ${fix((p - Math.floor(p)) * k)}.\nTotal: ${money(p * k)}.`, praise: 'Money maths master!' };
  } },
];

const NICE = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [1, 25], [4, 25], [1, 8], [3, 8], [5, 8], [7, 8], [11, 20], [13, 25], [9, 50]];
export const fracDec = [
  { id: 'to-decimal', w: 2, make: ({ grade, level }) => {
    let f;
    if (grade === 4 || level === 1) f = chance(0.5) ? [int(1, 9), 10] : [int(1, 99), 100];
    else f = pick(NICE.filter(([, d]) => grade >= 6 || d !== 8));
    const v = fix(f[0] / f[1]); const s = 100 / f[1];
    return { format: 'number', answer: v, prompt: `Write ${fr(...f)} as a decimal.`,
      viz: Number.isInteger(s) ? { type: 'grid100', shaded: Math.round(v * 100) } : { type: 'steps', lines: [`${fr(...f)} = ${f[0]} ÷ ${f[1]}`, `= ${fmt(v)}`], start: 1 },
      hint: Number.isInteger(s) && f[1] !== 100 ? `Make the bottom 100: multiply top and bottom by ${s}.` : f[1] === 100 || f[1] === 10 ? `${f[1] === 10 ? 'Tenths' : 'Hundredths'} go in the ${f[1] === 10 ? 'first' : 'first two'} place${f[1] === 10 ? '' : 's'} after the point.` : `Divide ${f[0]} by ${f[1]}.`,
      explain: Number.isInteger(s) ? `${fr(...f)} = ${fr(f[0] * s, 100)} = ${fmt(v)}.` : `${f[0]} ÷ ${f[1]} = ${fmt(v)}.`, praise: `Yes! ${fr(...f)} = ${fmt(v)}.` };
  } },
  { id: 'to-fraction', lv: [2, 3], g: [5, 7], make: () => {
    const f = pick(NICE.filter(([, d]) => d !== 8)), v = fix(f[0] / f[1]);
    return { ...frac(f[0], f[1], { simplest: true }), prompt: `Write ${fmt(v)} as a fraction in simplest form.`, viz: { type: 'grid100', shaded: Math.round(v * 100) },
      hint: `${fmt(v)} = ${fr(Math.round(v * 100), 100)}. Now simplify.`, explain: `${fmt(v)} = ${fr(Math.round(v * 100), 100)}.\nDivide top and bottom by ${gcd(Math.round(v * 100), 100)}: ${fr(...f)}.`, praise: 'Converted and simplified!' };
  } },
  { id: 'match', lv: [2, 2], make: ({ grade }) => {
    const picks = sample(NICE.filter(([, d]) => grade >= 6 || d !== 8), 4);
    const pairs = picks.map((f) => ({ l: { label: fr(...f), value: fstr(...f) }, r: { label: fmt(f[0] / f[1]), value: fstr(...f) } }));
    return { format: 'match', pairs, prompt: 'Match each fraction to its decimal.', viz: null, hint: 'Turn each fraction into hundredths if you can.', explain: pairs.map((p) => `${p.l.label} = ${p.r.label}`).join('\n'), praise: 'Fraction–decimal match master!' };
  } },
  { id: 'compare', lv: [3, 3], make: () => {
    const f = pick(NICE), v = fix(f[0] / f[1]), d = fix(v + pick([-0.02, 0.02, -0.05, 0.05, 0.1, -0.1]));
    if (d <= 0 || d >= 1) return null;
    const big = v > d ? fr(...f) : fmt(d);
    return { format: 'mcq', choices: [{ label: fr(...f), value: fr(...f) }, { label: fmt(d), value: fmt(d) }], answer: big, layout: 'row', prompt: `Which is greater: ${fr(...f)} or ${fmt(d)}?`,
      viz: { type: 'compare', nums: [v, d], decimals: 3, hideUntilDemo: true }, hint: `Change ${fr(...f)} into a decimal first.`,
      explain: `${fr(...f)} = ${fmt(v)}.\nCompare ${fmt(v)} and ${fmt(d)}: ${fmt(Math.max(v, d))} is greater.`, praise: 'Great converting!' };
  } },
];

export const percentages = [
  { id: 'grid', lv: [1, 1], make: () => {
    const k = int(5, 95);
    return { format: 'number', answer: k, unit: '%', prompt: 'What percent of the grid is shaded?', vis: true, viz: { type: 'grid100', shaded: k, show: 'percent' },
      hint: 'Percent means "out of 100". Count the shaded squares.', explain: `${k} of the 100 squares are shaded.\n${k} out of 100 = ${k}%.`, praise: `Yes, ${k}%!` };
  } },
  { id: 'of', w: 3, make: ({ grade, level }) => {
    const p = grade === 6 ? pick([10, 20, 25, 50, 75]) : level === 3 ? 5 * int(1, 19) : pick([10, 20, 25, 30, 40, 50, 60, 75]);
    const mult = 100 / gcd(p, 100); const N = mult * int(1, Math.max(2, Math.floor(400 / mult))); const r = (p * N) / 100;
    return { format: 'number', answer: r, prompt: `What is ${p}% of ${fmt(N)}?`, viz: { type: 'percentbar', total: N, percent: p },
      hint: p % 10 === 0 ? `Find 10% first (${fmt(N)} ÷ 10 = ${fmt(N / 10)}), then multiply by ${p / 10}.` : p === 25 ? 'Find a quarter: divide by 4.' : `Find 1%, 5% or 10% first and build up to ${p}%.`,
      explain: `${p}% = ${fr(p, 100)}.\n${fmt(N)} × ${p} ÷ 100 = ${fmt(r)}.${p % 10 === 0 ? `\n(10% of ${fmt(N)} is ${fmt(N / 10)}, and ${p / 10} × ${fmt(N / 10)} = ${fmt(r)}.)` : ''}`, praise: `Correct! ${p}% of ${fmt(N)} = ${fmt(r)}.` };
  } },
  { id: 'to-percent', lv: [2, 2], make: () => {
    const f = pick(NICE.filter(([, d]) => d !== 8)); const p = (f[0] / f[1]) * 100;
    return { format: 'number', answer: fix(p), unit: '%', prompt: `Write ${fr(...f)} as a percent.`, viz: { type: 'grid100', shaded: Math.round(p), show: 'percent' },
      hint: `Make the bottom number 100.`, explain: `${fr(...f)} = ${fr(Math.round(p), 100)} = ${fmt(p)}%.`, praise: 'Percent perfect!' };
  } },
  { id: 'discount', lv: [3, 3], make: () => {
    const p = pick([10, 20, 25, 30, 40, 50]), price = 100 * int(2, 20) / (p === 25 ? 1 : 1);
    const off = (price * p) / 100, sale = price - off;
    return { format: 'number', answer: sale, unit: '₹', prompt: `A bag costs ₹${fmt(price)}. It is on sale with ${p}% off. What is the sale price in rupees?`, viz: { type: 'percentbar', total: price, percent: p },
      hint: `Find ${p}% of ₹${fmt(price)} (the discount), then subtract it.`, explain: `${p}% of ₹${fmt(price)} = ₹${fmt(off)}.\nSale price: ₹${fmt(price)} − ₹${fmt(off)} = ₹${fmt(sale)}.\n(Or pay ${100 - p}%: ${100 - p}% of ₹${fmt(price)} = ₹${fmt(sale)}.)`, praise: 'Bargain hunter!' };
  } },
  { id: 'what-percent', lv: [3, 3], make: () => {
    const p = pick([10, 20, 25, 40, 50, 60, 75, 80]); const whole = (100 / gcd(p, 100)) * int(1, 8); const part = (whole * p) / 100;
    return { format: 'number', answer: p, unit: '%', prompt: `${fmt(part)} is what percent of ${fmt(whole)}?`, viz: { type: 'percentbar', total: whole, percent: p, hideUntilDemo: true },
      hint: `Write it as a fraction ${fr(part, whole)} and turn it into hundredths.`, explain: `${fr(part, whole)} = ${frSimple(part, whole)} = ${fr(p, 100)} = ${p}%.`, praise: 'Percent pro!' };
  } },
  { id: 'change', lv: [3, 3], g: [8, 8], make: () => {
    const p = pick([10, 20, 25, 40, 50]), old = (100 / gcd(p, 100)) * int(2, 10), up = chance(0.5), nw = up ? old + (old * p) / 100 : old - (old * p) / 100;
    return { format: 'number', answer: p, unit: '%', prompt: `A price ${up ? 'rises' : 'falls'} from ₹${fmt(old)} to ₹${fmt(nw)}. What is the percent ${up ? 'increase' : 'decrease'}?`,
      viz: { type: 'percentbar', total: old, percent: p, hideUntilDemo: true }, hint: 'Percent change = change ÷ original × 100.', explain: `Change: ₹${fmt(Math.abs(nw - old))}.\n${fmt(Math.abs(nw - old))} ÷ ${fmt(old)} × 100 = ${p}%.`, praise: 'Percent change pro!' };
  } },
];

export const ratios = [
  { id: 'read', lv: [1, 2], make: ({ level }) => {
    const a = int(2, 7), b = int(2, 7); if (a === b) return null;
    const kind = level === 1 ? 'ab' : pick(['ab', 'ba', 'at']);
    const good = kind === 'ab' ? `${a} : ${b}` : kind === 'ba' ? `${b} : ${a}` : `${a} : ${a + b}`;
    const label = kind === 'ab' ? 'purple to orange' : kind === 'ba' ? 'orange to purple' : 'purple to all counters';
    return { format: 'mcq', ...mcqText(good, [`${a} : ${b}`, `${b} : ${a}`, `${a} : ${a + b}`, `${b} : ${a + b}`].filter((x) => x !== good)), layout: 'row', prompt: `What is the ratio of ${label}?`, vis: true,
      viz: { type: 'ratio', a, b, groups: 1 }, hint: 'Write the amounts in the same order as the words.', explain: `There are ${a} purple and ${b} orange counters (${a + b} in all).\nThe ratio of ${label} is ${good}.`, praise: 'Ratio reader!' };
  } },
  { id: 'equivalent', w: 2, make: () => {
    const a = int(1, 5), b = int(2, 7), k = int(2, 5); if (a === b) return null;
    const missB = chance(0.5);
    return { format: 'number', answer: missB ? b * k : a * k, prompt: missB ? `${a} : ${b} = ${a * k} : [[box]]` : `${a} : ${b} = [[box]] : ${b * k}`, sub: 'Find the missing number.',
      viz: { type: 'ratio', a, b, groups: k }, hint: missB ? `${a} became ${a * k}. What was it multiplied by?` : `${b} became ${b * k}. What was it multiplied by?`,
      explain: `Multiply both parts by ${k}: ${a} × ${k} = ${a * k}, ${b} × ${k} = ${b * k}.\n${a} : ${b} = ${a * k} : ${b * k}.`, praise: 'Equivalent ratio found!' };
  } },
  { id: 'simplify', lv: [2, 2], make: () => {
    const a = int(1, 5), b = int(2, 7), k = int(2, 6); if (gcd(a, b) !== 1 || a === b) return null;
    const good = `${a} : ${b}`;
    return { format: 'mcq', ...mcqText(good, [`${b} : ${a}`, `${a * k / gcd(k, 2)} : ${b * k / gcd(k, 2)}`, `${a + 1} : ${b + 1}`, `${a} : ${b + a}`].filter((x) => x !== good)), layout: 'row', prompt: `Simplify the ratio ${a * k} : ${b * k}.`,
      viz: { type: 'ratio', a, b, groups: k }, hint: `What number divides both ${a * k} and ${b * k}?`, explain: `Divide both by ${k}: ${a * k} ÷ ${k} = ${a}, ${b * k} ÷ ${k} = ${b}.\nSimplest form: ${good}.`, praise: 'Simplified!' };
  } },
  { id: 'share', lv: [3, 3], make: () => {
    const a = int(1, 4), b = int(2, 6); if (a === b) return null;
    const part = int(2, 12), total = (a + b) * part, big = chance(0.5);
    const ans = (big ? Math.max(a, b) : Math.min(a, b)) * part;
    return { format: 'number', answer: ans, unit: '₹', prompt: `Share ₹${total} in the ratio ${a} : ${b}. How much is the ${big ? 'larger' : 'smaller'} share?`,
      viz: { type: 'ratio', a, b, tape: part }, hint: `Total parts: ${a} + ${b} = ${a + b}. Find what one part is worth.`,
      explain: `${a} + ${b} = ${a + b} parts. One part = ₹${total} ÷ ${a + b} = ₹${part}.\nShares: ${a} × ₹${part} = ₹${a * part} and ${b} × ₹${part} = ₹${b * part}.\nThe ${big ? 'larger' : 'smaller'} share is ₹${ans}.`, praise: 'Fair share!' };
  } },
  { id: 'unit-rate', lv: [2, 3], make: () => {
    const unit = int(3, 25), n = int(3, 8), m = int(2, 9); if (m === n) return null;
    const item = pick(['pens', 'notebooks', 'apples', 'balloons']);
    return { format: 'number', answer: unit * m, unit: '₹', prompt: `${n} ${item} cost ₹${unit * n}. How much do ${m} ${item} cost?`,
      viz: { type: 'steps', lines: [`1 costs ₹${unit * n} ÷ ${n} = ₹${unit}`, `${m} cost ${m} × ₹${unit} = ₹${unit * m}`], start: 0, hideUntilDemo: true },
      hint: 'Find the cost of ONE first.', explain: `Cost of 1: ₹${unit * n} ÷ ${n} = ₹${unit}.\nCost of ${m}: ${m} × ₹${unit} = ₹${unit * m}.`, praise: 'Unit rate wizard!' };
  } },
];

export default {
  'understanding-fractions': understanding, 'equivalent-fractions': equivalent, 'comparing-fractions': comparing, 'add-sub-fractions': addSub,
  'decimal-place-value': decimalPV, 'decimal-operations': decimalOps, 'fractions-to-decimals': fracDec, percentages, ratios,
};
