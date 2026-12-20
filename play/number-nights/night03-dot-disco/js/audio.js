/* Dot Disco — sound. Tone.js instruments, a quiet house groove, and a spoken coach.
   Tone.js loads on the first tap. If it cannot load, the app works silently. */
(function () {
  'use strict';
  const KEY = 'nn-audio', SRC = 'https://cdn.jsdelivr.net/npm/tone@14.8.49/build/Tone.js';
  let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* storage blocked */ }
  const S = Object.assign({ music: true, sfx: true, voice: true, mute: false, vol: .7 }, saved);
  const subs = new Set(), PENTA = [0, 2, 4, 7, 9];
  let T = null, ready = false, starting = null, I = {}, loops = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } subs.forEach(f => f(S)); };
  const db = v => v < .01 ? -80 : 20 * Math.log10(v);
  const midi = m => 440 * 2 ** ((m - 69) / 12);
  const scale = i => midi(60 + 12 * Math.floor(i / 5) + PENTA[((i % 5) + 5) % 5]);   // pentatonic: every mix sounds good

  function load() {
    if (window.Tone) return Promise.resolve();
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = SRC; s.onload = ok; s.onerror = no; document.head.append(s); });
  }
  function build() {
    I.out = new T.Volume(db(S.vol)).toDestination(); I.out.mute = S.mute;
    const room = new T.Freeverb({ roomSize: .62, dampening: 3200, wet: .2 }).connect(I.out);
    I.kalimba = new T.PolySynth(T.FMSynth, { harmonicity: 3, modulationIndex: 8, envelope: { attack: .002, decay: .6, sustain: 0, release: .6 }, modulationEnvelope: { attack: .002, decay: .15, sustain: 0, release: .1 } }).connect(room); I.kalimba.volume.value = -12;
    I.marimba = new T.PolySynth(T.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: .001, decay: .2, sustain: 0, release: .15 } }).connect(room); I.marimba.volume.value = -14;
    I.rhodes = new T.PolySynth(T.FMSynth, { harmonicity: 1, modulationIndex: 2.6, envelope: { attack: .015, decay: 1, sustain: .15, release: 1 } }).connect(room); I.rhodes.volume.value = -20;
    I.wood = new T.MembraneSynth({ pitchDecay: .02, octaves: 2, envelope: { attack: .001, decay: .18, sustain: 0, release: .05 } }).connect(I.out); I.wood.volume.value = -14;
    I.beatBus = new T.Volume(0).connect(I.out);
    I.kick = new T.MembraneSynth({ pitchDecay: .04, octaves: 5, envelope: { attack: .001, decay: .3, sustain: 0, release: .1 } }).connect(I.beatBus); I.kick.volume.value = -25;
    I.hat = new T.NoiseSynth({ envelope: { attack: .001, decay: .045, sustain: 0 } }).connect(new T.Filter(8000, 'highpass').connect(I.beatBus)); I.hat.volume.value = -36;
    I.bass = new T.MonoSynth({ oscillator: { type: 'sine' }, envelope: { attack: .01, decay: .3, sustain: .3, release: .2 }, filterEnvelope: { attack: .01, decay: .2, sustain: .5, baseFrequency: 200, octaves: 1 } }).connect(I.beatBus); I.bass.volume.value = -24;
    I.pad = new T.PolySynth(T.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: .25, decay: .5, sustain: .4, release: 1.2 } }).connect(I.beatBus); I.pad.volume.value = -34;
    T.Transport.bpm.value = 104;
    const chords = [['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['C4', 'E4', 'G4', 'B4'], ['G3', 'B3', 'D4', 'E4']], roots = ['A1', 'F1', 'C2', 'G1']; let bar = 0;
    loops = [
      new T.Loop(t => I.kick.triggerAttackRelease('C1', '8n', t), '4n'),
      new T.Sequence((t, v) => { if (v) I.hat.triggerAttackRelease('32n', t, v); }, [0, 0, .7, 0, 0, 0, .7, .25], '16n'),
      new T.Loop(t => { I.pad.triggerAttackRelease(chords[bar % 4], '2n.', t); bar++; }, '1m'),
      new T.Sequence((t, v) => { if (v) I.bass.triggerAttackRelease(roots[(bar + 3) % 4], '16n', t, v); }, [0, 0, .8, 0, 0, .5, .8, 0], '8n')
    ];
  }
  function start() {
    if (ready) return Promise.resolve(true);
    return starting || (starting = load().then(async () => { T = window.Tone; await T.start(); build(); ready = true; groove(); return true; }).catch(e => { console.info('Sound is unavailable, so the app will run silently.', e && e.message); starting = null; return false; }));
  }
  function groove() { if (!ready) return; if (S.music) { loops.forEach(l => { if (l.state !== 'started') l.start(0); }); if (T.Transport.state !== 'started') T.Transport.start('+0.05'); } else T.Transport.pause(); }
  const play = (name, f, d, v, at) => { if (!ready || !S.sfx) return; try { const t = T.now() + (at || 0); Array.isArray(f) || name !== 'wood' ? I[name].triggerAttackRelease(f, d, t, v) : I.wood.triggerAttackRelease(f, d, t, v); } catch (e) { /* a busy voice is fine to skip */ } };

  /* ---------- voice ---------- */
  const synth = window.speechSynthesis; let voice = null;
  const choose = () => { const v = synth ? synth.getVoices().filter(x => /^en/i.test(x.lang)) : []; voice = v.find(x => /en[-_]IN/i.test(x.lang) && /natural|google/i.test(x.name)) || v.find(x => /natural|google|samantha/i.test(x.name)) || v[0] || null; };
  if (synth) { choose(); synth.addEventListener && synth.addEventListener('voiceschanged', choose); }
  const spoken = t => t.replace(/\*\*/g, '').replace(/·|…/g, ', ').replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/ − /g, ' minus ').replace(/=/g, ' equals ').replace(/≠/g, ' is not ').replace(/\? (times|equals)/g, 'what number $1').replace(/,(?=\d{3})/g, '');
  function speak(text, force, onEnd) {
    if (!synth || S.mute || (!S.voice && !force)) { onEnd && onEnd(); return; }
    synth.cancel(); const u = new SpeechSynthesisUtterance(spoken(text)); if (voice) u.voice = voice; u.rate = .95; u.pitch = 1.08; u.volume = Math.min(1, S.vol + .2);
    if (ready) I.beatBus.volume.rampTo(-9, .2);       // the music steps back while Nox talks
    u.onend = u.onerror = () => { if (ready) I.beatBus.volume.rampTo(0, .5); onEnd && onEnd(); }; synth.speak(u);
  }

  window.DDAudio = {
    S, start, speak, scale, hush: () => synth && synth.cancel(),
    onChange: f => { subs.add(f); f(S); },
    set(k, v) { S[k] = v; if (k === 'vol') { S.mute = false; if (ready) { I.out.mute = false; I.out.volume.value = db(v); } } if (k === 'mute' && ready) I.out.mute = v; if ((k === 'voice' && !v || k === 'mute' && v) && synth) synth.cancel(); save(); if (k === 'music') groove(); },
    tap: i => play('marimba', scale(5 + (i || 0) % 8), .1, .7),
    note: (i, v) => play('kalimba', scale(i), .3, v || .7),
    /* one tick per dancer: bright at the start of a group, a dull knock for a leftover */
    tick(i, accent) { if (accent < 0) play('wood', 70, .1, .8); else if (accent) { play('kalimba', scale(5 + Math.floor(i / 3) % 6), .3, .9); play('marimba', scale(0), .15, .8); } else play('marimba', scale(5), .06, .35); },
    stomp(n, fresh) { if (fresh) play('kalimba', scale(2 + n % 13), .2, .7); else play('wood', 90, .05, .3); },
    good(streak) { const b = Math.min(streak || 0, 8); [0, 2, 4].forEach((k, i) => play('kalimba', scale(5 + b + k), .4, .8, i * .08)); play('rhodes', [scale(0), scale(2), scale(4)], .8, .5, .05); },
    soft() { play('wood', 82, .12, .7); play('wood', 65, .14, .6, .13); },
    win() { [0, 1, 2, 3, 4, 5, 7].forEach((k, i) => play('kalimba', scale(5 + k), .4, .85, i * .09)); play('rhodes', [midi(57), midi(60), midi(64), midi(67)], 1.6, .6, .2); },
    pad(i) { play(i < 4 ? 'rhodes' : 'kalimba', i < 4 ? [scale(i), scale(i + 2), scale(i + 4)] : scale(i + 2), .5, .8); }
  };
})();
