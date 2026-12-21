/* Root Cellar — sound. Plucked strings that slide, a soft folk groove, and a spoken coach.
   Tone.js loads on the first tap. If it cannot load, the app works silently.
   Sound settings are shared with the other Number Nights apps. */
(function () {
  'use strict';
  const KEY = 'nn-audio', SRC = 'https://cdn.jsdelivr.net/npm/tone@14.8.49/build/Tone.js';
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* storage blocked */ }
  const S = Object.assign({ music: true, sfx: true, voice: true, mute: false, vol: .7 }, saved), subs = new Set(), I = {}, STEPS = [0, 2, 4, 7, 9];
  let T = null, ready = false, starting = null, loops = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } subs.forEach(f => f(S)); };
  const db = v => v < .01 ? -80 : 20 * Math.log10(v), D3 = 146.83;
  const scale = i => D3 * 2 ** (Math.floor(i / 5) + STEPS[((i % 5) + 5) % 5] / 12);
  const load = () => window.Tone ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = SRC; s.onload = ok; s.onerror = no; document.head.append(s); });

  function build() {
    I.out = new T.Volume(db(S.vol)).toDestination(); I.out.mute = S.mute;
    const room = new T.Freeverb({ roomSize: .5, dampening: 2600, wet: .16 }).connect(I.out), body = new T.Filter(2600, 'lowpass').connect(room);
    I.pluck = new T.PolySynth(T.FMSynth, { harmonicity: 2, modulationIndex: 5, oscillator: { type: 'triangle' }, envelope: { attack: .002, decay: .9, sustain: 0, release: .5 }, modulationEnvelope: { attack: .001, decay: .12, sustain: 0, release: .1 } }).connect(body); I.pluck.volume.value = -5;
    I.slide = new T.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: .02, decay: .3, sustain: .5, release: .5 } }).connect(body); I.slide.volume.value = -14;
    I.thud = new T.MembraneSynth({ pitchDecay: .03, octaves: 2, envelope: { attack: .001, decay: .2, sustain: 0, release: .05 } }).connect(I.out); I.thud.volume.value = -13;
    I.dirt = new T.NoiseSynth({ noise: { type: 'brown' }, envelope: { attack: .005, decay: .16, sustain: 0 } }).connect(I.out); I.dirt.volume.value = -19;
    I.beat = new T.Volume(0).connect(I.out);
    I.arp = new T.PolySynth(T.FMSynth, { harmonicity: 2, modulationIndex: 3, envelope: { attack: .003, decay: .7, sustain: 0, release: .4 }, modulationEnvelope: { attack: .001, decay: .1, sustain: 0, release: .1 } }).connect(new T.Filter(1800, 'lowpass').connect(I.beat)); I.arp.volume.value = -27;
    I.bass = new T.Synth({ oscillator: { type: 'triangle' }, envelope: { attack: .01, decay: .5, sustain: .1, release: .3 } }).connect(new T.Filter(500, 'lowpass').connect(I.beat)); I.bass.volume.value = -19;
    I.shake = new T.NoiseSynth({ envelope: { attack: .02, decay: .06, sustain: 0 } }).connect(new T.Filter(6000, 'highpass').connect(I.beat)); I.shake.volume.value = -38;
    T.Transport.bpm.value = 84; T.Transport.swing = .25; T.Transport.swingSubdivision = '8n';
    const C = [['D3', 'A3', 'F#4', 'A4'], ['B2', 'F#3', 'D4', 'F#4'], ['G2', 'D3', 'B3', 'D4'], ['A2', 'E3', 'C#4', 'E4']]; let bar = 0;
    loops = [
      new T.Sequence((t, k) => { if (k === 0) bar++; const c = C[(bar + 3) % 4]; if (k !== null) I.arp.triggerAttackRelease(c[k], '8n', t); }, [0, 2, 1, 3, 2, 1, 3, 2], '8n'),
      new T.Loop(t => I.bass.triggerAttackRelease(C[(bar + 3) % 4][0], '4n', t + .01), '2n'),
      new T.Sequence((t, v) => { if (v) I.shake.triggerAttackRelease('32n', t, v); }, [.4, 0, .8, 0, .4, 0, .8, .3], '8n')
    ];
  }
  const groove = () => { if (!ready) return; if (S.music) { loops.forEach(l => { if (l.state !== 'started') l.start(0); }); if (T.Transport.state !== 'started') T.Transport.start('+0.05'); } else T.Transport.pause(); };
  const start = () => ready ? Promise.resolve(true) : starting || (starting = load().then(async () => { T = window.Tone; await T.start(); build(); ready = true; groove(); return true; }).catch(e => { console.info('Sound is unavailable, so the app will run silently.', e && e.message); starting = null; return false; }));
  const hit = f => { if (ready && S.sfx) try { f(T.now()); } catch (e) { /* a busy voice is fine to skip */ } };
  const pluck = (fr, v = .7, at = 0, d = .5) => hit(t => I.pluck.triggerAttackRelease(fr, d, t + at, v));
  const slide = (a, b, sec = .6, v = .5) => hit(t => { I.slide.triggerAttack(a, t, v); I.slide.frequency.exponentialRampToValueAtTime(b, t + sec); I.slide.triggerRelease(t + sec + .05); });

  const synth = window.speechSynthesis; let voice = null;
  const choose = () => { const v = synth ? synth.getVoices().filter(x => /^en/i.test(x.lang)) : []; voice = v.find(x => /en[-_]IN/i.test(x.lang) && /natural|google/i.test(x.name)) || v.find(x => /natural|google|samantha/i.test(x.name)) || v[0] || null; };
  if (synth) { choose(); synth.addEventListener && synth.addEventListener('voiceschanged', choose); }
  const spoken = t => t.replace(/\*\*/g, '').replace(/,(?=\d{3})/g, '').replace(/·/g, ', ').replace(/…/g, ', and so on, ').replace(/√\(?√/g, ' the root of the root of ').replace(/√/g, ' the square root of ').replace(/(\d)²/g, '$1 squared').replace(/(\d) ?× ?(?=\d)/g, '$1 times ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/ − /g, ' minus ').replace(/=/g, ' equals ').replace(/≠/g, ' is not ').replace(/(\d)\/(\d)/g, '$1 over $2');
  function speak(text, force, onEnd) {
    if (!synth || S.mute || (!S.voice && !force)) { onEnd && onEnd(); return; }
    synth.cancel(); const u = new SpeechSynthesisUtterance(spoken(text)); if (voice) u.voice = voice; u.rate = .95; u.pitch = 1.15; u.volume = Math.min(1, S.vol + .2);
    if (ready) I.beat.volume.rampTo(-9, .2); u.onend = u.onerror = () => { if (ready) I.beat.volume.rampTo(0, .5); onEnd && onEnd(); }; synth.speak(u);
  }

  window.RCAudio = {
    S, start, speak, hush: () => synth && synth.cancel(), onChange: f => { subs.add(f); f(S); },
    set(k, v) { S[k] = v; if (k === 'vol') { S.mute = false; if (ready) { I.out.mute = false; I.out.volume.value = db(v); } } if (k === 'mute' && ready) I.out.mute = v; if ((k === 'voice' && !v || k === 'mute' && v) && synth) synth.cancel(); save(); if (k === 'music') groove(); },
    tap: i => pluck(scale(5 + (i || 0) % 6), .4, 0, .2), note: (i, v) => pluck(scale(i), v),
    /* a longer side is a longer string, so it sounds lower */
    side: s => pluck(scale(17 - Math.min(16, Math.round(s * 1.2))), .6),
    string: i => pluck(D3 * 2 * 2 ** (i / 2), .9, 0, 1.6),                          // 1, √2, 2: exactly half an octave apart
    slide, dig: k => { slide(scale(4 + k % 9), scale(6 + k % 9), .16, .3); hit(t => I.dirt.triggerAttackRelease(.08, t, .4)); },
    good(k) { const b = Math.min(k || 0, 7); [0, 2, 4, 5].forEach((j, i) => pluck(scale(5 + b + j), .75, i * .075)); },
    soft() { hit(t => { I.thud.triggerAttackRelease(88, .12, t, .7); I.thud.triggerAttackRelease(66, .14, t + .14, .6); }); },
    win() { [0, 2, 4, 5, 7, 9, 10].forEach((j, i) => pluck(scale(5 + j), .8, i * .09)); slide(scale(5), scale(15), .7, .35); },
    dirt: () => hit(t => I.dirt.triggerAttackRelease(.16, t, .8))
  };
})();
