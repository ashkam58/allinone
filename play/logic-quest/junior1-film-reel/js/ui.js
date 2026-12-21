/* Shared UI: saved state, Glim the coach, word pills, story pictures that can move, confetti. */
(function () {
  const C = window.Content, L = window.Logic, A = window.Sound;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = html => { const t = document.createElement('div'); t.innerHTML = html.trim(); return t.firstElementChild; }; // not <template>: there, loaded pictures would start again and flash blank
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const anim = (el, keys, o) => el && !calm && el.animate ? el.animate(keys, { duration: 450, easing: 'cubic-bezier(.3,1.5,.5,1)', ...o }) : null;
  const img = (n, cls = '') => `<img src="img/${n}.webp" alt="" class="${cls}" draggable="false" decoding="sync">`;
  const friendImg = (f, mood = 'happy') => img(f + '-' + mood);

  const I = {
    film: '<path d="M3 5h18v14H3z" fill="currentColor"/><path d="M5 7h2v2H5zM5 11h2v2H5zM5 15h2v2H5zM17 7h2v2h-2zM17 11h2v2h-2zM17 15h2v2h-2z" fill="#fff"/><path d="M9 7.500h6v9H9z" fill="#fff"/>',
    again: '<path d="M19 12a7 7 0 1 1-2.200-5.100" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><path d="M20 2.500v6h-6z" fill="currentColor"/>',
    slow: '<path d="M4 6v12l7-6zM13 6v12l7-6z" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/>',
    hand: '<path d="M9 11V4.500a1.700 1.700 0 0 1 3.400 0V10l5.400 1.200c1.200.3 2 1.300 1.900 2.500l-.5 4.800c-.2 1.700-1.600 3-3.400 3h-4c-1 0-2-.5-2.600-1.300L4.700 14.500c-.9-1.300.8-2.900 2.100-1.900z" fill="#fff" stroke="#2a1f4f" stroke-width="1.600" stroke-linejoin="round"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    map: '<path d="M12 21s7-6.4 7-11.5A7 7 0 0 0 5 9.500C5 14.600 12 21 12 21z" fill="currentColor"/><circle cx="12" cy="9.500" r="2.800" fill="#fff"/>',
    bulb: '<path d="M12 2.500a7 7 0 0 0-4 12.700V18h8v-2.800a7 7 0 0 0-4-12.700z" fill="currentColor"/><path d="M9 20.500h6" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>',
    undo: '<path d="M8 5 4 9l4 4M4.500 9H14a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
    next: '<path d="M8 4.500 17 12l-9 7.500z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    star: '<path d="m12 2.500 2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.300l-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.900z" fill="currentColor"/>',
    close: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    x: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="4.200" stroke-linecap="round"/>',
    v: '<path d="m4.500 12.500 5 5.500L19.500 6.500" fill="none" stroke="currentColor" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round"/>',
    gift: '<path d="M4 11h16v9H4zM3 7h18v4H3z" fill="currentColor"/><path d="M12 7v13M12 7S8 7 8 4.500 12 4 12 7s0-5 4-2.500S12 7 12 7z" fill="none" stroke="#fff" stroke-width="1.800"/>'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- pictures: the cast and stories load before play starts, and stay in memory ---------- */
  const art = (() => {
    const glim = ['happy', 'talk', 'closed', 'joy', 'think', 'no'].map(m => 'glim-' + m), friends = ['happy', 'joy', 'no'].flatMap(m => Object.keys(C.FRIENDS).map(f => f + '-' + m));
    const stories = Object.keys(C.STORIES).flatMap(s => [0, 1, 2, 3, 4].flatMap(k => C.spec(s + k).parts.map(p => p.img))), map = ['popcorn', 'clapper', 'projector', 'ticket', 'reel', 'glasses', 'camera', 'grumble-grumpy', 'grumble-sad', 'grumble-joy'];
    const names = [...new Set([...glim, ...C.BGS.map(b => 'bg-' + b), ...stories, ...friends, ...map, ...C.THINGS])], kept = [], subs = new Set(); let got = 0;
    const load = (n, again) => new Promise(r => { const i = new Image(); kept.push(i); i.decoding = 'sync'; i.onload = r; i.onerror = () => again ? r() : setTimeout(() => load(n, true).then(r), 600); i.src = `img/${n}.webp`; });
    const all = Promise.all(names.map(n => load(n).then(() => { got++; subs.forEach(f => f(got / names.length)); })));
    return { names, done: () => got >= names.length, ready: f => { subs.add(f); f(got / names.length); return Promise.race([all, sleep(12000)]).then(() => subs.delete(f)); } };
  })();
  const late = el => $$('img', el).forEach(i => { if (i.complete && i.naturalWidth) return; i.classList.add('late'); i.onload = i.onerror = () => i.classList.remove('late'); }); // soft placeholder, never a blank

  /* ---------- saved progress ---------- */
  const KEY = 'lq-junior1', fresh = () => ({ name: '', stars: 0, done: {}, pos: {}, best: {}, log: [], review: [], slips: {}, words: {}, seed: 1, timeMs: 0, streak: 0, days: { n: 0, last: '', shield: 1 }, seen: {}, seenIntro: false });
  let S = fresh(); try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  const reset = () => { Object.assign(S, fresh()); save(); };
  (function days() {
    const d = k => { const x = new Date(); x.setDate(x.getDate() - k); return x.toLocaleDateString('en-CA'); }, t = S.days;
    if (t.last === d(0)) return; if (t.last === d(1)) t.n++; else if (t.last === d(2) && t.shield > 0) { t.shield--; t.n++; } else t.n = 1; t.last = d(0); save();
  })();
  setInterval(() => { if (!document.hidden) { S.timeMs += 5000; save(); } }, 5000);

  /* ---------- screens: a run token stops old screens from acting after you leave them ---------- */
  const stage = $('#stage'); let run = 0;
  const alive = t => t === run, newRun = () => { A.hush(); clearInterval(coach.timer); return ++run; };
  function screen(html, cls = '') { stage.className = 'stage ' + cls; stage.innerHTML = ''; const el = h(`<div class="screen ${cls}">${html}</div>`); stage.append(el); late(el); stage.scrollTop = 0; window.scrollTo(0, 0); anim(el, [{ opacity: 0, transform: 'translateY(-14px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); return el; }
  const scene = (bg, soft) => { document.body.dataset.bg = bg; document.body.classList.toggle('soft', !!soft); };
  const progress = f => { const b = $('#bar'); b.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; b.parentElement.setAttribute('aria-valuenow', Math.round(f * 100)); };
  const stars = n => { if (n) { S.stars += n; save(); anim($('#stars'), [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }]); } $('#starN').textContent = S.stars; };

  /* ---------- Glim, the coach ---------- */
  const sayHTML = '<section class="say"><button class="glim" aria-label="Glim, your guide">' + img('glim-happy') + '</button><div class="bubble" aria-live="polite"><p class="words"></p><button class="round small" data-replay aria-label="Hear it again" title="Hear it again">' + icon('sound') + '</button></div></section>';
  const coach = { mood: 'happy', timer: 0, text: '' };
  const face = m => $$('.glim img').forEach(i => { i.src = `img/glim-${m}.webp`; });
  function mood(m) { coach.mood = m; face(m); const g = $('.glim img'); if (m === 'joy') anim(g, [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-7deg) scale(1.06,.96)' }, { transform: 'translateY(0) rotate(7deg) scale(.96,1.05)' }, { transform: 'none' }], { duration: 620 }); if (m === 'no') anim(g, [{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }]); }
  function talk(text, o = {}) {
    clearInterval(coach.timer); let open = false; const box = o.box; if (box) $$('.on', box).forEach(x => x.classList.remove('on'));
    coach.timer = setInterval(() => { open = !open; face(open ? 'talk' : 'closed'); }, 150);
    const spans = box ? $$('[data-at]', box) : [];
    return new Promise(res => A.speak(text, { rate: o.rate, force: o.force, word: at => { let cur = null; spans.forEach(s => { s.classList.remove('on'); if (+s.dataset.at <= at) cur = s; }); if (cur) cur.classList.add('on'); }, end: () => { clearInterval(coach.timer); spans.forEach(s => s.classList.remove('on')); face(coach.mood); res(); } }));
  }
  const pills = text => { let at = 0; return text.split(' ').map(w => { const s = `<span class="w" data-at="${at}">${esc(w)}</span>`; at += w.length + 1; return s; }).join(' '); };
  function say(text, m = 'happy', o = {}) {
    const box = $('.say .words'); if (!box) return Promise.resolve(); coach.text = text; box.innerHTML = pills(text); anim(box, [{ opacity: .2 }, { opacity: 1 }], { duration: 300 }); mood(m);
    const b = $('.say .bubble'); b.classList.toggle('kind', m === 'no' || m === 'think'); b.classList.toggle('yay', m === 'joy'); anim(b, [{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 260 });
    return o.quiet ? Promise.resolve() : talk(text, { box });
  }
  document.addEventListener('click', e => {
    const w = e.target.closest('.words .w'); if (w) { A.tap(+w.dataset.at % 6); w.classList.add('on'); A.speak(w.textContent.replace(/[^\w' -]/g, ''), { rate: .8, force: true, end: () => w.classList.remove('on') }); clearInterval(coach.timer); face(coach.mood); return; }
    if (e.target.closest('[data-replay]')) { A.click(); talk(coach.text, { box: $('.say .words'), force: true }); return; /* a tap on the speaker talks even when the voice is off */ }
    if (e.target.closest('.glim')) { A.whoosh(); mood('joy'); setTimeout(() => mood('happy'), 900); }
  });

  /* ---------- story pictures. One picture = a backdrop plus a few parts placed in a square. ---------- */
  const place = p => `left:${p.x - p.w / 2}%;bottom:${p.b}%;width:${p.w}%;transform:rotate(${p.r || 0}deg)`;
  const partHTML = p => `<span class="pt" data-k="${p.k}" style="${place(p)}">${img(p.img)}</span>`;
  const shotHTML = f => { const s = C.spec(f); return `<span class="shot">${img('bg-' + s.bg, 'sbg')}<span class="sq">${s.parts.map(partHTML).join('')}</span></span>`; };

  /* The big screen. to() moves every part from where it is to where the next picture needs it,
     so any order of pictures plays as a cartoon, even a silly one. */
  class Screen {
    constructor(el) { this.el = el; this.rate = 1; el.innerHTML = '<span class="shot"><span class="sbgs"></span><span class="sq"></span></span>'; this.sq = $('.sq', el); this.bgs = $('.sbgs', el); }
    set(f) { const s = this.s = C.spec(f); this.bgs.innerHTML = img('bg-' + s.bg, 'sbg'); this.sq.innerHTML = s.parts.map(partHTML).join(''); }
    to(f, ms = 850) {
      const a = this.s, b = this.s = C.spec(f), soft = 'cubic-bezier(.45,.05,.3,1)'; if (calm) { this.set(f); return; }
      if (a.bg !== b.bg) { const n = h(img('bg-' + b.bg, 'sbg')), old = $$('img', this.bgs); this.bgs.append(n); n.animate([{ opacity: 0, transform: 'scale(1.12)' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: soft }).onfinish = () => old.forEach(o => o.remove()); }
      const els = new Map($$('.pt', this.sq).filter(e => !e.dataset.bye).map(e => [e.dataset.k, e]));
      b.parts.forEach(p => {
        const el = els.get(p.k), o = a.parts.find(q => q.k === p.k); els.delete(p.k);
        if (!el) { // comes in from a side, from the middle, or pops up
          const n = h(partHTML(p)), far = { l: 'translate(-190%,0)', r: 'translate(190%,0)', t: 'translate(0,-190%)', b: 'translate(0,120%) scale(.7)', c: 'translate(-40%,60%) scale(.15)' }[p.from] || 'scale(.1)', turn = `rotate(${p.r || 0}deg)`; this.sq.append(n);
          n.animate([{ transform: far + ' ' + turn, opacity: p.from === 'c' ? 0 : 1 }, { transform: turn, opacity: 1 }], { duration: ms, delay: ms * .12, easing: p.from === 'b' || p.from === 'c' ? 'cubic-bezier(.3,1.4,.5,1)' : soft, fill: 'backwards' }); return;
        }
        el.setAttribute('style', place(p)); el.animate([{ left: o.x - o.w / 2 + '%', bottom: o.b + '%', width: o.w + '%', transform: `rotate(${o.r || 0}deg)` }, { left: p.x - p.w / 2 + '%', bottom: p.b + '%', width: p.w + '%', transform: `rotate(${p.r || 0}deg)` }], { duration: ms, easing: soft });
        if (o.img !== p.img) { // squash, swap, stretch
          const im = $('img', el); im.animate([{ transform: 'none' }, { transform: 'scale(1.2,.66)', offset: .34 }, { transform: 'scale(.84,1.2)', offset: .6 }, { transform: 'scale(1.06,.95)', offset: .8 }, { transform: 'none' }], { duration: ms, easing: 'ease-in-out' }); setTimeout(() => { im.src = `img/${p.img}.webp`; }, ms * .36);
        } else if (p.k === 'main') $('img', el).animate([{ transform: 'none' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], { duration: ms });
      });
      els.forEach((el, k) => { const p = a.parts.find(q => q.k === k), out = { l: 'translate(-190%,0)', r: 'translate(190%,0)', t: 'translate(0,-190%)' }[p.from] || 'scale(.1)'; el.dataset.bye = 1; el.animate([{ opacity: 1 }, { transform: out, opacity: p.from === 'c' || p.from === 'b' ? 0 : 1 }], { duration: ms * .7, easing: 'ease-in', fill: 'forwards' }).onfinish = () => el.remove(); });
    }
  }

  /* ---------- star confetti ---------- */
  const cv = $('#confetti'), cx = cv.getContext('2d'); let bits = [], raf = 0;
  const sweep = () => { bits = []; };
  function confetti(n = 90, x = innerWidth / 2, y = innerHeight * .4) {
    if (calm) return; cv.width = innerWidth; cv.height = innerHeight; const col = ['#FFD23F', '#FF6FA8', '#5BC8FF', '#6BE59B', '#FFF3C4', '#B08CFF'];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 4 + Math.random() * 9; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, r: 4 + Math.random() * 7, a: Math.random() * 6, s: (Math.random() - .5) * .3, c: col[i % 6], l: 90 + Math.random() * 40, star: i % 2 }); }
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step() {
    cx.clearRect(0, 0, cv.width, cv.height); bits = bits.filter(b => b.l-- > 0 && b.y < cv.height + 20);
    bits.forEach(b => { b.vy += .22; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.a += b.s; cx.save(); cx.globalAlpha = Math.min(1, b.l / 30); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.beginPath(); if (b.star) for (let i = 0; i < 10; i++) { const r = i % 2 ? b.r * .45 : b.r, t = i * .628; cx[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } else cx.arc(0, 0, b.r * .6, 0, 6.3); cx.fill(); cx.restore(); });
    raf = bits.length ? requestAnimationFrame(step) : (cx.clearRect(0, 0, cv.width, cv.height), 0);
  }

  window.UI = { art, late, $, $$, h, esc, sleep, anim, img, friendImg, icon, S, save, reset, alive, newRun, screen, scene, progress, stars, sayHTML, say, talk, mood, coach, pills, shotHTML, Screen, confetti, sweep, calm, stage };
})();
