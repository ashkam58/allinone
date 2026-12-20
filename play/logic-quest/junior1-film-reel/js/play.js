/* The film bench (put pictures on a strip) and the cinema (watch what you made).
   Every question type uses the same bench. The film itself is the feedback. */
(function () {
  const C = window.Content, L = window.Logic, A = window.Sound, U = window.UI;
  const { $, $$, h, sleep, anim, icon, friendImg, S, save, say, mood, screen, sayHTML, shotHTML, pills, alive, calm, stage } = U;
  const button = (id, ic, text, cls = '') => `<button class="btn ${cls}" data-${id}>${icon(ic)}<span>${text}</span></button>`;
  const slip = k => { S.slips[k] = (S.slips[k] || 0) + 1; save(); };

  /* ================= the cinema ================= */
  let cine = null; const close = () => { if (cine) cine.remove(); cine = null; };
  const crowd = m => $$('.aud img', cine).forEach((im, k) => { const f = im.dataset.f; im.src = `img/${f}-${m}.webp`; if (m === 'joy') anim(im, [{ transform: 'none' }, { transform: 'translateY(-34%) scale(1.04,.98)' }, { transform: 'none' }, { transform: 'translateY(-18%)' }, { transform: 'none' }], { duration: 900, delay: k * 90 }); if (m === 'no') anim(im, [{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], { duration: 600, delay: k * 70 }); });
  function burst(word, cls = '') { const b = $('.burst', cine); b.textContent = word; b.className = 'burst ' + cls; anim(b, [{ transform: 'translate(-50%,0) scale(.2) rotate(-24deg)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.25) rotate(4deg)', opacity: 1 }, { transform: 'translate(-50%,0) scale(1) rotate(-5deg)', opacity: 1 }], { duration: 420 }); }

  /* Plays strips in exactly the order given. o.bad stops the film at the join that makes no sense. Tap the screen to speed up. */
  async function show(strips, o = {}) {
    close(); const me = cine = h(`<div class="cine" role="dialog" aria-label="Your film"><div class="cscreen"><div class="cfilm"></div><i class="curt l"></i><i class="curt r"></i><b class="burst" aria-hidden="true"></b></div><p class="ccap words" aria-live="polite"></p><div class="cstrip" aria-hidden="true"></div><div class="aud" aria-hidden="true">${Object.keys(C.FRIENDS).map(f => `<img src="img/${f}-happy.webp" alt="" data-f="${f}">`).join('')}</div></div>`);
    stage.append(me); const scr = new U.Screen($('.cfilm', me)); let fast = false; me.onclick = e => { if (!e.target.closest('.w')) fast = true; };
    const here = () => cine === me && me.isConnected, pace = () => (fast ? .22 : 1) * (o.slow ? 2 : 1), wait = async (ms, until = () => true) => { for (let t = 0; here() && (t < ms * pace() || !(fast || until() || t > 7000)); t += 30) await sleep(30); };
    const read = async (f, ms) => { let done = !A.state.voice; $('.ccap', me).innerHTML = pills(C.text(f)); if (!done) A.speak(C.text(f), { end: () => { done = true; } }); await wait(ms, () => done); };
    for (let r = 0; r < strips.length && here(); r++) {
      const s = strips[r]; $('.cstrip', me).innerHTML = s.map(f => `<span class="mini">${shotHTML(f)}</span>`).join(''); scr.set(s[0]); await wait(r ? 250 : 120); me.classList.add('open'); A.whoosh(); await wait(650);
      for (let i = 0; i < s.length && here(); i++) {
        const bad = o.bad && o.bad.r === r && o.bad.i === i, ms = Math.max(120, 850 * pace()); $$('.mini', me).forEach((m, k) => { m.classList.toggle('now', k === i); m.classList.toggle('was', k < i); });
        $('.burst', me).className = 'burst'; $('.burst', me).textContent = ''; if (i) { scr.to(s[i], ms); await wait(420); } if (!here()) return; A.frame(L.moment(s[i]) || 0);
        if (bad) { $$('.mini', me)[i].classList.add('huh'); burst('HUH?', 'huh'); crowd('no'); A.oops(); await read(s[i], 1900); return; }
        const fx = C.at(s[i]).fx; if (fx && (i || !o.quietStart)) burst(fx); await read(s[i], i ? 1150 : 1350);
      }
      if (r < strips.length - 1) { me.classList.remove('open'); await wait(650); }
    }
    if (here() && o.ok) { burst('THE END', 'end'); crowd('joy'); U.confetti(110); A.win(); await wait(1300); }
  }

  /* ================= the bench ================= */
  function bench(q, o = {}) {
    const el = screen(`${sayHTML}<div class="bench"><div class="strips">${q.strips.map((s, r) => `<div class="strip ${q.dir === -1 ? 'rev' : ''}" role="group" aria-label="Film strip${q.strips.length > 1 ? ' ' + (r + 1) : ''}">${s.map((_, i) => `<div class="slot" data-r="${r}" data-i="${i}"><i>${q.dir === -1 ? s.length - i : i + 1}</i></div>`).join('')}<span class="way" aria-hidden="true">${icon('next')}</span></div>`).join('')}</div>${q.pre ? '' : '<div class="tray" role="group" aria-label="Loose pictures"></div>'}</div><div class="bar"></div>`, 'qbench');
    const box = $('.bench', el), tray = $('.tray', el), slot = (r, i) => $(`.slot[data-r="${r}"][data-i="${i}"]`, el), frames = {}, pos = {}, locked = new Set(q.strips.flat().filter(Boolean)), api = { el, busy: false, o };
    const all = [...q.tray, ...locked]; all.forEach(f => { frames[f] = h(`<button class="frame ${locked.has(f) ? 'lock' : ''}" data-f="${f}">${shotHTML(f)}<span class="badge" aria-hidden="true">?</span></button>`); pos[f] = null; });
    q.strips.forEach((s, r) => s.forEach((f, i) => { if (f) pos[f] = [r, i]; })); if (q.pre) q.pre.forEach((s, r) => s.forEach((f, i) => { pos[f] = [r, i]; }));
    const who = (r, i) => all.find(f => pos[f] && pos[f][0] === r && pos[f][1] === i), strips = () => q.strips.map((s, r) => s.map((_, i) => who(r, i) || null)), full = () => strips().every(s => s.every(Boolean));
    let sel = null, touched = false;

    function paint(move = true) { // move real elements, then slide them from where they were
      const was = move && !calm ? Object.fromEntries(all.map(f => [f, frames[f].getBoundingClientRect()])) : null;
      all.forEach(f => { const p = pos[f], home = p ? slot(...p) : tray; if (frames[f].parentElement !== home) home.append(frames[f]); frames[f].setAttribute('aria-label', C.text(f) + (p ? `, box ${q.dir === -1 ? q.strips[p[0]].length - p[1] : p[1] + 1}` : ', not used yet')); frames[f].classList.toggle('sel', f === sel); });
      if (tray) q.tray.filter(f => !pos[f]).forEach(f => tray.append(frames[f]));
      if (was) all.forEach(f => { const a = was[f], b = frames[f].getBoundingClientRect(); if (a.width && (Math.abs(a.left - b.left) > 2 || Math.abs(a.top - b.top) > 2)) frames[f].animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: 300, easing: 'cubic-bezier(.3,1.3,.5,1)' }); });
    }
    function put(f, r, i, sure) {
      const g = who(r, i); if (g === f || (g && locked.has(g))) { paint(); return false; } if (!sure && o.guard && !o.guard(f, r, i)) { paint(); return false; }
      const old = pos[f]; if (g) pos[g] = old; pos[f] = [r, i]; clear(); paint(); A.tap(i + r * 2); anim(slot(r, i), [{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'none' }], { duration: 260 }); o.change && o.change(api); return true;
    }
    const lift = f => { if (!pos[f] || !tray) return paint(); pos[f] = null; clear(); paint(); A.pop(); o.change && o.change(api); };
    const clear = () => $$('.good,.huh,.glowing', el).forEach(x => x.classList.remove('good', 'huh', 'glowing'));
    function tap(f) {
      if (q.pre) { if (!sel) { sel = f; A.tap(2); } else if (sel === f) { sel = null; A.click(); } else { const a = sel; sel = null; put(a, ...pos[f]); } paint(); return; }
      if (pos[f]) { lift(f); return; } const holes = q.strips.flatMap((s, r) => s.map((_, i) => [r, i])).filter(([r, i]) => !who(r, i)), aim = o.aim ? o.aim() : holes[0] || (all.length - locked.size > 0 && q.strips.flat().filter(x => !x).length === 1 ? q.strips.flatMap((s, r) => s.map((x, i) => x ? null : [r, i])).find(Boolean) : null);
      if (aim) put(f, ...aim); else { A.oops(); anim($('.strips', el), [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 260 }); say('The strip is full. Tap a picture to take it out.', 'think'); }
    }

    /* dragging: works with a mouse, a finger or a pen */
    let d = null, swallow = false; const over = e => { const at = document.elementsFromPoint(e.clientX, e.clientY).filter(x => el.contains(x) && !(d && d.b.contains(x))); return at.map(x => x.closest('.slot')).find(Boolean) || at.map(x => x.closest('.tray')).find(Boolean); };
    el.addEventListener('pointerdown', e => { const b = e.target.closest('.frame:not(.lock)'); touched = true; if (!b || api.busy || o.locked) return; swallow = false; d = { b, x: e.clientX, y: e.clientY, id: e.pointerId, go: false }; });
    el.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const x = e.clientX - d.x, y = e.clientY - d.y; if (!d.go) { if (Math.hypot(x, y) < 8) return; d.go = true; sel = null; d.b.setPointerCapture(d.id); d.b.classList.add('drag'); A.pop(); } d.b.style.transform = `translate(${x}px,${y}px) scale(1.1) rotate(2deg)`; const u = over(e); $$('.slot', el).forEach(s => s.classList.toggle('over', s === u)); });
    const end = e => { if (!d || e.pointerId !== d.id) return; const { b, go } = d, u = go && e.type === 'pointerup' ? over(e) : null; if (go) { swallow = true; const f = b.dataset.f, from = b.getBoundingClientRect(); b.classList.remove('drag'); b.style.transform = ''; $$('.slot', el).forEach(s => s.classList.remove('over')); d = null; if (u && u.matches('.slot')) put(f, +u.dataset.r, +u.dataset.i); else if (u && u.matches('.tray')) lift(f); else paint(); const now = b.getBoundingClientRect(); b.getAnimations().forEach(a => a.cancel()); anim(b, [{ transform: `translate(${from.left - now.left}px,${from.top - now.top}px) scale(1.1)` }, { transform: 'none' }], { duration: 240 }); setTimeout(() => { swallow = false; }, 60); } d = null; };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { const b = e.target.closest('.frame:not(.lock)'); if (!b || swallow || api.busy || o.locked) return; tap(b.dataset.f); });
    el.addEventListener('keydown', e => { const b = e.target.closest('.frame:not(.lock)'), k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; touched = true; if (!b || !k || !pos[b.dataset.f] || api.busy || o.locked) return; const [r, i] = pos[b.dataset.f]; if (i + k >= 0 && i + k < q.strips[r].length) { e.preventDefault(); put(b.dataset.f, r, i + k); b.focus(); } });

    /* the biggest pictures that still fit without scrolling */
    function fit() {
      const W = box.clientWidth, H = box.clientHeight, n = Math.max(...q.strips.map(s => s.length)), two = q.strips.length > 1, m = tray ? q.tray.length : 0; if (!W || !H) return; let best = { f: 0 };
      for (const side of two ? [true, false] : [false]) for (const c of n === 5 ? [5, 3] : [n]) for (let f = 220; f > 40; f -= 2) {
        const sw = c * (f + 10) + 12, sh = Math.ceil(n / c) * (f + 10) + 46, per = Math.max(1, Math.floor((W - 10) / (f + 10))), th = m ? Math.ceil(m / per) * (f + 10) + 16 : 0, w = side ? sw * 2 + 16 : sw, hh = (two && !side ? sh * 2 + 12 : sh) + (m ? th + 12 : 0);
        if (w <= W && hh <= H) { if (f > best.f * (c < n ? 1.3 : 1)) best = { f, c, side, per: Math.min(per, m) }; break; }
      }
      box.style.setProperty('--f', Math.max(44, best.f) + 'px'); box.style.setProperty('--c', best.c || n); box.style.setProperty('--per', best.per || m); box.classList.toggle('side', !!best.side);
    }
    const ro = new ResizeObserver(() => el.isConnected ? fit() : ro.disconnect()); ro.observe(box);

    /* a helping hand shows the move with a blank picture: no words needed, and no answer given away */
    async function hand() {
      if (touched || !el.isConnected || api.busy) return; const a = q.pre ? slot(0, 1) : $('.tray .frame:last-child', el), b = q.pre ? slot(0, 2) : $$('.slot', el).find(s => !$('.frame', s)); if (!a || !b) return;
      if (calm) { [a, b].forEach(x => x.classList.add('glowing')); await sleep(1600); clear(); return; }
      const p = a.getBoundingClientRect(), z = b.getBoundingClientRect(), g = h(`<span class="flyer ghosthand" style="left:${p.left}px;top:${p.top}px;width:${p.width}px;height:${p.height}px">${icon('hand')}</span>`); document.body.append(g);
      const to = `translate(${z.left - p.left}px,${z.top - p.top}px)`; g.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { transform: 'scale(.94)', offset: .24 }, { transform: to, offset: .8 }, { transform: to, opacity: 1, offset: .9 }, { transform: to, opacity: 0 }], { duration: 2200, easing: 'ease-in-out', fill: 'both' }).onfinish = () => g.remove();
    }
    if (!o.locked && !o.noHand) (async () => { const isNew = !S.seen[q.type]; S.seen[q.type] = true; save(); for (const ms of [isNew ? 1300 : 9000, 7000, 9000]) { await sleep(ms); if (!el.isConnected || touched) return; hand(); } })();

    Object.assign(api, { strips, full, put, who, slot, frames, clear, paint, pos, mark(j, stray) {
      clear(); const s = strips(); s.forEach((row, r) => row.forEach((f, i) => { if (r < j.r || (r === j.r && i < j.i)) frames[f].classList.add('good'); })); (stray ? [stray] : [j.a, j.b]).forEach(f => { frames[f].classList.remove('good'); frames[f].classList.add('huh'); anim(frames[f], [{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], { duration: 420 }); });
    }, glow(list) { clear(); list.forEach(x => x.classList.add('glowing')); } });
    paint(false); fit(); U.late(el); say(o.say || q.say); return api;
  }

  /* ================= ask a question: hints, tries, film ================= */
  const told = (q, strips) => strips.map(s => { const st = L.story(s[0] || 'x0'); return s.every(f => f && L.story(f) === st) ? `${C.title(s[0])}: ${s.map(f => L.moment(f) + 1).join('→')}` : s.map(f => f ? `${L.story(f)} ${L.moment(f) + 1}` : '–').join('→'); }).join(' | ');
  const oddOne = s => { const n = {}; s.forEach(f => { n[L.story(f)] = (n[L.story(f)] || 0) + 1; }); return s.slice().sort((a, b) => n[L.story(a)] - n[L.story(b)])[0]; };
  function nudge(q, j, stray) {
    if (stray) return `Hmm! “${C.text(stray)}” That is from another film.`;
    if (j.kind === 'dir') return q.dir === -1 ? 'That film runs forwards! Put the end in the first box.' : 'That film is back to front! What happened first?';
    return q.dir === -1 ? 'Look at these two. This film runs backwards, so the later one goes first.' : `Look at these two. Which one has to come first?`;
  }
  function target(q, cur) { // the answer, with strips matched to what the child has started
    const s = L.solutions(q)[0]; if (s.length < 2 || q.strips.some(r => r[0])) return s; const near = a => a.reduce((n, row, r) => n + row.reduce((m, f, i) => m + (cur[r][i] === f ? 3 : cur[r][i] && L.story(cur[r][i]) === L.story(f) ? 1 : 0), 0), 0), b = [s[1], s[0]]; return near(b) > near(s) ? b : s;
  }
  const order = (q, want) => want.flatMap((s, r) => [0, s.length - 1, ...s.map((_, i) => i).slice(1, -1)].map(i => [r, i])); // first, last, then the middle
  function think(q, want, r, i) {
    const n = want[r].length; if (q.dir === -1) return i === 0 ? 'The film runs backwards. What is the very end?' : i === n - 1 ? 'What is the very start of the story?' : `What happened before “${C.text(want[r][i - 1])}”`;
    return i === 0 ? (q.strips.length > 1 ? 'Look for the start of a film.' : 'What has to happen first?') : i === n - 1 ? 'How does this film end?' : `What happened after “${C.text(want[r][i - 1])}”`;
  }
  const why = (q, want, r, i) => { const f = want[r][i], y = C.at(f).y; return `${C.text(f)} ${(q.dir === -1 ? i < want[r].length - 1 : i > 0) && y ? y : 'That is the start.'}`; };

  function ask(q, t) {
    return new Promise(res => {
      const R = { tries: 0, hints: 0, shown: false, slips: [], given: '', strips: null }; let key = '', level = 0;
      const b = bench(q, { change: () => ready() }), bar = $('.bar', b.el); bar.innerHTML = button('hint', 'bulb', 'Hint', 'soft') + button('play', 'next', 'Play film', 'main big');
      const ready = () => { const p = $('[data-play]', bar); p.disabled = !b.full(); p.classList.toggle('pulse', b.full() && !q.pre); }; ready();
      const finish = async strips => { b.busy = true; R.strips = strips; R.given = told(q, strips); await show(strips, { ok: true }); if (alive(t)) res(R); };
      $('[data-play]', bar).onclick = async () => {
        if (b.busy || !b.full()) return; const strips = b.strips(), j = L.judge(q, strips); R.tries++; R.given = told(q, strips); if (j.ok) { finish(strips); return; }
        b.busy = true; const stray = j.kind === 'stray' || j.kind === 'mix' ? oddOne(strips[j.r]) : null; slip(j.kind); R.slips.push(R.given); await show(strips, { bad: j }); if (!alive(t)) return; close(); b.busy = false; b.mark(j, stray); say(nudge(q, j, stray), 'think');
      };
      $('[data-hint]', bar).onclick = () => {
        if (b.busy) return; const cur = b.strips(), want = target(q, cur), miss = order(q, want).find(([r, i]) => cur[r][i] !== want[r][i]); A.tap(5); if (!miss) { say('It looks ready. Press Play film!', 'joy'); return; }
        const [r, i] = miss, f = want[r][i], k = r + ',' + i; if (k !== key) { key = k; level = 0; } level++; R.hints++;
        if (level === 1) { b.glow([b.slot(r, i)]); say(think(q, want, r, i), 'think'); }
        else if (level === 2) { const other = q.pre ? cur[r][i] : q.tray.filter(x => x !== f && !(b.pos[x] && want[b.pos[x][0]][b.pos[x][1]] === x)).sort((x, y) => (L.story(y) === L.story(f)) - (L.story(x) === L.story(f)))[0]; b.glow([b.frames[f], ...(other ? [b.frames[other]] : [])]); say(q.pre ? 'These two need to swap.' : other ? 'It is one of these two.' : 'This is the one!', 'think'); }
        else { b.put(f, r, i, true); say(why(q, want, r, i)); key = ''; }
        if (R.hints >= 3 && !$('[data-watch]', bar)) { bar.insertAdjacentHTML('afterbegin', button('watch', 'film', 'Show me', 'ghost')); $('[data-watch]', bar).onclick = watch; }
      };
      async function watch() { // places every picture, one at a time, and says why
        if (b.busy) return; b.busy = true; R.shown = true; bar.style.visibility = 'hidden'; const want = target(q, b.strips());
        for (const [r, i] of order(q, want)) { if (b.strips()[r][i] === want[r][i]) continue; b.glow([b.slot(r, i)]); let said = false; say(why(q, want, r, i)).then(() => { said = true; }); await sleep(calm ? 60 : 700); if (!alive(t)) return; b.put(want[r][i], r, i, true); for (let n = 0; n < 60 && !said; n++) await sleep(100); if (!alive(t)) return; }
        finish(want);
      }
    });
  }

  window.Play = { ask, bench, show, close, button };
})();
