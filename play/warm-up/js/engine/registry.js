// Question generator registry + deterministic answer checking. Pure (no DOM): also used by Node tests and the page builder.
import number from './gen/number.js';
import arith from './gen/arith.js';
import fractions from './gen/fractions.js';
import integers from './gen/integers.js';
import algebra from './gen/algebra.js';
import geometry from './gen/geometry.js';
import measure from './gen/measure.js';
import { plain } from '../core/rich.js';
import { fmt, gcd, fix, rnd } from './gen/util.js';
import { skillById } from '../data/curriculum.js';

export const GENERATORS = { ...number, ...arith, ...fractions, ...integers, ...algebra, ...geometry, ...measure };
export const hasGenerator = (id) => Array.isArray(GENERATORS[id]);

function weighted(list) {
  const total = list.reduce((s, v) => s + (v.w || 1), 0);
  let r = rnd() * total;
  for (const v of list) { r -= v.w || 1; if (r <= 0) return v; }
  return list[list.length - 1];
}

const NEG_DOMAINS = new Set(['integers', 'algebra']);
function finalize(q, skillId, variantId, level, grade) {
  const skill = skillById(skillId);
  q.skill = skillId; q.variant = variantId; q.level = level; q.grade = grade;
  q.domain = skill?.domain;
  q.format = q.format || 'number';
  if (q.format === 'number') {
    q.neg = q.neg ?? (q.answer < 0 || NEG_DOMAINS.has(q.domain) || (grade >= 7 && q.domain !== 'measurement-data'));
    q.dec = q.dec ?? (!Number.isInteger(q.answer) || (grade >= 5 && ['fractions', 'measurement-data', 'geometry'].includes(q.domain)));
  }
  if (q.format === 'fraction') q.neg = q.answer.n < 0;
  if (!q.answerText) q.answerText = answerText(q);
  const extra = q.format === 'order' || q.format === 'tap' ? (q.items || []).map((i) => i.value).join(',') : q.format === 'viz' ? JSON.stringify(q.solution) : '';
  q.key = `${skillId}|${variantId}|${plain(q.prompt)}|${q.sub || ''}|${extra}|${JSON.stringify(q.viz && q.vis ? q.viz : '')}`;
  return q;
}

export function answerText(q) {
  switch (q.format) {
    case 'mcq': return (q.choices.find((c) => c.value === q.answer) || {}).label ?? String(q.answer);
    case 'number': return q.unit === '₹' ? `₹${Number.isInteger(q.answer) ? fmt(q.answer) : q.answer.toFixed(2)}` : fmt(q.answer) + (q.unit ? (/^[%°]/.test(q.unit) ? q.unit : ' ' + q.unit) : '');
    case 'fraction': return `[[f:${fmt(q.answer.n)}/${fmt(q.answer.d)}]]`;
    case 'order': return q.answer.map((v) => q.items.find((i) => i.value === v).label).join(', ');
    case 'tap': return q.items.filter((i) => q.answer.includes(i.value)).map((i) => i.label).join(', ');
    case 'match': return q.pairs.map((p) => `${p.l.label} → ${p.r.label}`).join(';  ');
    case 'build': return q.accept[0].join(' ');
    default: return '';
  }
}

/** Generate a question. opts: { level 1-3, grade 0-10, variant (follow-up), avoid [variantIds], recent Set(keys) } */
export function generate(skillId, { level = 1, grade = 3, variant = null, avoid = [], recent = new Set() } = {}) {
  const variants = GENERATORS[skillId];
  if (!variants) throw new Error(`No generator for ${skillId}`);
  const inGrade = (v) => !v.g || (grade >= v.g[0] && grade <= v.g[1]);
  const inLevel = (v) => { const [lo, hi] = v.lv || [1, 3]; return level >= lo && level <= hi; };
  let pool = variants.filter((v) => inGrade(v) && inLevel(v));
  if (!pool.length) pool = variants.filter(inGrade);
  if (!pool.length) pool = variants;
  let fallback = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    let v = variant && attempt < 25 ? pool.find((p) => p.id === variant) : null;
    if (!v) { const cand = pool.filter((p) => !avoid.includes(p.id)); v = weighted(cand.length ? cand : pool); }
    let q;
    try { q = v.make({ level, grade }); } catch (e) { q = null; if (typeof process !== 'undefined' && process.env?.GEN_DEBUG) console.error(skillId, v.id, e); }
    if (!q) continue;
    finalize(q, skillId, v.id, level, grade);
    if (recent.has(q.key)) { fallback = fallback || q; continue; }
    return q;
  }
  if (fallback) return fallback;
  throw new Error(`Generator failed for ${skillId} (grade ${grade}, level ${level})`);
}

// ---------------- deterministic answer checking ----------------
export function parseNumber(s) {
  if (typeof s === 'number') return s;
  const t = String(s ?? '').replace(/−/g, '-').replace(/[,\s₹%°]/g, '');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(t)) return NaN;
  return Number(t);
}
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));

/** Returns { correct: boolean, note?: string } */
export function checkAnswer(q, r) {
  switch (q.format) {
    case 'mcq': return { correct: String(r) === String(q.answer) };
    case 'number': { const x = parseNumber(r); return { correct: Number.isFinite(x) && near(x, q.answer) }; }
    case 'fraction': {
      const n = parseNumber(r?.n), d = parseNumber(r?.d);
      if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return { correct: false };
      const eq = near(fix(n * q.answer.d), fix(q.answer.n * d));
      if (eq && q.simplest && (gcd(n, d) !== 1 || d < 0)) return { correct: false, note: 'equivalent' };
      return { correct: eq };
    }
    case 'order': return { correct: Array.isArray(r) && r.length === q.answer.length && r.every((v, i) => String(v) === String(q.answer[i])) };
    case 'tap': { const a = new Set((r || []).map(String)); const b = new Set(q.answer.map(String)); return { correct: a.size === b.size && [...a].every((v) => b.has(v)) }; }
    case 'match': return { correct: Array.isArray(r) && r.length === q.pairs.length && r.every(([l, rr]) => l === rr) };
    case 'build': return { correct: Array.isArray(r) && q.accept.some((acc) => acc.length === r.length && acc.every((t, i) => String(t) === String(r[i]))) };
    case 'viz': { try { return { correct: !!q.check(r) }; } catch { return { correct: false }; } }
    default: return { correct: false };
  }
}
/** A response that is guaranteed correct (used by tests and the "show me" demo). */
export function correctResponse(q) {
  switch (q.format) {
    case 'mcq': return q.answer;
    case 'number': return String(q.answer);
    case 'fraction': return { n: String(q.answer.n), d: String(q.answer.d) };
    case 'order': return q.answer;
    case 'tap': return q.answer;
    case 'match': return q.pairs.map((p) => [p.l.value, p.r.value]);
    case 'build': return q.accept[0];
    case 'viz': return q.solution;
    default: return null;
  }
}
