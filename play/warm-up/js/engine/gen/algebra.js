// Algebra generators (Algebra Alien's world)
import { int, pick, chance, shuffle, sample, nz, fmt, par, mcq, mcqText, mcqFixed, poly, quad, sup, fr, frSimple, gcd, NAMES, MINUS, fix } from './util.js';

const OPS = { '+': (x, n) => x + n, '−': (x, n) => x - n, '×': (x, n) => x * n, '÷': (x, n) => x / n };
const ruleText = (rule) => rule.map(([o, n]) => `${o} ${n}`).join(', then ');
const applyRule = (rule, x) => rule.reduce((v, [o, n]) => OPS[o](v, n), x);
function makeRule(grade, level) {
  if (grade <= 4 || level === 1) return [[pick(['+', '×', '−']), int(2, 9)]];
  return [['×', int(2, 6)], [pick(['+', '−']), int(1, 9)]];
}

export const algebraPatterns = [
  { id: 'machine', w: 3, make: ({ grade, level }) => {
    const rule = makeRule(grade, level); const x = int(rule[0][0] === '−' ? rule[0][1] : 1, 12); const y = applyRule(rule, x);
    if (y < 0) return null;
    return { format: 'number', answer: y, prompt: `The machine's rule is: ${ruleText(rule)}.\nIf ${x} goes in, what comes out?`, viz: { type: 'machine', rule, input: x, showRule: true },
      hint: `Do each step in order, starting with ${x}.`, explain: rule.reduce((acc, [o, n]) => { const v = OPS[o](acc.v, n); acc.lines.push(`${fmt(acc.v)} ${o} ${n} = ${fmt(v)}`); acc.v = v; return acc; }, { v: x, lines: [] }).lines.join('\n') + `\nOutput: ${fmt(y)}.`,
      praise: `Machine master! ${x} → ${fmt(y)}.` };
  } },
  { id: 'find-rule', lv: [2, 3], make: ({ grade, level }) => {
    const rule = makeRule(grade, level); const xs = shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3).sort((a, b) => a - b);
    const table = xs.map((x) => [x, applyRule(rule, x)]); if (table.some(([, y]) => y < 0)) return null;
    const good = ruleText(rule);
    const [x0, y0] = table[0];
    const cands = [`+ ${y0 - x0}`, y0 % x0 === 0 ? `× ${y0 / x0}` : `× ${x0 + 1}`, `× ${int(2, 5)}, then + ${int(1, 5)}`, `+ ${y0 - x0 + 1}`, `× 2, then − ${int(1, 3)}`]
      .filter((t) => t !== good && t !== '+ 0' && !table.every(([x, y]) => applyRule(parse(t), x) === y));
    return { format: 'mcq', ...mcqText(good, cands), layout: 'list', prompt: 'What rule does this machine follow?', viz: { type: 'machine', rule, table, showRule: false },
      hint: `A rule must work for EVERY row, not just the first one. Test ${table[1][0]} → ${table[1][1]}.`,
      explain: `Test "${good}":\n${table.map(([x, y]) => `${x} → ${y} ✓`).join('\n')}\nIt works for every row.`, praise: 'Rule cracked!' };
  } },
  { id: 'reverse', lv: [3, 3], make: ({ grade }) => {
    const rule = makeRule(Math.max(grade, 5), 3); const x = int(1, 12); const y = applyRule(rule, x); if (y < 0) return null;
    const inv = [...rule].reverse().map(([o, n]) => `${{ '+': '−', '−': '+', '×': '÷', '÷': '×' }[o]} ${n}`);
    return { format: 'number', answer: x, prompt: `The rule is: ${ruleText(rule)}.\nThe output was ${fmt(y)}. What was the input?`, viz: { type: 'machine', rule, input: x, showRule: true, hideInput: true },
      hint: 'Work backwards: undo the last step first.', explain: `Undo each step in reverse order: ${inv.join(', then ')}.\n${fmt(y)} → ${x}.`, praise: 'Reverse engineering expert!' };
  } },
  { id: 'nth', lv: [3, 3], g: [6, 7], make: () => {
    const a = int(1, 9), d = int(2, 7), n = pick([10, 12, 15, 20]);
    const seq = Array.from({ length: 5 }, (_, i) => a + i * d); const t = a + (n - 1) * d;
    return { format: 'number', answer: t, prompt: `Pattern: ${seq.join(', ')}, …\nWhat is the ${n}th term?`, viz: { type: 'sequence', items: seq, rule: d },
      hint: `Each term adds ${d}. The ${n}th term is the first term plus ${n - 1} jumps of ${d}.`,
      explain: `Term n = ${a} + (n − 1) × ${d}.\nTerm ${n} = ${a} + ${n - 1} × ${d} = ${a} + ${(n - 1) * d} = ${t}.`, praise: 'Pattern prophet!' };
  } },
  { id: 'next', lv: [1, 2], make: () => {
    const m = int(2, 3), c = int(-1, 2), s = int(1, 3);
    const seq = [s]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] * m + c);
    if (seq.some((v) => v > 400 || v < 0)) return null;
    return { format: 'number', answer: seq[4], prompt: `Rule: multiply by ${m}${c ? `, then ${c > 0 ? 'add' : 'subtract'} ${Math.abs(c)}` : ''}.\nStart at ${s}: ${seq.slice(0, 4).join(', ')}, ?`,
      viz: { type: 'sequence', items: seq, missing: 4 }, hint: `Apply the rule to ${seq[3]}.`, explain: `${seq[3]} × ${m}${c ? ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}` : ''} = ${seq[4]}.`, praise: 'You followed the rule perfectly!' };
  } },
];
function parse(t) { return t.split(', then ').map((p) => [p[0], Number(p.slice(2))]); }

export const variables = [
  { id: 'box-value', w: 2, make: () => {
    const v = int(2, 12), op = pick(['+', '×', '−']), n = op === '×' ? int(2, 6) : int(2, 15); if (op === '−' && n > v) return null;
    const res = OPS[op](v, n);
    return { format: 'number', answer: res, prompt: `If [[box]] = ${v}, what is [[box]] ${op} ${n}?`, viz: { type: 'mystery', value: v, expr: `[[box]] ${op} ${n}`, result: res },
      hint: `Put ${v} in place of the box.`, explain: `Replace the box with ${v}: ${v} ${op} ${n} = ${res}.`, praise: 'Box opened!' };
  } },
  { id: 'find-box', lv: [1, 2], make: () => {
    const x = int(2, 12), a = int(2, 9), b = x + a;
    return { format: 'number', answer: x, prompt: `[[box]] + ${a} = ${b}\nWhat number is hiding in the box?`, viz: b <= 15 ? { type: 'balance', left: { x: 1, units: a }, right: { units: b }, xValue: x } : { type: 'mystery', value: x, expr: `[[box]] + ${a}`, result: b, hidden: true },
      hint: `What plus ${a} makes ${b}? Or take ${a} away from both sides.`, explain: `Take ${a} away from both sides: [[box]] = ${b} − ${a} = ${x}.\nCheck: ${x} + ${a} = ${b}.`, praise: `Yes! The box holds ${x}.` };
  } },
  { id: 'letter', lv: [2, 2], make: () => {
    const n = int(2, 9), L = pick(['n', 'x', 'a', 'm']);
    const t = pick([[`${'3'}${L}`, 3 * n, `3${L} means 3 × ${L} = 3 × ${n}`], [`${L} + 8`, n + 8, `${n} + 8`], [`20 − ${L}`, 20 - n, `20 − ${n}`], [`${L}²`, n * n, `${n} × ${n}`], [`5${L} + 1`, 5 * n + 1, `5 × ${n} + 1`]]);
    return { format: 'number', answer: t[1], prompt: `If ${L} = ${n}, what is ${t[0]}?`, viz: { type: 'mystery', value: n, expr: t[0], result: t[1], letter: L },
      hint: `Replace ${L} with ${n}. Remember: a number next to a letter means multiply.`, explain: `${t[2]} = ${t[1]}.`, praise: 'Substitution superstar!' };
  } },
  { id: 'meaning', lv: [1, 1], make: () => {
    const k = int(2, 9), L = pick(['x', 'n', 'y']);
    return { format: 'mcq', ...mcqText(`${k} × ${L}`, [`${k} + ${L}`, `${L} − ${k}`, `${L} ÷ ${k}`]), layout: 'row', prompt: `What does ${k}${L} mean?`, viz: { type: 'algtiles', terms: { [L]: k }, hideUntilDemo: false },
      hint: 'In algebra, a number written right next to a letter means multiply.', explain: `${k}${L} means ${k} lots of ${L}: ${k} × ${L}.\nFor example, if ${L} = 2 then ${k}${L} = ${2 * k}.`, praise: 'Algebra language learned!' };
  } },
  { id: 'two-vars', lv: [3, 3], make: () => {
    const a = int(1, 9), b = int(1, 9), p = int(2, 5), q = int(1, 4), minus = chance(0.4);
    const r = p * a + (minus ? -q * b : q * b);
    return { format: 'number', answer: r, prompt: `If a = ${a} and b = ${b}, what is ${p}a ${minus ? '−' : '+'} ${q === 1 ? '' : q}b?`,
      viz: { type: 'steps', lines: [`${p}a ${minus ? '−' : '+'} ${q === 1 ? '' : q}b`, `= ${p} × ${a} ${minus ? '−' : '+'} ${q} × ${b}`, `= ${p * a} ${minus ? '−' : '+'} ${q * b}`, `= ${fmt(r)}`], start: 1 },
      hint: 'Swap each letter for its number, then multiply before adding or subtracting.', explain: `${p} × ${a} ${minus ? '−' : '+'} ${q} × ${b} = ${p * a} ${minus ? '−' : '+'} ${q * b} = ${fmt(r)}.`, praise: 'Two variables, no problem!' };
  } },
];

const PHRASES = [
  { t: (k) => `${k} more than n`, acc: (k) => [['n', '+', k], [k, '+', 'n']], wrong: (k) => [`n − ${k}`, `${k}n`, `${k} − n`] },
  { t: (k) => `${k} less than n`, acc: (k) => [['n', '−', k]], wrong: (k) => [`${k} − n`, `n + ${k}`, `${k}n`] },
  { t: (k) => `n decreased by ${k}`, acc: (k) => [['n', '−', k]], wrong: (k) => [`${k} − n`, `n + ${k}`, `n ÷ ${k}`] },
  { t: (k) => `the product of ${k} and n`, acc: (k) => [[k, '×', 'n'], ['n', '×', k]], wrong: (k) => [`n + ${k}`, `n ÷ ${k}`, `n − ${k}`] },
  { t: (k) => `n divided by ${k}`, acc: (k) => [['n', '÷', k]], wrong: (k) => [`${k} ÷ n`, `${k}n`, `n − ${k}`] },
  { t: (k, m) => `${m} times n, plus ${k}`, acc: (k, m) => [[m, '×', 'n', '+', k], ['n', '×', m, '+', k], [k, '+', m, '×', 'n'], [k, '+', 'n', '×', m]], wrong: (k, m) => [`${m}(n + ${k})`, `${k}n + ${m}`, `n + ${m + k}`], lv: 2 },
  { t: (k, m) => `${k} less than ${m} times n`, acc: (k, m) => [[m, '×', 'n', '−', k], ['n', '×', m, '−', k]], wrong: (k, m) => [`${k} − ${m}n`, `${m}(n − ${k})`, `${m}n + ${k}`], lv: 3 },
  { t: (k, m) => `${m} times the sum of n and ${k}`, acc: null, wrong: (k, m) => [`${m}n + ${k}`, `n + ${m * k}`, `${m} + n + ${k}`], good: (k, m) => `${m}(n + ${k})`, lv: 3 },
];
const accStr = (arr) => arr.map((t) => (t === '×' && false ? '' : t)).join(' ').replace(/(\d) × n|n × (\d)/g, (m, a, b) => `${a || b}n`);
export const expressions = [
  { id: 'build', w: 2, lv: [1, 2], make: ({ level }) => {
    const pool = PHRASES.filter((p) => p.acc && (p.lv || 1) <= level); const p = pick(pool); const k = int(2, 9); let m = int(2, 6); if (m === k) m++;
    const acc = p.acc(String(k), String(m)); const need = acc[0];
    const extra = sample(['+', '−', '×', '÷', String(k + 1), 'n'].filter((t) => !need.includes(t)), 2);
    return { format: 'build', tiles: shuffle([...need, ...extra]), slots: need.length, accept: acc, prompt: `Build an expression for: "${p.t(k, m)}"`, sub: 'Tap tiles to place them. Tap a placed tile to remove it.',
      viz: null, hint: p.t(k, m).includes('less than') ? `Careful: "${k} less than n" starts with n, then takes ${k} away.` : 'Turn each word into a symbol: more → +, less/decreased → −, product/times → ×, divided → ÷.',
      explain: `"${p.t(k, m)}" → ${accStr(acc[0])}.`, answerText: accStr(acc[0]), praise: 'Expression engineer!' };
  } },
  { id: 'choose', w: 2, make: ({ level }) => {
    const pool = PHRASES.filter((p) => (p.lv || 1) <= level); const p = pick(pool); const k = int(2, 9); let m = int(2, 6); if (m === k) m++;
    const good = p.good ? p.good(k, m) : accStr(p.acc(String(k), String(m))[0]);
    return { format: 'mcq', ...mcqText(good, p.wrong(k, m)), layout: 'row', prompt: `Which expression means "${p.t(k, m)}"?`, viz: null,
      hint: 'Read slowly. Which operation do the words describe? What comes first?', explain: `"${p.t(k, m)}" is written ${good}.`, praise: 'You speak algebra!' };
  } },
  { id: 'evaluate', lv: [1, 2], make: () => {
    const a = int(2, 9), b = int(1, 12), x = int(2, 10), minus = chance(0.5); const r = a * x + (minus ? -b : b);
    return { format: 'number', answer: r, prompt: `Find the value of ${a}x ${minus ? '−' : '+'} ${b} when x = ${x}.`, viz: { type: 'machine', rule: [['×', a], [minus ? '−' : '+', b]], input: x, showRule: true, varName: 'x' },
      hint: `${a}x means ${a} × x.`, explain: `${a} × ${x} ${minus ? '−' : '+'} ${b} = ${a * x} ${minus ? '−' : '+'} ${b} = ${fmt(r)}.`, praise: 'Evaluated!' };
  } },
  { id: 'word', lv: [3, 3], make: () => {
    const k = int(2, 6), c = int(3, 20), n = pick(NAMES);
    const good = `${k}p + ${c}`;
    return { format: 'mcq', ...mcqText(good, [`${k}(p + ${c})`, `${k} + p + ${c}`, `${c}p + ${k}`]), layout: 'row',
      prompt: `Pencils cost ₹p each. ${n} buys ${k} pencils and an eraser that costs ₹${c}. Which expression shows the total cost?`, viz: null,
      hint: `${k} pencils cost ${k} × p. Then add the eraser.`, explain: `${k} pencils: ${k}p. Eraser: ${c}.\nTotal: ${good}.`, praise: 'Real-life algebra!' };
  } },
  { id: 'parts', lv: [1, 1], make: () => {
    const a = int(2, 9), b = int(2, 9), c = int(1, 9);
    if (chance(0.5)) return { format: 'number', answer: a, prompt: `What is the coefficient of x in ${a}x + ${c}?`, viz: { type: 'algtiles', terms: { x: a, c } }, hint: 'The coefficient is the number multiplying the letter.', explain: `In ${a}x + ${c}, the number in front of x is ${a}.`, praise: 'Coefficient caught!' };
    return { format: 'number', answer: 3, prompt: `How many terms are in ${a}x + ${b}y − ${c}?`, viz: null, hint: 'Terms are separated by + and − signs.', explain: `The terms are ${a}x, ${b}y and −${c}. That is 3 terms.`, praise: 'Term counter!' };
  } },
];

function combineDistractors(X, C, extra = []) {
  return [poly({ x: X + C }), poly({ x: X, c: -C }), poly({ x: X + (X > 0 ? 1 : -1), c: C }), poly({ x: -X, c: C }), ...extra];
}
export const simplifying = [
  { id: 'combine', w: 2, lv: [1, 2], make: ({ grade }) => {
    const a = grade >= 8 ? nz(-9, 9) : int(2, 9), b = grade >= 8 ? nz(-9, 9) : int(2, 9); if (a + b === 0) return null;
    const good = poly({ x: a + b });
    return { format: 'mcq', ...mcqText(good, [poly({ x: a * b }), poly({ 'x²': a + b }), poly({ x: a - b }), `${a + b}`]), layout: 'row', prompt: `Simplify ${poly({ x: a })} + ${par(b).replace(/\((.*)\)/, '($1x)').replace(/^(\d+)$/, '$1x')}`.replace(/\+ \(−(\d+)x\)/, '− $1x'),
      viz: { type: 'algtiles', terms: [{ x: a }, { x: b }] }, hint: 'Like terms can be added: count the x tiles.', explain: `${a} x's and ${b} x's make ${a + b} x's: ${good}.`, praise: 'Like terms combined!' };
  } },
  { id: 'combine-const', lv: [2, 3], make: ({ grade }) => {
    const neg = grade >= 7;
    const a = int(2, 8), b = neg ? nz(-9, 9) : int(1, 9), c = neg ? nz(-6, 6) : int(1, 6), d = neg ? nz(-9, 9) : int(1, 9);
    if (a + c === 0 || b + d === 0) return null;
    const expr = `${poly({ x: a, c: b })} ${c < 0 ? '−' : '+'} ${poly({ x: Math.abs(c) })} ${d < 0 ? '−' : '+'} ${Math.abs(d)}`;
    const good = poly({ x: a + c, c: b + d });
    return { format: 'mcq', ...mcqText(good, combineDistractors(a + c, b + d, [poly({ x: a + b + c + d })])), layout: 'row', prompt: `Simplify ${expr}`,
      viz: { type: 'algtiles', terms: [{ x: a }, { c: b }, { x: c }, { c: d }] }, hint: 'Group the x terms together and the number terms together.',
      explain: `x terms: ${a} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${a + c} → ${poly({ x: a + c })}.\nNumbers: ${b} ${d < 0 ? '−' : '+'} ${Math.abs(d)} = ${b + d}.\nAnswer: ${good}.`, praise: 'Simplified!' };
  } },
  { id: 'distribute', lv: [2, 3], g: [7, 9], make: ({ grade }) => {
    const k = int(2, 6), a = grade >= 8 ? int(1, 4) : 1, c = grade >= 8 ? nz(-9, 9) : int(1, 9);
    const inside = poly({ x: a, c }); const good = poly({ x: k * a, c: k * c });
    return { format: 'mcq', ...mcqText(good, [poly({ x: k * a, c }), poly({ x: a, c: k * c }), poly({ x: k * a + k, c: k * c }), poly({ x: k * a, c: -k * c })]), layout: 'row', prompt: `Expand ${k}(${inside})`,
      viz: { type: 'algtiles', rows: k, inner: { x: a, c } }, hint: `Multiply EVERYTHING inside the brackets by ${k}.`, explain: `${k} × ${poly({ x: a })} = ${poly({ x: k * a })} and ${k} × ${fmt(c)} = ${fmt(k * c)}.\nSo ${k}(${inside}) = ${good}.`, praise: 'Distributed like a pro!' };
  } },
  { id: 'like-term', lv: [1, 1], make: () => {
    const k = int(2, 9), v = pick(['x', 'y', 'a']), o = v === 'x' ? 'y' : 'x';
    const good = `${int(2, 9)}${v}`;
    return { format: 'mcq', ...mcqText(good, [`${k}${o}`, `${k}`, `${v}²`, `${k}${v}${o}`]), layout: 'row', prompt: `Which is a like term to ${k}${v}?`, viz: null,
      hint: 'Like terms have exactly the same letter part.', explain: `${good} has the same letter part (${v}) as ${k}${v}, so they are like terms.`, praise: 'Like terms spotted!' };
  } },
  { id: 'then-evaluate', lv: [3, 3], make: () => {
    const a = int(2, 6), b = int(2, 6), c = int(1, 9), x = int(-3, 5);
    const r = (a + b) * x - c;
    return { format: 'number', answer: r, prompt: `Simplify ${a}x + ${b}x − ${c}, then find its value when x = ${fmt(x)}.`,
      viz: { type: 'steps', lines: [`${a}x + ${b}x − ${c}`, `= ${a + b}x − ${c}`, `= ${a + b} × ${par(x)} − ${c}`, `= ${fmt(r)}`], start: 1 }, hint: 'Combine the x terms first; it makes substitution easier.', explain: `${a}x + ${b}x − ${c} = ${a + b}x − ${c}.\n${a + b} × ${par(x)} − ${c} = ${fmt((a + b) * x)} − ${c} = ${fmt(r)}.`, praise: 'Simplify then solve — smart!' };
  } },
];

function oneStep(grade, level) {
  const neg = grade >= 7 && level === 3;
  const t = pick(['add', 'sub', 'mul', 'div']);
  const x = neg ? nz(-12, 12) : int(level === 1 ? 1 : 3, level === 1 ? 12 : 40);
  const a = level === 1 ? int(2, 9) : int(2, t === 'mul' || t === 'div' ? 9 : 30);
  if (t === 'add') return { t, x, a, eq: `x + ${a} = ${fmt(x + a)}`, inv: `Subtract ${a}`, step: `x = ${fmt(x + a)} − ${a}` };
  if (t === 'sub') return { t, x, a, eq: `x − ${a} = ${fmt(x - a)}`, inv: `Add ${a}`, step: `x = ${fmt(x - a)} + ${a}` };
  if (t === 'mul') return { t, x, a, eq: `${a}x = ${fmt(a * x)}`, inv: `Divide by ${a}`, step: `x = ${fmt(a * x)} ÷ ${a}` };
  return { t, x: x * 1, a, eq: `x ÷ ${a} = ${fmt(x)}`, inv: `Multiply by ${a}`, step: `x = ${fmt(x)} × ${a}`, ans: x * a };
}
export const oneStepEq = [
  { id: 'solve', w: 3, make: ({ grade, level }) => {
    const e = oneStep(grade, level); const ans = e.ans ?? e.x;
    const bal = (e.t === 'add' && e.x > 0 && e.x + e.a <= 15) ? { type: 'balance', left: { x: 1, units: e.a }, right: { units: e.x + e.a }, xValue: e.x } : (e.t === 'mul' && e.x > 0 && e.a * e.x <= 15 && e.a <= 4) ? { type: 'balance', left: { x: e.a, units: 0 }, right: { units: e.a * e.x }, xValue: e.x } : { type: 'steps', lines: [e.eq, `${e.inv} on both sides`, e.step, `x = ${fmt(ans)}`], start: 1 };
    return { format: 'number', answer: ans, prompt: `Solve: ${e.eq}`, sub: 'What is x?', viz: bal, hint: `${e.inv} on both sides to get x by itself.`,
      explain: `${e.inv} on both sides (do the opposite operation).\n${e.step}\nx = ${fmt(ans)}.`, praise: `Balanced and solved! x = ${fmt(ans)}.` };
  } },
  { id: 'inverse', lv: [1, 1], make: ({ grade }) => {
    const e = oneStep(grade, 1);
    const opts = ['Subtract', 'Add', 'Divide by', 'Multiply by'].map((w) => `${w} ${e.a}`);
    return { format: 'mcq', ...mcqText(`${e.inv} ${''}`.trim(), opts.filter((o) => o !== e.inv)), layout: 'list', prompt: `To solve ${e.eq}, what should you do to both sides?`, viz: null,
      hint: 'Do the OPPOSITE of what is being done to x.', explain: `x has "${e.t === 'add' ? `+ ${e.a}` : e.t === 'sub' ? `− ${e.a}` : e.t === 'mul' ? `× ${e.a}` : `÷ ${e.a}`}" with it. The opposite is "${e.inv.toLowerCase()}".`, praise: 'Inverse operations understood!' };
  } },
  { id: 'check', lv: [2, 2], make: ({ grade }) => {
    const e = oneStep(grade, 2); const real = e.ans ?? e.x; const yes = chance(0.5); const tryX = yes ? real : real + pick([-2, -1, 1, 2]);
    return { format: 'mcq', ...mcqFixed(['Yes', 'No'], yes ? 'Yes' : 'No'), prompt: `Is x = ${fmt(tryX)} a solution of ${e.eq}?`, viz: null,
      hint: `Put ${fmt(tryX)} in place of x. Are both sides equal?`, explain: `The solution is x = ${fmt(real)}. ${yes ? `Substituting ${fmt(tryX)} makes both sides equal.` : `With x = ${fmt(tryX)} the two sides are not equal.`}`, praise: 'Checked carefully!' };
  } },
  { id: 'word', lv: [3, 3], make: () => {
    const t = pick(['plus', 'times', 'share']); const x = int(3, 30), a = int(2, 12);
    if (t === 'plus') return { format: 'number', answer: x, prompt: `A number plus ${a} equals ${x + a}. What is the number?`, viz: { type: 'steps', lines: [`n + ${a} = ${x + a}`, `n = ${x + a} − ${a}`, `n = ${x}`], start: 1 }, hint: `Write it as n + ${a} = ${x + a}.`, explain: `n + ${a} = ${x + a}, so n = ${x + a} − ${a} = ${x}.`, praise: 'Word problem → equation → solved!' };
    if (t === 'times') return { format: 'number', answer: x, prompt: `${a} times a number is ${a * x}. What is the number?`, viz: { type: 'steps', lines: [`${a}n = ${a * x}`, `n = ${a * x} ÷ ${a}`, `n = ${x}`], start: 1 }, hint: `Write it as ${a}n = ${a * x}.`, explain: `${a}n = ${a * x}, so n = ${a * x} ÷ ${a} = ${x}.`, praise: 'Nicely solved!' };
    const n = pick(NAMES); return { format: 'number', answer: a * x, prompt: `${n} shares some stickers equally among ${a} friends. Each friend gets ${x}. How many stickers were there?`, viz: { type: 'steps', lines: [`s ÷ ${a} = ${x}`, `s = ${x} × ${a}`, `s = ${a * x}`], start: 1 }, hint: `s ÷ ${a} = ${x}. Undo the division.`, explain: `s ÷ ${a} = ${x}, so s = ${x} × ${a} = ${a * x}.`, praise: 'Sticker maths solved!' };
  } },
];

function twoStep(grade, level) {
  const a = int(2, level === 1 ? 5 : 9), x = level === 3 || grade >= 8 ? nz(-10, 12) : int(1, 10), b = level === 1 ? int(1, 9) : nz(-15, 15);
  return { a, x, b, c: a * x + b, eq: `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(a * x + b)}` };
}
export const twoStepEq = [
  { id: 'solve', w: 3, make: ({ grade, level }) => {
    const e = twoStep(grade, level);
    const viz = e.x > 0 && e.b > 0 && e.a <= 4 && e.c <= 20 ? { type: 'balance', left: { x: e.a, units: e.b }, right: { units: e.c }, xValue: e.x } : { type: 'steps', lines: [e.eq, `${e.a}x = ${fmt(e.c)} ${e.b < 0 ? '+' : '−'} ${Math.abs(e.b)}`, `${e.a}x = ${fmt(e.a * e.x)}`, `x = ${fmt(e.x)}`], start: 1 };
    return { format: 'number', answer: e.x, prompt: `Solve: ${e.eq}`, viz, hint: `First ${e.b > 0 ? 'subtract' : 'add'} ${Math.abs(e.b)} on both sides. Then divide by ${e.a}.`,
      explain: `Step 1: ${e.b > 0 ? 'subtract' : 'add'} ${Math.abs(e.b)} on both sides → ${e.a}x = ${fmt(e.a * e.x)}.\nStep 2: divide both sides by ${e.a} → x = ${fmt(e.x)}.\nCheck: ${e.a} × ${par(e.x)} ${e.b < 0 ? '−' : '+'} ${Math.abs(e.b)} = ${fmt(e.c)} ✓`, praise: `Two steps, solved! x = ${fmt(e.x)}.` };
  } },
  { id: 'first-step', lv: [1, 1], make: ({ grade }) => {
    const e = twoStep(grade, 1);
    const good = `Subtract ${e.b} from both sides`;
    return { format: 'mcq', ...mcqText(good, [`Divide both sides by ${e.b}`, `Add ${e.b} to both sides`, `Subtract ${e.a} from both sides`]), layout: 'list', prompt: `What is a good first step to solve ${e.eq}?`, viz: e.c <= 20 && e.x > 0 ? { type: 'balance', left: { x: e.a, units: e.b }, right: { units: e.c }, xValue: e.x } : null,
      hint: 'Undo the adding first, then undo the multiplying.', explain: `Remove the +${e.b} first: subtract ${e.b} from both sides → ${e.a}x = ${e.c - e.b}.\nThen divide by ${e.a}.`, praise: 'Great strategy!' };
  } },
  { id: 'spot', lv: [3, 3], make: ({ grade }) => {
    const e = twoStep(grade, 2); if (e.b <= 0) return null;
    const kind = pick(['line2', 'line3', 'none']);
    const l2 = kind === 'line2' ? e.c + e.b : e.c - e.b;
    const l3 = kind === 'line3' ? l2 - e.a : l2 / e.a;
    const show = (v) => (Number.isInteger(v) ? fmt(v) : frSimple(l2, e.a));
    const lines = [`Line 1: ${e.eq}`, `Line 2: ${e.a}x = ${fmt(l2)}`, `Line 3: x = ${show(l3)}`];
    const ans = kind === 'line2' ? 'Line 2' : kind === 'line3' ? 'Line 3' : 'No mistake';
    return { format: 'mcq', ...mcqFixed(['Line 2', 'Line 3', 'No mistake'], ans), prompt: `Find the first mistake in this solution.`, viz: { type: 'steps', lines, start: 3 },
      hint: 'Check each line: did they do the same thing to both sides, correctly?', explain: kind === 'line2' ? `Line 2 is wrong: they added ${e.b} instead of subtracting it. It should be ${e.a}x = ${e.c - e.b}.` : kind === 'line3' ? `Line 3 is wrong: they subtracted ${e.a} instead of dividing by ${e.a}. It should be x = ${fmt(e.x)}.` : `Every line is correct! x = ${fmt(e.x)}.`, praise: 'Eagle-eyed checking!' };
  } },
  { id: 'word', lv: [2, 3], make: () => {
    const n = pick(NAMES), start = 10 * int(1, 10), per = 5 * int(2, 10), w = int(2, 10), goal = start + per * w;
    return { format: 'number', answer: w, prompt: `${n} has ₹${start} and saves ₹${per} every week. After how many weeks will ${n} have ₹${goal}?`, viz: { type: 'steps', lines: [`${start} + ${per}w = ${goal}`, `${per}w = ${goal - start}`, `w = ${w}`], start: 1 },
      hint: `Write an equation: ${start} + ${per}w = ${goal}.`, explain: `${start} + ${per}w = ${goal}\n${per}w = ${goal} − ${start} = ${goal - start}\nw = ${goal - start} ÷ ${per} = ${w} weeks.`, praise: 'Savings solved!' };
  } },
  { id: 'both-sides', lv: [3, 3], g: [8, 10], make: () => {
    const x = nz(-8, 8), a = int(3, 9), c = int(1, a - 1), b = nz(-12, 12), d = (a - c) * x + b;
    return { format: 'number', answer: x, prompt: `Solve: ${poly({ x: a, c: b })} = ${poly({ x: c, c: d })}`,
      viz: { type: 'steps', lines: [`${poly({ x: a, c: b })} = ${poly({ x: c, c: d })}`, `${poly({ x: a - c, c: b })} = ${fmt(d)}`, `${poly({ x: a - c })} = ${fmt(d - b)}`, `x = ${fmt(x)}`], start: 1 },
      hint: `Get the x terms on one side: subtract ${c}x from both sides.`, explain: `Subtract ${c}x: ${poly({ x: a - c, c: b })} = ${fmt(d)}.\n${b > 0 ? 'Subtract' : 'Add'} ${Math.abs(b)}: ${poly({ x: a - c })} = ${fmt(d - b)}.\nDivide by ${a - c}: x = ${fmt(x)}.`, praise: 'Variables on both sides — conquered!' };
  } },
];

export const substitution = [
  { id: 'eval', w: 3, make: ({ grade, level }) => {
    if (grade <= 6) {
      const a = int(1, 9), b = int(1, 9), p = int(2, 5), q = int(2, 5); const r = p * a + q * b;
      return { format: 'number', answer: r, prompt: `Find the value of ${p}a + ${q}b when a = ${a} and b = ${b}.`, viz: { type: 'steps', lines: [`${p}a + ${q}b`, `= ${p} × ${a} + ${q} × ${b}`, `= ${p * a} + ${q * b}`, `= ${r}`], start: 1 }, hint: 'Replace each letter with its value.', explain: `${p} × ${a} + ${q} × ${b} = ${p * a} + ${q * b} = ${r}.`, praise: 'Substituted!' };
    }
    if (grade <= 7 || level === 1) {
      const x = nz(-6, 6), y = nz(-6, 6), p = int(2, 5), q = int(2, 5); const r = p * x - q * y;
      return { format: 'number', answer: r, prompt: `Find the value of ${p}x − ${q}y when x = ${fmt(x)} and y = ${fmt(y)}.`, viz: { type: 'steps', lines: [`${p}x − ${q}y`, `= ${p} × ${par(x)} − ${q} × ${par(y)}`, `= ${fmt(p * x)} − ${par(q * y)}`, `= ${fmt(r)}`], start: 1 }, hint: 'Use brackets around negative numbers when you substitute.', explain: `${p} × ${par(x)} − ${q} × ${par(y)} = ${fmt(p * x)} − ${par(q * y)} = ${fmt(r)}.`, praise: 'Careful with signs — nailed it!' };
    }
    const x = nz(-4, 5), b = nz(-6, 6), c = nz(-9, 9); const r = x * x + b * x + c;
    return { format: 'number', answer: r, prompt: `Find the value of ${quad(b, c)} when x = ${fmt(x)}.`, viz: { type: 'steps', lines: [quad(b, c), `= ${par(x)}² ${b < 0 ? '−' : '+'} ${Math.abs(b)} × ${par(x)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `= ${x * x} ${b * x < 0 ? '−' : '+'} ${Math.abs(b * x)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `= ${fmt(r)}`], start: 1 },
      hint: `${par(x)}² = ${x * x} (a negative squared is positive).`, explain: `x² = ${x * x}, ${fmt(b)}x = ${fmt(b * x)}.\n${x * x} + ${par(b * x)} + ${par(c)} = ${fmt(r)}.`, praise: 'Quadratic substitution done!' };
  } },
  { id: 'formula', lv: [2, 3], make: ({ grade }) => {
    const F = [
      () => { const l = int(3, 15), w = int(2, 10); return { f: 'P = 2(l + w)', vals: `l = ${l} and w = ${w}`, ans: 2 * (l + w), lines: [`P = 2(${l} + ${w})`, `= 2 × ${l + w}`, `= ${2 * (l + w)}`], ask: 'P' }; },
      () => { const u = int(0, 10), a = int(1, 5), t = int(2, 8); return { f: 'v = u + at', vals: `u = ${u}, a = ${a} and t = ${t}`, ans: u + a * t, lines: [`v = ${u} + ${a} × ${t}`, `= ${u} + ${a * t}`, `= ${u + a * t}`], ask: 'v' }; },
      () => { const c = 5 * int(-4, 20); return { f: 'F = 9C ÷ 5 + 32', vals: `C = ${fmt(c)}`, ans: (9 * c) / 5 + 32, lines: [`F = 9 × ${par(c)} ÷ 5 + 32`, `= ${fmt(9 * c)} ÷ 5 + 32`, `= ${fmt((9 * c) / 5)} + 32`, `= ${fmt((9 * c) / 5 + 32)}`], ask: 'F' }; },
      () => { const a = int(2, 10), b = int(2, 10), h = 2 * int(1, 6); return { f: 'A = ½(a + b)h', vals: `a = ${a}, b = ${b} and h = ${h}`, ans: ((a + b) * h) / 2, lines: [`A = ½ × (${a} + ${b}) × ${h}`, `= ½ × ${a + b} × ${h}`, `= ${((a + b) * h) / 2}`], ask: 'A' }; },
      () => { const m = nz(-4, 4), x = nz(-5, 5), c = nz(-6, 6); return { f: 'y = mx + c', vals: `m = ${fmt(m)}, x = ${fmt(x)} and c = ${fmt(c)}`, ans: m * x + c, lines: [`y = ${par(m)} × ${par(x)} + ${par(c)}`, `= ${fmt(m * x)} + ${par(c)}`, `= ${fmt(m * x + c)}`], ask: 'y' }; },
    ];
    const t = pick(grade <= 7 ? F.slice(0, 2) : F)();
    return { format: 'number', answer: t.ans, prompt: `Use the formula ${t.f} to find ${t.ask} when ${t.vals}.`, viz: { type: 'steps', lines: t.lines, start: 1 }, hint: 'Substitute every value, then follow the order of operations.', explain: t.lines.join('\n'), praise: 'Formula fluency!' };
  } },
  { id: 'which-x', lv: [3, 3], make: () => {
    const a = int(2, 6), x = int(-4, 8), b = nz(-10, 10), r = a * x + b;
    return { format: 'mcq', ...mcq(x, [x + 1, x - 1, x + 2, -x], { min: -Infinity }), layout: 'row', prompt: `For which value of x does ${poly({ x: a, c: b })} equal ${fmt(r)}?`,
      viz: { type: 'machine', rule: [['×', a], [b < 0 ? '−' : '+', Math.abs(b)]], input: x, showRule: true, varName: 'x', hideInput: true }, hint: 'Try each choice: substitute it and see which gives the right value.',
      explain: `Try x = ${fmt(x)}: ${a} × ${par(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(r)} ✓`, praise: 'Trial and improvement wins!' };
  } },
];

const pt = (x, y) => `(${fmt(x)}, ${fmt(y)})`;
function coordRange(grade) { return grade <= 5 ? { min: 0, max: 10 } : { min: -6, max: 6 }; }
const QUAD = (x, y) => (x > 0 && y > 0 ? 'I' : x < 0 && y > 0 ? 'II' : x < 0 && y < 0 ? 'III' : 'IV');
export const coordinatePlane = [
  { id: 'plot', w: 3, make: ({ grade }) => {
    const r = coordRange(grade); const x = r.min ? nz(r.min + 1, r.max - 1) : int(1, 9), y = r.min ? nz(r.min + 1, r.max - 1) : int(1, 9);
    return { format: 'viz', prompt: `Plot the point ${pt(x, y)}.`, sub: 'Tap the grid to place your point, then press Check.', viz: { type: 'coord', ...r }, solution: { x, y }, check: (v) => v && v.x === x && v.y === y, answerText: pt(x, y),
      hint: `Start at (0, 0). Move ${Math.abs(x)} ${x >= 0 ? 'right' : 'left'} first (x), then ${Math.abs(y)} ${y >= 0 ? 'up' : 'down'} (y).`,
      explain: `The first number (x = ${fmt(x)}) tells you to go ${x >= 0 ? 'right' : 'left'} ${Math.abs(x)}.\nThe second number (y = ${fmt(y)}) tells you to go ${y >= 0 ? 'up' : 'down'} ${Math.abs(y)}.`, praise: `Plotted! ${pt(x, y)} is right there.` };
  } },
  { id: 'read', lv: [1, 2], make: ({ grade }) => {
    const r = coordRange(grade); const x = r.min ? nz(-5, 5) : int(1, 9); let y = r.min ? nz(-5, 5) : int(1, 9); if (x === y) y = r.min ? -y : (y % 9) + 1;
    const opts = [pt(y, x), pt(-x, y), pt(x, -y), pt(x + 1, y)].filter((o) => !(r.min === 0 && /−/.test(o)));
    return { format: 'mcq', ...mcqText(pt(x, y), opts), layout: 'row', prompt: 'What are the coordinates of point A?', vis: true, viz: { type: 'coord', ...r, points: [{ x, y, label: 'A' }] },
      hint: 'Read across (x) first, then up or down (y). "Along the corridor, then up the stairs."', explain: `Point A is ${Math.abs(x)} ${x >= 0 ? 'right' : 'left'} and ${Math.abs(y)} ${y >= 0 ? 'up' : 'down'}, so A = ${pt(x, y)}.`, praise: 'Coordinate reader!' };
  } },
  { id: 'quadrant', lv: [2, 2], g: [6, 8], make: () => {
    const x = nz(-6, 6), y = nz(-6, 6); const q = QUAD(x, y);
    return { format: 'mcq', ...mcqFixed(['I', 'II', 'III', 'IV'], q), prompt: `In which quadrant is the point ${pt(x, y)}?`, viz: { type: 'coord', min: -6, max: 6, quadrants: true, reveal: [{ x, y }] },
      hint: 'Quadrant I is top right; then go anticlockwise: II top left, III bottom left, IV bottom right.', explain: `x is ${x > 0 ? 'positive (right)' : 'negative (left)'} and y is ${y > 0 ? 'positive (up)' : 'negative (down)'}.\nSo ${pt(x, y)} is in quadrant ${q}.`, praise: 'Quadrant correct!' };
  } },
  { id: 'move', lv: [3, 3], make: ({ grade }) => {
    const r = coordRange(grade); const lim = r.min ? 5 : 9;
    const x = r.min ? int(-3, 3) : int(1, 4), y = r.min ? int(-3, 3) : int(1, 4), dx = r.min ? nz(-3, 3) : int(1, 4), dy = r.min ? nz(-3, 3) : int(1, 4);
    const X = x + dx, Y = y + dy; if (Math.abs(X) > lim || Math.abs(Y) > lim || X < r.min || Y < r.min) return null;
    return { format: 'viz', prompt: `Start at ${pt(x, y)}. Move ${Math.abs(dx)} ${dx > 0 ? 'right' : 'left'} and ${Math.abs(dy)} ${dy > 0 ? 'up' : 'down'}. Plot where you end up.`, viz: { type: 'coord', ...r, points: [{ x, y, label: 'S' }] },
      solution: { x: X, y: Y }, check: (v) => v && v.x === X && v.y === Y, answerText: pt(X, Y), hint: `Right/left changes x; up/down changes y.`,
      explain: `x: ${fmt(x)} ${dx > 0 ? '+' : '−'} ${Math.abs(dx)} = ${fmt(X)}.\ny: ${fmt(y)} ${dy > 0 ? '+' : '−'} ${Math.abs(dy)} = ${fmt(Y)}.\nYou end at ${pt(X, Y)}.`, praise: 'Navigation expert!' };
  } },
  { id: 'rectangle', lv: [3, 3], g: [6, 8], make: () => {
    const x1 = int(-5, 0), x2 = int(1, 5), y1 = int(-5, 0), y2 = int(1, 5);
    const corners = [[x1, y1], [x2, y1], [x2, y2], [x1, y2]]; const k = int(0, 3); const [X, Y] = corners[k];
    const shown = corners.filter((_, i) => i !== k);
    return { format: 'viz', prompt: `Three corners of a rectangle are ${shown.map(([a, b]) => pt(a, b)).join(', ')}. Plot the fourth corner.`,
      viz: { type: 'coord', min: -6, max: 6, points: shown.map(([x, y], i) => ({ x, y, label: 'ABC'[i] })) }, solution: { x: X, y: Y }, check: (v) => v && v.x === X && v.y === Y, answerText: pt(X, Y),
      hint: 'A rectangle has straight sides: the missing corner lines up with two of the others.', explain: `The missing corner shares its x with one corner and its y with another: ${pt(X, Y)}.`, praise: 'Rectangle complete!' };
  } },
  { id: 'reflect', lv: [3, 3], g: [7, 8], make: () => {
    const x = nz(-5, 5), y = nz(-5, 5), axis = pick(['x', 'y']); const [X, Y] = axis === 'x' ? [x, -y] : [-x, y];
    return { format: 'viz', prompt: `Reflect ${pt(x, y)} in the ${axis}-axis. Plot the image.`, viz: { type: 'coord', min: -6, max: 6, points: [{ x, y, label: 'P' }], mirrorAxis: axis },
      solution: { x: X, y: Y }, check: (v) => v && v.x === X && v.y === Y, answerText: pt(X, Y), hint: axis === 'x' ? 'Reflecting in the x-axis flips up/down: the y sign changes.' : 'Reflecting in the y-axis flips left/right: the x sign changes.',
      explain: `In the ${axis}-axis, the ${axis === 'x' ? 'y' : 'x'}-coordinate changes sign.\n${pt(x, y)} → ${pt(X, Y)}.`, praise: 'Mirror magic!' };
  } },
];

const SUPR = (n) => sup(n);
export const exponents = [
  { id: 'evaluate', w: 3, make: ({ grade, level }) => {
    let b, e;
    if (grade <= 6 || level === 1) { [b, e] = pick([[2, int(2, 6)], [3, int(2, 4)], [int(4, 10), 2], [int(2, 5), 3], [10, int(2, 5)]]); }
    else { b = pick([-2, -3, -4, -5, 2, 3, 4, 5]); e = level === 3 ? int(3, 4) : int(2, 4); }
    const r = b ** e; const shown = b < 0 ? `(${fmt(b)})${SUPR(e)}` : `${b}${SUPR(e)}`;
    return { format: 'number', answer: r, prompt: `What is ${shown}?`, viz: b > 0 && b <= 5 && e <= 4 ? { type: 'power', base: b, exp: e } : { type: 'steps', lines: [Array(e).fill(par(b)).join(' × '), `= ${fmt(r)}`], start: 1 },
      hint: `${shown} means ${e} copies of ${par(b)} multiplied together — NOT ${b} × ${e}.`, explain: `${shown} = ${Array(e).fill(par(b)).join(' × ')} = ${fmt(r)}.`, praise: `Powerful! ${shown} = ${fmt(r)}.` };
  } },
  { id: 'expanded', lv: [1, 1], make: () => {
    const b = int(2, 9), e = int(2, 5); if (b === e) return null;
    const good = Array(e).fill(b).join(' × ');
    return { format: 'mcq', ...mcqText(good, [`${b} × ${e}`, Array(b).fill(e).join(' × '), Array(e).fill(b).join(' + ')]), layout: 'list', prompt: `Which is the same as ${b}${SUPR(e)}?`, viz: b <= 5 && e <= 4 ? { type: 'power', base: b, exp: e } : null,
      hint: 'The small raised number says how many times to multiply the base by itself.', explain: `${b}${SUPR(e)} = ${good} = ${fmt(b ** e)}.`, praise: 'Exponent expert!' };
  } },
  { id: 'laws', lv: [2, 3], g: [7, 9], make: () => {
    const b = int(2, 9), m = int(2, 9), n = int(2, 6); const t = pick(['mul', 'div', 'pow']);
    if (t === 'div' && m <= n) return null;
    const ans = t === 'mul' ? m + n : t === 'div' ? m - n : m * n;
    const expr = t === 'mul' ? `${b}${SUPR(m)} × ${b}${SUPR(n)}` : t === 'div' ? `${b}${SUPR(m)} ÷ ${b}${SUPR(n)}` : `(${b}${SUPR(m)})${SUPR(n)}`;
    const rule = t === 'mul' ? 'When multiplying powers with the same base, ADD the exponents.' : t === 'div' ? 'When dividing powers with the same base, SUBTRACT the exponents.' : 'A power of a power: MULTIPLY the exponents.';
    return { format: 'number', answer: ans, prompt: `Write ${expr} as a single power of ${b}. What is the exponent?`, viz: { type: 'steps', lines: [expr, rule, `= ${b}${SUPR(ans)}`], start: 1, hideUntilDemo: true },
      hint: rule, explain: `${rule}\n${t === 'mul' ? `${m} + ${n}` : t === 'div' ? `${m} − ${n}` : `${m} × ${n}`} = ${ans}, so the answer is ${b}${SUPR(ans)}.`, praise: 'Exponent laws mastered!' };
  } },
  { id: 'sqrt', lv: [2, 2], make: () => {
    const r = int(2, 15);
    return { format: 'number', answer: r, prompt: `What is √${r * r}?`, viz: r <= 10 ? { type: 'array', rows: r, cols: r, hideUntilDemo: true } : null, hint: `Which number times itself makes ${r * r}?`, explain: `${r} × ${r} = ${r * r}, so √${r * r} = ${r}.`, praise: 'Square root superstar!' };
  } },
  { id: 'compare', lv: [2, 2], make: () => {
    const a = int(2, 5), b = int(2, 5); if (a === b || a ** b === b ** a) return null;
    const A = `${a}${SUPR(b)}`, B = `${b}${SUPR(a)}`; const ans = a ** b > b ** a ? A : B;
    return { format: 'mcq', ...mcqFixed([A, B], ans), prompt: `Which is greater: ${A} or ${B}?`, viz: null, hint: 'Work out each one fully.',
      explain: `${A} = ${a ** b} and ${B} = ${b ** a}.\nSo ${ans} is greater.`, praise: 'Power comparison champion!' };
  } },
  { id: 'scientific', lv: [3, 3], g: [8, 9], make: () => {
    const m = int(11, 99) / 10, e = int(3, 7); const n = Math.round(m * 10 ** e);
    const good = `${m} × 10${SUPR(e)}`;
    return { format: 'mcq', ...mcqText(good, [`${m} × 10${SUPR(e + 1)}`, `${fmt(m * 10)} × 10${SUPR(e - 1)}`, `${m} × 10${SUPR(e - 1)}`]), layout: 'row', prompt: `Write ${fmt(n)} in scientific notation.`, viz: null,
      hint: 'Scientific notation: a number from 1 to just under 10, times a power of 10.', explain: `Move the decimal point ${e} places left: ${fmt(n)} = ${m} × 10${SUPR(e)}.\n(${fmt(m * 10)} is not between 1 and 10, so that form is not scientific notation.)`, praise: 'Scientific!' };
  } },
];

const line = (m, b) => `y = ${poly({ x: m, c: b })}`;
export const linearFunctions = [
  { id: 'slope-graph', w: 2, make: () => {
    const m = nz(-3, 3), b = int(-3, 3);
    return { format: 'number', answer: m, prompt: 'What is the slope of this line?', vis: true, viz: { type: 'coord', min: -6, max: 6, lines: [{ m, b }], slopeTri: { x: 0, run: 1 } },
      hint: 'Slope = rise ÷ run. Move 1 to the right along the line: how far up (or down) do you go?', explain: `From x = 0 to x = 1, y changes from ${fmt(b)} to ${fmt(m + b)}.\nRise ${fmt(m)} ÷ run 1 = ${fmt(m)}. ${m > 0 ? 'Uphill → positive slope.' : 'Downhill → negative slope.'}`, praise: 'Slope spotted!' };
  } },
  { id: 'slope-points', lv: [2, 3], make: ({ level }) => {
    const x1 = int(-4, 2), y1 = int(-4, 4), run = int(1, 5), rise = nz(-8, 8); const x2 = x1 + run, y2 = y1 + rise;
    const [n, d] = [rise / gcd(rise, run), run / gcd(rise, run)];
    if (level < 3 && d !== 1) return null;
    const base = { prompt: `Find the slope of the line through ${pt(x1, y1)} and ${pt(x2, y2)}.`, viz: { type: 'coord', min: -6, max: 12, points: [{ x: x1, y: y1, label: 'A' }, { x: x2, y: y2, label: 'B' }], segment: true, slopeTri: { from: [x1, y1], to: [x2, y2] }, hideUntilDemo: true },
      hint: 'Slope = (y₂ − y₁) ÷ (x₂ − x₁).', explain: `Rise: ${fmt(y2)} − ${par(y1)} = ${fmt(rise)}.\nRun: ${fmt(x2)} − ${par(x1)} = ${run}.\nSlope = ${fmt(rise)} ÷ ${run} = ${d === 1 ? fmt(n) : frSimple(rise, run)}.`, praise: 'Rise over run — perfect!' };
    return d === 1 ? { ...base, format: 'number', answer: n } : { ...base, format: 'fraction', answer: { n, d } };
  } },
  { id: 'intercept', lv: [1, 1], make: () => {
    const m = nz(-4, 4), b = nz(-6, 6);
    return { format: 'number', answer: b, prompt: `What is the y-intercept of ${line(m, b)}?`, viz: { type: 'coord', min: -8, max: 8, lines: [{ m, b }], reveal: [{ x: 0, y: b }] },
      hint: 'The y-intercept is where the line crosses the y-axis (where x = 0).', explain: `In y = mx + c, c is the y-intercept.\nWhen x = 0, y = ${fmt(b)}. So the y-intercept is ${fmt(b)}.`, praise: 'Intercept identified!' };
  } },
  { id: 'equation', lv: [3, 3], make: () => {
    const m = nz(-3, 3), b = nz(-4, 4); if (m === b) return null;
    return { format: 'mcq', ...mcqText(line(m, b), [line(b, m), line(-m, b), line(m, -b)]), layout: 'row', prompt: 'Which equation matches this line?', vis: true, viz: { type: 'coord', min: -6, max: 6, lines: [{ m, b }], slopeTri: { x: 0, run: 1 } },
      hint: 'Find where it crosses the y-axis (c), then the slope (m).', explain: `It crosses the y-axis at ${fmt(b)}, so c = ${fmt(b)}.\nFor every 1 right it goes ${m > 0 ? 'up' : 'down'} ${Math.abs(m)}, so m = ${fmt(m)}.\nEquation: ${line(m, b)}.`, praise: 'Graph decoder!' };
  } },
  { id: 'f-of-x', lv: [1, 2], make: () => {
    const m = nz(-5, 5), b = nz(-9, 9), x = nz(-5, 6);
    return { format: 'number', answer: m * x + b, prompt: `f(x) = ${poly({ x: m, c: b })}. Find f(${fmt(x)}).`, viz: { type: 'machine', rule: [['×', m], [b < 0 ? '−' : '+', Math.abs(b)]], input: x, showRule: true, varName: 'x' },
      hint: `Replace x with ${fmt(x)}.`, explain: `f(${fmt(x)}) = ${fmt(m)} × ${par(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(m * x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(m * x + b)}.`, praise: 'Function evaluated!' };
  } },
  { id: 'plot-on-line', lv: [2, 2], make: () => {
    const m = nz(-2, 2), b = int(-2, 2), x = nz(-3, 3), y = m * x + b; if (Math.abs(y) > 6) return null;
    return { format: 'viz', prompt: `The line is ${line(m, b)}. Plot the point on the line where x = ${fmt(x)}.`, viz: { type: 'coord', min: -6, max: 6, lines: [{ m, b }] }, solution: { x, y }, check: (v) => v && v.x === x && v.y === y, answerText: pt(x, y),
      hint: `Substitute x = ${fmt(x)} into the equation to find y.`, explain: `y = ${fmt(m)} × ${par(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(y)}.\nThe point is ${pt(x, y)}.`, praise: 'Right on the line!' };
  } },
];

const eqStr = (a, b, c) => `${poly({ x: a, y: b })} = ${fmt(c)}`;
export const systems = [
  { id: 'graph', w: 2, make: () => {
    const x = int(-4, 4), y = int(-4, 4); const m1 = nz(-2, 2); let m2 = nz(-2, 2); if (m2 === m1) m2 = -m1;
    const b1 = y - m1 * x, b2 = y - m2 * x;
    return { format: 'viz', prompt: `Plot the point where ${line(m1, b1)} and ${line(m2, b2)} meet.`, sub: 'That point is the solution of the system.', viz: { type: 'coord', min: -6, max: 6, lines: [{ m: m1, b: b1 }, { m: m2, b: b2, color: '#FF7A59' }] },
      solution: { x, y }, check: (v) => v && v.x === x && v.y === y, answerText: pt(x, y), hint: 'Look for the crossing point of the two lines.', explain: `The lines cross at ${pt(x, y)}.\nCheck: ${fmt(m1)}×${par(x)} ${b1 < 0 ? '−' : '+'} ${Math.abs(b1)} = ${fmt(y)} ✓ and ${fmt(m2)}×${par(x)} ${b2 < 0 ? '−' : '+'} ${Math.abs(b2)} = ${fmt(y)} ✓`, praise: 'Intersection found!' };
  } },
  { id: 'check', lv: [1, 1], make: () => {
    const x = int(-4, 5), y = int(-4, 5), a = nz(-3, 3), b = nz(-3, 3), c = nz(-3, 3), d = nz(-3, 3); if (a * d - b * c === 0) return null;
    const yes = chance(0.5); const ty = yes ? y : y + 1;
    return { format: 'mcq', ...mcqFixed(['Yes', 'No'], yes ? 'Yes' : 'No'), prompt: `Is ${pt(x, ty)} a solution of both equations?\n${eqStr(a, b, a * x + b * y)}\n${eqStr(c, d, c * x + d * y)}`, viz: null,
      hint: 'Substitute into BOTH equations. Both must be true.', explain: `The actual solution is ${pt(x, y)}. ${yes ? 'Substituting makes both equations true.' : `With ${pt(x, ty)}, at least one equation is false.`}`, praise: 'Checked both — great habit!' };
  } },
  { id: 'substitute', lv: [2, 2], make: () => {
    const x = int(-5, 6), m = nz(-3, 3), c = int(-5, 5), y = m * x + c; const a = nz(1, 3), b = nz(1, 3); if (a + b * m === 0) return null;
    return { format: 'number', answer: x, prompt: `Solve for x:\ny = ${poly({ x: m, c })}\n${eqStr(a, b, a * x + b * y)}`,
      viz: { type: 'steps', lines: [`${poly({ x: a })} + ${b}(${poly({ x: m, c })}) = ${fmt(a * x + b * y)}`, `${poly({ x: a + b * m, c: b * c })} = ${fmt(a * x + b * y)}`, `${poly({ x: a + b * m })} = ${fmt((a + b * m) * x)}`, `x = ${fmt(x)}`], start: 1 },
      hint: 'Replace y in the second equation with the expression from the first.', explain: `Substitute y: ${poly({ x: a })} + ${b}(${poly({ x: m, c })}) = ${fmt(a * x + b * y)}.\n${poly({ x: a + b * m, c: b * c })} = ${fmt(a * x + b * y)} → x = ${fmt(x)}.`, praise: 'Substitution solved!' };
  } },
  { id: 'eliminate', lv: [2, 3], make: ({ level }) => {
    if (level === 2) {
      const x = int(-3, 9), y = int(-3, 9); const ask = pick(['x', 'y']);
      return { format: 'number', answer: ask === 'x' ? x : y, prompt: `Solve for ${ask}:\nx + y = ${fmt(x + y)}\nx − y = ${fmt(x - y)}`,
        viz: { type: 'steps', lines: [`Add the equations: 2x = ${fmt(2 * x)}`, `x = ${fmt(x)}`, `y = ${fmt(x + y)} − ${par(x)} = ${fmt(y)}`], start: 0, hideUntilDemo: true },
        hint: 'Add the two equations: the y terms cancel.', explain: `Adding: 2x = ${fmt(2 * x)}, so x = ${fmt(x)}.\nThen y = ${fmt(x + y)} − ${par(x)} = ${fmt(y)}.`, praise: 'Elimination expert!' };
    }
    const x = nz(-5, 5), y = nz(-5, 5), a = int(1, 4), b = nz(-4, 4), c = int(1, 4), d = nz(-4, 4); if (a * d - b * c === 0) return null;
    return { format: 'number', answer: x, prompt: `Solve for x:\n${eqStr(a, b, a * x + b * y)}\n${eqStr(c, d, c * x + d * y)}`, viz: null,
      hint: `Multiply the equations so the y terms have the same size, then add or subtract.`, explain: `Multiply eq 1 by ${Math.abs(d)} and eq 2 by ${Math.abs(b)} to match the y terms, then eliminate y.\nYou get ${a * d - b * c}x = ${fmt((a * d - b * c) * x)}, so x = ${fmt(x)} (and y = ${fmt(y)}).`, praise: 'System solved!' };
  } },
  { id: 'word', lv: [3, 3], make: () => {
    const A = int(3, 15), C = int(2, 15), pa = 10 * int(5, 15), pc = 10 * int(2, 4);
    return { format: 'number', answer: A, prompt: `A cinema sold ${A + C} tickets for ₹${fmt(A * pa + C * pc)}. Adult tickets cost ₹${pa} and child tickets cost ₹${pc}. How many adult tickets were sold?`,
      viz: { type: 'steps', lines: [`a + c = ${A + C}`, `${pa}a + ${pc}c = ${A * pa + C * pc}`, `${pa}a + ${pc}(${A + C} − a) = ${A * pa + C * pc}`, `${pa - pc}a = ${(pa - pc) * A}`, `a = ${A}`], start: 2, hideUntilDemo: true },
      hint: 'Let a = adults, c = children. Write one equation for tickets and one for money.', explain: `a + c = ${A + C} and ${pa}a + ${pc}c = ${A * pa + C * pc}.\nSubstitute c = ${A + C} − a: ${pa - pc}a = ${(pa - pc) * A}, so a = ${A}.`, praise: 'Real-world system solved!' };
  } },
];

function roots() { let r1 = int(-5, 5), r2 = int(-5, 5); if (r1 === r2) r2 = r1 + pick([2, 3, -2]); if (Math.abs(r1 - r2) > 6) r2 = r1 + Math.sign(r2 - r1) * 4; return [Math.min(r1, r2), Math.max(r1, r2)]; }
const factored = (p, q) => `(x ${p > 0 ? '−' : '+'} ${Math.abs(p)})(x ${q > 0 ? '−' : '+'} ${Math.abs(q)})`.replace(/\(x [+−] 0\)/g, 'x');
export const quadratics = [
  { id: 'graph-roots', lv: [1, 2], make: () => {
    const [p, q] = roots(); const b = -(p + q), c = p * q;
    const good = `x = ${fmt(p)} and x = ${fmt(q)}`;
    return { format: 'mcq', ...mcqText(good, [`x = ${fmt(-p)} and x = ${fmt(-q)}`, `x = ${fmt(c)}`, `x = ${fmt(p)} and x = ${fmt(c)}`]), layout: 'list', prompt: `Where does y = ${quad(b, c)} cross the x-axis?`, vis: true,
      viz: { type: 'coord', xmin: -7, xmax: 7, ymin: Math.min(-2, Math.floor(-((q - p) ** 2) / 4) - 1), ymax: 8, parabola: { a: 1, b, c } },
      hint: 'Look where the curve touches the horizontal (x) axis.', explain: `The parabola crosses the x-axis at x = ${fmt(p)} and x = ${fmt(q)}.\nCheck: ${quad(b, c)} = ${factored(p, q)}, which is 0 when x = ${fmt(p)} or x = ${fmt(q)}.`, praise: 'Roots revealed!' };
  } },
  { id: 'factor', w: 2, lv: [2, 3], make: () => {
    const [p, q] = roots(); if (p === 0 || q === 0) return null; const b = -(p + q), c = p * q;
    return { format: 'mcq', ...mcqText(factored(p, q), [factored(-p, -q), factored(p, -q), factored(1, c === 1 ? 2 : c)]), layout: 'list', prompt: `Factor ${quad(b, c)}.`,
      viz: { type: 'steps', lines: [`Find two numbers that multiply to ${fmt(c)} and add to ${fmt(b)}`, `${fmt(-p)} × ${par(-q)} = ${fmt(c)},  ${fmt(-p)} + ${par(-q)} = ${fmt(b)}`, `= ${factored(p, q)}`], start: 0, hideUntilDemo: true },
      hint: `Find two numbers that multiply to ${fmt(c)} and add to ${fmt(b)}.`, explain: `${fmt(-p)} × ${par(-q)} = ${fmt(c)} and ${fmt(-p)} + ${par(-q)} = ${fmt(b)}.\nSo ${quad(b, c)} = ${factored(p, q)}.`, praise: 'Factoring finesse!' };
  } },
  { id: 'solve', lv: [2, 3], make: () => {
    const [p, q] = roots(); const b = -(p + q), c = p * q; const big = chance(0.5);
    return { format: 'number', answer: big ? q : p, prompt: `Solve ${quad(b, c)} = 0. What is the ${big ? 'larger' : 'smaller'} solution?`,
      viz: { type: 'coord', xmin: -7, xmax: 7, ymin: Math.min(-2, Math.floor(-((q - p) ** 2) / 4) - 1), ymax: 8, parabola: { a: 1, b, c }, hideUntilDemo: true },
      hint: 'Factor, then set each bracket equal to 0.', explain: `${quad(b, c)} = ${factored(p, q)} = 0.\nSo x = ${fmt(p)} or x = ${fmt(q)}. The ${big ? 'larger' : 'smaller'} is ${fmt(big ? q : p)}.`, praise: 'Quadratic conquered!' };
  } },
  { id: 'vertex', lv: [3, 3], make: () => {
    const h = nz(-4, 4), k = nz(-4, 4);
    const f = `y = (x ${h > 0 ? '−' : '+'} ${Math.abs(h)})² ${k > 0 ? '+' : '−'} ${Math.abs(k)}`;
    return { format: 'mcq', ...mcqText(pt(h, k), [pt(-h, k), pt(h, -k), pt(k, h)]), layout: 'row', prompt: `What is the vertex of ${f}?`, viz: { type: 'coord', xmin: -7, xmax: 7, ymin: -6, ymax: 8, parabola: { a: 1, b: -2 * h, c: h * h + k }, hideUntilDemo: true },
      hint: 'In y = (x − h)² + k, the vertex is (h, k). Watch the sign inside the bracket!', explain: `y = (x − h)² + k has vertex (h, k).\nHere h = ${fmt(h)} and k = ${fmt(k)}, so the vertex is ${pt(h, k)}.`, praise: 'Vertex victory!' };
  } },
  { id: 'evaluate', lv: [1, 1], make: () => {
    const b = nz(-5, 5), c = nz(-6, 6), x = nz(-4, 4); const r = x * x + b * x + c;
    return { format: 'number', answer: r, prompt: `If y = ${quad(b, c)}, what is y when x = ${fmt(x)}?`, viz: { type: 'steps', lines: [`y = ${par(x)}² ${b < 0 ? '−' : '+'} ${Math.abs(b)} × ${par(x)} ${c < 0 ? '−' : '+'} ${Math.abs(c)}`, `= ${x * x} + ${par(b * x)} + ${par(c)}`, `= ${fmt(r)}`], start: 1 },
      hint: `Square ${fmt(x)} first: ${par(x)}² = ${x * x}.`, explain: `${x * x} + ${par(b * x)} + ${par(c)} = ${fmt(r)}.`, praise: 'Evaluated!' };
  } },
  { id: 'discriminant', lv: [3, 3], g: [10, 10], make: () => {
    const kind = pick([0, 1, 2]); let b, c;
    if (kind === 2) { const [p, q] = roots(); b = -(p + q); c = p * q; } else if (kind === 1) { const p = nz(-5, 5); b = -2 * p; c = p * p; } else { b = int(-4, 4); c = Math.floor((b * b) / 4) + int(1, 5); }
    return { format: 'mcq', ...mcqFixed(['0', '1', '2'], String(kind)), prompt: `How many real solutions does ${quad(b, c)} = 0 have?`, viz: { type: 'coord', xmin: -7, xmax: 7, ymin: -6, ymax: 10, parabola: { a: 1, b, c }, hideUntilDemo: true },
      hint: 'Use the discriminant b² − 4ac: positive → 2, zero → 1, negative → 0.', explain: `b² − 4ac = ${par(b)}² − 4 × 1 × ${par(c)} = ${b * b - 4 * c}.\n${b * b - 4 * c > 0 ? 'Positive → 2 real solutions.' : b * b - 4 * c === 0 ? 'Zero → 1 real solution.' : 'Negative → no real solutions.'}`, praise: 'Discriminant decoded!' };
  } },
];

export default {
  'algebra-patterns': algebraPatterns, variables, expressions, 'simplifying-expressions': simplifying, 'one-step-equations': oneStepEq,
  'two-step-equations': twoStepEq, substitution, 'coordinate-plane': coordinatePlane, exponents, 'linear-functions': linearFunctions,
  'systems-of-equations': systems, quadratics,
};
