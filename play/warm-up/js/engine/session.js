// Practice session: picks skills, adapts difficulty, avoids repeats, tracks results.
import { generate, checkAnswer } from './registry.js';
import { setRng, mulberry32, hashStr } from './gen/util.js';
import { skillsFor, skillById } from '../data/curriculum.js';
import { store, today } from '../core/store.js';

export const LEVEL_NAMES = ['', 'Easy', 'Medium', 'Challenge'];
export const DAILY_COUNT = 6;

export class Session {
  constructor({ kind = 'skill', grade, skillId = null, minutes = null }) {
    this.kind = kind; this.grade = grade; this.minutes = kind === 'daily' ? null : minutes;
    this.skills = kind === 'skill' ? [skillId] : skillsFor(grade).map((s) => s.id);
    this.adapt = {}; this.recent = new Set(); this.recentQ = []; this.lastVariants = [];
    this.results = []; this.activeMs = 0; this.run = 0; this.bestRun = 0; this.levelUps = 0; this.stars = 0; this.badges = [];
    this.newSkills = new Set(this.skills.filter((id) => !store.data.skills[id]));
    this.seed = kind === 'daily' ? hashStr(`${today()}|${grade}`) : null; this.index = 0; this.lastSkill = null;
  }
  state(skill) {
    if (!this.adapt[skill]) { const prev = store.data.skills[skill]; this.adapt[skill] = { level: prev ? Math.max(1, Math.min(3, prev.level || 1)) : 1, run: 0, miss: 0, follow: null }; }
    return this.adapt[skill];
  }
  pickSkill() {
    if (this.kind === 'skill') return this.skills[0];
    if (this.kind === 'daily') { const r = mulberry32(this.seed + this.index * 7919)(); return this.skills[Math.floor(r * this.skills.length)]; }
    // mixed warm-up: favour lower mastery, never the same skill twice in a row
    const pool = this.skills.filter((s) => s !== this.lastSkill);
    const w = pool.map((s) => 1.4 - store.mastery(s) / 100);
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
    return pool[0];
  }
  next() {
    const skill = this.pickSkill(); this.lastSkill = skill;
    const st = this.state(skill);
    let level = st.level;
    if (this.kind === 'daily') level = [1, 1, 2, 2, 3, 3][this.index] || 3;
    if (this.seed != null) setRng(mulberry32(this.seed + this.index * 104729));
    let q;
    try { q = generate(skill, { level, grade: this.grade, variant: this.kind === 'daily' ? null : st.follow, avoid: this.lastVariants.slice(-2), recent: this.recent }); }
    finally { setRng(null); }
    q.followUp = !!st.follow; st.follow = null;
    this.recent.add(q.key); this.recentQ.push(q.key); if (this.recentQ.length > 60) this.recent.delete(this.recentQ.shift());
    this.lastVariants.push(q.variant);
    this.index++;
    return q;
  }
  check(q, response) { return checkAnswer(q, response); }
  /** Record the final outcome of a question. Returns adaptation events. */
  record(q, { correct, firstTry, hinted, ms }) {
    const st = this.state(q.skill); const ev = { levelUp: false, levelDown: false, simpler: false };
    if (correct && firstTry && !hinted) { st.run++; st.miss = 0; this.run++; if (st.run >= 3 && st.level < 3 && this.kind !== 'daily') { st.level++; st.run = 0; ev.levelUp = true; this.levelUps++; } }
    else if (correct) { st.run = 0; st.miss = 0; this.run = 0; }
    else { st.run = 0; st.miss++; this.run = 0; st.follow = q.variant; if (st.miss >= 2) { ev.simpler = true; st.miss = 0; if (st.level > 1 && this.kind !== 'daily') { st.level--; ev.levelDown = true; } } }
    this.bestRun = Math.max(this.bestRun, this.run);
    const stars = store.recordAnswer({ skill: q.skill, grade: this.grade, correct, firstTry, hinted, level: q.level, ms });
    store.setRun(this.run);
    this.stars += stars; ev.stars = stars;
    this.results.push({ skill: q.skill, correct, firstTry, hinted, level: q.level, ms });
    ev.badges = store.checkBadges(); this.badges.push(...ev.badges);
    ev.level = st.level;
    return ev;
  }
  get attempted() { return this.results.length; }
  get correct() { return this.results.filter((r) => r.correct).length; }
  timeUp() { return this.minutes ? this.activeMs >= this.minutes * 60000 : false; }
  done() { return this.kind === 'daily' ? this.results.length >= DAILY_COUNT : this.timeUp(); }
  summary() {
    const att = this.attempted, cor = this.correct; const practised = [...new Set(this.results.map((r) => r.skill))];
    const perfect = att >= 5 && this.results.every((r) => r.correct && r.firstTry);
    const s = { kind: this.kind, grade: this.grade, skills: practised, topics: practised.map((id) => skillById(id)?.name), attempted: att, correct: cor, firstTry: this.results.filter((r) => r.correct && r.firstTry).length,
      accuracy: att ? Math.round((cor / att) * 100) : 0, stars: this.stars, timeMs: this.activeMs, bestRun: this.bestRun, levelUps: this.levelUps, newSkills: practised.filter((id) => this.newSkills.has(id)), minutes: this.minutes };
    store.recordSession(s);
    const fresh = store.checkBadges({ perfect }); this.badges.push(...fresh);
    s.badges = this.badges.map((b) => b.id); s.perfect = perfect;
    return s;
  }
}
