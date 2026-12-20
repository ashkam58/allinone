// Geometry generators (Geometry Bot's world)
import { int, pick, chance, shuffle, sample, nz, fmt, mcq, mcqText, mcqFixed, byGrade, fix, gcd, NAMES } from './util.js';

const SIDES = { triangle: 3, square: 4, rectangle: 4, rhombus: 4, trapezoid: 4, parallelogram: 4, pentagon: 5, hexagon: 6, heptagon: 7, octagon: 8, circle: 0 };
const COLORS = ['#7B4DFF', '#FF7A59', '#3BB3FF', '#2ED9A3', '#FFD93D', '#FF5FA2'];
const shapesFor = (g) => byGrade(g, { 0: ['circle', 'square', 'triangle', 'rectangle'], 1: ['circle', 'square', 'triangle', 'rectangle', 'hexagon'], 2: ['circle', 'square', 'triangle', 'rectangle', 'hexagon', 'pentagon', 'octagon', 'rhombus'], 3: ['triangle', 'square', 'rectangle', 'pentagon', 'hexagon', 'heptagon', 'octagon', 'rhombus', 'trapezoid', 'parallelogram'] });

export const shapes = [
  { id: 'name', lv: [1, 2], make: ({ grade }) => {
    const pool = shapesFor(grade); const k = pick(pool);
    return { format: 'mcq', ...mcqText(k, sample(pool.filter((p) => p !== k), 3)), layout: 'row', prompt: 'What is this shape called?', vis: true, viz: { type: 'shapes', shapes: [{ kind: k, color: pick(COLORS), rot: int(0, 3) * 15 }], countSides: k !== 'circle' },
      hint: k === 'circle' ? 'It is perfectly round with no corners.' : `Count its sides: it has ${SIDES[k]}.`, explain: k === 'circle' ? 'A circle is round with no straight sides and no corners.' : `This shape has ${SIDES[k]} straight sides and ${SIDES[k]} corners. It is a ${k}.`, praise: `Yes, a ${k}!` };
  } },
  { id: 'select', w: 2, make: ({ grade }) => {
    const pool = shapesFor(grade); const opts = sample(pool, 4); const k = pick(opts);
    return { format: 'mcq', choices: shuffle(opts).map((s) => ({ label: s, value: s, shape: { kind: s, color: pick(COLORS) } })), answer: k, layout: 'shapes', prompt: `Which one is a ${k}?`, viz: null,
      hint: k === 'circle' ? 'Look for the round one.' : `A ${k} has ${SIDES[k]} sides.`, explain: k === 'circle' ? 'A circle is perfectly round.' : `A ${k} has ${SIDES[k]} straight sides and ${SIDES[k]} corners.`, praise: `You found the ${k}!` };
  } },
  { id: 'sides', lv: [2, 3], make: ({ grade }) => {
    const k = pick(shapesFor(grade).filter((s) => s !== 'circle')); const corners = chance(0.4);
    return { format: 'number', answer: SIDES[k], prompt: `How many ${corners ? 'corners (vertices)' : 'sides'} does a ${k} have?`, viz: { type: 'shapes', shapes: [{ kind: k, color: pick(COLORS) }], countSides: true, hideUntilDemo: true },
      hint: 'Picture the shape and trace around it with your finger.', explain: `A ${k} has ${SIDES[k]} sides and ${SIDES[k]} corners.`, praise: 'Shape expert!' };
  } },
  { id: 'tap-all', lv: [2, 3], make: ({ grade }) => {
    const pool = shapesFor(grade); const k = pick(pool.filter((s) => s !== 'square'));
    const n = int(2, 4); const others = Array.from({ length: 8 - n }, () => pick(pool.filter((p) => p !== k && !(k === 'rectangle' && p === 'square'))));
    const items = shuffle([...Array(n).fill(k), ...others]).map((s, i) => ({ label: s, value: `${s}-${i}`, shape: { kind: s, color: pick(COLORS), rot: int(0, 5) * 15, size: pick([0.75, 0.9, 1]) } }));
    return { format: 'tap', items, answer: items.filter((it) => it.label === k).map((it) => it.value), prompt: `Tap all the ${k === 'rhombus' ? 'rhombuses' : k + 's'}.`, viz: null,
      hint: k === 'circle' ? 'Circles are round.' : `Look for shapes with ${SIDES[k]} sides — even if they are turned or a different size.`, explain: `There ${n === 1 ? 'is' : 'are'} ${n} ${k}${n > 1 ? 's' : ''}. Turning or resizing a shape does not change what it is!`, praise: 'Shape spotter!' };
  } },
  { id: 'solids', lv: [3, 3], g: [1, 3], make: () => {
    const S = [['sphere', 'a ball'], ['cube', 'a dice'], ['cylinder', 'a tin can'], ['cone', 'an ice-cream cone'], ['cuboid', 'a brick'], ['pyramid', 'a tent']];
    const [good, obj] = pick(S);
    return { format: 'mcq', choices: shuffle(sample(S.filter(([s]) => s !== good), 3).concat([[good, obj]])).map(([s]) => ({ label: s, value: s, shape: { kind: s, color: pick(COLORS) } })), answer: good, layout: 'shapes',
      prompt: `Which solid shape looks like ${obj}?`, viz: null, hint: 'Picture the real object. Is it round? Does it have flat faces?', explain: `${obj.charAt(0).toUpperCase() + obj.slice(1)} is shaped like a ${good}.`, praise: '3D thinking!' };
  } },
  { id: 'more-sides', lv: [3, 3], g: [2, 3], make: ({ grade }) => {
    const [a, b] = sample(shapesFor(grade).filter((s) => s !== 'circle'), 2); if (SIDES[a] === SIDES[b]) return null;
    const [big, small] = SIDES[a] > SIDES[b] ? [a, b] : [b, a];
    return { format: 'number', answer: SIDES[big] - SIDES[small], prompt: `How many more sides does a ${big} have than a ${small}?`, viz: { type: 'shapes', shapes: [{ kind: big, color: '#7B4DFF' }, { kind: small, color: '#FF7A59' }], countSides: true },
      hint: `Count the sides of each shape, then subtract.`, explain: `A ${big} has ${SIDES[big]} sides and a ${small} has ${SIDES[small]}.\n${SIDES[big]} − ${SIDES[small]} = ${SIDES[big] - SIDES[small]}.`, praise: 'Correct!' };
  } },
];

// polygon symmetry check (deterministic): reflect vertices across a line and compare sets
const POLYS = {
  rectangle: [[-3, -2], [3, -2], [3, 2], [-3, 2]], square: [[-2, -2], [2, -2], [2, 2], [-2, 2]], isosceles: [[-2, -2], [2, -2], [0, 3]],
  kite: [[0, 3], [2, 0], [0, -3], [-2, 0]].map(([x, y]) => [x, y === 0 ? 1 : y]), arrow: [[-3, -1], [1, -1], [1, -2], [3, 0], [1, 2], [1, 1], [-3, 1]],
  parallelogram: [[-3, -2], [1, -2], [3, 2], [-1, 2]], 'L-shape': [[-2, -2], [2, -2], [2, 0], [0, 0], [0, 2], [-2, 2]], trapezoid: [[-3, -2], [3, -2], [1, 2], [-1, 2]], 'right triangle': [[-2, -2], [2, -2], [-2, 2]],
};
const LINES = { vertical: [[0, -5], [0, 5]], horizontal: [[-5, 0], [5, 0]], diagonal: [[-5, -5], [5, 5]] };
function reflect([x, y], dir) { return dir === 'vertical' ? [-x, y] : dir === 'horizontal' ? [x, -y] : [y, x]; }
function isSym(name, dir) { const P = POLYS[name]; const key = (p) => p.map((v) => fix(v)).join(','); const s = new Set(P.map(key)); return P.every((p) => s.has(key(reflect(p, dir)))); }
const REG_LINES = { 'equilateral triangle': 3, square: 4, 'regular pentagon': 5, 'regular hexagon': 6, 'regular octagon': 8, rectangle: 2, rhombus: 2, 'isosceles triangle': 1, parallelogram: 0, 'scalene triangle': 0 };
export const symmetry = [
  { id: 'complete', w: 2, lv: [2, 3], make: ({ grade, level }) => {
    const axis = grade >= 4 && level === 3 && chance(0.5) ? 'h' : 'v';
    const cols = 8, rows = 6; const cells = new Set(); const n = int(4, 7);
    let c = axis === 'v' ? 3 : int(1, 6), r = axis === 'v' ? int(1, 4) : 2;
    while (cells.size < n) { cells.add(`${c},${r}`); const dir = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]); c = Math.max(0, Math.min(axis === 'v' ? 3 : 7, c + dir[0])); r = Math.max(0, Math.min(axis === 'v' ? 5 : 2, r + dir[1])); }
    const left = [...cells].map((k) => k.split(',').map(Number));
    const mirror = left.map(([cc, rr]) => (axis === 'v' ? [cols - 1 - cc, rr] : [cc, rows - 1 - rr]));
    const want = new Set(mirror.map(([a, b]) => `${a},${b}`));
    return { format: 'viz', prompt: `Complete the picture so the ${axis === 'v' ? 'dashed line' : 'dashed line'} is a line of symmetry.`, sub: 'Tap squares on the empty side to colour them, then press Check.',
      viz: { type: 'symmetry', mode: 'draw', cols, rows, axis, cells: left }, solution: [...want], check: (v) => v.length === want.size && v.every((k) => want.has(k)), answerText: 'the mirror image',
      hint: 'Each coloured square must have a partner the same distance from the line, on the other side.', explain: 'A line of symmetry is like a mirror: every square on one side has a matching square the same distance away on the other side.', praise: 'Perfect mirror image!' };
  } },
  { id: 'is-line', lv: [1, 2], make: () => {
    const name = pick(Object.keys(POLYS)), dir = pick(name === 'square' ? ['vertical', 'diagonal', 'horizontal'] : ['vertical', 'horizontal', 'diagonal']);
    const yes = isSym(name, dir);
    return { format: 'mcq', ...mcqFixed(['Yes', 'No'], yes ? 'Yes' : 'No'), prompt: `Is the dashed line a line of symmetry for this ${name}?`, vis: true, viz: { type: 'symmetry', mode: 'fold', poly: POLYS[name], line: LINES[dir], dir },
      hint: 'Imagine folding the shape along the dashed line. Do the two halves match exactly?', explain: yes ? 'When you fold along the line, both halves match exactly. So it IS a line of symmetry.' : 'When you fold along the line, the halves do not match. So it is NOT a line of symmetry.', praise: 'Fold-tastic!' };
  } },
  { id: 'count', lv: [3, 3], g: [4, 5], make: () => {
    const [name, n] = pick(Object.entries(REG_LINES));
    return { format: 'number', answer: n, prompt: `How many lines of symmetry does a ${name} have?`, viz: { type: 'shapes', shapes: [{ kind: name, color: pick(COLORS) }], symLines: n, hideUntilDemo: true },
      hint: name.startsWith('regular') || name === 'equilateral triangle' || name === 'square' ? 'A regular shape has as many lines of symmetry as it has sides.' : 'Try folding it in your head: across, down, and corner to corner.',
      explain: `A ${name} has ${n} line${n === 1 ? '' : 's'} of symmetry.${name.startsWith('regular') || name === 'square' || name === 'equilateral triangle' ? ' (Regular shapes: lines = number of sides.)' : ''}`, praise: 'Symmetry scholar!' };
  } },
  { id: 'letters', lv: [2, 2], make: () => {
    const sym = pick('AHIMOTUVWXY'.split('')); const non = sample('FGJLNPQRSZ'.split(''), 3);
    return { format: 'mcq', choices: shuffle([sym, ...non]).map((l) => ({ label: l, value: l })), answer: sym, layout: 'letters', prompt: 'Which letter has a vertical line of symmetry?', viz: null,
      hint: 'Imagine a mirror standing straight up in the middle of each letter.', explain: `${sym} looks the same on both sides of a vertical line through its middle. ${non.join(', ')} do not.`, praise: 'Letter-perfect!' };
  } },
];

export const perimeter = [
  { id: 'grid', lv: [1, 1], make: ({ grade }) => {
    const w = int(2, grade <= 2 ? 6 : 9), h = int(2, 5);
    return { format: 'number', answer: 2 * (w + h), unit: 'units', prompt: 'What is the perimeter of the rectangle?', sub: 'Count the unit edges all the way around.', vis: true, viz: { type: 'areagrid', w, h, show: 'perimeter' },
      hint: 'Perimeter is the distance all the way around the outside.', explain: `Going around: ${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} units.`, praise: 'All the way around!' };
  } },
  { id: 'rect', w: 2, make: ({ grade, level }) => {
    const sq = chance(0.3); const w = int(3, grade >= 5 ? 25 : 12), h = sq ? w : int(2, grade >= 5 ? 20 : 9);
    const P = 2 * (w + h);
    return { format: 'number', answer: P, unit: 'cm', prompt: sq ? `A square has sides of ${w} cm. What is its perimeter?` : `A rectangle is ${w} cm long and ${h} cm wide. What is its perimeter?`,
      viz: { type: 'areagrid', w: Math.min(w, 12), h: Math.min(h, 8), show: 'perimeter', labels: { w, h }, unitLabel: 'cm' },
      hint: sq ? 'A square has 4 equal sides.' : 'Add all four sides: length + width + length + width.', explain: sq ? `4 × ${w} = ${P} cm.` : `${w} + ${h} + ${w} + ${h} = ${P} cm.\nOr 2 × (${w} + ${h}) = ${P} cm.`, praise: `Yes! The perimeter is ${P} cm.` };
  } },
  { id: 'polygon', lv: [2, 2], make: () => {
    const kind = pick(['triangle', 'pentagon', 'quadrilateral']); const n = kind === 'triangle' ? 3 : kind === 'pentagon' ? 5 : 4;
    const sides = Array.from({ length: n }, () => int(3, 15)); if (kind === 'triangle') { sides.sort((a, b) => a - b); if (sides[0] + sides[1] <= sides[2]) sides[2] = sides[0] + sides[1] - 1; }
    const P = sides.reduce((s, x) => s + x, 0);
    return { format: 'number', answer: P, unit: 'cm', prompt: `A ${kind} has sides of ${sides.slice(0, -1).join(' cm, ')} cm and ${sides.at(-1)} cm. What is its perimeter?`,
      viz: { type: 'shapes', shapes: [{ kind: kind === 'quadrilateral' ? 'trapezoid' : kind, color: '#3BB3FF' }], labels: sides.map((s) => `${s} cm`) }, hint: 'Add up all the side lengths.', explain: `${sides.join(' + ')} = ${P} cm.`, praise: 'Perimeter perfect!' };
  } },
  { id: 'make', lv: [2, 3], make: () => {
    const half = int(4, 12); const P = 2 * half;
    return { format: 'viz', prompt: `Make a rectangle with a perimeter of ${P} units.`, sub: 'Drag the orange corner to resize it, then press Check.', viz: { type: 'areagrid', w: 1, h: 1, show: 'perimeter', editable: true },
      solution: { w: half - Math.min(3, half - 1), h: Math.min(3, half - 1) }, check: (v) => 2 * (v.w + v.h) === P, answerText: `length + width = ${half}`,
      hint: `Length + width must equal half the perimeter: ${half}.`, explain: `Perimeter = 2 × (length + width). So length + width = ${P} ÷ 2 = ${half}.\nAny rectangle like ${half - 1} × 1, ${half - 2} × 2 … works!`, praise: 'Rectangle architect!' };
  } },
  { id: 'missing', lv: [3, 3], make: () => {
    const l = int(5, 20), w = int(2, l - 1); const P = 2 * (l + w);
    return { format: 'number', answer: w, unit: 'cm', prompt: `A rectangle has a perimeter of ${P} cm and a length of ${l} cm. What is its width?`, viz: { type: 'areagrid', w: Math.min(l, 12), h: Math.min(w, 8), show: 'perimeter', labels: { w: l, h: '?' }, unitLabel: 'cm', hideUntilDemo: true },
      hint: `Half the perimeter is length + width.`, explain: `Length + width = ${P} ÷ 2 = ${P / 2}.\nWidth = ${P / 2} − ${l} = ${w} cm.`, praise: 'Missing side found!' };
  } },
  { id: 'L', lv: [3, 3], g: [4, 6], make: () => {
    const W = int(5, 10), H = int(4, 7), cw = int(1, W - 2), ch = int(1, H - 2);
    return { format: 'number', answer: 2 * (W + H), unit: 'units', prompt: `This L-shape fits in a ${W} by ${H} box, with a ${cw} by ${ch} corner cut out. What is its perimeter?`, viz: { type: 'areagrid', shape: 'L', w: W, h: H, cut: { w: cw, h: ch }, show: 'perimeter' },
      hint: 'Trace the edge carefully. The cut-out moves the edges inward but keeps the same total length!', explain: `The two inner edges (${cw} and ${ch}) exactly replace the missing outer edges.\nSo the perimeter equals the full box: 2 × (${W} + ${H}) = ${2 * (W + H)} units.`, praise: 'Clever perimeter thinking!' };
  } },
];

const LINE_REAL = [['the two rails of a railway track', 'Parallel'], ['the two lines of a plus sign (+)', 'Perpendicular'], ['the two lines of the letter X', 'Intersecting'], ['the long edges of a ruler', 'Parallel'], ['the hands of a clock at 3 o\'clock', 'Perpendicular'], ['the open blades of a pair of scissors', 'Intersecting'], ['the stripes of a zebra crossing', 'Parallel'], ['the corner edges of a book page', 'Perpendicular']];
export const lines = [
  { id: 'identify', lv: [1, 2], make: () => {
    const k = pick(['line', 'ray', 'segment']); const label = { line: 'Line', ray: 'Ray', segment: 'Line segment' }[k];
    return { format: 'mcq', ...mcqFixed(['Line', 'Ray', 'Line segment'], label), prompt: 'What is this called?', vis: true, viz: { type: 'lines', kind: k },
      hint: 'Arrows mean it goes on forever in that direction. Dots mean it stops.', explain: { line: 'A line goes on forever in BOTH directions (two arrows).', ray: 'A ray starts at a point and goes on forever in ONE direction.', segment: 'A line segment has two endpoints — it stops at both ends.' }[k], praise: `Yes, a ${label.toLowerCase()}!` };
  } },
  { id: 'relation', w: 2, make: () => {
    const k = pick(['parallel', 'perpendicular', 'intersecting']); const label = k[0].toUpperCase() + k.slice(1);
    return { format: 'mcq', ...mcqFixed(['Parallel', 'Perpendicular', 'Intersecting'], label), prompt: 'How are these two lines related?', vis: true, viz: { type: 'lines', kind: k, angle: k === 'intersecting' ? pick([35, 55, 125, 145]) : undefined },
      hint: 'Parallel lines never meet. Perpendicular lines meet at a square corner (90°).', explain: { parallel: 'They stay the same distance apart and never meet: parallel.', perpendicular: 'They cross at a right angle (90°): perpendicular.', intersecting: 'They cross, but not at a right angle: intersecting.' }[k], praise: 'Line expert!' };
  } },
  { id: 'picture', lv: [2, 3], make: () => {
    const k = pick(['parallel', 'perpendicular']);
    const opts = ['parallel', 'perpendicular', 'intersecting', 'ray'];
    return { format: 'mcq', choices: shuffle(opts).map((o) => ({ label: o === 'ray' ? 'a ray' : `${o} lines`, value: o, lines: o })), answer: k, layout: 'shapes', prompt: `Which picture shows ${k} lines?`, viz: null,
      hint: k === 'parallel' ? 'Look for lines that would never meet, even if they were longer.' : 'Look for a square corner where the lines cross.', explain: k === 'parallel' ? 'Parallel lines go in the same direction and never meet.' : 'Perpendicular lines meet at a right angle (90°).', praise: 'Spot on!' };
  } },
  { id: 'real', lv: [3, 3], make: () => {
    const [thing, ans] = pick(LINE_REAL);
    return { format: 'mcq', ...mcqFixed(['Parallel', 'Perpendicular', 'Intersecting'], ans), prompt: `Think of ${thing}. How are they related?`, viz: { type: 'lines', kind: ans.toLowerCase(), hideUntilDemo: true },
      hint: 'Picture it. Do they meet? If so, is it a square corner?', explain: `${thing.charAt(0).toUpperCase() + thing.slice(1)} are ${ans.toLowerCase()}.`, praise: 'Geometry is everywhere!' };
  } },
  { id: 'count', lv: [3, 3], make: () => {
    const q = pick([['How many right angles does a square have?', 4, 'square'], ['How many right angles does a rectangle have?', 4, 'rectangle'], ['How many pairs of parallel sides does a rectangle have?', 2, 'rectangle'], ['How many pairs of parallel sides does a trapezoid have?', 1, 'trapezoid'], ['How many pairs of parallel sides does a parallelogram have?', 2, 'parallelogram'], ['How many right angles does a right triangle have?', 1, 'right triangle']]);
    return { format: 'number', answer: q[1], prompt: q[0], viz: { type: 'shapes', shapes: [{ kind: q[2], color: '#2ED9A3' }] }, hint: 'Look at the picture carefully: check every corner or every pair of opposite sides.', explain: `${q[0].replace('How many', 'The answer:')} → ${q[1]}.`, praise: 'Correct!' };
  } },
];

const CLASS = (d) => (d < 90 ? 'Acute' : d === 90 ? 'Right' : d < 180 ? 'Obtuse' : d === 180 ? 'Straight' : 'Reflex');
export const angles = [
  { id: 'classify', w: 2, lv: [1, 2], make: ({ grade }) => {
    const reflex = grade >= 5; let d;
    const k = pick(reflex ? ['Acute', 'Right', 'Obtuse', 'Straight', 'Reflex'] : ['Acute', 'Right', 'Obtuse', 'Straight']);
    d = { Acute: 5 * int(3, 16), Right: 90, Obtuse: 5 * int(20, 34), Straight: 180, Reflex: 5 * int(39, 68) }[k];
    const opts = reflex ? ['Acute', 'Right', 'Obtuse', 'Straight', 'Reflex'] : ['Acute', 'Right', 'Obtuse', 'Straight'];
    return { format: 'mcq', ...mcqFixed(opts, k), prompt: 'What type of angle is this?', vis: true, viz: { type: 'angle', deg: d, showDeg: false },
      hint: 'Compare it with a square corner (90°). Smaller is acute; bigger (up to 180°) is obtuse.', explain: `This angle is ${d}°.\nAcute < 90° · Right = 90° · Obtuse between 90° and 180° · Straight = 180°${reflex ? ' · Reflex > 180°' : ''}.\nSo it is ${k.toLowerCase()}.`, praise: `Yes, ${k.toLowerCase()}!` };
  } },
  { id: 'make', lv: [2, 3], g: [4, 8], make: () => {
    const d = 5 * int(4, 34);
    return { format: 'viz', prompt: `Make an angle of ${d}°.`, sub: 'Drag the orange handle to turn the arm. Then press Check.', viz: { type: 'angle', deg: 30, protractor: true, showDeg: true }, solution: d, check: (v) => v === d, answerText: `${d}°`,
      hint: d > 90 ? 'It is bigger than a right angle.' : 'It is smaller than a right angle.', explain: `Start at 0° on the protractor and turn until the arm points to ${d}°.\nThis is ${CLASS(d).toLowerCase()} angle.`, praise: `Spot on — ${d}°!` };
  } },
  { id: 'measure', lv: [2, 2], g: [4, 8], make: () => {
    const d = 10 * int(2, 17);
    return { format: 'number', answer: d, unit: '°', prompt: 'Use the protractor. What is the size of the angle?', vis: true, viz: { type: 'angle', deg: d, protractor: true, showDeg: false },
      hint: 'Start from 0° on the arm lying flat. Read the scale where the other arm crosses it.', explain: `The arm crosses the scale at ${d}°.`, praise: 'Measured perfectly!' };
  } },
  { id: 'straight', lv: [2, 3], g: [5, 8], make: () => {
    const a = 5 * int(5, 31);
    return { format: 'number', answer: 180 - a, unit: '°', prompt: `Two angles sit together on a straight line. One is ${a}°. What is the other?`, viz: { type: 'angle', deg: a, pair: true },
      hint: 'Angles on a straight line add up to 180°.', explain: `180° − ${a}° = ${180 - a}°.`, praise: 'Straight-line reasoning!' };
  } },
  { id: 'triangle', lv: [3, 3], g: [6, 8], make: () => {
    const a = 5 * int(6, 18), b = 5 * int(6, 18); const c = 180 - a - b; if (c < 20) return null;
    return { format: 'number', answer: c, unit: '°', prompt: `A triangle has angles of ${a}° and ${b}°. What is the third angle?`, viz: { type: 'triangle', angles: [a, b, c], hide: 2 },
      hint: 'The angles in a triangle always add up to 180°.', explain: `${a}° + ${b}° = ${a + b}°.\n180° − ${a + b}° = ${c}°.`, praise: 'Triangle sum superstar!' };
  } },
  { id: 'complement', lv: [3, 3], g: [7, 8], make: () => {
    const kind = pick(['complement', 'point']);
    if (kind === 'complement') { const a = 5 * int(3, 16); return { format: 'number', answer: 90 - a, unit: '°', prompt: `What is the complement of ${a}°?`, viz: { type: 'angle', deg: 90, split: a }, hint: 'Complementary angles add up to 90°.', explain: `90° − ${a}° = ${90 - a}°.`, praise: 'Complementary!' }; }
    const a = 10 * int(6, 14), b = 10 * int(6, 14); const c = 360 - a - b; if (c <= 20 || c >= 200) return null;
    return { format: 'number', answer: c, unit: '°', prompt: `Three angles meet at a point: ${a}°, ${b}° and x. Find x.`, viz: { type: 'angle', around: [a, b, c] }, hint: 'Angles around a point add up to 360°.', explain: `360° − ${a}° − ${b}° = ${c}°.`, praise: 'Full turn mastered!' };
  } },
  { id: 'facts', lv: [1, 1], g: [3, 5], make: () => {
    const q = pick([['How many degrees are in a right angle?', 90], ['How many degrees are in a straight angle?', 180], ['How many degrees are in a full turn?', 360], ['How many degrees is a quarter turn?', 90], ['How many degrees is a half turn?', 180]]);
    return { format: 'number', answer: q[1], unit: '°', prompt: q[0], viz: { type: 'angle', deg: q[1] === 360 ? 355 : q[1], showDeg: true, hideUntilDemo: true }, hint: 'A full turn is 360°. A right angle is a quarter of that.', explain: `${q[0].replace('How many degrees are in', 'There are').replace('How many degrees is', '').replace('?', '')}: ${q[1]}°.`, praise: 'Degree expert!' };
  } },
];

export const area = [
  { id: 'count', lv: [1, 1], make: () => {
    const w = int(2, 7), h = int(2, 5);
    return { format: 'number', answer: w * h, unit: 'square units', prompt: 'What is the area of the rectangle?', sub: 'Count the squares inside it.', vis: true, viz: { type: 'areagrid', w, h, show: 'area' },
      hint: `There are ${h} rows. How many squares in each row?`, explain: `${h} rows of ${w} squares: ${h} × ${w} = ${w * h} square units.`, praise: 'Area counted!' };
  } },
  { id: 'rect', w: 2, make: ({ grade }) => {
    const w = int(3, grade >= 5 ? 20 : 12), h = int(2, grade >= 5 ? 15 : 9);
    return { format: 'number', answer: w * h, unit: 'cm²', prompt: `A rectangle is ${w} cm long and ${h} cm wide. What is its area?`, viz: { type: 'areagrid', w: Math.min(w, 12), h: Math.min(h, 8), show: 'area', labels: { w, h }, unitLabel: 'cm' },
      hint: 'Area of a rectangle = length × width.', explain: `${w} × ${h} = ${w * h} cm².`, praise: `Yes! ${w * h} cm².` };
  } },
  { id: 'make', lv: [2, 2], make: () => {
    const A = pick([6, 8, 10, 12, 15, 16, 18, 20, 24]);
    const fac = []; for (let w = 1; w <= 12; w++) if (A % w === 0 && A / w <= 8) fac.push([w, A / w]);
    const s = pick(fac);
    return { format: 'viz', prompt: `Make a rectangle with an area of ${A} square units.`, sub: 'Drag the orange corner, then press Check.', viz: { type: 'areagrid', w: 1, h: 1, show: 'area', editable: true },
      solution: { w: s[0], h: s[1] }, check: (v) => v.w * v.h === A, answerText: fac.map(([a, b]) => `${a} × ${b}`).join(' or '), hint: `Which two numbers multiply to make ${A}?`,
      explain: `Area = length × width. Rectangles with area ${A}: ${fac.map(([a, b]) => `${a} × ${b}`).join(', ')}.`, praise: 'Area architect!' };
  } },
  { id: 'triangle', lv: [2, 3], g: [5, 7], make: () => {
    let b = int(2, 10), h = int(2, 7); if ((b * h) % 2) b++;
    return { format: 'number', answer: (b * h) / 2, unit: 'square units', prompt: `A triangle has a base of ${b} units and a height of ${h} units. What is its area?`, viz: { type: 'areagrid', shape: 'tri', w: b, h, show: 'area' },
      hint: 'A triangle is half of a rectangle: ½ × base × height.', explain: `½ × ${b} × ${h} = ½ × ${b * h} = ${(b * h) / 2} square units.`, praise: 'Triangle area mastered!' };
  } },
  { id: 'composite', lv: [3, 3], g: [4, 7], make: () => {
    const W = int(5, 10), H = int(4, 7), cw = int(1, W - 2), ch = int(1, H - 2);
    const A = W * H - cw * ch;
    return { format: 'number', answer: A, unit: 'square units', prompt: `This L-shape is a ${W} by ${H} rectangle with a ${cw} by ${ch} corner cut out. What is its area?`, viz: { type: 'areagrid', shape: 'L', w: W, h: H, cut: { w: cw, h: ch }, show: 'area' },
      hint: 'Find the area of the big rectangle, then take away the cut-out corner.', explain: `Big rectangle: ${W} × ${H} = ${W * H}.\nCut-out: ${cw} × ${ch} = ${cw * ch}.\n${W * H} − ${cw * ch} = ${A} square units.`, praise: 'Composite shape conquered!' };
  } },
  { id: 'parallelogram', lv: [3, 3], g: [6, 7], make: () => {
    const b = int(4, 15), h = int(3, 10);
    return { format: 'number', answer: b * h, unit: 'cm²', prompt: `A parallelogram has a base of ${b} cm and a height of ${h} cm. What is its area?`, viz: { type: 'shapes', shapes: [{ kind: 'parallelogram', color: '#FFD93D' }], labels: [`base ${b} cm`, '', `height ${h} cm`, ''] },
      hint: 'Cut off the triangle on one side and move it to the other — it becomes a rectangle!', explain: `Area of a parallelogram = base × height = ${b} × ${h} = ${b * h} cm².`, praise: 'Parallelogram pro!' };
  } },
  { id: 'missing', lv: [3, 3], make: () => {
    const w = int(2, 9), l = int(3, 12);
    return { format: 'number', answer: l, unit: 'cm', prompt: `A rectangle has an area of ${w * l} cm² and a width of ${w} cm. What is its length?`, viz: { type: 'areagrid', w: Math.min(l, 12), h: Math.min(w, 8), show: 'area', labels: { w: '?', h: w }, unitLabel: 'cm', hideUntilDemo: true },
      hint: `Length × ${w} = ${w * l}. Divide to find the length.`, explain: `${w * l} ÷ ${w} = ${l} cm.`, praise: 'Length found!' };
  } },
  { id: 'mistake', lv: [3, 3], make: () => {
    const w = int(4, 9), h = int(2, w - 1); const n = pick(NAMES);
    const good = 'They found the perimeter, not the area';
    return { format: 'mcq', ...mcqText(good, ['They multiplied correctly', 'They forgot to add the sides', 'They used the wrong units only']), layout: 'list', prompt: `${n} says the area of a ${w} cm by ${h} cm rectangle is ${2 * (w + h)} cm². What went wrong?`,
      viz: { type: 'areagrid', w, h, show: 'area' }, hint: `Work out ${w} × ${h} and ${w} + ${h} + ${w} + ${h}. Which one did ${n} find?`, explain: `${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} is the perimeter.\nThe area is ${w} × ${h} = ${w * h} cm².`, praise: 'Mistake detective!' };
  } },
];

export const volume = [
  { id: 'count', lv: [1, 1], make: () => {
    const l = int(2, 4), w = int(2, 3), h = int(2, 3);
    return { format: 'number', answer: l * w * h, unit: 'cubes', prompt: 'How many unit cubes make this box?', sub: 'Count one layer, then count the layers. Drag to turn the box.', vis: true, viz: { type: 'volume', l, w, h },
      hint: `The bottom layer has ${l} × ${w} = ${l * w} cubes. How many layers are there?`, explain: `One layer: ${l} × ${w} = ${l * w} cubes.\n${h} layers: ${l * w} × ${h} = ${l * w * h} cubes.`, praise: 'Cube counter!' };
  } },
  { id: 'formula', w: 2, make: ({ level }) => {
    const l = int(2, level === 1 ? 6 : 12), w = int(2, level === 1 ? 5 : 10), h = int(2, level === 1 ? 5 : 10);
    return { format: 'number', answer: l * w * h, unit: 'cm³', prompt: `A box is ${l} cm long, ${w} cm wide and ${h} cm tall. What is its volume?`, viz: { type: 'volume', l: Math.min(l, 6), w: Math.min(w, 5), h: Math.min(h, 5), labels: { l, w, h } },
      hint: 'Volume = length × width × height.', explain: `${l} × ${w} × ${h} = ${l * w} × ${h} = ${l * w * h} cm³.`, praise: 'Volume victory!' };
  } },
  { id: 'cube', lv: [2, 2], make: () => {
    const s = int(2, 10);
    return { format: 'number', answer: s ** 3, unit: 'cm³', prompt: `A cube has edges of ${s} cm. What is its volume?`, viz: { type: 'volume', l: Math.min(s, 5), w: Math.min(s, 5), h: Math.min(s, 5), labels: { l: s, w: s, h: s } },
      hint: 'All edges of a cube are equal: s × s × s.', explain: `${s} × ${s} × ${s} = ${s ** 3} cm³.`, praise: 'Cube-tastic!' };
  } },
  { id: 'missing', lv: [3, 3], make: () => {
    const l = int(2, 9), w = int(2, 6), h = int(2, 8);
    return { format: 'number', answer: h, unit: 'cm', prompt: `A box has a volume of ${l * w * h} cm³. It is ${l} cm long and ${w} cm wide. How tall is it?`, viz: { type: 'volume', l: Math.min(l, 6), w: Math.min(w, 5), h: Math.min(h, 5), labels: { l, w, h: '?' }, hideUntilDemo: true },
      hint: `The base is ${l} × ${w} = ${l * w}. How many layers of ${l * w} make ${l * w * h}?`, explain: `Base: ${l} × ${w} = ${l * w}.\nHeight: ${l * w * h} ÷ ${l * w} = ${h} cm.`, praise: 'Height found!' };
  } },
  { id: 'litres', lv: [3, 3], g: [6, 8], make: () => {
    const l = 10 * int(2, 8), w = 10 * int(2, 5), h = 10 * int(2, 5); const V = l * w * h;
    return { format: 'number', answer: V / 1000, unit: 'litres', prompt: `A fish tank is ${l} cm × ${w} cm × ${h} cm. How many litres of water can it hold? (1 litre = 1,000 cm³)`, viz: { type: 'volume', l: l / 10, w: w / 10, h: h / 10, labels: { l, w, h } },
      hint: 'Find the volume in cm³, then divide by 1,000.', explain: `${l} × ${w} × ${h} = ${fmt(V)} cm³.\n${fmt(V)} ÷ 1,000 = ${fmt(V / 1000)} litres.`, praise: 'Tank-tastic!' };
  } },
  { id: 'compare', lv: [3, 3], make: () => {
    const a = [int(2, 6), int(2, 6), int(2, 6)], b = [int(2, 6), int(2, 6), int(2, 6)]; const va = a[0] * a[1] * a[2], vb = b[0] * b[1] * b[2];
    const ans = va > vb ? 'Box A' : vb > va ? 'Box B' : 'They hold the same';
    return { format: 'mcq', ...mcqFixed(['Box A', 'Box B', 'They hold the same'], ans), prompt: `Box A is ${a.join(' × ')} and Box B is ${b.join(' × ')} (in cm). Which holds more?`, viz: { type: 'volume', l: a[0], w: a[1], h: a[2] },
      hint: 'Work out both volumes.', explain: `A: ${a.join(' × ')} = ${va} cm³. B: ${b.join(' × ')} = ${vb} cm³.\n${ans === 'They hold the same' ? 'They are equal!' : `${ans} holds more.`}`, praise: 'Good comparing!' };
  } },
];

export const circles = [
  { id: 'parts', lv: [1, 1], make: () => {
    const q = pick([['the distance all the way around a circle', 'circumference'], ['a line from the centre to the edge', 'radius'], ['a line across the circle through the centre', 'diameter'], ['the middle point of a circle', 'centre']]);
    return { format: 'mcq', ...mcqText(q[1], ['circumference', 'radius', 'diameter', 'centre', 'chord'].filter((x) => x !== q[1])), layout: 'row', prompt: `What is ${q[0]} called?`, viz: { type: 'circle', r: 3, show: 'parts', focus: q[1] },
      hint: 'Radius = centre to edge. Diameter = edge to edge through the centre. Circumference = around.', explain: `It is called the ${q[1]}.`, praise: 'Circle vocabulary unlocked!' };
  } },
  { id: 'diameter', lv: [1, 2], make: () => {
    const r = int(2, 25), toD = chance(0.5);
    return { format: 'number', answer: toD ? 2 * r : r, unit: 'cm', prompt: toD ? `A circle has a radius of ${r} cm. What is its diameter?` : `A circle has a diameter of ${2 * r} cm. What is its radius?`, viz: { type: 'circle', r: 3, show: 'parts', labels: { r } },
      hint: 'The diameter is twice the radius.', explain: toD ? `Diameter = 2 × ${r} = ${2 * r} cm.` : `Radius = ${2 * r} ÷ 2 = ${r} cm.`, praise: 'Correct!' };
  } },
  { id: 'circumference', w: 2, lv: [2, 3], make: () => {
    const use7 = chance(0.6); const r = use7 ? 7 * int(1, 4) : int(1, 10);
    const C = use7 ? (2 * 22 * r) / 7 : fix(2 * 3.14 * r);
    return { format: 'number', answer: C, unit: 'cm', prompt: `A circle has a radius of ${r} cm. Find its circumference.`, sub: `Use π ≈ ${use7 ? '22/7' : '3.14'}.`, viz: { type: 'circle', r: 3, show: 'circumference', labels: { r } },
      hint: 'Circumference = 2 × π × r.', explain: `C = 2 × ${use7 ? '22/7' : '3.14'} × ${r} = ${fmt(C)} cm.`, praise: 'Around and around!' };
  } },
  { id: 'area', lv: [2, 3], make: () => {
    const use7 = chance(0.6); const r = use7 ? 7 * int(1, 3) : pick([1, 2, 3, 4, 5, 10]);
    const A = use7 ? (22 * r * r) / 7 : fix(3.14 * r * r);
    return { format: 'number', answer: A, unit: 'cm²', prompt: `A circle has a radius of ${r} cm. Find its area.`, sub: `Use π ≈ ${use7 ? '22/7' : '3.14'}.`, viz: { type: 'circle', r: 3, show: 'area', labels: { r } },
      hint: 'Area = π × r × r.', explain: `A = ${use7 ? '22/7' : '3.14'} × ${r} × ${r} = ${fmt(A)} cm².`, praise: 'Circle area cracked!' };
  } },
  { id: 'reverse', lv: [3, 3], make: () => {
    const r = 7 * int(1, 4); const C = (44 * r) / 7;
    return { format: 'number', answer: r, unit: 'cm', prompt: `A circle has a circumference of ${C} cm. What is its radius?`, sub: 'Use π ≈ 22/7.', viz: { type: 'circle', r: 3, show: 'circumference', labels: { r: '?' }, hideUntilDemo: true },
      hint: 'C = 2πr, so r = C ÷ (2π).', explain: `2 × 22/7 = 44/7.\nr = ${C} ÷ 44/7 = ${C} × 7/44 = ${r} cm.`, praise: 'Working backwards — brilliant!' };
  } },
];

const pt = (x, y) => `(${fmt(x)}, ${fmt(y)})`;
export const coordinateGeometry = [
  { id: 'distance-hv', w: 2, lv: [1, 2], make: () => {
    const x = int(-5, 5), y1 = int(-5, 0), y2 = int(1, 5); const vert = chance(0.5);
    const [A, B] = vert ? [[x, y1], [x, y2]] : [[y1, x], [y2, x]];
    return { format: 'number', answer: y2 - y1, unit: 'units', prompt: `What is the distance between ${pt(...A)} and ${pt(...B)}?`, viz: { type: 'coord', min: -6, max: 6, points: [{ x: A[0], y: A[1], label: 'A' }, { x: B[0], y: B[1], label: 'B' }], segment: true },
      hint: `The points share the same ${vert ? 'x' : 'y'}-coordinate, so just subtract the other coordinates.`, explain: `${fmt(y2)} − ${y1 < 0 ? `(${fmt(y1)})` : y1} = ${y2 - y1} units.`, praise: 'Distance found!' };
  } },
  { id: 'midpoint', lv: [2, 3], make: () => {
    const x1 = int(-6, 4), y1 = int(-6, 4); const x2 = x1 + 2 * int(1, 4), y2 = y1 + 2 * nz(-3, 3);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return { format: 'mcq', ...mcqText(pt(mx, my), [pt(x2 - x1, y2 - y1), pt(my, mx), pt(mx + 1, my), pt(x1 + x2, y1 + y2)]), layout: 'row', prompt: `What is the midpoint of ${pt(x1, y1)} and ${pt(x2, y2)}?`,
      viz: { type: 'coord', min: -8, max: 8, points: [{ x: x1, y: y1, label: 'A' }, { x: x2, y: y2, label: 'B' }], segment: true, reveal: [{ x: mx, y: my }] }, hint: 'Average the x-coordinates, then average the y-coordinates.',
      explain: `x: (${fmt(x1)} + ${fmt(x2)}) ÷ 2 = ${fmt(mx)}.\ny: (${fmt(y1)} + ${fmt(y2)}) ÷ 2 = ${fmt(my)}.\nMidpoint: ${pt(mx, my)}.`, praise: 'Right in the middle!' };
  } },
  { id: 'distance', lv: [3, 3], g: [8, 10], make: () => {
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]); const x1 = int(-6, 6 - a), y1 = int(-6, 6 - b);
    const sx = chance(0.5) ? 1 : -1; const X1 = sx > 0 ? x1 : x1 + a; const X2 = X1 + sx * a;
    return { format: 'number', answer: c, unit: 'units', prompt: `What is the distance between ${pt(X1, y1)} and ${pt(X2, y1 + b)}?`, viz: { type: 'coord', min: -7, max: 7, points: [{ x: X1, y: y1, label: 'A' }, { x: X2, y: y1 + b, label: 'B' }], segment: true, slopeTri: { from: [X1, y1], to: [X2, y1 + b] } },
      hint: 'Draw a right triangle: across and up. Then use Pythagoras.', explain: `Across: ${a}, up: ${b}.\nDistance = √(${a}² + ${b}²) = √${a * a + b * b} = ${c}.`, praise: 'Pythagoras on the grid!' };
  } },
  { id: 'area-rect', lv: [2, 2], make: () => {
    const x1 = int(-5, 0), x2 = int(1, 5), y1 = int(-5, 0), y2 = int(1, 5);
    return { format: 'number', answer: (x2 - x1) * (y2 - y1), unit: 'square units', prompt: `A rectangle has corners at ${pt(x1, y1)}, ${pt(x2, y1)}, ${pt(x2, y2)} and ${pt(x1, y2)}. What is its area?`,
      viz: { type: 'coord', min: -6, max: 6, polygon: [[x1, y1], [x2, y1], [x2, y2], [x1, y2]] }, hint: 'Find the width (difference in x) and height (difference in y).', explain: `Width: ${x2} − (${fmt(x1)}) = ${x2 - x1}. Height: ${y2} − (${fmt(y1)}) = ${y2 - y1}.\nArea: ${x2 - x1} × ${y2 - y1} = ${(x2 - x1) * (y2 - y1)}.`, praise: 'Grid geometry!' };
  } },
  { id: 'translate', lv: [2, 2], make: () => {
    const x = int(-4, 4), y = int(-4, 4), dx = nz(-3, 3), dy = nz(-3, 3); const X = x + dx, Y = y + dy; if (Math.abs(X) > 6 || Math.abs(Y) > 6) return null;
    return { format: 'viz', prompt: `Translate ${pt(x, y)} by ${Math.abs(dx)} ${dx > 0 ? 'right' : 'left'} and ${Math.abs(dy)} ${dy > 0 ? 'up' : 'down'}. Plot the image.`, viz: { type: 'coord', min: -6, max: 6, points: [{ x, y, label: 'P' }] },
      solution: { x: X, y: Y }, check: (v) => v && v.x === X && v.y === Y, answerText: pt(X, Y), hint: 'Add to x for right, subtract for left. Add to y for up, subtract for down.', explain: `(${fmt(x)} ${dx > 0 ? '+' : '−'} ${Math.abs(dx)}, ${fmt(y)} ${dy > 0 ? '+' : '−'} ${Math.abs(dy)}) = ${pt(X, Y)}.`, praise: 'Translation complete!' };
  } },
  { id: 'parallel', lv: [3, 3], g: [9, 10], make: () => {
    const m = nz(-5, 5), b = nz(-6, 6); const perp = chance(0.4);
    if (perp) { const good = m === 1 ? '−1' : m === -1 ? '1' : `${m < 0 ? '' : '−'}1/${Math.abs(m)}`; return { format: 'mcq', ...mcqText(good, [`${fmt(m)}`, `${fmt(-m)}`, `1/${Math.abs(m)}`].filter((x) => x !== good)), layout: 'row', prompt: `What is the slope of a line perpendicular to y = ${m}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}?`, viz: { type: 'coord', min: -6, max: 6, lines: [{ m, b: Math.max(-4, Math.min(4, b)) }] }, hint: 'Perpendicular slopes multiply to −1 (negative reciprocal).', explain: `The negative reciprocal of ${fmt(m)} is ${good}. (${fmt(m)} × ${good} = −1)`, praise: 'Perpendicular pro!' }; }
    return { format: 'number', answer: m, prompt: `What is the slope of a line parallel to y = ${m}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}?`, viz: { type: 'coord', min: -6, max: 6, lines: [{ m, b: Math.max(-4, Math.min(4, b)) }, { m, b: Math.max(-4, Math.min(4, b)) + 2, color: '#FF7A59' }] }, hint: 'Parallel lines have the same steepness.', explain: `Parallel lines have equal slopes: ${fmt(m)}.`, praise: 'Parallel thinking!' };
  } },
];

const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29], [15, 20, 25], [10, 24, 26]];
export const pythagorean = [
  { id: 'hyp', w: 2, make: () => {
    const [a, b, c] = pick(TRIPLES);
    return { format: 'number', answer: c, unit: 'cm', prompt: `A right triangle has legs of ${a} cm and ${b} cm. How long is the hypotenuse?`, viz: { type: 'righttri', a, b, c, hide: 'c', squares: true },
      hint: 'a² + b² = c². Square the legs, add, then take the square root.', explain: `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.\nc = √${c * c} = ${c} cm.`, praise: 'Pythagoras would be proud!' };
  } },
  { id: 'squares', lv: [1, 1], make: () => {
    const [a, b, c] = pick(TRIPLES.slice(0, 5));
    return { format: 'number', answer: c * c, unit: 'square units', prompt: `The squares on the two shorter sides of a right triangle have areas ${a * a} and ${b * b}. What is the area of the square on the longest side?`, viz: { type: 'righttri', a, b, c, squares: true, hide: 'c2' },
      hint: 'The two smaller squares together fill the big square exactly.', explain: `${a * a} + ${b * b} = ${c * c}.`, praise: 'You see the squares!' };
  } },
  { id: 'leg', lv: [2, 3], make: () => {
    const [a, b, c] = pick(TRIPLES);
    return { format: 'number', answer: b, unit: 'cm', prompt: `A right triangle has a hypotenuse of ${c} cm and one leg of ${a} cm. How long is the other leg?`, viz: { type: 'righttri', a, b, c, hide: 'b', squares: true },
      hint: 'b² = c² − a².', explain: `${c}² − ${a}² = ${c * c} − ${a * a} = ${b * b}.\nb = √${b * b} = ${b} cm.`, praise: 'Missing leg found!' };
  } },
  { id: 'is-right', lv: [2, 2], make: () => {
    let [a, b, c] = pick(TRIPLES); const yes = chance(0.5); if (!yes) c += pick([1, -1]);
    return { format: 'mcq', ...mcqFixed(['Yes', 'No'], yes ? 'Yes' : 'No'), prompt: `Can sides of ${a}, ${b} and ${c} make a right triangle?`, viz: null,
      hint: 'Check whether the two smaller squares add up to the biggest square.', explain: `${a}² + ${b}² = ${a * a + b * b}, and ${c}² = ${c * c}.\n${a * a + b * b === c * c ? 'They are equal, so yes!' : 'They are not equal, so no.'}`, praise: 'Converse confirmed!' };
  } },
  { id: 'word', lv: [3, 3], make: () => {
    const [a, b, c] = pick(TRIPLES.slice(0, 6)); const k = pick(['ladder', 'field', 'tv']);
    if (k === 'ladder') return { format: 'number', answer: a, unit: 'm', prompt: `A ${c} m ladder leans against a wall. Its top reaches ${b} m up the wall. How far is the foot of the ladder from the wall?`, viz: { type: 'righttri', a, b, c, hide: 'a' }, hint: 'The ladder is the hypotenuse.', explain: `${c}² − ${b}² = ${c * c - b * b} = ${a}².\nDistance = ${a} m.`, praise: 'Safe ladder maths!' };
    if (k === 'field') return { format: 'number', answer: c, unit: 'm', prompt: `A rectangular field is ${a} m by ${b} m. How long is the path straight across, corner to corner?`, viz: { type: 'righttri', a, b, c, hide: 'c' }, hint: 'The diagonal splits the rectangle into two right triangles.', explain: `√(${a}² + ${b}²) = √${c * c} = ${c} m.`, praise: 'Shortcut found!' };
    return { format: 'number', answer: c, unit: 'cm', prompt: `A screen is ${b} cm wide and ${a} cm tall. How long is its diagonal?`, viz: { type: 'righttri', a, b, c, hide: 'c' }, hint: 'The diagonal is the hypotenuse.', explain: `√(${b}² + ${a}²) = √${c * c} = ${c} cm.`, praise: 'Screen size solved!' };
  } },
];

const SPECIAL = [['sin 30°', '[[f:1/2]]'], ['cos 60°', '[[f:1/2]]'], ['tan 45°', '1'], ['sin 90°', '1'], ['cos 0°', '1'], ['sin 60°', '[[f:√3/2]]'], ['cos 30°', '[[f:√3/2]]'], ['tan 60°', '√3'], ['sin 45°', '[[f:1/√2]]'], ['tan 30°', '[[f:1/√3]]'], ['sin 0°', '0'], ['cos 90°', '0']];
export const trigonometry = [
  { id: 'which', lv: [1, 1], make: () => {
    const q = pick([['opposite ÷ hypotenuse', 'sine'], ['adjacent ÷ hypotenuse', 'cosine'], ['opposite ÷ adjacent', 'tangent']]);
    return { format: 'mcq', ...mcqFixed(['sine', 'cosine', 'tangent'], q[1]), prompt: `Which ratio is ${q[0]}?`, viz: { type: 'righttri', a: 3, b: 4, c: 5, ratios: true, focus: q[1] },
      hint: 'SOH-CAH-TOA: Sin = O/H, Cos = A/H, Tan = O/A.', explain: `SOH-CAH-TOA: ${q[0]} is ${q[1]}.`, praise: 'SOH-CAH-TOA hero!' };
  } },
  { id: 'ratio', w: 2, lv: [1, 2], make: () => {
    const [a, b, c] = pick(TRIPLES.slice(0, 6)); const f = pick(['sin', 'cos', 'tan']);
    const val = { sin: [a, c], cos: [b, c], tan: [a, b] }[f];
    const all = [[a, c], [b, c], [a, b], [b, a], [c, a]];
    const seen = new Set(); const choices = [];
    for (const [n, d] of [val, ...shuffle(all)]) { const k = `${n}/${d}`; if (!seen.has(k)) { seen.add(k); choices.push({ label: `[[f:${n}/${d}]]`, value: k }); } if (choices.length === 4) break; }
    return { format: 'mcq', choices: shuffle(choices), answer: `${val[0]}/${val[1]}`, layout: 'row', prompt: `In the triangle, what is ${f} A?`, vis: true, viz: { type: 'righttri', a, b, c, ratios: true, angleAt: 'A', focus: { sin: 'sine', cos: 'cosine', tan: 'tangent' }[f], hideFocus: true },
      hint: 'Find the side opposite angle A, the side next to it (adjacent), and the hypotenuse.', explain: `Opposite = ${a}, adjacent = ${b}, hypotenuse = ${c}.\n${f} A = ${{ sin: 'opposite/hypotenuse', cos: 'adjacent/hypotenuse', tan: 'opposite/adjacent' }[f]} = [[f:${val[0]}/${val[1]}]].`, praise: 'Ratio right!' };
  } },
  { id: 'special', lv: [2, 2], make: () => {
    const [name, val] = pick(SPECIAL);
    const vals = [...new Set(SPECIAL.map((s) => s[1]))];
    return { format: 'mcq', ...mcqText(val, vals.filter((v) => v !== val)), layout: 'row', prompt: `What is the value of ${name}?`, viz: null, hint: 'Remember the special triangles: 30°-60°-90° and 45°-45°-90°.', explain: `${name} = ${val}.`, praise: 'Special angle memorised!' };
  } },
  { id: 'find-side', lv: [3, 3], make: () => {
    const t = pick([
      () => { const h = 2 * int(2, 10); return { q: `The hypotenuse of a right triangle is ${h} cm and angle A is 30°. How long is the side opposite A?`, ans: h / 2, e: `sin 30° = opposite ÷ hypotenuse = ½.\nOpposite = ½ × ${h} = ${h / 2} cm.` }; },
      () => { const s = int(3, 15); return { q: `In a right triangle, angle A is 45° and the side adjacent to A is ${s} cm. How long is the side opposite A?`, ans: s, e: `tan 45° = 1, so opposite = adjacent = ${s} cm.` }; },
      () => { const h = 2 * int(2, 10); return { q: `The hypotenuse is ${h} cm and angle A is 60°. How long is the side adjacent to A?`, ans: h / 2, e: `cos 60° = adjacent ÷ hypotenuse = ½.\nAdjacent = ½ × ${h} = ${h / 2} cm.` }; },
      () => { const [a, b] = pick([[3, 4], [6, 8], [5, 12], [9, 12]]); const k = int(1, 3); return { q: `tan A = [[f:${a}/${b}]] and the side adjacent to A is ${b * k} cm. How long is the opposite side?`, ans: a * k, e: `tan A = opposite ÷ adjacent.\nOpposite = ${a}/${b} × ${b * k} = ${a * k} cm.` }; },
    ])();
    return { format: 'number', answer: t.ans, unit: 'cm', prompt: t.q, viz: { type: 'righttri', a: 3, b: 4, c: 5, ratios: true }, hint: 'Choose the ratio (sin, cos or tan) that links the side you know to the side you want.', explain: t.e, praise: 'Trigonometry triumph!' };
  } },
];

export default {
  shapes, symmetry, perimeter, lines, angles, area, volume, circles, 'coordinate-geometry': coordinateGeometry, 'pythagorean-theorem': pythagorean, trigonometry,
};
