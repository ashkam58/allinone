// Measurement, data and probability generators (Data Dino's world)
import { int, pick, chance, shuffle, sample, nz, fmt, mcq, mcqText, mcqFixed, byGrade, fix, gcd, fr, frSimple, simplify, NAMES, money as rupees } from './util.js';

const OBJ = ['pencil', 'crayon', 'key', 'leaf', 'worm', 'ribbon', 'eraser', 'spoon'];
export const length = [
  { id: 'compare', lv: [1, 1], g: [0, 1], make: () => {
    const [o1, o2] = sample(OBJ, 2); const a = int(2, 10); let b; do { b = int(2, 10); } while (b === a);
    const longer = chance(0.5);
    const ans = (longer ? a > b : a < b) ? `The ${o1}` : `The ${o2}`;
    return { format: 'mcq', ...mcqFixed([`The ${o1}`, `The ${o2}`], ans), prompt: `Which is ${longer ? 'longer' : 'shorter'}?`, vis: true, viz: { type: 'ruler', length: a, object: o1, compare: { length: b, object: o2 } },
      hint: 'Both start at 0. Look where each one ends.', explain: `The ${o1} is ${a} cm and the ${o2} is ${b} cm.\nSo the ${longer ? (a > b ? o1 : o2) : a < b ? o1 : o2} is ${longer ? 'longer' : 'shorter'}.`, praise: 'Good measuring eyes!' };
  } },
  { id: 'measure', w: 2, lv: [1, 2], make: ({ grade }) => {
    const L = int(1, grade === 0 ? 8 : grade === 1 ? 12 : 14), o = pick(OBJ);
    return { format: 'number', answer: L, unit: 'cm', prompt: `How long is the ${o}?`, vis: true, viz: { type: 'ruler', start: 0, length: L, object: o },
      hint: 'It starts at 0. Read the number where it ends.', explain: `The ${o} starts at 0 and ends at ${L}, so it is ${L} cm long.`, praise: `Yes, ${L} cm!` };
  } },
  { id: 'offset', lv: [2, 3], g: [2, 4], make: () => {
    const s = int(1, 5), L = int(2, 9), o = pick(OBJ);
    return { format: 'number', answer: L, unit: 'cm', prompt: `How long is the ${o}? Careful — it does not start at 0!`, vis: true, viz: { type: 'ruler', start: s, length: L, object: o },
      hint: `Subtract where it starts from where it ends.`, explain: `It starts at ${s} and ends at ${s + L}.\n${s + L} − ${s} = ${L} cm. (Or count the centimetre spaces: ${L}.)`, praise: 'Not fooled by the start!' };
  } },
  { id: 'convert', lv: [2, 3], g: [3, 4], make: () => {
    const t = pick([['m', 'cm', 100], ['km', 'm', 1000], ['cm', 'mm', 10]]); const v = int(2, 9); const mixed = chance(0.4) && t[0] === 'm';
    const extra = mixed ? int(5, 95) : 0; const ans = v * t[2] + extra;
    return { format: 'number', answer: ans, unit: t[1], prompt: mixed ? `How many centimetres are in ${v} m ${extra} cm?` : `How many ${t[1] === 'cm' ? 'centimetres' : t[1] === 'm' ? 'metres' : 'millimetres'} are in ${v} ${t[0]}?`,
      viz: { type: 'convert', value: v, from: t[0], to: t[1], kind: 'length' }, hint: `1 ${t[0]} = ${fmt(t[2])} ${t[1]}.`, explain: `${v} × ${fmt(t[2])} = ${fmt(v * t[2])} ${t[1]}${mixed ? `, plus ${extra} cm = ${ans} cm` : ''}.`, praise: 'Converted!' };
  } },
  { id: 'estimate', lv: [2, 2], g: [1, 4], make: () => {
    const q = pick([['a pencil', 15, 'cm'], ['a classroom door (height)', 2, 'm'], ['the distance between two cities', 300, 'km'], ['an ant', 5, 'mm'], ['a cricket pitch', 20, 'm'], ['a school notebook', 25, 'cm'], ['a bus', 12, 'm']]);
    const units = ['mm', 'cm', 'm', 'km']; const good = `${q[1]} ${q[2]}`;
    return { format: 'mcq', ...mcqText(good, units.filter((u) => u !== q[2]).map((u) => `${q[1]} ${u}`)), layout: 'row', prompt: `About how long is ${q[0]}?`, viz: null,
      hint: 'mm is tiny, cm is finger-width, m is a big step, km is a long walk.', explain: `${q[0].charAt(0).toUpperCase() + q[0].slice(1)} is about ${good}.`, praise: 'Great estimate!' };
  } },
  { id: 'word', lv: [3, 3], g: [2, 4], make: () => {
    const a = int(40, 150), b = int(10, a - 5), n = pick(NAMES);
    return { format: 'number', answer: a - b, unit: 'cm', prompt: `A ribbon is ${a} cm long. ${n} cuts off ${b} cm. How long is the ribbon now?`, viz: { type: 'ruler', start: 0, length: Math.min(a - b, 14), object: 'ribbon', hideUntilDemo: true },
      hint: 'Cutting off makes it shorter: subtract.', explain: `${a} − ${b} = ${a - b} cm.`, praise: 'Snip snip, correct!' };
  } },
];

const tstr = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
export const time = [
  { id: 'read', w: 2, lv: [1, 2], make: ({ grade }) => {
    const h = int(1, 12), m = grade === 1 ? pick([0, 30]) : grade === 2 ? 5 * int(0, 11) : int(0, 59);
    const hand = m / 5; const swap = Number.isInteger(hand) && hand >= 1 ? tstr(hand, (h % 12) * 5) : null;
    const opts = [swap, tstr(h === 12 ? 1 : h + 1, m), tstr(h, (m + 30) % 60), tstr(h === 1 ? 12 : h - 1, m)].filter(Boolean);
    return { format: 'mcq', ...mcqText(tstr(h, m), opts), layout: 'row', prompt: 'What time does the clock show?', vis: true, viz: { type: 'clock', h, m },
      hint: 'The short hand shows the hour. The long hand shows the minutes — count by 5s.', explain: `The short hand is ${m >= 30 ? `past ${h}` : `at or just past ${h}`}, and the long hand points to ${m === 0 ? '12 (o\'clock)' : `${m} minutes`}.\nThe time is ${tstr(h, m)}.`, praise: `Yes, ${tstr(h, m)}!` };
  } },
  { id: 'set', w: 2, lv: [2, 3], make: ({ grade }) => {
    const h = int(1, 12), m = grade <= 2 ? (grade === 1 ? pick([0, 30]) : 5 * int(0, 11)) : 5 * int(0, 11);
    return { format: 'viz', prompt: `Show ${tstr(h, m)} on the clock.`, sub: 'Drag the long (minute) hand. Use the hour buttons to change the hour. Then press Check.',
      viz: { type: 'clock', h: 12, m: 0, editable: true, step: 5 }, solution: { h, m }, check: (v) => v.h === h && v.m === m, answerText: tstr(h, m),
      hint: `The long hand points to ${m === 0 ? '12' : m / 5} for ${m} minutes. The short hand points ${m >= 30 ? `between ${h} and ${h % 12 + 1}` : `at ${h}`}.`, explain: `For ${tstr(h, m)}: the minute hand points to ${m === 0 ? '12' : m / 5} (${m} minutes) and the hour hand is ${m === 0 ? `on ${h}` : `just past ${h}`}.`, praise: 'Time master!' };
  } },
  { id: 'elapsed', lv: [3, 3], g: [2, 4], make: ({ grade }) => {
    const h = int(1, 10), m = 5 * int(0, 11), dur = grade === 2 ? 15 * int(1, 4) : 5 * int(5, 30);
    const end = h * 60 + m + dur; const eh = ((Math.floor(end / 60) - 1) % 12) + 1, em = end % 60;
    if (chance(0.5)) return { format: 'number', answer: dur, unit: 'minutes', prompt: `How many minutes is it from ${tstr(h, m)} to ${tstr(eh, em)}?`, viz: { type: 'clock', h, m, to: { h: eh, m: em } },
      hint: 'Count on to the next hour first, then count the rest.', explain: `${tstr(h, m)} → ${tstr(h % 12 + 1, 0)} is ${60 - m === 60 ? 60 : 60 - m} minutes${dur > 60 - m ? `, then on to ${tstr(eh, em)}` : ''}.\nTotal: ${dur} minutes.`, praise: 'Time flies — and you tracked it!' };
    const durText = dur >= 60 ? `${Math.floor(dur / 60)} hour${dur >= 120 ? 's' : ''}${dur % 60 ? ` ${dur % 60} minutes` : ''}` : `${dur} minutes`;
    return { format: 'mcq', ...mcqText(tstr(eh, em), [tstr(eh, (em + 10) % 60), tstr(eh === 12 ? 1 : eh + 1, em), tstr(eh === 1 ? 12 : eh - 1, em)]), layout: 'row', prompt: `A film starts at ${tstr(h, m)} and lasts ${durText}. When does it end?`, viz: { type: 'clock', h, m, to: { h: eh, m: em } },
      hint: 'Add the hours first, then the minutes.', explain: `${tstr(h, m)} + ${durText} = ${tstr(eh, em)}.`, praise: 'Showtime solved!' };
  } },
  { id: 'units', lv: [2, 2], make: () => {
    const q = pick([['minutes', 'hours', 60], ['seconds', 'minutes', 60], ['days', 'weeks', 7], ['hours', 'days', 24], ['months', 'years', 12]]); const n = int(2, q[2] === 60 ? 5 : 6);
    return { format: 'number', answer: n * q[2], unit: q[0], prompt: `How many ${q[0]} are in ${n} ${q[1]}?`, viz: null, hint: `1 ${q[1].slice(0, -1)} = ${q[2]} ${q[0]}.`, explain: `${n} × ${q[2]} = ${n * q[2]} ${q[0]}.`, praise: 'Unit expert!' };
  } },
  { id: '24h', lv: [2, 3], g: [4, 4], make: () => {
    const h = int(1, 11), m = 5 * int(0, 11), pm = chance(0.6);
    const good = `${String(pm ? h + 12 : h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    return { format: 'mcq', ...mcqText(good, [`${String(pm ? h : h + 12).padStart(2, '0')}:${String(m).padStart(2, '0')}`, `${String(h + 10).padStart(2, '0')}:${String(m).padStart(2, '0')}`, `${String(pm ? h + 11 : h + 1).padStart(2, '0')}:${String(m).padStart(2, '0')}`]), layout: 'row',
      prompt: `What is ${tstr(h, m)} ${pm ? 'p.m.' : 'a.m.'} in 24-hour time?`, viz: { type: 'clock', h, m }, hint: 'For p.m. times, add 12 to the hour.', explain: pm ? `p.m. → add 12: ${h} + 12 = ${h + 12}. So it is ${good}.` : `a.m. times keep the same hour: ${good}.`, praise: '24-hour pro!' };
  } },
];

const NOTES = [500, 200, 100, 50, 20, 10, 5, 2, 1];
const greedy = (v) => { const out = []; for (const d of NOTES) while (v >= d) { out.push(d); v -= d; } return out; };
export const money = [
  { id: 'count', w: 2, lv: [1, 2], make: ({ grade }) => {
    const pool = grade === 1 ? [1, 2, 5, 10] : grade === 2 ? [1, 2, 5, 10, 20, 50] : [2, 5, 10, 20, 50, 100, 200];
    const items = Array.from({ length: int(3, grade === 1 ? 5 : 6) }, () => pick(pool)).sort((a, b) => b - a); const t = items.reduce((s, x) => s + x, 0);
    return { format: 'number', answer: t, unit: '₹', prompt: 'How much money is shown?', vis: true, viz: { type: 'money', items },
      hint: 'Start with the biggest note or coin and count on.', explain: `${items.map((x) => '₹' + x).join(' + ')} = ₹${t}.`, praise: `Yes, ₹${t}!` };
  } },
  { id: 'make', w: 2, lv: [2, 3], make: ({ grade }) => {
    const t = int(grade === 1 ? 5 : 15, grade === 1 ? 20 : grade === 2 ? 99 : 400);
    return { format: 'viz', prompt: `Make exactly ₹${t}.`, sub: 'Tap coins and notes to add them. Tap one in the purse to take it back. Then press Check.', viz: { type: 'money', bank: true, max: t > 100 ? 500 : t > 50 ? 100 : 50 },
      solution: t, check: (v) => v === t, answerText: `₹${t}`, hint: `Start with the biggest note that is not more than ₹${t}.`, explain: `One way: ${greedy(t).map((x) => '₹' + x).join(' + ')} = ₹${t}.`, praise: 'Exact change expert!' };
  } },
  { id: 'change', lv: [2, 3], g: [2, 4], make: ({ grade }) => {
    const price = int(5, grade === 2 ? 95 : 480); const paid = [10, 20, 50, 100, 200, 500].find((p) => p > price) || 500;
    return { format: 'number', answer: paid - price, unit: '₹', prompt: `A toy costs ₹${price}. You pay with a ₹${paid} note. How much change do you get?`, viz: { type: 'numberline', min: Math.floor(price / 10) * 10, max: paid, labelEvery: paid - price > 50 ? 10 : 5, marker: price, distance: [price, paid] },
      hint: `Count up from ₹${price} to ₹${paid}.`, explain: `₹${paid} − ₹${price} = ₹${paid - price}.\n(Count up: ₹${price} → ₹${Math.ceil(price / 10) * 10} → ₹${paid}.)`, praise: 'Correct change!' };
  } },
  { id: 'total', lv: [1, 2], make: ({ grade }) => {
    const items = [['pencil', int(3, 12)], ['eraser', int(2, 8)], ['notebook', int(15, 45)], ['sharpener', int(4, 10)], ['ruler', int(8, 20)]];
    const pickd = sample(items, grade <= 1 ? 2 : 3); const t = pickd.reduce((s, x) => s + x[1], 0);
    return { format: 'number', answer: t, unit: '₹', prompt: `You buy ${pickd.map(([n, p]) => `a ${n} for ₹${p}`).join(' and ')}. How much do you spend?`, viz: { type: 'money', items: greedy(t), hideUntilDemo: true },
      hint: 'Add the prices together.', explain: `${pickd.map((x) => '₹' + x[1]).join(' + ')} = ₹${t}.`, praise: 'Smart shopping!' };
  } },
  { id: 'fewest', lv: [3, 3], g: [2, 4], make: () => {
    const t = int(13, 99); const g = greedy(t);
    return { format: 'number', answer: g.length, prompt: `What is the fewest number of notes and coins (₹1, ₹2, ₹5, ₹10, ₹20, ₹50) that make ₹${t}?`, viz: { type: 'money', items: g, hideUntilDemo: true },
      hint: 'Use the biggest note you can each time.', explain: `${g.map((x) => '₹' + x).join(' + ')} = ₹${t}.\nThat is ${g.length} pieces.`, praise: 'Efficient!' };
  } },
  { id: 'paise', lv: [3, 3], g: [3, 4], make: () => {
    if (chance(0.5)) { const r = int(2, 9); return { format: 'number', answer: r * 100, unit: 'paise', prompt: `How many paise are in ₹${r}?`, viz: null, hint: '₹1 = 100 paise.', explain: `${r} × 100 = ${r * 100} paise.`, praise: 'Paise pro!' }; }
    const a = fix(int(5, 40) + pick([0.25, 0.5, 0.75])), b = fix(int(2, 30) + pick([0.25, 0.5, 0.75]));
    return { format: 'number', answer: fix(a + b), unit: '₹', prompt: `What is ${rupees(a)} + ${rupees(b)}?`, viz: { type: 'column', a, b, op: '+', decimals: 2 }, hint: 'Line up the decimal points.', explain: `${rupees(a)} + ${rupees(b)} = ${rupees(a + b)}.`, praise: 'Rupees and paise perfect!' };
  } },
];

export const weight = [
  { id: 'read', w: 2, lv: [1, 2], make: ({ grade }) => {
    const g = grade >= 4 && chance(0.5); const max = g ? 1000 : 10, step = g ? 50 : grade >= 3 ? 0.5 : 1;
    const v = fix(step * int(1, max / step - 1));
    return { format: 'number', answer: v, unit: g ? 'g' : 'kg', prompt: 'How heavy is the bag? Read the scale.', vis: true, viz: { type: 'scale', mode: 'dial', value: v, max, unit: g ? 'g' : 'kg' },
      hint: 'Find the numbered marks on each side of the needle, then count the small marks.', explain: `The needle points to ${fmt(v)} ${g ? 'g' : 'kg'}.`, praise: 'Scale reader!' };
  } },
  { id: 'compare', lv: [1, 1], make: () => {
    const items = sample([['apple', 150], ['watermelon', 3000], ['feather', 1], ['book', 500], ['brick', 2500], ['pencil', 10], ['football', 450], ['cat', 4000]], 2);
    const heavy = items[0][1] > items[1][1] ? items[0][0] : items[1][0]; const ask = chance(0.5) ? 'heavier' : 'lighter';
    const ans = ask === 'heavier' ? heavy : items.find((i) => i[0] !== heavy)[0];
    return { format: 'mcq', ...mcqFixed(items.map((i) => `The ${i[0]}`), `The ${ans}`), prompt: `Which is ${ask}?`, vis: true, viz: { type: 'scale', mode: 'pan', items: items.map(([n, w]) => ({ label: n, w })) },
      hint: 'The heavier side of a balance goes DOWN.', explain: `The pan with the ${heavy} goes down, so the ${heavy} is heavier.`, praise: 'Balanced thinking!' };
  } },
  { id: 'convert', lv: [2, 3], g: [3, 4], make: () => {
    const kg = int(1, 9), g = chance(0.5) ? 0 : 50 * int(1, 19);
    return { format: 'number', answer: kg * 1000 + g, unit: 'g', prompt: `How many grams are in ${kg} kg${g ? ` ${g} g` : ''}?`, viz: { type: 'convert', value: kg, from: 'kg', to: 'g', kind: 'mass' },
      hint: '1 kg = 1,000 g.', explain: `${kg} × 1,000 = ${fmt(kg * 1000)} g${g ? `, plus ${g} g = ${fmt(kg * 1000 + g)} g` : ''}.`, praise: 'Converted!' };
  } },
  { id: 'estimate', lv: [2, 2], make: () => {
    const q = pick([['an apple', '150 g'], ['a school bag', '3 kg'], ['a baby elephant', '100 kg'], ['a pencil', '10 g'], ['a bag of rice', '5 kg'], ['a feather', '1 g']]);
    const all = ['150 g', '3 kg', '100 kg', '10 g', '5 kg', '1 g', '150 kg', '3 g'];
    return { format: 'mcq', ...mcqText(q[1], sample(all.filter((x) => x !== q[1]), 3)), layout: 'row', prompt: `About how heavy is ${q[0]}?`, viz: null, hint: 'Grams are for light things; kilograms for heavy things.', explain: `${q[0].charAt(0).toUpperCase() + q[0].slice(1)} weighs about ${q[1]}.`, praise: 'Good estimate!' };
  } },
  { id: 'word', lv: [3, 3], make: () => {
    const a = int(2, 9), b = int(1, 8), c = 100 * int(1, 9);
    return { format: 'number', answer: (a + b) * 1000 + c, unit: 'g', prompt: `One bag weighs ${a} kg. Another weighs ${b} kg ${c} g. What is the total weight in grams?`, viz: { type: 'scale', mode: 'dial', value: Math.min(10, a + b), max: 10, unit: 'kg', hideUntilDemo: true },
      hint: 'Change everything to grams first.', explain: `${a} kg = ${a * 1000} g; ${b} kg ${c} g = ${b * 1000 + c} g.\nTotal: ${fmt((a + b) * 1000 + c)} g.`, praise: 'Heavy lifting done!' };
  } },
];

export const capacity = [
  { id: 'read', w: 2, lv: [1, 2], make: ({ grade }) => {
    const step = grade >= 3 ? 50 : 100; const v = step * int(1, 1000 / step - 1);
    return { format: 'number', answer: v, unit: 'mL', prompt: 'How much water is in the jug?', vis: true, viz: { type: 'jug', value: v, max: 1000, step, unit: 'mL' },
      hint: 'Read the mark at the top of the water.', explain: `The water reaches the ${v} mL mark.`, praise: `Yes, ${v} mL!` };
  } },
  { id: 'fill', lv: [2, 3], make: ({ grade }) => {
    const step = grade >= 3 ? 50 : 100; const v = step * int(1, 1000 / step - 1);
    return { format: 'viz', prompt: `Fill the jug to ${v} mL.`, sub: 'Drag the water level up or down, then press Check.', viz: { type: 'jug', value: 0, max: 1000, step, unit: 'mL', editable: true },
      solution: v, check: (x) => x === v, answerText: `${v} mL`, hint: 'Find the right mark on the scale first.', explain: `The water should reach exactly the ${v} mL mark.`, praise: 'Filled perfectly!' };
  } },
  { id: 'convert', lv: [2, 3], g: [3, 5], make: () => {
    const L = int(1, 9), ml = chance(0.5) ? 0 : 50 * int(1, 19); const toL = chance(0.3) && !ml;
    if (toL) return { format: 'number', answer: L, unit: 'L', prompt: `How many litres are in ${fmt(L * 1000)} mL?`, viz: { type: 'convert', value: L, from: 'L', to: 'mL', kind: 'capacity' }, hint: '1,000 mL = 1 L.', explain: `${fmt(L * 1000)} ÷ 1,000 = ${L} L.`, praise: 'Converted!' };
    return { format: 'number', answer: L * 1000 + ml, unit: 'mL', prompt: `How many millilitres are in ${L} L${ml ? ` ${ml} mL` : ''}?`, viz: { type: 'convert', value: L, from: 'L', to: 'mL', kind: 'capacity' }, hint: '1 L = 1,000 mL.', explain: `${L} × 1,000 = ${fmt(L * 1000)} mL${ml ? ` + ${ml} mL = ${fmt(L * 1000 + ml)} mL` : ''}.`, praise: 'Converted!' };
  } },
  { id: 'estimate', lv: [2, 2], make: () => {
    const q = pick([['a cup of tea', '200 mL'], ['a bucket', '10 L'], ['a spoon', '5 mL'], ['a water bottle', '1 L'], ['a bathtub', '150 L']]);
    const all = ['200 mL', '10 L', '5 mL', '1 L', '150 L', '200 L', '10 mL', '5 L'];
    return { format: 'mcq', ...mcqText(q[1], sample(all.filter((x) => x !== q[1]), 3)), layout: 'row', prompt: `About how much does ${q[0]} hold?`, viz: null, hint: 'mL is for small amounts; L is for big amounts.', explain: `${q[0].charAt(0).toUpperCase() + q[0].slice(1)} holds about ${q[1]}.`, praise: 'Good estimate!' };
  } },
  { id: 'word', lv: [3, 3], make: () => {
    const b = pick([250, 500, 750]), n = pick([2, 4, 6, 8]);
    return { format: 'number', answer: (b * n) / 1000, unit: 'L', prompt: `A bottle holds ${b} mL. How many litres do ${n} bottles hold?`, viz: { type: 'jug', value: Math.min(1000, b), max: 1000, step: 50, unit: 'mL' },
      hint: `First find the total in mL: ${b} × ${n}.`, explain: `${b} × ${n} = ${fmt(b * n)} mL = ${fmt((b * n) / 1000)} L.`, praise: 'Bottled it!' };
  } },
];

const UNITS = { length: [['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['m', 'mm', 1000]], mass: [['kg', 'g', 1000]], capacity: [['L', 'mL', 1000]] };
export const unitConversion = [
  { id: 'convert', w: 3, make: ({ grade, level }) => {
    const kind = pick(['length', 'length', 'mass', 'capacity']); const [big, small, f] = pick(UNITS[kind]);
    const down = level !== 2 || chance(0.5);
    const v = level === 3 ? fix(int(11, 95) / 10) : int(2, 20);
    if (down) return { format: 'number', answer: fix(v * f), unit: small, prompt: `${fmt(v)} ${big} = ? ${small}`, viz: { type: 'convert', value: v, from: big, to: small, kind }, hint: `1 ${big} = ${fmt(f)} ${small}. Big unit → small unit: multiply.`, explain: `${fmt(v)} × ${fmt(f)} = ${fmt(v * f)} ${small}.`, praise: 'Converted!' };
    return { format: 'number', answer: v, unit: big, prompt: `${fmt(v * f)} ${small} = ? ${big}`, viz: { type: 'convert', value: v * f, from: small, to: big, kind }, hint: `${fmt(f)} ${small} = 1 ${big}. Small unit → big unit: divide.`, explain: `${fmt(v * f)} ÷ ${fmt(f)} = ${fmt(v)} ${big}.`, praise: 'Converted!' };
  } },
  { id: 'compare', lv: [2, 3], make: () => {
    const [big, small, f] = pick(UNITS.length); const v = fix(int(11, 49) / 10); const w = fix(v * f + pick([-1, 1]) * pick([f / 10, f / 20, f / 5]));
    const ans = v * f > w ? `${fmt(v)} ${big}` : `${fmt(w)} ${small}`;
    return { format: 'mcq', ...mcqFixed([`${fmt(v)} ${big}`, `${fmt(w)} ${small}`], ans), prompt: `Which is longer: ${fmt(v)} ${big} or ${fmt(w)} ${small}?`, viz: { type: 'convert', value: v, from: big, to: small, kind: 'length', hideUntilDemo: true },
      hint: 'Change them into the same unit first.', explain: `${fmt(v)} ${big} = ${fmt(v * f)} ${small}.\n${fmt(Math.max(v * f, w))} ${small} is longer, so ${ans} is longer.`, praise: 'Unit comparison champ!' };
  } },
  { id: 'word', lv: [3, 3], make: () => {
    const total = fix(int(15, 50) / 10), done = 100 * int(5, Math.floor(total * 10) - 2);
    return { format: 'number', answer: fix(total * 1000 - done), unit: 'm', prompt: `A race is ${fmt(total)} km long. ${pick(NAMES)} has run ${fmt(done)} m. How many more metres are left?`, viz: { type: 'convert', value: total, from: 'km', to: 'm', kind: 'length' },
      hint: 'Change km to m first.', explain: `${fmt(total)} km = ${fmt(total * 1000)} m.\n${fmt(total * 1000)} − ${fmt(done)} = ${fmt(total * 1000 - done)} m.`, praise: 'Finish line in sight!' };
  } },
  { id: 'mixed', lv: [2, 2], make: () => {
    const m = int(1, 9), cm = int(5, 95);
    return { format: 'number', answer: m * 100 + cm, unit: 'cm', prompt: `${m} m ${cm} cm = ? cm`, viz: { type: 'convert', value: m, from: 'm', to: 'cm', kind: 'length' }, hint: '1 m = 100 cm.', explain: `${m} m = ${m * 100} cm. ${m * 100} + ${cm} = ${m * 100 + cm} cm.`, praise: 'Mixed units handled!' };
  } },
];

const DATASETS = [
  { title: 'Favourite fruits', cats: ['Mango', 'Banana', 'Apple', 'Grapes', 'Orange'], who: 'students' },
  { title: 'Pets owned', cats: ['Dogs', 'Cats', 'Fish', 'Birds', 'Rabbits'], who: 'children' },
  { title: 'Favourite sports', cats: ['Cricket', 'Football', 'Kabaddi', 'Badminton', 'Chess'], who: 'students' },
  { title: 'Books read this week', cats: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], who: 'books' },
];
const COLS = ['#7B4DFF', '#FF7A59', '#3BB3FF', '#2ED9A3', '#FFD93D'];
function dataset(grade, n = 4) {
  const d = pick(DATASETS); const step = grade <= 2 ? 1 : grade === 3 ? 2 : 5; const max = grade <= 2 ? 10 : grade === 3 ? 20 : 50;
  const cats = d.cats.slice(0, n); let vals;
  do { vals = cats.map(() => step * int(1, max / step)); } while (new Set(vals).size < n);
  return { ...d, cats, vals, step, max, data: cats.map((c, i) => ({ label: c, value: vals[i], color: COLS[i] })) };
}
export const graphs = [
  { id: 'read', w: 2, lv: [1, 2], make: ({ grade }) => {
    const d = dataset(grade); const i = int(0, 3);
    return { format: 'number', answer: d.vals[i], prompt: `${d.title}: how many ${d.who} chose ${d.cats[i]}?`.replace('how many books chose', 'how many books were read on'), vis: true, viz: { type: 'bars', data: d.data, max: d.max, step: d.step, title: d.title, focus: [i] },
      hint: 'Follow the top of the bar across to the number scale.', explain: `The ${d.cats[i]} bar reaches ${d.vals[i]}.`, praise: 'Graph reader!' };
  } },
  { id: 'most', lv: [1, 2], make: ({ grade }) => {
    const d = dataset(grade); const most = chance(0.5); const v = most ? Math.max(...d.vals) : Math.min(...d.vals); const i = d.vals.indexOf(v);
    return { format: 'mcq', choices: d.cats.map((c) => ({ label: c, value: c })), answer: d.cats[i], layout: 'row', prompt: `Which was the ${most ? 'most' : 'least'} popular?`.replace('popular', d.who === 'books' ? 'busy day' : 'popular'), vis: true,
      viz: { type: 'bars', data: d.data, max: d.max, step: d.step, title: d.title, focus: [i] }, hint: most ? 'Find the tallest bar.' : 'Find the shortest bar.', explain: `${d.cats[i]} has the ${most ? 'tallest' : 'shortest'} bar (${v}).`, praise: 'Spot on!' };
  } },
  { id: 'difference', lv: [2, 3], make: ({ grade }) => {
    const d = dataset(grade); const [i, j] = sample([0, 1, 2, 3], 2); const [a, b] = d.vals[i] > d.vals[j] ? [i, j] : [j, i];
    return { format: 'number', answer: d.vals[a] - d.vals[b], prompt: `${d.title}: how many more for ${d.cats[a]} than for ${d.cats[b]}?`, vis: true, viz: { type: 'bars', data: d.data, max: d.max, step: d.step, title: d.title, focus: [a, b] },
      hint: 'Read both bars, then subtract.', explain: `${d.cats[a]}: ${d.vals[a]}, ${d.cats[b]}: ${d.vals[b]}.\n${d.vals[a]} − ${d.vals[b]} = ${d.vals[a] - d.vals[b]}.`, praise: 'Difference found!' };
  } },
  { id: 'total', lv: [2, 2], make: ({ grade }) => {
    const d = dataset(grade); const t = d.vals.reduce((s, x) => s + x, 0);
    return { format: 'number', answer: t, prompt: `${d.title}: what is the total for all the bars?`, vis: true, viz: { type: 'bars', data: d.data, max: d.max, step: d.step, title: d.title, focus: [0, 1, 2, 3] },
      hint: 'Read every bar and add them up.', explain: `${d.vals.join(' + ')} = ${t}.`, praise: 'Total correct!' };
  } },
  { id: 'make', lv: [2, 3], make: ({ grade }) => {
    const d = dataset(Math.min(grade, 3), 3);
    return { format: 'viz', prompt: `Make the bar graph show: ${d.cats.map((c, i) => `${c} ${d.vals[i]}`).join(', ')}.`, sub: 'Drag each bar or use + and −. Then press Check.',
      viz: { type: 'bars', data: d.data.map((x) => ({ ...x, value: 0 })), max: d.max, step: d.step, title: d.title, editable: true }, solution: d.vals, check: (v) => v.every((x, i) => x === d.vals[i]), answerText: d.cats.map((c, i) => `${c} ${d.vals[i]}`).join(', '),
      hint: 'Set one bar at a time. Use the scale on the left.', explain: `Each bar's height must match its number: ${d.cats.map((c, i) => `${c} → ${d.vals[i]}`).join(', ')}.`, praise: 'Graph builder!' };
  } },
  { id: 'mean', lv: [3, 3], g: [5, 6], make: ({ grade }) => {
    const d = dataset(grade); const s = d.vals.reduce((a, b) => a + b, 0); if (s % 4) return null;
    return { format: 'number', answer: s / 4, prompt: `${d.title}: what is the mean (average) of the four bars?`, vis: true, viz: { type: 'bars', data: d.data, max: d.max, step: d.step, title: d.title, meanLine: s / 4 },
      hint: 'Add all four values, then divide by 4.', explain: `${d.vals.join(' + ')} = ${s}.\n${s} ÷ 4 = ${s / 4}.`, praise: 'Average ace!' };
  } },
  { id: 'fraction', lv: [3, 3], g: [4, 6], make: ({ grade }) => {
    const d = dataset(grade); const t = d.vals.reduce((a, b) => a + b, 0); const i = int(0, 3);
    return { format: 'fraction', answer: { n: d.vals[i], d: t }, prompt: `${d.title}: what fraction of the total is ${d.cats[i]}?`, vis: true, viz: { type: 'bars', data: d.data, max: d.max, step: d.step, title: d.title, focus: [i] },
      hint: 'Part ÷ whole: the bar value over the total of all bars.', explain: `${d.cats[i]}: ${d.vals[i]}. Total: ${t}.\nFraction: ${fr(d.vals[i], t)}${gcd(d.vals[i], t) > 1 ? ` = ${frSimple(d.vals[i], t)}` : ''}.`, praise: 'Fraction of data found!' };
  } },
];

function tableData(grade) {
  const d = pick([{ head: ['Day', 'Books borrowed'], rows: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] }, { head: ['Class', 'Plants grown'], rows: ['Class 1', 'Class 2', 'Class 3', 'Class 4'] }, { head: ['Colour', 'Votes'], rows: ['Red', 'Blue', 'Green', 'Yellow'] }]);
  const max = grade <= 2 ? 15 : 60; let vals; do { vals = d.rows.map(() => int(2, max)); } while (new Set(vals).size < vals.length);
  return { ...d, vals };
}
export const tables = [
  { id: 'read', w: 2, lv: [1, 2], make: ({ grade }) => {
    const t = tableData(grade); const i = int(0, t.rows.length - 1);
    return { format: 'number', answer: t.vals[i], prompt: `Look at the table. What is the number for ${t.rows[i]}?`, vis: true, viz: { type: 'table', head: t.head, rows: t.rows.map((r, k) => [r, t.vals[k]]), focus: { row: i } },
      hint: `Find ${t.rows[i]} in the first column and read across.`, explain: `${t.rows[i]} → ${t.vals[i]}.`, praise: 'Table reader!' };
  } },
  { id: 'tally', lv: [1, 2], g: [2, 3], make: () => {
    const rows = ['Cats', 'Dogs', 'Fish', 'Birds']; const vals = rows.map(() => int(2, 14)); const i = int(0, 3);
    return { format: 'number', answer: vals[i], prompt: `The tally chart shows pets. How many children have ${rows[i].toLowerCase()}?`, vis: true, viz: { type: 'table', head: ['Pet', 'Tally'], rows: rows.map((r, k) => [r, vals[k]]), tally: true, focus: { row: i } },
      hint: 'Each bundle (four lines with a line across) is 5. Count by 5s, then add the single lines.', explain: `${Math.floor(vals[i] / 5)} bundle${Math.floor(vals[i] / 5) === 1 ? '' : 's'} of 5 and ${vals[i] % 5} more: ${vals[i]}.`, praise: 'Tally master!' };
  } },
  { id: 'most', lv: [1, 2], make: ({ grade }) => {
    const t = tableData(grade); const most = chance(0.5); const v = most ? Math.max(...t.vals) : Math.min(...t.vals); const i = t.vals.indexOf(v);
    return { format: 'mcq', choices: t.rows.map((r) => ({ label: r, value: r })), answer: t.rows[i], layout: 'row', prompt: `Which has the ${most ? 'greatest' : 'smallest'} number?`, vis: true, viz: { type: 'table', head: t.head, rows: t.rows.map((r, k) => [r, t.vals[k]]), focus: { row: i } },
      hint: 'Compare all the numbers in the second column.', explain: `${t.rows[i]} has ${v}, the ${most ? 'greatest' : 'smallest'}.`, praise: 'Correct!' };
  } },
  { id: 'diff-total', lv: [2, 3], make: ({ grade }) => {
    const t = tableData(grade); const total = chance(0.5);
    if (total) { const s = t.vals.reduce((a, b) => a + b, 0); return { format: 'number', answer: s, prompt: 'What is the total of all the numbers in the table?', vis: true, viz: { type: 'table', head: t.head, rows: t.rows.map((r, k) => [r, t.vals[k]]), total: true }, hint: 'Add every number in the second column.', explain: `${t.vals.join(' + ')} = ${s}.`, praise: 'Total correct!' }; }
    const [i, j] = sample(t.rows.map((_, k) => k), 2); const [a, b] = t.vals[i] > t.vals[j] ? [i, j] : [j, i];
    return { format: 'number', answer: t.vals[a] - t.vals[b], prompt: `How many more for ${t.rows[a]} than for ${t.rows[b]}?`, vis: true, viz: { type: 'table', head: t.head, rows: t.rows.map((r, k) => [r, t.vals[k]]), focus: { rows: [a, b] } },
      hint: 'Find both numbers, then subtract.', explain: `${t.vals[a]} − ${t.vals[b]} = ${t.vals[a] - t.vals[b]}.`, praise: 'Difference found!' };
  } },
  { id: 'two-way', lv: [3, 3], g: [4, 5], make: () => {
    const sports = ['Cricket', 'Football', 'Badminton']; const boys = sports.map(() => int(3, 15)), girls = sports.map(() => int(3, 15));
    const q = pick(['cell', 'col']); const i = int(0, 2);
    const rows = sports.map((s, k) => [s, boys[k], girls[k]]);
    if (q === 'cell') return { format: 'number', answer: girls[i], prompt: `How many girls chose ${sports[i]}?`, vis: true, viz: { type: 'table', head: ['Sport', 'Boys', 'Girls'], rows, focus: { row: i, col: 2 } }, hint: 'Find the row, then the Girls column.', explain: `Row ${sports[i]}, column Girls: ${girls[i]}.`, praise: 'Two-way table pro!' };
    return { format: 'number', answer: boys[i] + girls[i], prompt: `How many children in total chose ${sports[i]}?`, vis: true, viz: { type: 'table', head: ['Sport', 'Boys', 'Girls'], rows, focus: { row: i } }, hint: 'Add the boys and girls in that row.', explain: `${boys[i]} + ${girls[i]} = ${boys[i] + girls[i]}.`, praise: 'Total found!' };
  } },
];

function meanSet(n, lo = 1, hi = 12) { let v; do { v = Array.from({ length: n }, () => int(lo, hi)); } while (v.reduce((a, b) => a + b, 0) % n); return v; }
export const meanMedianMode = [
  { id: 'mean', w: 2, make: ({ level }) => {
    const v = meanSet(level === 1 ? 4 : int(5, 6), 1, level === 1 ? 9 : 20); const s = v.reduce((a, b) => a + b, 0);
    return { format: 'number', answer: s / v.length, prompt: `Find the mean of: ${v.join(', ')}`, viz: { type: 'stats', values: v, show: 'mean' },
      hint: 'Add them all up, then divide by how many numbers there are.', explain: `Sum: ${v.join(' + ')} = ${s}.\nThere are ${v.length} numbers: ${s} ÷ ${v.length} = ${s / v.length}.\n(The bars "level out" to the mean.)`, praise: 'Mean machine!' };
  } },
  { id: 'median', w: 2, make: ({ level }) => {
    const n = level === 3 ? 6 : pick([5, 7]); const v = Array.from({ length: n }, () => int(1, 20)); const s = [...v].sort((a, b) => a - b);
    const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    return { format: 'number', answer: med, prompt: `Find the median of: ${v.join(', ')}`, viz: { type: 'stats', values: v, show: 'median' },
      hint: 'Put the numbers in order first, then find the middle.', explain: `In order: ${s.join(', ')}.\n${n % 2 ? `The middle number is ${med}.` : `The two middle numbers are ${s[n / 2 - 1]} and ${s[n / 2]}. Their mean is ${med}.`}`, praise: 'Middle found!' };
  } },
  { id: 'mode', lv: [1, 2], make: () => {
    const m = int(1, 12); const others = sample([...Array(15).keys()].map((x) => x + 1).filter((x) => x !== m), 4); const v = shuffle([m, m, m, ...others.slice(0, 2), others[2], others[3]]);
    return { format: 'number', answer: m, prompt: `Find the mode of: ${v.join(', ')}`, viz: { type: 'stats', values: v, show: 'mode' }, hint: 'The mode is the number that appears most often.', explain: `${m} appears 3 times — more than any other number. Mode = ${m}.`, praise: 'Most popular found!' };
  } },
  { id: 'range', lv: [1, 1], make: () => {
    const v = Array.from({ length: 6 }, () => int(2, 30));
    return { format: 'number', answer: Math.max(...v) - Math.min(...v), prompt: `Find the range of: ${v.join(', ')}`, viz: { type: 'stats', values: v, show: 'range' }, hint: 'Range = biggest − smallest.', explain: `${Math.max(...v)} − ${Math.min(...v)} = ${Math.max(...v) - Math.min(...v)}.`, praise: 'Range rover!' };
  } },
  { id: 'missing', lv: [3, 3], make: () => {
    const v = Array.from({ length: 4 }, () => int(2, 15)); const m = int(5, 12); const x = 5 * m - v.reduce((a, b) => a + b, 0); if (x < 0 || x > 30) return null;
    return { format: 'number', answer: x, prompt: `The mean of five numbers is ${m}. Four of them are ${v.join(', ')}. What is the fifth number?`, viz: { type: 'stats', values: [...v, x], show: 'mean', hideLast: true },
      hint: `The total must be 5 × ${m} = ${5 * m}.`, explain: `Total = 5 × ${m} = ${5 * m}.\nKnown: ${v.join(' + ')} = ${v.reduce((a, b) => a + b, 0)}.\nFifth = ${5 * m} − ${v.reduce((a, b) => a + b, 0)} = ${x}.`, praise: 'Reverse mean master!' };
  } },
  { id: 'outlier', lv: [3, 3], g: [8, 10], make: () => {
    const v = Array.from({ length: 5 }, () => int(3, 9)); const big = 100;
    return { format: 'mcq', ...mcqFixed(['Mean', 'Median', 'Mode'], 'Mean'), prompt: `The data is ${v.join(', ')}. If we add the value ${big}, which measure changes the MOST?`, viz: { type: 'stats', values: [...v, 30], show: 'mean' },
      hint: 'Which measure uses the size of every value?', explain: `The mean uses every value, so one huge value (${big}) pulls it up a lot.\nThe median only moves one place; the mode may not change at all.`, praise: 'Outlier understanding!' };
  } },
];

const SP = ['#7B4DFF', '#FF7A59', '#3BB3FF', '#2ED9A3'];
const SPN = { '#7B4DFF': 'purple', '#FF7A59': 'orange', '#3BB3FF': 'blue', '#2ED9A3': 'green' };
function spinner() { const k = int(2, 3); const cols = SP.slice(0, k); const counts = cols.map(() => int(1, 4)); return { sectors: cols.map((c, i) => ({ color: c, n: counts[i], label: SPN[c] })), total: counts.reduce((a, b) => a + b, 0) }; }
export const probability = [
  { id: 'words', lv: [1, 2], g: [6, 8], make: () => {
    const kind = pick(['impossible', 'certain', 'likely', 'unlikely', 'equally likely']);
    const r = { impossible: 6, certain: 6, likely: 5, unlikely: 1, 'equally likely': 3 }[kind], b = { impossible: 2, certain: 0, likely: 1, unlikely: 5, 'equally likely': 3 }[kind];
    const ask = kind === 'impossible' ? 'green' : 'purple';
    const sectors = [{ color: '#7B4DFF', n: kind === 'impossible' ? r : r, label: 'purple' }, ...(b ? [{ color: '#FF7A59', n: b, label: 'orange' }] : [])];
    return { format: 'mcq', ...mcqFixed(['impossible', 'unlikely', 'equally likely', 'likely', 'certain'], kind), layout: 'list', prompt: `On this spinner, landing on ${ask} is…`, vis: true, viz: { type: 'spinner', sectors },
      hint: `How many sections are ${ask}, out of all the sections?`, explain: kind === 'impossible' ? 'There is no green section, so it is impossible.' : kind === 'certain' ? 'Every section is purple, so it is certain.' : `${r} of ${r + b} sections are purple, so it is ${kind}.`, praise: 'Probability language mastered!' };
  } },
  { id: 'simple', w: 2, lv: [2, 3], make: () => {
    const s = spinner(); const i = int(0, s.sectors.length - 1); const n = s.sectors[i].n;
    return { format: 'fraction', answer: { n, d: s.total }, prompt: `What is the probability of landing on ${s.sectors[i].label}?`, vis: true, viz: { type: 'spinner', sectors: s.sectors, favor: i },
      hint: 'Probability = favourable sections ÷ total sections (all sections are equal).', explain: `${n} of the ${s.total} equal sections are ${s.sectors[i].label}.\nP = ${fr(n, s.total)}${gcd(n, s.total) > 1 ? ` = ${frSimple(n, s.total)}` : ''}.`, praise: 'Probability pro!' };
  } },
  { id: 'die', lv: [2, 2], make: () => {
    const ev = pick([['an even number', [2, 4, 6]], ['a number greater than 4', [5, 6]], ['a 6', [6]], ['a prime number', [2, 3, 5]], ['a number less than 3', [1, 2]], ['a multiple of 3', [3, 6]]]);
    return { format: 'fraction', answer: { n: ev[1].length, d: 6 }, prompt: `You roll a fair dice (1–6). What is the probability of rolling ${ev[0]}?`, viz: { type: 'spinner', sectors: [1, 2, 3, 4, 5, 6].map((k) => ({ color: ev[1].includes(k) ? '#2ED9A3' : '#E6E3F3', n: 1, label: String(k) })), numbered: true },
      hint: 'List the outcomes that count. There are 6 outcomes in total.', explain: `Favourable outcomes: ${ev[1].join(', ')} (${ev[1].length} of 6).\nP = ${fr(ev[1].length, 6)}${gcd(ev[1].length, 6) > 1 ? ` = ${frSimple(ev[1].length, 6)}` : ''}.`, praise: 'Dice wizard!' };
  } },
  { id: 'complement', lv: [2, 3], make: () => {
    const d = pick([4, 5, 8, 10, 12]); let n = int(1, d - 1); while (gcd(n, d) !== 1) n = int(1, d - 1); const ev = pick(['it rains tomorrow', 'a team wins', 'the bus is late']);
    return { format: 'fraction', answer: { n: d - n, d }, prompt: `The probability that ${ev} is ${fr(n, d)}. What is the probability that it does NOT happen?`, viz: { type: 'percentbar', total: d, percent: (n / d) * 100, fracMode: true },
      hint: 'P(not A) = 1 − P(A).', explain: `1 − ${fr(n, d)} = ${fr(d, d)} − ${fr(n, d)} = ${fr(d - n, d)}.`, praise: 'Complement correct!' };
  } },
  { id: 'two-events', lv: [3, 3], g: [8, 10], make: () => {
    const kind = pick(['coin-die', 'two-coins']);
    if (kind === 'two-coins') return { format: 'fraction', answer: { n: 1, d: 4 }, prompt: 'You flip two coins. What is the probability of getting two heads?', viz: { type: 'table', head: ['', 'H', 'T'], rows: [['H', 'HH', 'HT'], ['T', 'TH', 'TT']], focus: { row: 0, col: 1 } },
      hint: 'List all outcomes: HH, HT, TH, TT.', explain: 'There are 4 equally likely outcomes: HH, HT, TH, TT.\nOnly HH works: P = 1/4.', praise: 'Double the coins, double the fun!' };
    const k = int(1, 6);
    return { format: 'fraction', answer: { n: 1, d: 12 }, prompt: `You flip a coin and roll a dice. What is the probability of getting heads and a ${k}?`, viz: { type: 'table', head: ['', '1', '2', '3', '4', '5', '6'], rows: [['H', ...[1, 2, 3, 4, 5, 6].map((x) => `H${x}`)], ['T', ...[1, 2, 3, 4, 5, 6].map((x) => `T${x}`)]], focus: { row: 0, col: k } },
      hint: 'Multiply: P(heads) × P(that number).', explain: `P(heads) = 1/2, P(${k}) = 1/6.\n1/2 × 1/6 = 1/12. (1 outcome out of 12 in the table.)`, praise: 'Independent events mastered!' };
  } },
  { id: 'expected', lv: [3, 3], make: () => {
    const s = spinner(); const i = int(0, s.sectors.length - 1); const k = s.total * int(2, 10);
    return { format: 'number', answer: (k * s.sectors[i].n) / s.total, prompt: `You spin this spinner ${k} times. About how many times would you expect to land on ${s.sectors[i].label}?`, viz: { type: 'spinner', sectors: s.sectors, favor: i },
      hint: `Probability × number of spins.`, explain: `P(${s.sectors[i].label}) = ${fr(s.sectors[i].n, s.total)}.\n${fr(s.sectors[i].n, s.total)} × ${k} = ${(k * s.sectors[i].n) / s.total}.`, praise: 'Expectation exceeded!' };
  } },
];

export default { length, time, money, weight, capacity, 'unit-conversion': unitConversion, graphs, tables, 'mean-median-mode': meanMedianMode, probability };
