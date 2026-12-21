/* Sound. Each ten is one deep, warm chord. Each one is one light pluck. So a number can be heard.
   If Tone.js or speech is missing, every call does nothing and the app still works. */
(function () {
  const KEY = 'y1-app1-audio', PENTA = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6'];
  const S = { music: true, sfx: true, voice: true, vol: .7, rate: .88 };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* first visit */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  const db = v => v <= .001 ? -60 : 20 * Math.log10(v);
  let ready = false, starting = null, master, kal, mar, keys, low, wood, pop, kick, hat, bass, loops = [], last = {};

  function build() {
    const T = window.Tone;
    master = new T.Volume(db(S.vol)).toDestination();
    const rev = new T.Reverb({ decay: 2.6, wet: .26 }).connect(master);
    const poly = (V, o, v, to = rev) => { const s = new T.PolySynth(V, o).connect(to); s.maxPolyphony = 16; s.volume.value = v; return s; };
    kal = poly(T.FMSynth, { harmonicity: 3.01, modulationIndex: 8, envelope: { attack: .002, decay: .7, sustain: 0, release: .8 }, modulationEnvelope: { attack: .002, decay: .18, sustain: 0, release: .2 } }, -9);
    mar = poly(T.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: .001, decay: .28, sustain: 0, release: .25 } }, -9);
    keys = poly(T.FMSynth, { harmonicity: 1, modulationIndex: 2.6, envelope: { attack: .03, decay: 1.4, sustain: .25, release: 1.8 }, modulationEnvelope: { attack: .01, decay: .6, sustain: .2, release: .8 } }, -15);
    low = poly(T.FMSynth, { harmonicity: 2, modulationIndex: 3, envelope: { attack: .004, decay: .9, sustain: .05, release: .7 }, modulationEnvelope: { attack: .004, decay: .3, sustain: 0, release: .3 } }, -10);
    wood = new T.MembraneSynth({ pitchDecay: .02, octaves: 2, envelope: { attack: .001, decay: .2, sustain: 0, release: .1 } }).connect(master); wood.volume.value = -12;
    pop = new T.Synth({ oscillator: { type: 'sine' }, envelope: { attack: .001, decay: .12, sustain: 0, release: .05 } }).connect(master); pop.volume.value = -14;
    kick = new T.MembraneSynth({ pitchDecay: .06, octaves: 4, envelope: { attack: .002, decay: .4, sustain: 0, release: .2 } }).connect(master); kick.volume.value = -17;
    const hp = new T.Filter(7000, 'highpass').connect(master); hat = new T.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: .001, decay: .05, sustain: 0 } }).connect(hp); hat.volume.value = -32;
    bass = new T.MonoSynth({ oscillator: { type: 'sine' }, envelope: { attack: .02, decay: .3, sustain: .5, release: .5 } }).connect(master); bass.volume.value = -18;
    T.Transport.bpm.value = 80; T.Transport.swing = .16; T.Transport.swingSubdivision = '8n';
    const chords = [['C3', 'G3', 'B3', 'E4'], ['A2', 'E3', 'G3', 'C4'], ['F2', 'C3', 'E3', 'A3'], ['G2', 'D3', 'F3', 'B3']], roots = ['C1', 'A1', 'F1', 'G1']; let bar = 0;
    const seq = (a, f) => new T.Sequence((t, v) => { if (v) f(t, v); }, a, '16n');
    loops = [
      new T.Loop(t => { const i = bar++ % 4; keys.triggerAttackRelease(chords[i], '1m', t, .42); bass.triggerAttackRelease(roots[i], '2n', t, .6); }, '1m'),
      seq([.9, 0, 0, 0, 0, 0, .5, 0, .8, 0, 0, 0, 0, 0, 0, 0], (t, v) => kick.triggerAttackRelease('C1', '8n', t, v)),
      seq([0, 0, .6, 0, 0, 0, .6, .3, 0, 0, .6, 0, 0, 0, .6, 0], (t, v) => hat.triggerAttackRelease('32n', t, v)),
      new T.Loop(t => { if (Math.random() < .5) kal.triggerAttackRelease(PENTA[5 + Math.floor(Math.random() * 5)], '8n', t, .12); }, '2m')
    ];
  }
  function start() {
    if (ready) return Promise.resolve(true);
    if (!window.Tone) return Promise.resolve(false);
    return starting = starting || (async () => { try { await window.Tone.start(); build(); ready = true; if (S.music) groove(true); } catch (e) { console.warn('Sound is off:', e.message); } return ready; })();
  }
  function groove(on) { if (!ready) return; const t = window.Tone.Transport; if (on) { loops.forEach(l => l.start(0)); if (t.state !== 'started') t.start('+0.05'); } else { loops.forEach(l => l.stop()); t.pause(); } }
  const can = () => ready && S.sfx, now = () => window.Tone.now();
  const mono = (k, gap = .03) => { const t = Math.max(now(), (last[k] || 0) + gap); last[k] = t; return t; }; // one-voice synths need rising start times
  const P = i => PENTA[Math.max(0, Math.min(PENTA.length - 1, i))], TEN = [['C3', 'G3', 'E4'], ['D3', 'A3', 'F4'], ['E3', 'B3', 'G4'], ['F3', 'C4', 'A4'], ['G3', 'D4', 'B4']];
  const ten = (i, t) => low.triggerAttackRelease(TEN[i % 5], '4n', t, .8), one = (i, t) => kal.triggerAttackRelease(P(3 + i % 10), '16n', t, .7);

  /* ---------- speech: prefers an Australian voice ---------- */
  let voice = null, speakId = 0;
  function pickVoice() {
    const all = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : [], au = v => /en.AU/i.test(v.lang), good = v => /natural|online|neural|google/i.test(v.name);
    voice = [v => au(v) && good(v), au, v => /en.(GB|NZ)/i.test(v.lang) && good(v), v => good(v), v => /en.GB/i.test(v.lang), v => /samantha|zira|aria|jenny/i.test(v.name)].map(f => all.find(f)).find(Boolean) || all[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function hush() { speakId++; if (window.speechSynthesis) speechSynthesis.cancel(); if (ready) master.volume.rampTo(db(S.vol), .3); }
  function speak(text, o = {}) {
    hush(); const id = speakId, done = () => { if (id !== speakId) return; speakId++; if (ready) master.volume.rampTo(db(S.vol), .4); o.end && o.end(); };
    const slow = 600 + text.length * 55;
    if (!S.voice || !window.speechSynthesis || !voice) { setTimeout(done, Math.min(slow, 1500)); return; }
    const u = new SpeechSynthesisUtterance(text.replace(/–/g, ', ')); u.voice = voice; u.lang = voice.lang; u.rate = o.rate || S.rate; u.pitch = 1.1;
    u.onboundary = e => { if (id === speakId && o.word) o.word(e.charIndex); }; u.onend = u.onerror = done;
    if (ready) master.volume.rampTo(db(S.vol) - 8, .2);
    speechSynthesis.speak(u); setTimeout(done, slow * 2.2 + 2500); // some browsers never send "end"
  }

  window.Sound = {
    state: S, start, speak, hush, get hasVoice() { return !!voice; },
    set(k, v) { S[k] = v; save(); if (k === 'music') groove(v); if (k === 'vol' && ready) master.volume.rampTo(db(v), .1); if (k === 'voice' && !v) hush(); },
    note(i, vel = .8) { if (can()) kal.triggerAttackRelease(P(i), '8n', now(), vel); },
    tap(i = 3) { if (can()) mar.triggerAttackRelease(P(5 + i % 6), '32n', now(), .5); },
    click() { if (can()) mar.triggerAttackRelease('G5', '64n', now(), .35); },
    ten(i = 0) { if (can()) ten(i, now()); },
    one(i = 0) { if (can()) one(i, now()); },
    off() { if (can()) mar.triggerAttackRelease('A4', '64n', now(), .4); },
    /* plays 34 as three chords and four plucks; returns how long it takes in ms */
    number(t, o) { const g = t > 6 ? .22 : .36, p = o > 12 ? .07 : .15, len = t * g + o * p; if (can()) { const s = now(); for (let i = 0; i < t; i++) ten(i, s + i * g); for (let i = 0; i < o; i++) one(i, s + t * g + i * p); } return len * 1000 + 200; },
    snap() { if (!can()) return; const t = now(); ten(0, t + .05); [0, 1, 2, 3, 4].forEach(i => mar.triggerAttackRelease(P(9 - i), '64n', t + i * .02, .5)); },
    burst() { if (!can()) return; const t = now(); ten(2, t); for (let i = 0; i < 10; i++) one(i, t + .1 + i * .045); },
    roll() { if (!can()) return; const t = now(); for (let i = 0; i < 12; i++) mar.triggerAttackRelease(P(Math.floor(Math.random() * 12)), '64n', t + i * .06, .3); },
    pop() { if (!can()) return; const t = mono('pop', .1); pop.triggerAttackRelease('C6', .08, t); pop.frequency.setValueAtTime(480, t); pop.frequency.exponentialRampToValueAtTime(1400, t + .08); },
    oops() { if (!can()) return; const t = mono('wood', .15); wood.triggerAttackRelease('G2', '16n', t, .55); wood.triggerAttackRelease('D2', '16n', t + .12, .4); last.wood = t + .12; },
    laugh() { if (!can()) return; const t = now(); [8, 6, 8, 6, 9, 7, 9, 7, 10, 8].forEach((n, i) => mar.triggerAttackRelease(P(n), '32n', t + i * .085, .55)); },
    good(streak = 1) { if (!can()) return; const t = now(), b = 4 + Math.min(streak, 6); [0, 1, 2].forEach(k => kal.triggerAttackRelease(P(b + k), '16n', t + k * .09, .8)); keys.triggerAttackRelease(['C4', 'E4', 'G4'], '4n', t, .35); },
    tune(list, gap = .2) { if (!can()) return; const t = now(); list.forEach((n, i) => kal.triggerAttackRelease(P(n), '8n', t + i * gap, .85)); },
    win() { if (!can()) return; const t = now(); keys.triggerAttackRelease(['C4', 'E4', 'G4', 'B4', 'D5'], '2n', t, .6); [5, 7, 8, 10, 12, 13].forEach((n, j) => kal.triggerAttackRelease(P(n), '16n', t + j * .08, .8)); },
    whoosh() { if (!can()) return; const t = now(); [12, 10, 8, 6, 4].forEach((n, j) => mar.triggerAttackRelease(P(n), '64n', t + j * .04, .3)); }
  };
})();
