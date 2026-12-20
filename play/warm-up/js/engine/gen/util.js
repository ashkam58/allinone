// Shared helpers for the question generators. Pure functions: no DOM, runs in the browser and in Node.
let _rng = Math.random;
export function setRng(fn) { _rng = fn || Math.random; }
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

export const rnd = () => _rng();
export const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
export const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
export const chance = (p) => rnd() < p;
export function shuffle(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const sample = (arr, n) => shuffle(arr).slice(0, n);
export function nz(a, b) { let v; do { v = int(a, b); } while (v === 0); return v; }
export function distinctInts(n, a, b, filter = () => true) {
  const out = new Set(); let guard = 0;
  while (out.size < n && guard++ < 500) { const v = int(a, b); if (filter(v)) out.add(v); }
  return [...out];
}
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
export const fix = (x) => Number(Number(x).toFixed(9));
export const byGrade = (g, table) => { let v; for (const k of Object.keys(table).map(Number).sort((a, b) => a - b)) if (g >= k) v = table[k]; return v; };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const MINUS = '−';
export function fmt(n) {
  n = fix(n);
  const abs = Math.abs(n);
  const s = abs.toLocaleString('en-US', { maximumFractionDigits: 6, useGrouping: abs >= 10000 });
  return (n < 0 ? MINUS : '') + s;
}
export const money = (n) => '₹' + (Number.isInteger(fix(n)) ? fmt(n) : fix(n).toFixed(2));
export const sgn = (n) => (n > 0 ? '+' + fmt(n) : fmt(n));
export const par = (n) => (n < 0 ? `(${fmt(n)})` : fmt(n));
export const fr = (n, d) => `[[f:${fmt(n)}/${fmt(d)}]]`;
export const mixed = (w, n, d) => `[[m:${w} ${n}/${d}]]`;
const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '−': '⁻' };
export const sup = (n) => String(n).split('').map((c) => SUP[c] ?? c).join('');
export function simplify(n, d) { const g = gcd(n, d) || 1; let s = d < 0 ? -1 : 1; return [s * n / g, s * d / g]; }
export const frSimple = (n, d) => { const [a, b] = simplify(n, d); return b === 1 ? fmt(a) : fr(a, b); };
export const ordinal = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');

// Linear expression printer: terms {x:2, y:-1, c:5} -> "2x − y + 5"
export function poly(terms, order = ['x²', 'x', 'y', 'n', 'a', 'b', 'c']) {
  const parts = [];
  for (const k of order) {
    const v = terms[k]; if (!v) continue;
    const isConst = k === 'c';
    const mag = Math.abs(v);
    const body = isConst ? fmt(mag) : (mag === 1 ? '' : fmt(mag)) + k;
    if (!parts.length) parts.push((v < 0 ? MINUS : '') + body);
    else parts.push((v < 0 ? ' ' + MINUS + ' ' : ' + ') + body);
  }
  return parts.length ? parts.join('') : '0';
}
export const quad = (b, c) => poly({ 'x²': 1, x: b, c });

// ---------- multiple-choice builders ----------
export function mcq(answer, distractors = [], opts = {}) {
  const { n = 4, f = fmt, min = answer >= 0 ? 0 : -Infinity, step = 1 } = opts;
  const ans = fix(answer);
  const vals = [ans];
  for (const d of distractors) {
    const v = fix(d);
    if (Number.isFinite(v) && v >= min && !vals.includes(v)) vals.push(v);
    if (vals.length >= n) break;
  }
  for (let k = 1; vals.length < n && k < 60; k++) {
    const v = fix(ans + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * step);
    if (v >= min && !vals.includes(v)) vals.push(v);
  }
  return { choices: shuffle(vals).map((v) => ({ label: f(v), value: String(v) })), answer: String(ans) };
}
export function mcqText(correct, distractors, n = 4) {
  const labels = [correct];
  for (const d of distractors) { if (!labels.includes(d)) labels.push(d); if (labels.length >= n) break; }
  return { choices: shuffle(labels).map((l) => ({ label: l, value: l })), answer: correct };
}
export function mcqFixed(labels, correct) {
  return { choices: labels.map((l) => ({ label: l, value: l })), answer: correct, layout: 'row' };
}
export const SYMBOLS = ['<', '=', '>'];
export const cmp = (a, b) => (fix(a) < fix(b) ? '<' : fix(a) > fix(b) ? '>' : '=');
export const symbolWord = { '<': 'is less than', '>': 'is greater than', '=': 'is equal to' };

export const NAMES = ['Aarav', 'Riya', 'Kabir', 'Meera', 'Ishaan', 'Anaya', 'Zoya', 'Arjun', 'Sara', 'Vihaan', 'Diya', 'Rohan', 'Tara', 'Neel', 'Myra', 'Kiaan', 'Aisha', 'Dev'];
export const twoNames = () => { const [a, b] = sample(NAMES, 2); return [a, b]; };

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
export function words(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + words(n % 100) : '');
  return String(n);
}

// Column addition/subtraction explanation (whole numbers)
export function columnSteps(a, b, op) {
  const places = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
  const da = String(a).split('').reverse().map(Number);
  const db = String(b).split('').reverse().map(Number);
  const lines = [];
  if (op === '+') {
    let carry = 0;
    for (let i = 0; i < Math.max(da.length, db.length); i++) {
      const x = da[i] || 0, y = db[i] || 0, s = x + y + carry;
      lines.push(`${cap(places[i])}: ${x} + ${y}${carry ? ' + ' + carry + ' (carried)' : ''} = ${s}${s >= 10 ? ` → write ${s % 10}, carry 1` : ''}`);
      carry = s >= 10 ? 1 : 0;
    }
    if (carry) lines.push(`Write the carried 1 in the next place.`);
  } else {
    const top = [...da];
    for (let i = 0; i < da.length; i++) {
      const y = db[i] || 0;
      if (top[i] < y) {
        let j = i + 1; while (top[j] === 0) j++;
        top[j]--; for (let k = j - 1; k > i; k--) top[k] = 9;
        top[i] += 10;
        lines.push(`${cap(places[i])}: ${top[i] - 10} is smaller than ${y}, so regroup 1 from the ${places[j]}. Now ${top[i]} − ${y} = ${top[i] - y}`);
      } else if (i < db.length || top[i] > 0) {
        lines.push(`${cap(places[i])}: ${top[i]} − ${y} = ${top[i] - y}`);
      }
    }
  }
  return lines;
}
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many || one + 's'}`;
