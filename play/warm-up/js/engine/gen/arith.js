// Arithmetic generators
import { int, pick, chance, shuffle, sample, nz, distinctInts, fmt, mcq, mcqText, mcqFixed, byGrade, columnSteps, twoNames, NAMES, money, fix } from './util.js';

const ICONS = ['apple', 'star', 'heart', 'ball', 'fish', 'flower', 'candy'];
const PL = { apple: 'apples', star: 'stars', heart: 'hearts', ball: 'balls', fish: 'fish', flower: 'flowers', candy: 'sweets' };
const THINGS = ['marbles', 'stickers', 'mangoes', 'pencils', 'shells', 'cards', 'balloons', 'laddoos', 'books', 'beads'];

function addPair(g, level) {
  if (g === 0) { const s = level === 1 ? int(2, 5) : int(4, 10); const a = int(1, s - 1); return [a, s - a]; }
  if (g === 1) { if (level === 1) { const s = int(3, 10); const a = int(1, s - 1); return [a, s - a]; } const a = int(level === 3 ? 6 : 2, 9), b = int(level === 3 ? 10 - a + 1 : 2, 9); return [a, Math.min(b, 20 - a)]; }
  if (g === 2) {
    if (level === 1) { const a = int(11, 80), b = int(1, 9 - (a % 10)) + 10 * int(0, Math.floor((99 - a) / 10) - 1 > 0 ? Math.floor((99 - a) / 10) - 1 : 0); return [a, Math.max(1, b)]; }
    if (level === 2) { let a, b; do { a = int(15, 79); b = int(12, 99 - a); } while ((a % 10) + (b % 10) < 10); return [a, b]; }
    return [int(105, 600), int(105, 380)];
  }
  if (g === 3) { if (level === 1) return [int(100, 500), int(100, 399)]; if (level === 2) return [int(125, 699), int(125, 299)]; return [int(1000, 5999), int(1000, 3999)]; }
  return level === 1 ? [int(1000, 5000), int(1000, 4000)] : level === 2 ? [int(2000, 6999), int(1500, 2999)] : [int(10000, 59999), int(10000, 39999)];
}
function addViz(a, b, op, g) {
  const res = op === '+' ? a + b : a - b;
  if (g <= 1 && Math.max(a, b, res) <= 20) {
    return op === '+' ? { type: 'objects', groups: [{ count: a, icon: 'star', color: '#7B4DFF' }, { count: b, icon: 'star', color: '#FF7A59' }], frames: true, sum: '+' }
      : { type: 'objects', groups: [{ count: a, icon: 'apple' }], frames: true, crossOut: b, sum: '−' };
  }
  if (Math.max(a, res) <= 100 && b <= 60) {
    const tens = Math.floor(b / 10), ones = b % 10, dir = op === '+' ? 1 : -1;
    const lo = Math.floor(Math.min(a, res) / 10) * 10, hi = Math.ceil(Math.max(a, res) / 10) * 10;
    const jumps = [];
    if (tens) jumps.push({ from: a, by: 10 * dir, count: tens });
    if (ones) jumps.push({ from: a + dir * tens * 10, by: dir, count: ones });
    return { type: 'numberline', min: lo, max: Math.max(hi, lo + 10), labelEvery: hi - lo > 40 ? 10 : 5, marker: a, jumps };
  }
  return { type: 'column', a, b, op };
}
function addExplain(a, b, op, g) {
  const res = op === '+' ? a + b : a - b;
  if (g <= 1 && Math.max(a, b, res) <= 20) return op === '+' ? `Start with ${a}, then count on ${b} more: ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}.\n${a} + ${b} = ${res}.` : `Start with ${a} and take away ${b}. Count back: ${Array.from({ length: b }, (_, i) => a - i - 1).join(', ')}.\n${a} − ${b} = ${res}.`;
  if (Math.max(a, res) <= 100 && b <= 60) {
    const tens = Math.floor(b / 10), ones = b % 10, s = op === '+' ? 1 : -1;
    const mid = a + s * tens * 10;
    return `Split ${b} into ${tens ? tens * 10 + ' and ' : ''}${ones}.\n${tens ? `${a} ${op} ${tens * 10} = ${mid}\n` : ''}${ones ? `${mid} ${op} ${ones} = ${res}` : ''}`.trim();
  }
  return [`Line up the digits by place value and work from the right.`, ...columnSteps(a, b, op), `${fmt(a)} ${op} ${fmt(b)} = ${fmt(res)}`].join('\n');
}

export const addition = [
  { id: 'add', w: 3, make: ({ grade, level }) => {
    const [a, b] = addPair(grade, level), s = a + b;
    const base = { prompt: `What is ${fmt(a)} + ${fmt(b)}?`, viz: addViz(a, b, '+', grade), hint: grade <= 1 ? `Start at the bigger number and count on.` : grade === 2 ? 'Add the tens first, then the ones.' : 'Start with the ones column. Carry if the sum is 10 or more.', explain: addExplain(a, b, '+', grade), praise: `Yes! ${fmt(a)} + ${fmt(b)} = ${fmt(s)}.` };
    return grade === 0 && level === 1 ? { ...base, format: 'mcq', ...mcq(s, [s + 1, s - 1, s + 2]) } : { ...base, format: 'number', answer: s };
  } },
  { id: 'missing', lv: [2, 3], g: [0, 3], make: ({ grade, level }) => {
    const [a, b] = addPair(grade, Math.min(level, 2)), s = a + b;
    return { format: 'number', answer: b, prompt: `${fmt(a)} + [[box]] = ${fmt(s)}\nWhat number is in the box?`,
      viz: s <= 100 ? { type: 'numberline', ...(s <= 20 ? { min: 0, max: 20 } : { min: Math.floor(a / 10) * 10, max: Math.ceil(s / 10) * 10, labelEvery: 5 }), marker: a, points: [{ v: s }], distance: [a, s] } : { type: 'steps', lines: [`${fmt(a)} + [[box]] = ${fmt(s)}`, `[[box]] = ${fmt(s)} − ${fmt(a)}`, `[[box]] = ${fmt(b)}`], start: 1 },
      hint: `How far is it from ${fmt(a)} to ${fmt(s)}? Count on, or work out ${fmt(s)} − ${fmt(a)}.`,
      explain: `The missing part is the jump from ${fmt(a)} to ${fmt(s)}.\n${fmt(s)} − ${fmt(a)} = ${fmt(b)}, so ${fmt(a)} + ${fmt(b)} = ${fmt(s)}.`, praise: 'You found the missing number!' };
  } },
  { id: 'word', lv: [2, 3], make: ({ grade, level }) => {
    const [a, b] = addPair(grade, level), [n1, n2] = twoNames(), t = pick(THINGS);
    const tpl = pick([
      `${n1} has ${fmt(a)} ${t}. ${n2} gives ${n1} ${fmt(b)} more. How many ${t} does ${n1} have now?`,
      `There are ${fmt(a)} ${t} in one box and ${fmt(b)} in another. How many ${t} are there altogether?`,
      `${n1} collected ${fmt(a)} ${t} on Monday and ${fmt(b)} on Tuesday. How many did ${n1} collect in total?`]);
    return { format: 'number', answer: a + b, prompt: tpl, viz: addViz(a, b, '+', grade), hint: 'Words like "more", "altogether" and "in total" tell you to add.', explain: `We put the two amounts together, so we add.\n` + addExplain(a, b, '+', grade), praise: `Great problem solving! The answer is ${fmt(a + b)}.` };
  } },
  { id: 'make-ten', lv: [1, 2], g: [0, 1], make: () => {
    const a = int(1, 9), ans = 10 - a;
    return { format: 'mcq', ...mcq(ans, [ans + 1, ans - 1, a]), prompt: `What number makes 10 with ${a}?`, sub: `${a} + [[box]] = 10`,
      viz: { type: 'objects', groups: [{ count: a, icon: 'ball', color: '#3BB3FF' }, { count: ans, icon: 'ball', color: '#FFD93D', ghost: true }], frames: true, sum: '+' },
      hint: 'Count the empty spaces in the ten frame.', explain: `A ten frame holds 10. ${a} spaces are full, so ${ans} are empty.\n${a} + ${ans} = 10.`, praise: `Yes! ${a} and ${ans} make 10.` };
  } },
  { id: 'spot', lv: [3, 3], g: [2, 4], make: ({ grade }) => {
    const mk = () => addPair(grade, 2);
    let [a, b] = mk(); let guard = 0;
    while (guard++ < 30) { const da = String(a).split('').reverse(), db = String(b).split('').reverse(); if (da.some((d, i) => +d + +(db[i] || 0) >= 10)) break; [a, b] = mk(); }
    const noCarry = Number(String(a).split('').reverse().map((d, i) => (+d + +(String(b).split('').reverse()[i] || 0)) % 10).reverse().join(''));
    if (noCarry === a + b) return null;
    const [c, d] = mk(), [e, f] = mk();
    const sums = shuffle([{ t: `${fmt(a)} + ${fmt(b)} = ${fmt(noCarry)}`, bad: true }, { t: `${fmt(c)} + ${fmt(d)} = ${fmt(c + d)}` }, { t: `${fmt(e)} + ${fmt(f)} = ${fmt(e + f)}` }]);
    const badT = sums.find((s) => s.bad).t;
    return { format: 'mcq', choices: sums.map((s) => ({ label: s.t, value: s.t })), answer: badT, layout: 'list', prompt: 'One of these sums is wrong. Which one?',
      viz: { type: 'column', a, b, op: '+' }, hint: 'Check each one by adding the ones first. Did someone forget to carry?',
      explain: `${fmt(a)} + ${fmt(b)} should be ${fmt(a + b)}, not ${fmt(noCarry)}.\nThe mistake: the carried 1 was forgotten.\n` + columnSteps(a, b, '+').join('\n'), praise: 'Excellent checking! You spotted the forgotten carry.' };
  } },
  { id: 'match', lv: [2, 2], g: [1, 2], make: ({ grade }) => {
    const sums = distinctInts(4, grade === 1 ? 6 : 20, grade === 1 ? 18 : 99);
    const pairs = sums.map((s) => { const a = int(1, s - 1); return { l: { label: `${a} + ${s - a}`, value: String(s) }, r: { label: fmt(s), value: String(s) } }; });
    return { format: 'match', pairs, prompt: 'Match each sum to its answer.', viz: null, hint: 'Work out one sum at a time, then find its answer.',
      explain: pairs.map((p) => `${p.l.label} = ${p.r.label}`).join('\n'), praise: 'Perfect matching!' };
  } },
];

function subPair(g, level) {
  if (g <= 1) { const [a, b] = addPair(g, level); return [a + b, b]; }
  if (g === 2) {
    if (level === 1) { const a = int(25, 99), b = int(1, a % 10 || 1) + 10 * int(0, Math.floor(a / 10) - 1); return [a, Math.max(1, Math.min(b, a - 1))]; }
    if (level === 2) { let a, b; do { a = int(30, 99); b = int(11, a - 5); } while (a % 10 >= b % 10); return [a, b]; }
    return [int(300, 900), int(110, 290)];
  }
  if (g === 3) { if (level === 1) return [int(500, 999), int(100, 400)]; if (level === 2) { const a = int(400, 999); return [a, int(150, a - 100)]; } const a = int(1000, 9000); return [a, int(500, a - 200)]; }
  const a = level === 3 ? int(20000, 90000) : int(3000, 9999); return [a, int(Math.floor(a / 5), a - 100)];
}
export const subtraction = [
  { id: 'sub', w: 3, make: ({ grade, level }) => {
    const [a, b] = subPair(grade, level), d = a - b;
    const base = { prompt: `What is ${fmt(a)} − ${fmt(b)}?`, viz: addViz(a, b, '−', grade), hint: grade <= 1 ? 'Start at the bigger number and count back.' : grade === 2 ? 'Take away the tens first, then the ones.' : 'Start with the ones. If the top digit is smaller, regroup from the next place.', explain: addExplain(a, b, '−', grade), praise: `Yes! ${fmt(a)} − ${fmt(b)} = ${fmt(d)}.` };
    return grade === 0 && level === 1 ? { ...base, format: 'mcq', ...mcq(d, [d + 1, d - 1, a + b]) } : { ...base, format: 'number', answer: d };
  } },
  { id: 'missing', lv: [2, 3], g: [0, 3], make: ({ grade, level }) => {
    const [a, b] = subPair(grade, Math.min(level, 2)), d = a - b, first = level === 3 && chance(0.5);
    const prompt = first ? `[[box]] − ${fmt(b)} = ${fmt(d)}\nWhat number is in the box?` : `${fmt(a)} − [[box]] = ${fmt(d)}\nWhat number is in the box?`;
    const ans = first ? a : b;
    return { format: 'number', answer: ans, prompt,
      viz: a <= 100 ? { type: 'numberline', ...(a <= 20 ? { min: 0, max: 20 } : { min: Math.floor(d / 10) * 10, max: Math.ceil(a / 10) * 10, labelEvery: 5 }), points: [{ v: a }, { v: d }], distance: [d, a] } : { type: 'steps', lines: [first ? `[[box]] = ${fmt(d)} + ${fmt(b)}` : `[[box]] = ${fmt(a)} − ${fmt(d)}`, `[[box]] = ${fmt(ans)}`], start: 0 },
      hint: first ? `Think: what number take away ${fmt(b)} leaves ${fmt(d)}? Add them back together.` : `How far is it from ${fmt(d)} up to ${fmt(a)}?`,
      explain: first ? `Adding undoes subtracting: ${fmt(d)} + ${fmt(b)} = ${fmt(a)}.\nCheck: ${fmt(a)} − ${fmt(b)} = ${fmt(d)}.` : `${fmt(a)} − ${fmt(d)} = ${fmt(b)}.\nCheck: ${fmt(a)} − ${fmt(b)} = ${fmt(d)}.`, praise: 'Mystery solved!' };
  } },
  { id: 'word', lv: [2, 3], make: ({ grade, level }) => {
    const [a, b] = subPair(grade, level), [n1, n2] = twoNames(), t = pick(THINGS);
    const tpl = pick([
      [`${n1} had ${fmt(a)} ${t} and gave away ${fmt(b)}. How many ${t} are left?`, 'take away'],
      [`${n1} has ${fmt(a)} ${t}. ${n2} has ${fmt(b)}. How many more ${t} does ${n1} have?`, 'compare'],
      [`A shop had ${fmt(a)} ${t}. It sold ${fmt(b)}. How many ${t} does the shop have now?`, 'take away']]);
    return { format: 'number', answer: a - b, prompt: tpl[0], viz: addViz(a, b, '−', grade), hint: tpl[1] === 'compare' ? '"How many more" means find the difference: subtract.' : 'Some are taken away, so subtract.', explain: `${tpl[1] === 'compare' ? 'To compare, find the difference' : 'Some are taken away'}, so we subtract.\n` + addExplain(a, b, '−', grade), praise: `Well solved! The answer is ${fmt(a - b)}.` };
  } },
  { id: 'spot', lv: [3, 3], g: [2, 4], make: ({ grade }) => {
    let a, b, guard = 0;
    do { [a, b] = subPair(grade, 2); guard++; } while (guard < 40 && !String(a).split('').reverse().some((d, i) => +d < +(String(b).split('').reverse()[i] || 0)));
    const ra = String(a).split('').reverse(), rb = String(b).split('').reverse();
    const wrong = Number(ra.map((d, i) => Math.abs(+d - +(rb[i] || 0))).reverse().join(''));
    if (wrong === a - b) return null;
    return { format: 'mcq', ...mcqFixed([`Yes, it is correct`, `No, it should be ${fmt(a - b)}`], `No, it should be ${fmt(a - b)}`), layout: 'list',
      prompt: `${pick(NAMES)} worked out ${fmt(a)} − ${fmt(b)} = ${fmt(wrong)}. Is that right?`,
      viz: { type: 'column', a, b, op: '−' }, hint: 'Look at each column. Is the top digit smaller than the bottom digit anywhere?',
      explain: `The mistake: in a column where the top digit was smaller, the small digit was taken from the big one instead of regrouping.\n` + columnSteps(a, b, '−').join('\n') + `\nCorrect answer: ${fmt(a - b)}.`, praise: 'Great error-spotting!' };
  } },
  { id: 'family', lv: [2, 2], make: ({ grade }) => {
    const [a, b] = addPair(Math.min(grade, 2), 1), s = a + b;
    return { format: 'number', answer: a, prompt: `If ${a} + ${b} = ${s}, what is ${s} − ${b}?`, viz: { type: 'objects', groups: [{ count: a, icon: 'flower', color: '#FF5FA2' }, { count: b, icon: 'flower', color: '#7B4DFF' }], frames: s <= 20, sum: '+' },
      hint: 'Addition and subtraction are a family: they use the same three numbers.', explain: `${a}, ${b} and ${s} are a fact family.\n${a} + ${b} = ${s}, so ${s} − ${b} = ${a}.`, praise: 'Fact family expert!' };
  } },
];

function mulPair(g, level) {
  if (g === 2) return [int(2, 5), int(2, level === 1 ? 5 : 10)];
  if (g === 3) return level === 1 ? [int(2, 5), int(2, 10)] : [int(3, 10), int(3, 10)];
  if (g === 4) return level === 1 ? [int(3, 10), int(4, 12)] : level === 2 ? [int(12, 99), int(3, 9)] : [int(12, 49), int(11, 29)];
  return level === 1 ? [int(6, 12), int(6, 12)] : level === 2 ? [int(21, 99), int(11, 39)] : [int(105, 499), int(12, 49)];
}
function mulViz(a, b) {
  if (a <= 10 && b <= 12) return { type: 'array', rows: a, cols: b };
  return { type: 'areamodel', a: Math.max(a, b), b: Math.min(a, b) };
}
function mulExplain(a, b) {
  if (a <= 10 && b <= 12) return `${a} rows of ${b} = ${Array(a).fill(b).join(' + ')}.\n${a} × ${b} = ${a * b}.`;
  const big = Math.max(a, b), small = Math.min(a, b);
  const parts = String(big).split('').map((d, i, arr) => +d * 10 ** (arr.length - 1 - i)).filter(Boolean);
  if (small < 10) return `Split ${big} into ${parts.join(' + ')}.\n${parts.map((p) => `${p} × ${small} = ${fmt(p * small)}`).join('\n')}\nAdd: ${parts.map((p) => fmt(p * small)).join(' + ')} = ${fmt(a * b)}.`;
  const sp = String(small).split('').map((d, i, arr) => +d * 10 ** (arr.length - 1 - i)).filter(Boolean);
  const prods = []; for (const p of parts) for (const q of sp) prods.push([p, q]);
  return `Use an area model: split ${big} = ${parts.join(' + ')} and ${small} = ${sp.join(' + ')}.\n${prods.map(([p, q]) => `${p} × ${q} = ${fmt(p * q)}`).join('\n')}\nAdd all parts: ${fmt(a * b)}.`;
}
export const multiplication = [
  { id: 'array-count', lv: [1, 1], g: [2, 3], make: () => {
    const r = int(2, 6), c = int(2, 7);
    return { format: 'number', answer: r * c, prompt: 'How many dots are in this array?', sub: 'Rows go across. Count the rows, then how many are in each row.', vis: true,
      viz: { type: 'array', rows: r, cols: c }, hint: `There are ${r} rows. How many dots are in one row?`,
      explain: `${r} rows with ${c} dots in each row.\n${Array(r).fill(c).join(' + ')} = ${r * c}\nThat is ${r} × ${c} = ${r * c}.`, praise: `Yes! ${r} × ${c} = ${r * c}.` };
  } },
  { id: 'fact', w: 3, make: ({ grade, level }) => {
    const [a, b] = mulPair(grade, level);
    return { format: 'number', answer: a * b, prompt: `What is ${fmt(a)} × ${fmt(b)}?`, viz: mulViz(a, b), hint: a <= 10 && b <= 12 ? `Think of ${a} groups of ${b}. You can skip count by ${b}.` : 'Split the bigger number into tens and ones, multiply each part, then add.', explain: mulExplain(a, b), praise: `Correct! ${fmt(a)} × ${fmt(b)} = ${fmt(a * b)}.` };
  } },
  { id: 'build', lv: [2, 2], g: [2, 4], make: ({ grade }) => {
    const a = int(2, grade === 2 ? 5 : 8), b = int(2, grade === 2 ? 6 : 9);
    return { format: 'viz', prompt: `Build an array that shows ${a} × ${b}.`, sub: `Make ${a} rows with ${b} in each row.`, viz: { type: 'array', rows: 1, cols: 1 }, solution: { rows: a, cols: b },
      check: (v) => (v.rows === a && v.cols === b) || (v.rows === b && v.cols === a), answerText: `${a} rows of ${b}`, hint: `Use the row and column buttons. Rows go across.`,
      explain: `${a} × ${b} can be shown as ${a} rows of ${b}.\nThat makes ${a * b} dots in total.`, praise: `Great building! ${a} × ${b} = ${a * b}.` };
  } },
  { id: 'repeated', lv: [1, 1], g: [2, 3], make: () => {
    const a = int(2, 5), b = int(2, 9); if (a === b) return null;
    const good = `${a} × ${b}`;
    return { format: 'mcq', ...mcqText(good, [`${b} + ${a}`, `${b} × ${b}`, `${a} + ${b}`]), prompt: `Which multiplication matches ${Array(a).fill(b).join(' + ')}?`,
      viz: { type: 'array', rows: a, cols: b }, hint: `How many times is ${b} added?`, explain: `${b} is added ${a} times.\nSo it is ${a} groups of ${b}: ${a} × ${b} = ${a * b}.`, praise: 'Repeated addition = multiplication!' };
  } },
  { id: 'word', lv: [2, 3], make: ({ grade, level }) => {
    const [a, b] = mulPair(grade, level), n = pick(NAMES);
    const tpl = pick([`There are ${fmt(a)} boxes with ${fmt(b)} crayons in each box. How many crayons are there in all?`,
      `${n} plants ${fmt(a)} rows of trees with ${fmt(b)} trees in each row. How many trees are there?`,
      `A bus has ${fmt(b)} seats. How many seats are there on ${fmt(a)} buses?`, `Each packet has ${fmt(b)} stickers. ${n} buys ${fmt(a)} packets. How many stickers is that?`]);
    return { format: 'number', answer: a * b, prompt: tpl, viz: mulViz(a, b), hint: 'Equal groups → multiply the number of groups by the number in each group.', explain: `Equal groups, so multiply.\n` + mulExplain(a, b), praise: 'Multiplication master!' };
  } },
  { id: 'missing', lv: [3, 3], g: [3, 6], make: () => {
    const a = int(3, 10), b = int(3, 10);
    return { format: 'number', answer: a, prompt: `[[box]] × ${b} = ${a * b}\nWhat number is in the box?`, viz: { type: 'array', rows: a, cols: b, hideUntilDemo: true },
      hint: `Count up in ${b}s until you reach ${a * b}. Or think: ${a * b} ÷ ${b}.`, explain: `${a * b} ÷ ${b} = ${a}, so ${a} × ${b} = ${a * b}.`, praise: 'Mystery factor found!' };
  } },
  { id: 'match', lv: [2, 2], g: [3, 4], make: () => {
    const prods = new Set(); const pairs = [];
    while (pairs.length < 4) { const a = int(2, 9), b = int(2, 9); if (prods.has(a * b)) continue; prods.add(a * b); pairs.push({ l: { label: `${a} × ${b}`, value: String(a * b) }, r: { label: String(a * b), value: String(a * b) } }); }
    return { format: 'match', pairs, prompt: 'Match each multiplication to its product.', viz: null, hint: 'Start with the facts you know best.', explain: pairs.map((p) => `${p.l.label} = ${p.r.label}`).join('\n'), praise: 'Times-table star!' };
  } },
];

function divPair(g, level) {
  if (g === 3) { const b = int(2, level === 1 ? 5 : 10), q = int(2, 10); return [b * q, b]; }
  if (g === 4) { const b = int(3, 9), q = level === 1 ? int(3, 10) : int(11, 99); return [b * q, b]; }
  const b = level === 1 ? int(3, 12) : int(11, 25), q = int(level === 1 ? 4 : 11, level === 3 ? 99 : 40); return [b * q, b];
}
function divViz(a, b) {
  if (a <= 30 && b <= 6) return { type: 'share', total: a, groups: b };
  return { type: 'steps', lines: divLines(a, b), start: 1 };
}
function divLines(a, b) {
  const q = Math.floor(a / b);
  if (q <= 12) return [`${fmt(a)} ÷ ${b} = ?`, `Think: ${b} × ? = ${fmt(a)}`, `${b} × ${q} = ${fmt(b * q)}`, `So ${fmt(a)} ÷ ${b} = ${q}${a % b ? ` remainder ${a % b}` : ''}`];
  const chunk = 10 ** (String(q).length - 1) * Math.floor(q / 10 ** (String(q).length - 1));
  const rest = a - chunk * b;
  return [`${fmt(a)} ÷ ${b} = ?`, `Take out ${chunk} groups of ${b}: ${fmt(chunk * b)}`, `${fmt(a)} − ${fmt(chunk * b)} = ${fmt(rest)} left`, `${fmt(rest)} ÷ ${b} = ${Math.floor(rest / b)}${rest % b ? ` r ${rest % b}` : ''}`, `${chunk} + ${Math.floor(rest / b)} = ${q}${a % b ? ` remainder ${a % b}` : ''}`];
}
export const division = [
  { id: 'share', lv: [1, 1], g: [3, 4], make: () => {
    const g = int(2, 4), q = int(2, 6), t = pick(['cookies', 'sweets', 'apples', 'stickers']);
    return { format: 'number', answer: q, prompt: `Share ${g * q} ${t} equally on ${g} plates. How many ${t} go on each plate?`, sub: 'Drag them onto the plates, or press "Deal one each".',
      viz: { type: 'share', total: g * q, groups: g, interactive: true }, hint: 'Give one to each plate, again and again, until none are left.',
      explain: `Deal them out one at a time. Each plate ends up with ${q}.\n${g * q} ÷ ${g} = ${q} because ${g} × ${q} = ${g * q}.`, praise: `Fair sharing! ${g * q} ÷ ${g} = ${q}.` };
  } },
  { id: 'fact', w: 3, make: ({ grade, level }) => {
    const [a, b] = divPair(grade, level);
    return { format: 'number', answer: a / b, prompt: `What is ${fmt(a)} ÷ ${b}?`, viz: divViz(a, b), hint: `Think of a multiplication fact: ${b} × ? = ${fmt(a)}.`,
      explain: divLines(a, b).slice(1).join('\n'), praise: `Yes! ${fmt(a)} ÷ ${b} = ${fmt(a / b)}.` };
  } },
  { id: 'remainder', lv: [3, 3], make: ({ grade }) => {
    const b = int(3, grade >= 5 ? 9 : 6), q = int(3, grade >= 5 ? 15 : 8), r = int(1, b - 1), a = b * q + r;
    const good = `${q} R ${r}`;
    return { format: 'mcq', ...mcqText(good, [`${q} R ${r + 1 < b ? r + 1 : r - 1}`, `${q + 1} R ${r}`, `${q - 1} R ${r + b}`]), prompt: `What is ${a} ÷ ${b}?`, sub: 'R means remainder: the amount left over.',
      viz: a <= 40 ? { type: 'share', total: a, groups: b } : { type: 'steps', lines: divLines(a, b), start: 1 },
      hint: `Find the biggest multiple of ${b} that is not more than ${a}.`, explain: `${b} × ${q} = ${b * q}, and ${a} − ${b * q} = ${r}.\nSo ${a} ÷ ${b} = ${q} remainder ${r}. The remainder must be less than ${b}.`, praise: 'Remainder royalty!' };
  } },
  { id: 'word', lv: [2, 3], make: ({ grade, level }) => {
    const [a, b] = divPair(grade, Math.min(level, 2)), q = a / b;
    const tpl = pick([`${fmt(a)} students sit in rows of ${b}. How many rows are there?`, `${fmt(a)} mangoes are packed equally into ${b} baskets. How many mangoes are in each basket?`, `A ribbon ${fmt(a)} cm long is cut into ${b} equal pieces. How long is each piece (in cm)?`]);
    return { format: 'number', answer: q, prompt: tpl, viz: divViz(a, b), hint: 'Equal groups or equal sharing → divide.', explain: `Sharing equally means dividing.\n${fmt(a)} ÷ ${b} = ${fmt(q)}.`, praise: 'Division detective!' };
  } },
  { id: 'family', lv: [2, 2], make: () => {
    const a = int(3, 10), b = int(3, 10);
    return { format: 'number', answer: a, prompt: `If ${a} × ${b} = ${a * b}, what is ${a * b} ÷ ${b}?`, viz: { type: 'array', rows: a, cols: b }, hint: 'Multiplication and division undo each other.', explain: `${a} × ${b} = ${a * b} means ${a * b} split into groups of ${b} makes ${a} groups.\nSo ${a * b} ÷ ${b} = ${a}.`, praise: 'Fact family hero!' };
  } },
  { id: 'interpret', lv: [3, 3], g: [4, 6], make: () => {
    const b = int(3, 8), q = int(3, 9), r = int(1, b - 1), a = b * q + r, up = chance(0.5);
    const prompt = up ? `${a} children are going on a trip. Each car carries ${b} children. How many cars are needed?` : `${a} eggs are packed into boxes of ${b}. How many boxes can be filled completely?`;
    const ans = up ? q + 1 : q;
    return { format: 'number', answer: ans, prompt, viz: { type: 'share', total: a, groups: q + 1, perGroup: b, mode: 'groups' },
      hint: `${a} ÷ ${b} = ${q} remainder ${r}. What should happen to the ${r} left over?`,
      explain: `${a} ÷ ${b} = ${q} remainder ${r}.\n${up ? `The ${r} extra children still need a car, so we need ${q} + 1 = ${q + 1} cars.` : `Only full boxes count, so the ${r} extra eggs do not fill a box. Answer: ${q}.`}`, praise: 'You thought about the remainder — brilliant!' };
  } },
];

const STRATS = [
  { id: 'doubles', g: [2, 3], make: () => { const a = int(6, 25), near = chance(0.5); const b = near ? a + 1 : a; return { q: `${a} + ${b}`, ans: a + b, lines: near ? [`${a} + ${b} is a near double`, `Double ${a} = ${2 * a}`, `${2 * a} + 1 = ${a + b}`] : [`Double ${a}`, `${a} + ${a} = ${2 * a}`] }; } },
  { id: 'add-9', g: [2, 4], make: () => { const a = int(15, 85), n = pick([9, 19, 29]); return { q: `${a} + ${n}`, ans: a + n, lines: [`${n} is ${n + 1} − 1`, `${a} + ${n + 1} = ${a + n + 1}`, `${a + n + 1} − 1 = ${a + n}`] }; } },
  { id: 'tens', g: [2, 3], make: () => { const a = int(12, 69), t = 10 * int(1, 3); return { q: `${a} + ${t}`, ans: a + t, lines: [`Add ${t / 10} ten${t > 10 ? 's' : ''}`, `Only the tens digit changes`, `${a} + ${t} = ${a + t}`] }; } },
  { id: 'times10', g: [3, 6], make: () => { const a = int(12, 999), p = pick([10, 100]); return { q: `${fmt(a)} × ${p}`, ans: a * p, lines: [`× ${p} moves every digit ${p === 10 ? 'one place' : 'two places'} left`, `${fmt(a)} × ${p} = ${fmt(a * p)}`] }; } },
  { id: 'times5', g: [4, 8], make: () => { const a = 2 * int(6, 49); return { q: `${a} × 5`, ans: a * 5, lines: [`× 5 is the same as × 10 then ÷ 2`, `${a} × 10 = ${a * 10}`, `${a * 10} ÷ 2 = ${a * 5}`] }; } },
  { id: 'compensate', g: [3, 8], make: () => { const n = pick([98, 99, 198, 199, 298, 299, 997, 998]), a = int(120, 700), r = Math.ceil(n / 100) * 100, d = r - n; return { q: `${fmt(a)} + ${n}`, ans: a + n, lines: [`${n} = ${r} − ${d}`, `${fmt(a)} + ${r} = ${fmt(a + r)}`, `${fmt(a + r)} − ${d} = ${fmt(a + n)}`] }; } },
  { id: 'from1000', g: [4, 8], make: () => { const a = int(101, 989); return { q: `1,000 − ${a}`, ans: 1000 - a, lines: [`Count up from ${a} to the next hundred: +${Math.ceil(a / 100) * 100 - a}`, `Then up to 1,000: +${1000 - Math.ceil(a / 100) * 100}`, `${Math.ceil(a / 100) * 100 - a} + ${1000 - Math.ceil(a / 100) * 100} = ${1000 - a}`] }; } },
  { id: 'times25', g: [5, 8], make: () => { const a = 4 * int(3, 24); return { q: `${a} × 25`, ans: a * 25, lines: [`25 is 100 ÷ 4`, `${a} ÷ 4 = ${a / 4}`, `${a / 4} × 100 = ${fmt(a * 25)}`] }; } },
  { id: 'times11', g: [6, 8], make: () => { const a = int(12, 89); return { q: `${a} × 11`, ans: a * 11, lines: [`× 11 = × 10 + × 1`, `${a} × 10 = ${a * 10}`, `${a * 10} + ${a} = ${fmt(a * 11)}`] }; } },
  { id: 'double-halve', g: [5, 8], make: () => { const a = 2 * int(3, 12), b = pick([15, 25, 35, 45]); return { q: `${a} × ${b}`, ans: a * b, lines: [`Halve ${a} and double ${b}`, `${a / 2} × ${2 * b}`, `= ${fmt(a * b)}`] }; } },
  { id: 'percent10', g: [6, 8], make: () => { const a = 10 * int(5, 90); return { q: `10% of ${fmt(a)}`, ans: a / 10, lines: [`10% means ÷ 10`, `${fmt(a)} ÷ 10 = ${fmt(a / 10)}`] }; } },
  { id: 'near-square', g: [7, 8], make: () => { const m = pick([20, 30, 40, 50]), d = pick([1, 1, 2]); return { q: `${m - d} × ${m + d}`, ans: m * m - d * d, lines: [`(${m} − ${d}) × (${m} + ${d}) = ${m}² − ${d}²`, `${m * m} − ${d * d}`, `= ${fmt(m * m - d * d)}`] }; } },
];
export const mentalMath = [
  { id: 'strategy', w: 4, make: ({ grade }) => {
    const pool = STRATS.filter((s) => grade >= s.g[0] && grade <= s.g[1]);
    const s = pick(pool).make();
    return { format: 'number', answer: s.ans, prompt: `Work it out in your head:\n${s.q} = ?`, viz: { type: 'steps', lines: s.lines, start: 0, hideUntilDemo: true },
      hint: s.lines[0], explain: s.lines.join('\n'), praise: `Lightning brain! ${s.q} = ${fmt(s.ans)}.` };
  } },
  { id: 'which-way', lv: [3, 3], make: ({ grade }) => {
    const a = int(23, 78), n = pick([99, 98, 49]), r = n + (100 - n) % 50 === 0 ? n + 1 : Math.ceil(n / 50) * 50, d = r - n;
    const good = `${a} + ${r} − ${d}`;
    return { format: 'mcq', ...mcqText(good, [`${a} + ${r} + ${d}`, `${a} − ${r} + ${d}`, `${a} + ${r - 10} − ${d}`]), prompt: `What is a smart way to work out ${a} + ${n}?`,
      viz: { type: 'numberline', min: Math.floor(a / 10) * 10, max: Math.ceil((a + r) / 10) * 10, labelEvery: 10, marker: a, jumps: [{ from: a, by: r, count: 1 }, { from: a + r, by: -d, count: 1 }] },
      hint: `${n} is very close to ${r}.`, explain: `${n} = ${r} − ${d}.\nSo add ${r} (easy!) then take away ${d}: ${a} + ${r} = ${a + r}, ${a + r} − ${d} = ${a + n}.`, praise: 'Smart strategy!' };
  } },
];

function opsTemplate(g, level) {
  const T = [];
  const a = int(2, 9), b = int(2, 9), c = int(2, 9), d = int(2, 6);
  T.push(() => ({ e: `${a} + ${b} × ${c}`, v: a + b * c, wrong: (a + b) * c, s: [`${a} + ${b} × ${c}`, `= ${a} + ${b * c}`, `= ${a + b * c}`], n: ['Multiply before adding'] }));
  T.push(() => ({ e: `${a * c + b} − ${a} × ${c}`, v: b, wrong: (a * c + b - a) * c, s: [`${a * c + b} − ${a} × ${c}`, `= ${a * c + b} − ${a * c}`, `= ${b}`], n: ['Multiply before subtracting'] }));
  if (level >= 2 || g >= 5) T.push(() => ({ e: `(${a} + ${b}) × ${c}`, v: (a + b) * c, wrong: a + b * c, s: [`(${a} + ${b}) × ${c}`, `= ${a + b} × ${c}`, `= ${(a + b) * c}`], n: ['Brackets first'] }));
  if (level >= 2) T.push(() => ({ e: `${a * b} ÷ ${b} + ${c} × ${d}`, v: a + c * d, wrong: (a + c) * d, s: [`${a * b} ÷ ${b} + ${c} × ${d}`, `= ${a} + ${c * d}`, `= ${a + c * d}`], n: ['Divide and multiply first'] }));
  if (level >= 2) { const x = int(12, 30), y = int(2, 9), z = int(2, 9); if (x - y - z > 0) T.push(() => ({ e: `${x} − ${y} + ${z}`, v: x - y + z, wrong: x - (y + z), s: [`${x} − ${y} + ${z}`, `= ${x - y} + ${z}`, `= ${x - y + z}`], n: ['Add and subtract from left to right'] })); }
  if (g >= 6) T.push(() => ({ e: `${a}² + ${b} × ${c}`, v: a * a + b * c, wrong: (a * a + b) * c, s: [`${a}² + ${b} × ${c}`, `= ${a * a} + ${b} × ${c}`, `= ${a * a} + ${b * c}`, `= ${a * a + b * c}`], n: ['Powers first, then multiply, then add'] }));
  if (g >= 6 && level === 3) T.push(() => ({ e: `${c} × (${a + b} − ${b})² − ${d}`, v: c * a * a - d, wrong: (c * a) ** 2 - d, s: [`${c} × (${a + b} − ${b})² − ${d}`, `= ${c} × ${a}² − ${d}`, `= ${c} × ${a * a} − ${d}`, `= ${c * a * a} − ${d}`, `= ${c * a * a - d}`], n: ['Brackets, then powers, then multiply, then subtract'] }));
  if (g >= 7) T.push(() => ({ e: `${a} × (−${b}) + ${c * d}`, v: -a * b + c * d, wrong: a * (-b + c * d), s: [`${a} × (−${b}) + ${c * d}`, `= ${fmt(-a * b)} + ${c * d}`, `= ${fmt(-a * b + c * d)}`], n: ['Multiply first (watch the sign!)'] }));
  return pick(T)();
}
export const multiStep = [
  { id: 'evaluate', w: 3, make: ({ grade, level }) => {
    const t = opsTemplate(grade, level);
    return { format: 'number', answer: t.v, prompt: `What is ${t.e}?`, viz: { type: 'steps', lines: t.s, notes: t.n, start: 1 },
      hint: `Order of operations: Brackets → Powers → × and ÷ (left to right) → + and − (left to right).`, explain: `${t.n.join('. ')}.\n` + t.s.join('\n'), praise: `Order of operations ace! ${t.e} = ${fmt(t.v)}.` };
  } },
  { id: 'who', lv: [2, 3], make: ({ grade, level }) => {
    const t = opsTemplate(grade, level); if (t.wrong === t.v) return null;
    const [n1, n2] = twoNames(), right = chance(0.5) ? n1 : n2;
    const v1 = right === n1 ? t.v : t.wrong, v2 = right === n2 ? t.v : t.wrong;
    return { format: 'mcq', ...mcqFixed([n1, n2], right), prompt: `${n1} says ${t.e} = ${fmt(v1)}.\n${n2} says ${t.e} = ${fmt(v2)}.\nWho is correct?`,
      viz: { type: 'steps', lines: t.s, notes: t.n, start: 0, hideUntilDemo: true }, hint: 'Which operation must be done first?',
      explain: `${t.n.join('. ')}.\n${t.s.join('\n')}\n${right} is correct. The other answer did the operations in the wrong order.`, praise: 'You know your order of operations!' };
  } },
  { id: 'word', lv: [2, 3], make: ({ grade }) => {
    const n = pick(NAMES), k = int(2, 6), p = 5 * int(2, grade >= 6 ? 30 : 12), extra = 5 * int(1, 8), paid = Math.ceil((k * p + extra) / 100) * 100 + (chance(0.5) ? 100 : 0);
    const kind = pick(['total', 'change']);
    const total = k * p + extra;
    if (kind === 'total') return { format: 'number', answer: total, prompt: `${n} buys ${k} notebooks at ₹${p} each and a pen for ₹${extra}. How much does ${n} spend in rupees?`,
      viz: { type: 'steps', lines: [`Notebooks: ${k} × ${p} = ${k * p}`, `Add the pen: ${k * p} + ${extra} = ${total}`], start: 0 }, hint: 'First find the cost of all the notebooks.', explain: `${k} × ₹${p} = ₹${k * p}.\n₹${k * p} + ₹${extra} = ₹${total}.`, praise: 'Smart shopper!' };
    return { format: 'number', answer: paid - total, prompt: `${n} buys ${k} notebooks at ₹${p} each and a pen for ₹${extra}, and pays with ₹${paid}. How much change should ${n} get?`,
      viz: { type: 'steps', lines: [`Cost: ${k} × ${p} + ${extra} = ${total}`, `Change: ${paid} − ${total} = ${paid - total}`], start: 0 }, hint: 'Find the total cost first, then subtract it from the money paid.', explain: `Total cost: ${k} × ₹${p} + ₹${extra} = ₹${total}.\nChange: ₹${paid} − ₹${total} = ₹${paid - total}.`, praise: 'Two steps, perfectly done!' };
  } },
];

export default { addition, subtraction, multiplication, division, 'mental-math': mentalMath, 'multi-step': multiStep };
