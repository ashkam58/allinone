// Audio: every interaction is a musical note.
// Tone.js instruments (marimba, harp pluck, bells, soft piano) share one AudioContext with a soft generative music bed.
// Nothing plays until the first user gesture. Notes are mapped onto a major-pentatonic scale, so any sequence of
// taps, drags and jumps sounds pleasant. A plain Web Audio fallback is used until Tone.js has loaded (or if it can't load).
import { store } from './store.js';

const TONE_URL = 'https://cdn.jsdelivr.net/npm/tone@14.7.77/build/Tone.js';
const PENTA = [0, 2, 4, 7, 9];
const midiOf = (deg, base = 60) => { const o = Math.floor(deg / 5), i = ((deg % 5) + 5) % 5; return base + o * 12 + PENTA[i]; };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const clampDeg = (d) => Math.max(-5, Math.min(19, Math.round(d)));

function loadScript(src) {
  return new Promise((res, rej) => {
    if (window.Tone) return res();
    const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = () => rej(new Error('load failed'));
    document.head.appendChild(s);
  });
}

// ---------- Web Audio fallback voices ----------
function voice(ctx, out, { f, t, dur = 0.3, type = 'sine', vol = 0.2, attack = 0.004, partial = 0 }) {
  const g = ctx.createGain(); g.connect(out);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(g); o.start(t); o.stop(t + dur + 0.05);
  if (partial) { const g2 = ctx.createGain(); g2.gain.setValueAtTime(vol * partial, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.3); g2.connect(out); const o2 = ctx.createOscillator(); o2.frequency.setValueAtTime(f * 4, t); o2.connect(g2); o2.start(t); o2.stop(t + dur); }
}
const fbNote = (ctx, out, midi, t, vol = 0.18, dur = 0.45) => voice(ctx, out, { f: hz(midi), t, dur, vol, partial: 0.25 });

// ---------- Tone.js instruments ----------
function buildInstruments(T, out) {
  const bus = new T.Gain(0.9); bus.connect(out);
  const verb = new T.Freeverb({ roomSize: 0.55, dampening: 3200, wet: 0.16 }); verb.connect(bus);
  const marimba = new T.PolySynth(T.FMSynth, { harmonicity: 3.01, modulationIndex: 5, oscillator: { type: 'sine' }, modulation: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.55, sustain: 0, release: 0.4 }, modulationEnvelope: { attack: 0.001, decay: 0.09, sustain: 0, release: 0.08 } });
  marimba.maxPolyphony = 8; marimba.volume.value = -9; marimba.connect(verb);
  const pluck = new T.PluckSynth({ attackNoise: 0.8, dampening: 4200, resonance: 0.9 }); pluck.volume.value = -4; pluck.connect(verb);
  const bell = new T.PolySynth(T.FMSynth, { harmonicity: 7.01, modulationIndex: 2.5, envelope: { attack: 0.001, decay: 1.3, sustain: 0, release: 1.2 }, modulationEnvelope: { attack: 0.002, decay: 0.35, sustain: 0, release: 0.3 } });
  bell.maxPolyphony = 6; bell.volume.value = -19; bell.connect(verb);
  const piano = new T.PolySynth(T.Synth, { oscillator: { type: 'fattriangle', count: 2, spread: 12 }, envelope: { attack: 0.004, decay: 0.9, sustain: 0.06, release: 0.9 } });
  piano.maxPolyphony = 8; piano.volume.value = -15; piano.connect(verb);
  const wood = new T.MembraneSynth({ pitchDecay: 0.008, octaves: 2, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.05 } }); wood.volume.value = -22; wood.connect(bus);
  return { bus, marimba, pluck, bell, piano, wood };
}

function buildMusic(T) {
  const bus = new T.Volume(-60);
  const verb = new T.Reverb({ decay: 5, wet: 0.35 });
  const lp = new T.Filter(2600, 'lowpass');
  bus.chain(lp, verb, T.Destination);
  const pad = new T.PolySynth(T.Synth, { oscillator: { type: 'sine' }, envelope: { attack: 1.6, decay: 0.6, sustain: 0.5, release: 3 } }); pad.volume.value = -16; pad.connect(bus);
  const piano = new T.PolySynth(T.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: 0.005, decay: 1.4, sustain: 0.04, release: 1.6 } }); piano.volume.value = -13; piano.connect(bus);
  const mar = new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.002, decay: 0.5, sustain: 0, release: 0.4 } }); mar.volume.value = -12; mar.connect(bus);
  const bass = new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: 0.08, decay: 0.9, sustain: 0.35, release: 1.2 } }); bass.volume.value = -15; bass.connect(bus);
  const chords = [['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['G3', 'B3', 'D4', 'A4']];
  const roots = ['C2', 'A1', 'F1', 'G1'];
  const scale = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'E5', 'G5'];
  let chord = 0, step = 0, intensity = 0.4, level = 0.7;
  T.Transport.bpm.value = 74;
  new T.Loop((time) => { pad.triggerAttackRelease(chords[chord], '1m', time, 0.45); if (intensity > 0.66) bass.triggerAttackRelease(roots[chord], '2n', time, 0.55); chord = (chord + 1) % 4; }, '1m').start(0);
  new T.Loop((time) => { step++; if (intensity < 0.33) return; const c = chords[(chord + 3) % 4]; if (Math.random() < 0.75) mar.triggerAttackRelease(T.Frequency(c[step % 4]).transpose(12), '8n', time, 0.35 + Math.random() * 0.15); }, '8n').start('1m');
  new T.Loop((time) => { if (intensity < 0.12) return; if (Math.random() < 0.3) piano.triggerAttackRelease(scale[Math.floor(Math.random() * scale.length)], '2n', time, 0.25 + Math.random() * 0.15); }, '4n').start('2m');
  const target = () => (level <= 0.001 ? -60 : -14 + 20 * Math.log10(level));
  let ducked = false;
  return {
    setIntensity(v) { intensity = v; },
    setLevel(v) { level = v; if (!ducked) bus.volume.rampTo(target(), 0.4); },
    fadeIn() { bus.volume.rampTo(target(), 2.5); },
    fadeOut() { bus.volume.rampTo(-60, 1); },
    duck(on) { ducked = on; bus.volume.rampTo(on ? target() - 14 : target(), 0.35); },
  };
}

class AudioEngine {
  constructor() { this.ctx = null; this.master = null; this.inst = null; this.T = null; this.toneP = null; this.music = null; this.musicOn = false; this.listeners = new Set(); this.last = {}; this.lastUi = 0; }
  get s() { return store.settings; }
  get muted() { return !this.ctx || this.s.silent || !this.s.sfx; }
  onChange(fn) { this.listeners.add(fn); }
  emit() { this.listeners.forEach((f) => f()); }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination); this.applyVolume(); } catch { this.ctx = null; return; }
    this.ensureTone();
    if (this.s.music && !this.s.silent) this.startMusic();
  }
  /** Load Tone.js and attach it to our (already running) AudioContext, so no extra user gesture is needed. */
  ensureTone() {
    if (this.toneP) return this.toneP;
    this.toneP = loadScript(TONE_URL).then(() => {
      const T = window.Tone; if (!T) throw new Error('no Tone');
      try { T.setContext(new T.Context(this.ctx)); } catch { /* fall back to Tone's own context */ }
      this.T = T; this.inst = buildInstruments(T, this.master);
      return T;
    }).catch(() => { this.T = null; return null; });
    return this.toneP;
  }
  applyVolume() {
    if (this.master) this.master.gain.value = this.s.silent ? 0 : this.s.volume * 0.95;
    if (this.music) this.music.setLevel(this.s.silent || !this.s.music ? 0 : this.s.volume);
  }
  // ---- musical primitives ----
  /** Play a scale degree (0 = middle C, pentatonic steps) on an instrument. */
  note(deg, { inst = 'marimba', vel = 0.7, dur = '8n', base = 60, gap = 38, when = 0 } = {}) {
    if (this.muted) return;
    const now = performance.now(); if (!when && now - (this.last[inst] || 0) < gap) return; this.last[inst] = now;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const midi = midiOf(clampDeg(deg), base);
    const I = this.inst?.[inst];
    if (I && this.T) {
      try {
        const t = this.T.now() + 0.01 + when;
        if (inst === 'pluck') I.triggerAttack(this.T.Frequency(midi, 'midi').toFrequency(), t, vel);
        else I.triggerAttackRelease(this.T.Frequency(midi, 'midi').toFrequency(), dur, t, vel);
        return;
      } catch { /* fall through */ }
    }
    fbNote(this.ctx, this.master, midi, this.ctx.currentTime + 0.01 + when, 0.16 * vel + 0.04, inst === 'bell' ? 0.9 : 0.4);
  }
  /** Map any value inside [min, max] to a pitch: dragging up a scale literally plays a scale. */
  value(v, min, max, inst = 'pluck') { const f = max > min ? (v - min) / (max - min) : 0.5; this.note(Math.round(Math.max(0, Math.min(1, f)) * 14), { inst, gap: 28 }); }
  chord(degs, { inst = 'marimba', strum = 0.045, vel = 0.6 } = {}) { degs.forEach((d, i) => this.note(d, { inst, vel, when: i * strum, gap: 0 })); }
  /** Named sound events used across the app. */
  play(name, arg) {
    if (this.muted) return;
    switch (name) {
      case 'tap': { const now = performance.now(); if (now - this.lastUi < 60) return; this.lastUi = now; if (this.inst) { try { this.inst.wood.triggerAttackRelease('C5', '32n', this.T.now() + 0.005, 0.5); return; } catch {} } voice(this.ctx, this.master, { f: 880, t: this.ctx.currentTime + 0.005, dur: 0.06, vol: 0.06 }); return; }
      case 'pop': return this.note(arg != null ? 4 + (arg % 10) : 6 + Math.floor(Math.random() * 4), { inst: 'marimba', vel: 0.55 });
      case 'count': return this.note(3 + ((arg ?? 0) % 12), { inst: 'marimba', vel: 0.6, gap: 0 });
      case 'jump': return this.note(4 + (arg ?? 0), { inst: 'pluck', gap: 20 });
      case 'slide': return this.note(Math.round((arg ?? 0.5) * 14), { inst: 'pluck', gap: 28 });
      case 'snap': return this.note(arg ?? 7, { inst: 'marimba', vel: 0.75, gap: 20 });
      case 'cancel': return this.chord([7, 5], { inst: 'bell', strum: 0.05, vel: 0.5 });
      case 'balanced': return this.chord([5, 7, 9, 10], { inst: 'piano', strum: 0.03, vel: 0.5 });
      case 'tipped': return this.note(1, { inst: 'piano', vel: 0.4, gap: 120 });
      case 'correct': this.chord([5, 7, 9, 10], { inst: 'marimba', strum: 0.06, vel: 0.7 }); return this.note(15, { inst: 'bell', when: 0.26, gap: 0, vel: 0.5 });
      case 'wrong': return this.chord([4, 2], { inst: 'piano', strum: 0.16, vel: 0.35 });
      case 'hint': return this.chord([12, 14, 15], { inst: 'bell', strum: 0.07, vel: 0.45 });
      case 'levelup': return this.chord([5, 6, 7, 8, 9, 10, 11, 12], { inst: 'marimba', strum: 0.065, vel: 0.65 });
      case 'complete': this.chord([5, 7, 9, 7, 9, 10, 12], { inst: 'marimba', strum: 0.12, vel: 0.65 }); return this.chord([0, 2, 4], { inst: 'piano', strum: 0.02, vel: 0.35 });
      case 'badge': return this.chord([10, 12, 14, 15], { inst: 'bell', strum: 0.08, vel: 0.55 });
      case 'whoosh': {
        const c = this.ctx, t = c.currentTime + 0.01, len = 0.26, b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const src = c.createBufferSource(); src.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2400, t + len);
        const g = c.createGain(); g.gain.value = 0.04; src.connect(f); f.connect(g); g.connect(this.master); src.start(t); return;
      }
      default: return undefined;
    }
  }
  // ---- background music ----
  async startMusic() {
    this.musicOn = true; this.emit();
    if (!this.ctx) return;
    const T = await this.ensureTone();
    if (!T) { this.musicOn = false; this.emit(); window.dispatchEvent(new CustomEvent('lf-toast', { detail: 'Music could not load (are you offline?). Sound effects still work.' })); return; }
    try {
      if (!this.music) { this.music = buildMusic(T); }
      this.music.setIntensity(this.s.intensity);
      if (!this.musicOn) return;
      T.Transport.start('+0.1'); this.music.setLevel(this.s.silent ? 0 : this.s.volume); this.music.fadeIn();
    } catch { this.musicOn = false; this.emit(); }
  }
  stopMusic() {
    this.musicOn = false; this.emit();
    if (this.music) { this.music.fadeOut(); setTimeout(() => { if (!this.musicOn && window.Tone) window.Tone.Transport.pause(); }, 1100); }
  }
  setMusic(on) { store.setSetting('music', on); if (on && !this.s.silent) this.startMusic(); else this.stopMusic(); }
  setSfx(on) { store.setSetting('sfx', on); }
  setVolume(v) { store.setSetting('volume', v); this.applyVolume(); }
  setIntensity(v) { store.setSetting('intensity', v); this.music?.setIntensity(v); }
  setSilent(on) { store.setSetting('silent', on); this.applyVolume(); if (on) { this.stopMusic(); window.speechSynthesis?.cancel(); } else if (this.s.music) this.startMusic(); this.emit(); }
  duck(on) { this.music?.duck(on); }
  pauseForHidden(hidden) { if (!window.Tone || !this.music) return; if (hidden) window.Tone.Transport.pause(); else if (this.musicOn) window.Tone.Transport.start(); }
}
export const audio = new AudioEngine();
