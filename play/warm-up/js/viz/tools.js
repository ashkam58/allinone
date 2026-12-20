// The maths toolbox: hands-on manipulatives offered beside every question, pre-loaded with the question's numbers.
import { plain } from '../core/rich.js';

const N = (s) => Number(String(s).replace(/−/g, '-'));
export function readQuestion(q) {
  const raw = `${q.prompt} ${q.sub || ''}`;
  const fracs = [...raw.matchAll(/\[\[f:(−?\d+)\/(\d+)\]\]/g)].map((m) => [N(m[1]), N(m[2])]);
  const text = plain(raw).replace(/(\d),(\d{3})/g, '$1$2').replace(/−/g, '-');
  const nums = [...text.replace(/\d+\/\d+/g, ' ').matchAll(/(?<![\w.])-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0])).filter(Number.isFinite);
  const points = [...text.matchAll(/\((-?\d+),\s*(-?\d+)\)/g)].map((m) => ({ x: +m[1], y: +m[2] }));
  const time = text.match(/(\d{1,2}):(\d{2})/);
  const ratio = text.match(/(\d+)\s*:\s*(\d+)/);
  const list = text.match(/:\s*((?:-?\d+(?:\.\d+)?,\s*){2,}-?\d+(?:\.\d+)?)/);
  const line = text.match(/y\s*=\s*(-?\d*)x\s*(?:([+-])\s*(\d+))?/);
  return { text, nums, fracs, points, time: time && { h: +time[1], m: +time[2] }, ratio: ratio && [+ratio[1], +ratio[2]], list: list && list[1].split(',').map(Number), line: line && { m: line[1] === '' ? 1 : line[1] === '-' ? -1 : +line[1], b: line[3] ? (line[2] === '-' ? -1 : 1) * +line[3] : 0 } };
}
const small = (v, lim) => Number.isFinite(v) && Math.abs(v) <= lim;
const nice = (v, up) => { const s = Math.abs(v) > 60 ? 10 : 5; return up ? Math.ceil(v / s) * s : Math.floor(v / s) * s; };

function numberlineSpec(q, r, char) {
  const vals = r.nums.filter((v) => small(v, 2000)); if (!vals.length) vals.push(0, 10);
  const dec = vals.some((v) => !Number.isInteger(v));
  let lo = Math.min(...vals, 0), hi = Math.max(...vals, 0);
  if (q.skill === 'subtraction' || q.skill === 'subtracting-integers' || q.skill === 'adding-integers' || q.skill === 'integer-number-line') { const s = vals.reduce((a, b) => a + Math.abs(b), 0); lo = Math.min(lo, -Math.min(s, 50) * (lo < 0 || q.domain === 'integers' ? 1 : 0)); hi = Math.max(hi, Math.min(s, hi + 20)); }
  if (dec) { const step = 0.1; return { type: 'numberline', min: Math.floor(lo), max: Math.max(Math.ceil(hi), Math.floor(lo) + 1), step, labelEvery: 5, marker: vals[0], char, decimals: 1 }; }
  const pad = Math.max(2, Math.round((hi - lo) * 0.1));
  let min = nice(lo - pad, false), max = nice(hi + pad, true); if (min < 0 && Math.min(...vals) >= 0 && q.domain !== 'integers') min = 0;
  if (max - min < 10) max = min + 10;
  const span = max - min, step = span > 600 ? 10 : span > 200 ? 5 : 1;
  return { type: 'numberline', min, max, step, labelEvery: span > 60 ? 10 / step : 1, marker: Math.round(vals[0] / step) * step, char };
}
function equation(r) {
  const m = r.text.match(/(\d*)x\s*([+-])\s*(\d+)\s*=\s*(\d+)/) || r.text.match(/(\d*)x\s*=\s*(\d+)/);
  if (!m) { const b = r.text.match(/☐\s*\+\s*(\d+)\s*=\s*(\d+)/); return b ? { a: 1, b: +b[1], c: +b[2] } : null; }
  if (m.length === 5) return { a: m[1] ? +m[1] : 1, b: (m[2] === '-' ? -1 : 1) * +m[3], c: +m[4] };
  return { a: m[1] ? +m[1] : 1, b: 0, c: +m[2] };
}

export const TOOLS = {
  numberline: { label: 'Number line', icon: 'ruler-horizontal', spec: (q, r, ch) => numberlineSpec(q, r, ch) },
  counters: { label: 'Counters', icon: 'circle-dot', spec: (q, r) => { const [a = 0, b = 0] = r.nums.filter((v) => v >= 0); return { type: 'objects', free: true, groups: [{ count: small(a, 20) ? a : 0, icon: 'ball', color: '#7B4DFF' }, { count: small(b, 20) && q.skill !== 'subtraction' ? b : 0, icon: 'ball', color: '#FF7A59' }], frames: true }; } },
  zeropairs: { label: '+/− counters', icon: 'plus-minus', spec: (q, r) => { const m = r.text.match(/(-?\d+)\s*([+-])\s*\(?\s*(-?\d+)\s*\)?/); const a = m ? +m[1] : 0, op = m ? m[2] : '+', b = m ? +m[3] : 0; return { type: 'zeropairs', free: true, a: small(a, 10) ? a : 0, b: small(b, 10) ? b : 0, sub: op === '-' }; } },
  baseten: { label: 'Base-ten blocks', icon: 'cubes', spec: (q, r) => { const v = r.nums.find((x) => Number.isInteger(x) && x >= 0 && x < 10000) ?? 0; return { type: 'placevalue', value: v, cols: Math.max(2, Math.min(4, String(Math.max(...r.nums.filter((x) => x >= 0 && x < 10000), 10)).length)), mode: 'blocks' }; } },
  array: { label: 'Array builder', icon: 'table-cells', spec: (q, r) => { const [a, b] = r.nums.filter((v) => Number.isInteger(v) && v > 0); return { type: 'array', rows: small(a, 10) ? a : 3, cols: small(b, 12) ? b : 4 }; } },
  multirep: { label: '6 ways to multiply', icon: 'shapes', spec: (q, r) => { const [a, b] = r.nums.filter((v) => Number.isInteger(v) && v > 0); return { type: 'multirep', a: small(a, 10) ? a : 3, b: small(b, 10) ? b : 4 }; } },
  share: { label: 'Fair sharing', icon: 'hand-holding-heart', spec: (q, r) => { const [a, b] = r.nums.filter((v) => Number.isInteger(v) && v > 0); return { type: 'share', total: small(a, 48) ? a : 12, groups: small(b, 8) && b > 1 ? b : 3, interactive: true }; } },
  fracwall: { label: 'Fraction strips', icon: 'bars-progress', spec: (q, r) => ({ type: 'fracwall', tracks: r.fracs.slice(0, 2).filter(([n, d]) => d <= 12 && n > 0 && n <= 2 * d), dens: [...new Set([...r.fracs.map(([, d]) => d), 2, 4])].filter((d) => d <= 12) }) },
  pizza: { label: 'Pizza cutter', icon: 'pizza-slice', spec: (q, r) => ({ type: 'fraction', models: (r.fracs.length ? r.fracs.slice(0, 2) : [[1, 4]]).filter(([n, d]) => d <= 12 && n >= 0 && n <= d).map(([n, d]) => ({ parts: d, shaded: n, style: 'pizza' })).concat(r.fracs.length ? [] : []) }) },
  grid100: { label: 'Hundred grid', icon: 'table-cells-large', spec: () => ({ type: 'grid100', shaded: 0 }) },
  percentbar: { label: 'Percent bar', icon: 'percent', spec: (q, r) => ({ type: 'percentbar', total: r.nums.filter((v) => v > 0 && v <= 2000).sort((a, b) => b - a)[0] || 100, percent: 0 }) },
  paint: { label: 'Paint mixer', icon: 'palette', spec: (q, r) => ({ type: 'paint', a: r.ratio ? Math.min(r.ratio[0], 12) : 2, b: r.ratio ? Math.min(r.ratio[1], 12) : 3 }) },
  ratio: { label: 'Ratio counters', icon: 'code-compare', spec: (q, r) => ({ type: 'ratio', a: r.ratio?.[0] || 2, b: r.ratio?.[1] || 3, groups: 1 }) },
  thermo: { label: 'Thermometer', icon: 'temperature-half', spec: (q, r) => ({ type: 'thermo', value: r.nums.find((v) => v >= -20 && v <= 30) ?? 0, min: -20, max: 30 }) },
  balance: { label: 'Balance scale', icon: 'scale-balanced', spec: (q, r) => { const e = equation(r); if (!e || e.a > 5 || e.a < 1 || e.b < 0 || e.c > 20 || (e.c - e.b) % e.a || (e.c - e.b) / e.a <= 0) return null; return { type: 'balance', left: { x: e.a, units: e.b }, right: { units: e.c }, xValue: (e.c - e.b) / e.a }; } },
  algtiles: { label: 'Algebra tiles', icon: 'puzzle-piece', spec: () => ({ type: 'algtiles', terms: [], free: true }) },
  coord: { label: 'Grid explorer', icon: 'location-crosshairs', spec: (q, r) => ({ type: 'coord', min: -6, max: 6, robot: true, points: r.points.filter((p) => small(p.x, 6) && small(p.y, 6)).slice(0, 3).map((p, i) => ({ ...p, label: 'ABC'[i] })) }) },
  graph: { label: 'Graph lab', icon: 'chart-line', spec: (q, r) => ({ type: 'coord', min: -6, max: 6, explore: 'line', lines: [r.line && small(r.line.m, 4) && small(r.line.b, 6) ? r.line : { m: 1, b: 0 }], dragPoints: true }) },
  parabola: { label: 'Curve lab', icon: 'bezier-curve', spec: () => ({ type: 'coord', xmin: -7, xmax: 7, ymin: -6, ymax: 8, explore: 'parabola', parabola: { a: 1, b: -2, c: -3 } }) },
  geoboard: { label: 'Tile grid', icon: 'border-all', spec: (q, r) => { const [a, b] = r.nums.filter((v) => Number.isInteger(v) && v > 0); return { type: 'areagrid', w: small(a, 12) ? a : 3, h: small(b, 8) ? b : 2, show: 'both', editable: true }; } },
  protractor: { label: 'Protractor', icon: 'compass-drafting', spec: () => ({ type: 'angle', deg: 0, protractor: true, showDeg: true }) },
  cubes: { label: 'Cube builder', icon: 'cube', spec: (q, r) => { const d = r.nums.filter((v) => Number.isInteger(v) && v > 0 && v <= 6); return { type: 'volume', l: d[0] || 3, w: d[1] || 2, h: d[2] || 2 }; } },
  ruler: { label: 'Ruler', icon: 'ruler', spec: (q, r) => ({ type: 'ruler', start: 0, length: r.nums.find((v) => v > 0 && v <= 14) || 5, object: 'ribbon' }) },
  clock: { label: 'Clock', icon: 'clock', spec: (q, r) => ({ type: 'clock', h: r.time?.h || 12, m: r.time?.m || 0, editable: true, step: 5 }) },
  money: { label: 'Coins & notes', icon: 'indian-rupee-sign', spec: (q, r) => ({ type: 'money', bank: true, max: Math.max(...r.nums.filter((v) => v > 0), 20) > 100 ? 500 : 100 }) },
  jug: { label: 'Measuring jug', icon: 'bottle-water', spec: () => ({ type: 'jug', value: 0, max: 1000, step: 50, unit: 'mL', editable: true }) },
  cards: { label: 'Number cards', icon: 'layer-group', spec: (q, r) => ({ type: 'stats', values: (r.list || [3, 7, 4, 8, 3]).filter((v) => v >= 0 && v <= 30).slice(0, 8), show: 'none' }) },
  spinner: { label: 'Spinner lab', icon: 'dice', spec: (q) => ({ type: 'spinner', sectors: q.viz?.type === 'spinner' ? q.viz.sectors : [{ color: '#7B4DFF', n: 2, label: 'purple' }, { color: '#FF7A59', n: 1, label: 'orange' }, { color: '#3BB3FF', n: 1, label: 'blue' }] }) },
};

/** Which tools each topic offers (in order of usefulness). */
export const SKILL_TOOLS = {
  counting: ['counters', 'numberline'], 'comparing-numbers': ['numberline', 'baseten'], 'number-patterns': ['numberline'], 'place-value': ['baseten'],
  'ordering-numbers': ['numberline'], 'even-odd': ['counters'], estimation: ['numberline'], rounding: ['numberline'],
  addition: ['numberline', 'counters', 'baseten'], subtraction: ['numberline', 'counters', 'baseten'], multiplication: ['multirep', 'array'], 'mental-math': ['numberline'],
  division: ['share', 'array'], 'multi-step': ['numberline'],
  'understanding-fractions': ['pizza', 'fracwall'], 'equivalent-fractions': ['fracwall', 'pizza'], 'comparing-fractions': ['fracwall', 'pizza'], 'add-sub-fractions': ['fracwall', 'pizza'],
  'decimal-place-value': ['grid100', 'numberline'], 'fractions-to-decimals': ['grid100', 'fracwall'], 'decimal-operations': ['numberline', 'grid100'], percentages: ['percentbar', 'grid100'], ratios: ['paint', 'ratio'],
  'positive-negative': ['numberline', 'thermo'], 'integer-number-line': ['numberline'], 'comparing-integers': ['numberline'], 'adding-integers': ['zeropairs', 'numberline'],
  'subtracting-integers': ['numberline', 'zeropairs'], 'integer-multiplication': ['numberline'], 'integer-division': ['numberline'],
  variables: ['balance'], expressions: ['algtiles'], 'one-step-equations': ['balance', 'algtiles'], 'two-step-equations': ['balance', 'algtiles'], 'simplifying-expressions': ['algtiles'],
  'coordinate-plane': ['coord'], 'linear-functions': ['graph', 'coord'], 'systems-of-equations': ['graph'], quadratics: ['parabola'], 'coordinate-geometry': ['coord'],
  perimeter: ['geoboard'], area: ['geoboard'], angles: ['protractor'], volume: ['cubes'], 'pythagorean-theorem': ['geoboard'],
  length: ['ruler'], time: ['clock'], money: ['money'], capacity: ['jug'], 'mean-median-mode': ['cards'], probability: ['spinner'],
};

/** Build the tool list for a question: [{ key, label, icon, spec }]. Skips tools that duplicate the question's own picture. */
export function toolsFor(q, char) {
  const r = readQuestion(q); const out = [];
  for (const key of SKILL_TOOLS[q.skill] || []) {
    const t = TOOLS[key]; let spec; try { spec = t.spec(q, r, char); } catch { spec = null; }
    if (!spec) continue;
    if (q.viz && q.viz.type === spec.type && !q.vis && key !== 'pizza') continue; // the question picture is already this tool
    out.push({ key, label: t.label, icon: t.icon, spec });
  }
  return out;
}
