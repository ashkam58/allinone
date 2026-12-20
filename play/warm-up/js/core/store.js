// Progress store. Local-first, behind an adapter so cloud sync / accounts can be plugged in later.
import { BADGES } from '../data/badges.js';

const KEY = 'learnfun.mathwarmup.v1';
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Storage adapter interface: { load(): object|null, save(data): void }. Swap for a cloud adapter later. */
export class LocalStorageAdapter {
  constructor(key = KEY) { this.key = key; }
  load() { try { return JSON.parse(localStorage.getItem(this.key)); } catch { return null; } }
  save(data) { try { localStorage.setItem(this.key, JSON.stringify(data)); } catch {} }
}

function blank() {
  return {
    version: 1,
    profile: { id: 'local-' + Math.random().toString(36).slice(2, 10), name: '', grade: null, createdAt: Date.now() },
    settings: { music: false, sfx: true, volume: 0.7, intensity: 0.4, motion: 'auto', silent: false, readAloud: false },
    totals: { attempted: 0, correct: 0, firstTry: 0, stars: 0, timeMs: 0, bestRun: 0, sessions: 0, hintsUsed: 0, hintWins: 0 },
    days: {}, skills: {}, badges: {}, daily: {}, history: [],
  };
}
function migrate(d) {
  if (!d || typeof d !== 'object' || d.version !== 1) return null;
  const b = blank();
  return { ...b, ...d, profile: { ...b.profile, ...d.profile }, settings: { ...b.settings, ...d.settings }, totals: { ...b.totals, ...d.totals } };
}

class ProgressStore {
  constructor(adapter) { this.adapter = adapter; this.data = migrate(adapter.load()) || blank(); this.listeners = new Set(); }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  save() { this.adapter.save(this.data); this.listeners.forEach((fn) => fn(this.data)); }
  get settings() { return this.data.settings; }
  setSetting(k, v) { this.data.settings[k] = v; this.save(); }
  get grade() { return this.data.profile.grade; }
  setGrade(g) { this.data.profile.grade = g; this.save(); }
  setName(n) { this.data.profile.name = String(n || '').slice(0, 24); this.save(); }

  skill(id) { return this.data.skills[id] || { attempted: 0, correct: 0, firstTry: 0, recent: [], level: 1, ms: 0, last: 0 }; }
  /** 0–100. Blends recent accuracy, practice volume and level reached. */
  mastery(id) {
    const s = this.data.skills[id]; if (!s || !s.attempted) return 0;
    const r = s.recent.slice(-10); const acc = r.reduce((a, b) => a + b, 0) / r.length;
    return Math.round(100 * acc * Math.min(1, s.attempted / 10) * (0.7 + 0.1 * (s.levelMax || s.level || 1)));
  }
  recordAnswer({ skill, grade, correct, firstTry, hinted, level, ms }) {
    const t = this.data.totals; const d = today();
    t.attempted++; if (correct) t.correct++; if (correct && firstTry) t.firstTry++;
    if (hinted) { t.hintsUsed++; if (correct) t.hintWins++; }
    const stars = correct ? (firstTry && !hinted ? 2 : 1) : 0; t.stars += stars;
    t.timeMs += ms || 0;
    const day = (this.data.days[d] ||= { attempted: 0, correct: 0, ms: 0 }); day.attempted++; if (correct) day.correct++; day.ms += ms || 0;
    const s = (this.data.skills[skill] ||= { attempted: 0, correct: 0, firstTry: 0, recent: [], level: 1, levelMax: 1, ms: 0, last: 0, grades: [] });
    s.attempted++; if (correct) s.correct++; if (correct && firstTry) s.firstTry++;
    s.recent.push(correct ? (firstTry ? 1 : 0.5) : 0); if (s.recent.length > 20) s.recent.shift();
    s.level = level; s.levelMax = Math.max(s.levelMax || 1, level); s.ms += ms || 0; s.last = Date.now();
    if (!s.grades.includes(grade)) s.grades.push(grade);
    this.save();
    return stars;
  }
  setRun(run) { if (run > this.data.totals.bestRun) { this.data.totals.bestRun = run; this.save(); } }
  recordSession(summary) {
    this.data.totals.sessions++;
    this.data.history.unshift({ ...summary, at: Date.now() }); this.data.history = this.data.history.slice(0, 30);
    if (summary.kind === 'daily') this.data.daily[today()] = { done: true, correct: summary.correct, total: summary.attempted, grade: summary.grade };
    this.save();
  }
  /** Consecutive days (ending today or yesterday) with practice. */
  dayStreak() {
    let n = 0; const d = new Date();
    if (!this.data.days[today(d)]) d.setDate(d.getDate() - 1);
    while (this.data.days[today(d)]?.attempted) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  needsRevision() {
    return Object.entries(this.data.skills).filter(([, s]) => s.attempted >= 4 && s.recent.slice(-8).reduce((a, b) => a + b, 0) / Math.min(8, s.recent.length) < 0.6).map(([id]) => id);
  }
  practisedSkills() { return Object.keys(this.data.skills); }
  /** Check badge rules; returns newly earned badge objects. */
  checkBadges(ctx = {}) {
    const fresh = [];
    for (const b of BADGES) {
      if (this.data.badges[b.id]) continue;
      try { if (b.test(this.data, this, ctx)) { this.data.badges[b.id] = Date.now(); fresh.push(b); } } catch {}
    }
    if (fresh.length) this.save();
    return fresh;
  }
  reset() { const keep = { ...this.data.settings }; this.data = blank(); this.data.settings = keep; this.save(); }
  export() { return JSON.stringify(this.data); }
}

export const store = new ProgressStore(new LocalStorageAdapter());
