/* =========================================================
   engine.js — helpers, store, sound (Tone.js), voice, mascot, FX
   ========================================================= */
'use strict';

/* ---------- tiny DOM + random helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return e;
}
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** n items from pool, no repeats until the pool runs out */
function pickN(pool, n) { let out = []; while (out.length < n) out = out.concat(shuffle(pool)); return out.slice(0, n); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
let _uid = 0; const uid = p => `${p}-${++_uid}`;

/** answer options: answer + tagged distractors, de-duplicated, shuffled */
function buildOptions(answer, distract = [], n = 3) {
  const seen = new Set([String(answer)]);
  const out = [{ v: answer }];
  for (const d of distract) {
    if (out.length >= n) break;
    if (d.v == null || seen.has(String(d.v)) || (typeof d.v === 'number' && d.v < 0)) continue;
    seen.add(String(d.v)); out.push(d);
  }
  let k = 1;
  while (out.length < n && typeof answer === 'number' && k < 30) {
    for (const c of [answer + k, answer - k]) {
      if (out.length < n && c >= 0 && !seen.has(String(c))) { seen.add(String(c)); out.push({ v: c, mis: 'near' }); }
    }
    k++;
  }
  return shuffle(out);
}

/** local calendar day (not UTC: Australian mornings are still "yesterday" in UTC) */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* ---------- persistence ---------- */
const Store = {
  key: 'learnfun_y1_outback_arcade_v1',
  d: null,
  defaults() {
    return { name: '', stars: 0, done: {}, gameStars: {}, log: [], days: [], startTier: 'easy',
      voiceRate: 0.9, musicVol: 0.45, voiceOn: true, musicOn: true, sfxOn: true, introSeen: false };
  },
  load() {
    try { this.d = Object.assign(this.defaults(), JSON.parse(localStorage.getItem(this.key) || '{}')); }
    catch (e) { this.d = this.defaults(); }
    const today = dayKey();
    if (!this.d.days.includes(today)) this.d.days.push(today);
    this.d.days = this.d.days.slice(-60);
    this.save();
    return this.d;
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* private mode */ } },
  reset() { const keep = { voiceRate: this.d.voiceRate, musicVol: this.d.musicVol }; this.d = Object.assign(this.defaults(), keep); this.save(); },
  dayStreak() {
    const set = new Set(this.d.days); let n = 0; const dt = new Date();
    for (;;) { const k = dayKey(dt); if (!set.has(k)) break; n++; dt.setDate(dt.getDate() - 1); }
    return Math.max(1, n);
  }
};

/* ---------- Sound: Tone.js instruments + gentle groove (fallback: Web Audio beeps) ---------- */
const Sound = (() => {
  const PENTA = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'];
  let T = null, started = false, n = {}, analyser = null, ac = null;
  let sfxOn = true, musicOn = true, musicVol = 0.45, ducked = false;
  const db = v => (v <= 0.001 ? -60 : 20 * Math.log10(v));
  const grooveDb = () => db(musicVol) - 7 - (ducked ? 7 : 0);

  function freq(note) {
    const m = /^([A-G])(#?)(\d)$/.exec(note); if (!m) return 440;
    const idx = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, (idx + (+m[3] + 1) * 12 - 69) / 12);
  }
  function beep(f, dur = 0.18, type = 'triangle', vol = 0.12, when = 0) {
    if (!ac) return;
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  }

  async function start() {
    if (started) return true;
    T = window.Tone || null;
    if (T) {
      try { await T.start(); build(); started = true; setMusic(musicOn); return true; }
      catch (e) { console.warn('Tone.js unavailable, using simple beeps', e); T = null; }
    }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); await ac.resume(); started = true; } catch (e) { /* no audio */ }
    return started;
  }

  function build() {
    const master = new T.Volume(-3).toDestination();
    const comp = new T.Compressor(-20, 3).connect(master);
    const verb = new T.Reverb({ decay: 2.4, wet: 0.24 }).connect(comp);
    n.sfx = new T.Volume(0).connect(verb);
    n.kalimba = new T.PolySynth(T.FMSynth, { harmonicity: 8, modulationIndex: 1.4, oscillator: { type: 'sine' },
      envelope: { attack: 0.002, decay: 0.9, sustain: 0, release: 0.9 }, modulation: { type: 'sine' },
      modulationEnvelope: { attack: 0.002, decay: 0.12, sustain: 0, release: 0.1 } }).connect(n.sfx);
    n.kalimba.volume.value = -9;
    n.xylo = new T.PolySynth(T.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.001, decay: 0.32, sustain: 0, release: 0.3 } }).connect(n.sfx);
    n.xylo.volume.value = -8;
    n.rhodes = new T.PolySynth(T.FMSynth, { harmonicity: 3.01, modulationIndex: 2, oscillator: { type: 'sine' },
      envelope: { attack: 0.005, decay: 1.6, sustain: 0.15, release: 1.8 }, modulation: { type: 'sine' },
      modulationEnvelope: { attack: 0.005, decay: 0.6, sustain: 0.1, release: 0.6 } }).connect(n.sfx);
    n.rhodes.volume.value = -15;
    n.thunk = new T.MembraneSynth({ pitchDecay: 0.03, octaves: 1.4, envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.1 } }).connect(comp);
    n.thunk.volume.value = -13;
    n.wood = new T.MembraneSynth({ pitchDecay: 0.006, octaves: 2.2, envelope: { attack: 0.001, decay: 0.06, sustain: 0, release: 0.02 } }).connect(comp);
    n.wood.volume.value = -14;
    n.pop = new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.04 } }).connect(n.sfx);
    n.pop.volume.value = -10;
    n.nf = new T.Filter(600, 'bandpass').connect(n.sfx);
    n.noise = new T.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.04, decay: 0.3, sustain: 0 } }).connect(n.nf);
    n.noise.volume.value = -20;

    /* low, meditative groove: soft kick, airy hats, Rhodes-ish pad, sub bass, sparse kalimba bells */
    n.gb = new T.Volume(grooveDb()).connect(comp);
    analyser = new T.Analyser('fft', 32); n.gb.connect(analyser);
    const lp = new T.Filter(1500, 'lowpass').connect(n.gb);
    const kick = new T.MembraneSynth({ pitchDecay: 0.05, octaves: 5, envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.2 } }).connect(n.gb);
    kick.volume.value = -8;
    const hf = new T.Filter(7000, 'highpass').connect(n.gb);
    const hat = new T.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.035, sustain: 0 } }).connect(hf);
    hat.volume.value = -24;
    const pad = new T.PolySynth(T.AMSynth, { harmonicity: 1.5, envelope: { attack: 0.9, decay: 0.6, sustain: 0.7, release: 2.4 } }).connect(lp);
    pad.volume.value = -14;
    const bass = new T.MonoSynth({ oscillator: { type: 'sine' }, envelope: { attack: 0.01, decay: 0.3, sustain: 0.5, release: 0.4 },
      filterEnvelope: { baseFrequency: 110, octaves: 1.5 } }).connect(n.gb);
    bass.volume.value = -9;
    const bell = new T.PolySynth(T.FMSynth, { harmonicity: 8, modulationIndex: 1, envelope: { attack: 0.002, decay: 1.4, sustain: 0, release: 1 } }).connect(lp);
    bell.volume.value = -22;
    T.Transport.bpm.value = 82;
    const chords = [['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'A4']];
    const roots = ['C2', 'A1', 'F1', 'G1'];
    let bar = 0;
    const s8 = () => T.Time('8n').toSeconds();
    n.loops = [
      new T.Loop(t => { pad.triggerAttackRelease(chords[bar % 4], '1m', t); bass.triggerAttackRelease(roots[bar % 4], '4n', t);
        bass.triggerAttackRelease(roots[bar % 4], '8n', t + s8() * 5); bar++; }, '1m'),
      new T.Loop(t => kick.triggerAttackRelease('C1', '8n', t), '2n'),
      new T.Loop(t => hat.triggerAttackRelease('16n', t + s8()), '4n'),
      new T.Loop(t => { if (Math.random() < 0.5) bell.triggerAttackRelease(pick(['E5', 'G5', 'A5', 'C6', 'D6']), '8n', t + s8() * rnd(0, 7)); }, '1m')
    ];
    n.loops.forEach(l => l.start(0));
  }

  const safe = fn => { try { fn(); } catch (e) { /* overlapping triggers are harmless */ } };
  function note(nm, instr = 'kalimba', dur = '8n', when = 0) {
    if (!sfxOn || !started) return;
    if (T) safe(() => n[instr].triggerAttackRelease(nm, dur, T.now() + when + 0.01));
    else beep(freq(nm), 0.25, instr === 'xylo' ? 'triangle' : 'sine', 0.12, when);
  }
  function chord(notes, instr = 'rhodes', dur = '2n', when = 0) {
    if (!sfxOn || !started) return;
    if (T) safe(() => n[instr].triggerAttackRelease(notes, dur, T.now() + when + 0.01));
    else notes.forEach(x => beep(freq(x), 0.5, 'sine', 0.06, when));
  }
  const api = {
    PENTA, start, note, chord,
    get ready() { return started; },
    tap(i = 0) { note(PENTA[((i % PENTA.length) + PENTA.length) % PENTA.length], 'kalimba'); },
    xylo(i = 0) { note(PENTA[Math.min(PENTA.length - 1, Math.max(0, i))], 'xylo', '16n'); },
    click() { if (!sfxOn || !started) return; if (T) safe(() => n.wood.triggerAttackRelease('A5', '32n', T.now() + 0.005)); else beep(1600, 0.04, 'square', 0.05); },
    pop() { if (!sfxOn || !started) return; if (T) { safe(() => n.pop.triggerAttackRelease('C6', '32n', T.now() + 0.005)); safe(() => n.pop.frequency.rampTo(T.Frequency('G6').toFrequency(), 0.05, T.now() + 0.01)); } else beep(1100, 0.08, 'sine', 0.1); },
    whoosh() { if (!sfxOn || !started) return; if (T) safe(() => { n.nf.frequency.cancelScheduledValues(T.now()); n.nf.frequency.setValueAtTime(300, T.now()); n.nf.frequency.exponentialRampToValueAtTime(3200, T.now() + 0.3); n.noise.triggerAttackRelease(0.32, T.now() + 0.01); }); },
    correct(streak = 1) {
      const len = Math.min(3 + streak, 8);
      for (let i = 0; i < len; i++) note(PENTA[i + 2], 'xylo', '16n', i * 0.065);
      chord(['C4', 'E4', 'G4', 'D5'], 'rhodes', '2n', len * 0.065);
    },
    wrong() {
      if (!sfxOn || !started) return;
      if (T) { safe(() => n.thunk.triggerAttackRelease('A2', '16n', T.now() + 0.01)); safe(() => n.thunk.triggerAttackRelease('F2', '16n', T.now() + 0.16)); }
      else { beep(220, 0.12, 'sine', 0.1); beep(175, 0.14, 'sine', 0.1, 0.15); }
    },
    celebrate() {
      chord(['C4', 'E4', 'G4', 'B4', 'D5'], 'rhodes', '1n');
      ['C5', 'E5', 'G5', 'C6', 'E6', 'G5', 'C6'].forEach((x, i) => note(x, 'xylo', '16n', 0.1 + i * 0.09));
    },
    setSfx(v) { sfxOn = !!v; },
    setMusic(v) { setMusic(v); },
    setMusicVol(v) { musicVol = v; if (T && n.gb) n.gb.volume.rampTo(grooveDb(), 0.2); },
    duck(on) { ducked = on; if (T && n.gb) n.gb.volume.rampTo(grooveDb(), 0.35); },
    levels() {
      if (!analyser || !musicOn) return null;
      const v = analyser.getValue(); return [2, 5, 9, 14].map(i => Math.max(0, Math.min(1, (v[i] + 100) / 70)));
    },
    get hasTone() { return !!T; }
  };
  function setMusic(v) {
    musicOn = !!v;
    if (!T || !started) return;
    if (musicOn) { if (T.Transport.state !== 'started') T.Transport.start('+0.05'); }
    else T.Transport.pause();
  }
  return api;
})();

/* ---------- Voice: Web Speech API coach (warm, clear pace; prefers Australian voice) ---------- */
const Voice = (() => {
  const ok = 'speechSynthesis' in window;
  let on = true, rate = 0.9, voice = null, token = 0;
  function choose() {
    if (!ok) return;
    const vs = speechSynthesis.getVoices(); if (!vs.length) return;
    const tests = [
      v => /en-AU/i.test(v.lang) && /natural|online|neural/i.test(v.name),
      v => /en-AU/i.test(v.lang),
      v => /en-(GB|NZ)/i.test(v.lang) && /natural|online|neural|google/i.test(v.name),
      v => /^en/i.test(v.lang) && /natural|online|neural/i.test(v.name),
      v => /en-(GB|NZ)/i.test(v.lang),
      v => /^en/i.test(v.lang) && /google|samantha|aria|jenny|zira/i.test(v.name),
      v => /^en/i.test(v.lang)
    ];
    for (const t of tests) { const v = vs.find(t); if (v) { voice = v; break; } }
  }
  if (ok) { choose(); speechSynthesis.onvoiceschanged = choose; }
  function clean(t) { return String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\$(\d+)/g, '$1 dollars').replace(/(\d+)c\b/g, '$1 cents').replace(/\s+/g, ' ').trim(); }
  function stop() { token++; if (ok) speechSynthesis.cancel(); Sound.duck(false); }
  /** speak text; onWord(i) gets the word index (from boundary events, or a timed fallback) */
  function say(text, { onWord, wordCount = 0 } = {}) {
    const my = ++token;
    return new Promise(resolve => {
      const spoken = clean(text);
      if (!on || !ok || !spoken) { resolve(); return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(spoken);
      if (voice) u.voice = voice; u.lang = voice ? voice.lang : 'en-AU';
      u.rate = rate; u.pitch = 1.08;
      let gotBoundary = false, timer = null, wi = 0;
      const starts = []; spoken.replace(/\S+/g, (m, i) => { starts.push(i); return m; });
      u.onboundary = e => {
        if (my !== token || e.name !== 'word' || !onWord) return;
        gotBoundary = true; clearInterval(timer);
        let idx = 0; while (idx + 1 < starts.length && starts[idx + 1] <= e.charIndex) idx++;
        onWord(idx);
      };
      u.onstart = () => {
        Sound.duck(true);
        if (onWord && wordCount) {
          timer = setInterval(() => { if (gotBoundary || my !== token) { clearInterval(timer); return; } if (wi < wordCount) onWord(wi++); else clearInterval(timer); }, 360 / rate);
        }
      };
      const end = () => { clearInterval(timer); if (my === token) Sound.duck(false); resolve(); };
      u.onend = end; u.onerror = end;
      setTimeout(() => { if (my === token) speechSynthesis.speak(u); else resolve(); }, 40);
      setTimeout(end, 12000); // safety: never hang the flow
    });
  }
  return {
    say, stop,
    get on() { return on; }, set on(v) { on = !!v; if (!on) stop(); },
    set rate(v) { rate = v; }, get rate() { return rate; },
    get available() { return ok; }
  };
})();

/* ---------- Pills: every word tappable + highlight while speaking ---------- */
const Pills = {
  /** text may contain emoji; numbers get a bold chip so sight words pair with numerals */
  render(container, text) {
    container.innerHTML = '';
    const words = String(text).split(/\s+/).filter(Boolean);
    words.forEach((w, i) => {
      const isNum = /^[$]?\d+c?[.!?,]?$/.test(w);
      const isEmo = /^[\p{Extended_Pictographic}️‍]+[.!?,]?$/u.test(w);
      const b = h('button', { class: 'pill' + (isNum ? ' num' : '') + (isEmo ? ' emo' : ''), type: 'button', 'data-i': i }, w);
      b.addEventListener('click', e => {
        e.stopPropagation();
        Sound.tap(i);
        if (!isEmo) Voice.say(w.replace(/[.!?,]/g, ''));
        Pills.mark(container, i);
        setTimeout(() => b.classList.remove('on'), 700);
      });
      container.append(b);
    });
    return words.length;
  },
  mark(container, i) { $$('.pill', container).forEach((p, k) => p.classList.toggle('on', k === i)); },
  clear(container) { $$('.pill', container).forEach(p => p.classList.remove('on')); },
  async speak(container, text, sayText) {
    const count = $$('.pill', container).length;
    const same = !sayText || sayText === text;
    await Voice.say(sayText || text, { onWord: same ? i => Pills.mark(container, i) : i => Pills.mark(container, Math.min(i, count - 1)), wordCount: count });
    Pills.clear(container);
  }
};

/* ---------- Mascot: Pip the joey (original SVG), moods: happy talk celebrate encourage dance think wow ---------- */
const PIP_SVG = `
<svg class="pip" viewBox="0 0 200 250" role="img" aria-label="Pip the joey kangaroo, your maths coach" data-mood="happy">
 <g class="whole">
  <path class="tail" d="M138 205 Q196 214 198 168 Q186 196 140 190 Z" fill="#e8913a" stroke="#1c1a2e" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="74" cy="234" rx="30" ry="11" fill="#d9792b" stroke="#1c1a2e" stroke-width="5"/>
  <ellipse cx="130" cy="234" rx="30" ry="11" fill="#d9792b" stroke="#1c1a2e" stroke-width="5"/>
  <ellipse cx="102" cy="178" rx="54" ry="58" fill="#f4a24c" stroke="#1c1a2e" stroke-width="5"/>
  <ellipse cx="102" cy="188" rx="35" ry="40" fill="#ffe1b3"/>
  <path d="M72 192 Q102 230 132 192" fill="#ffd08a" stroke="#1c1a2e" stroke-width="4.5" stroke-linecap="round"/>
  <g class="pouch-dots"><circle cx="92" cy="203" r="4" fill="#ffd23f" stroke="#1c1a2e" stroke-width="2"/><circle cx="104" cy="207" r="4" fill="#2ea8ff" stroke="#1c1a2e" stroke-width="2"/><circle cx="114" cy="201" r="4" fill="#ff4f9a" stroke="#1c1a2e" stroke-width="2"/></g>
  <rect class="arm arm-l" x="36" y="140" width="18" height="44" rx="9" fill="#f4a24c" stroke="#1c1a2e" stroke-width="5"/>
  <rect class="arm arm-r" x="150" y="140" width="18" height="44" rx="9" fill="#f4a24c" stroke="#1c1a2e" stroke-width="5"/>
  <g class="head">
   <ellipse cx="66" cy="42" rx="15" ry="34" fill="#f4a24c" stroke="#1c1a2e" stroke-width="5" transform="rotate(-18 66 42)"/>
   <ellipse cx="66" cy="45" rx="7" ry="22" fill="#ff9fb8" transform="rotate(-18 66 45)"/>
   <ellipse cx="138" cy="42" rx="15" ry="34" fill="#f4a24c" stroke="#1c1a2e" stroke-width="5" transform="rotate(18 138 42)"/>
   <ellipse cx="138" cy="45" rx="7" ry="22" fill="#ff9fb8" transform="rotate(18 138 45)"/>
   <ellipse cx="102" cy="92" rx="52" ry="46" fill="#f4a24c" stroke="#1c1a2e" stroke-width="5"/>
   <ellipse cx="102" cy="112" rx="28" ry="20" fill="#ffe1b3"/>
   <circle cx="66" cy="106" r="8" fill="#ff8fb0" opacity=".7"/><circle cx="138" cy="106" r="8" fill="#ff8fb0" opacity=".7"/>
   <g class="eye"><circle cx="82" cy="84" r="13" fill="#fff" stroke="#1c1a2e" stroke-width="4"/><circle class="pupil" cx="83" cy="86" r="6.5" fill="#1c1a2e"/><circle cx="85" cy="83" r="2.2" fill="#fff"/><rect class="lid" x="68" y="70" width="28" height="28" fill="#f4a24c"/></g>
   <g class="eye"><circle cx="122" cy="84" r="13" fill="#fff" stroke="#1c1a2e" stroke-width="4"/><circle class="pupil" cx="123" cy="86" r="6.5" fill="#1c1a2e"/><circle cx="125" cy="83" r="2.2" fill="#fff"/><rect class="lid" x="108" y="70" width="28" height="28" fill="#f4a24c"/></g>
   <path class="brow brow-l" d="M70 64 Q82 58 92 64" fill="none" stroke="#1c1a2e" stroke-width="4.5" stroke-linecap="round"/>
   <path class="brow brow-r" d="M112 64 Q122 58 134 64" fill="none" stroke="#1c1a2e" stroke-width="4.5" stroke-linecap="round"/>
   <ellipse cx="102" cy="102" rx="9" ry="6.5" fill="#1c1a2e"/>
   <path class="mouth m-smile" d="M90 116 Q102 127 114 116" fill="none" stroke="#1c1a2e" stroke-width="4.5" stroke-linecap="round"/>
   <ellipse class="mouth m-talk" cx="102" cy="119" rx="9" ry="7" fill="#7a1f2b" stroke="#1c1a2e" stroke-width="3.5"/>
   <path class="mouth m-grin" d="M86 113 Q102 136 118 113 Z" fill="#7a1f2b" stroke="#1c1a2e" stroke-width="4" stroke-linejoin="round"/>
   <circle class="mouth m-o" cx="102" cy="120" r="6" fill="#7a1f2b" stroke="#1c1a2e" stroke-width="3.5"/>
  </g>
 </g>
</svg>`;

const Mascot = {
  el: null, base: 'happy', t: null,
  mount() {
    const w = h('div', { html: PIP_SVG });
    this.el = w.firstElementChild;
    setInterval(() => { if (!this.el) return; this.el.classList.add('blink'); setTimeout(() => this.el.classList.remove('blink'), 140); }, 3400);
    window.addEventListener('pointermove', e => this.look(e.clientX, e.clientY), { passive: true });
    return this.el;
  },
  into(slot) { if (slot && this.el) slot.append(this.el); },
  set(mood, ms) {
    if (!this.el) return;
    this.el.dataset.mood = mood; clearTimeout(this.t);
    if (ms) this.t = setTimeout(() => { this.el.dataset.mood = this.base; }, ms);
  },
  look(x, y) {
    if (!this.el || !this.el.isConnected) return;
    const r = this.el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
    const dx = Math.max(-3, Math.min(3, (x - cx) / 80)), dy = Math.max(-3, Math.min(3, (y - cy) / 80));
    $$('.pupil', this.el).forEach(p => p.setAttribute('transform', `translate(${dx} ${dy})`));
  }
};

/* ---------- FX: comic pops, confetti, toast ---------- */
const FX = {
  pop(text, color) {
    const p = h('div', { class: 'pop', 'aria-hidden': 'true' }, text);
    if (color) p.style.color = color;
    document.body.append(p); setTimeout(() => p.remove(), 1100);
  },
  toast(text) { const t = h('div', { class: 'toast', role: 'status' }, text); document.body.append(t); setTimeout(() => t.remove(), 2700); },
  parts: [], raf: 0, cv: null, cx: null,
  confetti(count = 90, x = innerWidth / 2, y = innerHeight * 0.4) {
    if (REDUCED) return;
    if (!this.cv) { this.cv = $('#confetti'); this.cx = this.cv.getContext('2d'); }
    this.cv.width = innerWidth; this.cv.height = innerHeight;
    const cols = ['#ffd23f', '#2ea8ff', '#ff4f9a', '#22c97a', '#ff8a3d', '#8b5cf6'];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 9;
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: 5 + Math.random() * 6, c: pick(cols), rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 90 + Math.random() * 40, sq: Math.random() < .5 });
    }
    if (!this.raf) this.tick();
  },
  tick() {
    const { cx, cv } = this; cx.clearRect(0, 0, cv.width, cv.height);
    this.parts = this.parts.filter(p => p.life > 0);
    for (const p of this.parts) {
      p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.strokeStyle = '#1c1a2e'; cx.lineWidth = 2;
      if (p.sq) { cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.strokeRect(-p.r, -p.r / 2, p.r * 2, p.r); }
      else { cx.beginPath(); cx.arc(0, 0, p.r * .7, 0, 7); cx.fill(); cx.stroke(); }
      cx.restore();
    }
    this.raf = this.parts.length ? requestAnimationFrame(() => this.tick()) : 0;
    if (!this.raf) cx.clearRect(0, 0, cv.width, cv.height);
  }
};
