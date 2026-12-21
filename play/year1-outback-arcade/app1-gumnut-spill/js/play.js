/* The question screens. MECH has one hands-on model per question type. ask() adds the parts they share:
   Pip's words, hints (nudge, then show, then do it together), checking, friendly feedback and the result card. */
(function () {
  const C = window.Content, A = window.Sound, U = window.UI, { T, O, to } = C;
  const { $, $$, h, esc, sleep, anim, bump, img, icon, button, S, save, screen, sayHTML, say, mood, Tray, Wall, scatter, frameHTML, draggable, flyTo, sfx, onSize } = U;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), toCard = (t, o) => `<span class="tocard"><b class="tc">${t}</b> ${t === 1 ? 'ten' : 'tens'}<b class="oc">${o}</b> ${o === 1 ? 'one' : 'ones'}</span>`;

  /* ---------- number pad: shared by every "how many" question ---------- */
  function numpad(x) {
    x.side.insertAdjacentHTML('beforeend', `<div class="padbox"><output class="ans" aria-label="Your answer">?</output><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'back', 0].map(k => k === 'back' ? `<button class="key del" data-k="back" aria-label="Rub out">${icon('back')}</button>` : `<button class="key" data-k="${k}">${k}</button>`).join('')}</div></div>`);
    let v = ''; const out = $('.ans', x.side), show = () => { out.textContent = v || '?'; out.classList.toggle('has', !!v); x.ready(v !== ''); };
    const press = k => { if (x.locked) return; if (k === 'back') { v = v.slice(0, -1); A.off(); } else if (v.length < 3) { v = v === '0' ? String(k) : v + k; A.tap(+k); } show(); bump(out, 1.1); };
    $('.pad', x.side).onclick = e => { const b = e.target.closest('.key'); if (b) press(b.dataset.k); };
    x.keys = e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('back'); else return false; return true; };
    return { get: () => v === '' ? null : +v, set: n => { v = String(n); show(); bump(out, 1.2); }, clear: () => { v = ''; show(); }, out };
  }
  const aidTray = (x, aid) => { x.board.innerHTML = ''; return new Tray(x.board, { t: aid.t, o: aid.o }); };
  const stripHTML = list => `<div class="strip">${list.map(n => `<b class="${n === '?' ? 'q' : ''}">${n}</b>`).join('')}</div>`;

  /* ---------- what the board can show ---------- */
  const VIS = {
    num: (x, v) => { x.board.innerHTML = `<div class="huge">${v.n}</div>`; }, frame: (x, v) => { x.board.innerHTML = frameHTML(v.n); },
    strip: (x, v) => { x.board.innerHTML = stripHTML(v.list); }, cards: (x, v) => { x.board.innerHTML = `<div class="strip words2">${v.list.map(s => `<b>${esc(s)}</b>`).join('')}</div>`; },
    tray: (x, v) => { let left = v.pop || 0; const tr = new Tray(x.board, { t: v.t, o: v.o, onPod: left ? () => { if (x.locked || left < 1) return; left--; tr.burst(); if (!left) { tr.o.onPod = null; setTimeout(() => x.live() && tr.draw(), 500); } } : null }); x.tray = tr; },
    two: (x, v) => { x.board.classList.add('duo'); x.board.innerHTML = '<div class="half"></div><b class="plus">+</b><div class="half"></div>'; const [a, b] = $$('.half', x.board); new Tray(a, { t: v.a[0], o: v.a[1] }); new Tray(b, { t: v.b[0], o: v.b[1] }); }
  };

  const MECH = {
    pad(q, x) {
      VIS[q.vis.v](x, q.vis); const p = numpad(x); let tr = null;
      const help = () => { x.board.classList.remove('duo'); if (q.vis.v === 'frame') return; tr = q.aid && q.vis.v !== 'tray' ? aidTray(x, q.aid) : x.tray; };
      return { get: p.get, wrong: p.clear, hint(k) { if (k === 2) { if (q.vis.v === 'frame') $$('.frame i:empty', x.board).forEach(i => i.classList.add('glow')); else if (q.kind === 'popOnce' && x.tray.t === q.vis.t) x.tray.burst(); else if (q.kind === 'upto') x.tray.el.classList.add('lit'); else help(); } },
        async solve() {
          if (q.vis.v === 'frame') { for (const [i, c] of $$('.frame i:empty', x.board).entries()) { if (!x.live()) return; c.innerHTML = img('nut'); A.one(i); p.set(i + 1); await sleep(300); } return; }
          if (q.kind === 'predict') { const tray = aidTray(x, q.aid); for (const [i, e] of $$('.pod', tray.el).entries()) { if (!x.live()) return; e.classList.add('lit'); A.ten(i); p.set(i + 1); await sleep(380); } return; }
          if (q.kind === 'popOnce' || q.kind === 'allOnes') { while (x.tray.t > (q.kind === 'popOnce' ? q.vis.t - 1 : 0)) { x.tray.burst(); await sleep(650); if (!x.live()) return; } for (const [i, e] of $$('.nut', x.tray.el).entries()) { if (!x.live()) return; e.classList.add('lit'); A.one(i); p.set(i + 1); await sleep(110); } return; }
          if (q.kind === 'upto') { let n = 0; while (x.tray.n < q.n + q.answer) { if (!x.live()) return; x.tray.addOne(); p.set(++n); await sleep(420); } return; }
          help(); if (tr.n1 > 9) { tr.pack(); await sleep(800); } await tr.count(p.set, x.live); p.set(q.answer);
        } };
    },

    count(q, x) {
      x.board.innerHTML = q.lay === 'scatter' ? '<div class="pile"></div>' : `<div class="rows ${q.lay}"></div>`; const box = x.board.firstElementChild;
      box.innerHTML = Array.from({ length: q.n }, (_, i) => `<button class="nutb" aria-label="Gumnut">${img('nut')}</button>`).join(''); const nuts = $$('.nutb', box), p = numpad(x); let k = 0;
      if (q.lay === 'scatter') onSize(() => { const s = scatter(q.n, box.clientWidth, box.clientHeight, q.n + 4, 84); nuts.forEach((b, i) => { Object.assign(b.style, { width: s.size + 'px', height: s.size + 'px', left: s.at[i].x + 'px', top: s.at[i].y + 'px' }); b.firstElementChild.style.transform = `rotate(${s.at[i].r}deg)`; }); });
      else onSize(() => { const W = x.board.clientWidth - 28, H = x.board.clientHeight - 28, f = q.lay === 'fives' ? { h: Math.min((W - 40) / 5, (H - 10 * (q.n / 5 - 1)) / (q.n / 5)), cols: 5 } : U.fit(q.n, W, H, 1, 10); const s = Math.min(84, f.h); box.style.setProperty('--nb', s + 'px'); box.style.maxWidth = f.cols * (s + 10) + 'px'; });
      nuts.forEach(b => b.onclick = () => { if (x.locked) return; if (b.classList.toggle('got')) A.one(k++); else { k--; A.off(); } bump(b); });
      return { get: p.get, wrong: p.clear, hint(n) { if (n === 2) nuts.slice(0, q.lay === 'fives' ? 5 : 3).forEach((b, i) => { b.classList.add('got'); b.dataset.c = i + 1; }); }, async solve() { nuts.forEach(b => { b.classList.remove('got'); delete b.dataset.c; }); for (const [i, b] of nuts.entries()) { if (!x.live()) return; b.classList.add('got'); b.dataset.c = i + 1; A.one(i); p.set(i + 1); await sleep(210); } } };
    },

    ring(q, x) { // draw a loop around dots, or tap dots and press Ring
      const N = q.n, W = 160, H = 96, pts = []; const cols = q.dots.length > 3 ? Math.ceil(q.dots.length / 2) : q.dots.length, rows = Math.ceil(q.dots.length / cols), sc = q.size === 10;
      q.dots.forEach((d, g) => { const cw = W / cols, ch = H / rows, r = Math.min(cw, ch) * (rows > 1 ? .27 : .27), px = (g % cols + .5) * cw, py = (Math.floor(g / cols) + .5) * ch; (C.DICE[d] || C.DICE[9].slice(0, d)).forEach(c => pts.push({ x: px + (c % 3 - 1) * r + (sc ? Math.sin(g * 5 + c * 3) * 1.6 : 0), y: py + (Math.floor(c / 3) - 1) * r, g })); });
      const dotR = q.n > 16 ? 4.6 : 6; x.board.innerHTML = `<svg class="ringer" viewBox="0 0 ${W} ${H}" role="group" aria-label="${N} dots">${'<g class="rings"></g>'}${pts.map((p, i) => `<g class="dot" data-i="${i}" tabindex="0" role="button" aria-label="Dot ${i + 1}"><circle class="hit" cx="${p.x}" cy="${p.y}" r="${dotR + 2.6}"/><circle cx="${p.x}" cy="${p.y}" r="${dotR}"/></g>`).join('')}<path class="lasso"/></svg>`;
      x.side.insertAdjacentHTML('beforeend', '<div class="chips" aria-live="polite"></div>'); const chips = $('.chips', x.side), p = numpad(x), svg = $('svg', x.board), ringBtn = h(button('ring', '', 'Ring them', 'soft')), clearBtn = h(button('clear', 'undo', 'Clear', 'ghost')); x.bar.prepend(ringBtn); x.bar.prepend(clearBtn); ringBtn.hidden = true;
      let groups = [], sel = new Set(), ways = []; const col = ['#2AA5EE', '#FF6B3D', '#37B56A', '#FFC02E', '#FF7DA8', '#8B6CF0', '#12A5A0', '#C9823A'], of = i => groups.findIndex(g => g.includes(i));
      const hull = g => { const a = g.map(i => pts[i]).sort((m, n) => m.x - n.x || m.y - n.y); if (a.length < 3) return a; const cr = (o, m, n) => (m.x - o.x) * (n.y - o.y) - (m.y - o.y) * (n.x - o.x), half = l => l.reduce((s, c) => { while (s.length > 1 && cr(s[s.length - 2], s[s.length - 1], c) <= 0) s.pop(); return [...s, c]; }, []); return [...half(a).slice(0, -1), ...half([...a].reverse()).slice(0, -1)]; };
      const paint = () => { $('.rings', svg).innerHTML = groups.map((g, k) => { const d = 'M' + hull(g).map(a => `${a.x} ${a.y}`).join('L') + (g.length > 2 ? 'Z' : g.length === 1 ? `L${pts[g[0]].x + .1} ${pts[g[0]].y}` : ''); return `<g data-g="${k}"><path d="${d}" stroke="#2b1a12" stroke-width="${dotR * 2 + 8}"/><path d="${d}" fill="#fff" stroke="#fff" stroke-width="${dotR * 2 + 5.6}"/><path d="${d}" fill="${col[k % 8]}" stroke="${col[k % 8]}" stroke-width="${dotR * 2 + 5.6}" opacity=".5"/></g>`; }).join(''); $$('.dot', svg).forEach((d, i) => { d.classList.toggle('sel', sel.has(i)); d.classList.toggle('in', of(i) >= 0); }); ringBtn.hidden = !sel.size; $('span', ringBtn).textContent = `Ring ${sel.size}`; clearBtn.disabled = !groups.length; chips.innerHTML = ways.map(w => `<span class="way">${w.join(' + ')}</span>`).join('') + (groups.length ? `<span>${groups.map((g, k) => `<b style="--c:${col[k % 8]}">${g.length}</b>`).join(' + ')}</span>` : ways.length ? '' : '<em>Your groups</em>'); };
      const done = () => groups.flat().length === N;
      function make(list) {
        list = list.filter(i => of(i) < 0); sel.clear(); if (!list.length) { paint(); return; } const left = N - groups.flat().length;
        if (q.size && list.length !== q.size && !(left < q.size && list.length === left)) { A.oops(); say(`That has ${list.length}. We want ${q.size}.`, 'think'); paint(); return; } if (list.length === N) { A.oops(); say('That is everything! Find smaller groups inside.', 'think'); paint(); return; }
        groups.push(list); A.one(list.length); A.ten(groups.length); paint(); const g = $('.rings', svg).lastElementChild; anim(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 250 }); if (!done()) { A.speak(String(list.length)); return; }
        const w = groups.map(a => a.length).sort((a, b) => b - a), words = `You saw ${w.join(' and ')}.`; if (q.ways > 1 && ways.length < q.ways) { if (ways.some(v => same(v, w))) { say('Same groups as before. Can you see it another way?', 'think'); setTimeout(() => { if (x.live()) { groups = []; paint(); } }, 1200); return; } ways.push(w); if (ways.length < q.ways) { say(`${words} Now find another way!`, 'joy'); setTimeout(() => { if (x.live()) { groups = []; paint(); } }, 1500); return; } say(`${words} Two ways! How many dots?`, 'joy'); } else say(`${words} How many dots?`, 'joy');
      }
      let path = null; const at = e => { const r = svg.getScreenCTM().inverse(), o = svg.createSVGPoint(); o.x = e.clientX; o.y = e.clientY; const s = o.matrixTransform(r); return { x: s.x, y: s.y }; }, inside = (a, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i].y > a.y) !== (poly[j].y > a.y) && a.x < (poly[j].x - poly[i].x) * (a.y - poly[i].y) / (poly[j].y - poly[i].y) + poly[i].x) c = !c; return c; };
      const toggle = i => { const g = of(i); if (g >= 0) { groups.splice(g, 1); A.off(); } else { sel.has(i) ? sel.delete(i) : sel.add(i); A.one(sel.size); } paint(); };
      svg.onpointerdown = e => { if (x.locked) return; path = [at(e)]; try { svg.setPointerCapture(e.pointerId); } catch (er) { /* test pointer */ } }; svg.onpointermove = e => { if (!path) return; path.push(at(e)); if (path.length > 3) $('.lasso', svg).setAttribute('d', 'M' + path.map(a => `${a.x.toFixed(1)} ${a.y.toFixed(1)}`).join('L')); };
      svg.onpointerup = svg.onpointercancel = e => { if (!path) return; const pa = path, a = pa[0]; path = null; $('.lasso', svg).setAttribute('d', ''); const far = Math.max(...pa.map(b => Math.hypot(b.x - a.x, b.y - a.y))); if (far < 5) { const i = pts.findIndex(b => Math.hypot(b.x - a.x, b.y - a.y) < dotR + 2.6); if (i >= 0) toggle(i); return; } make(pts.map((b, i) => inside(b, pa) ? i : -1).filter(i => i >= 0)); };
      svg.onkeydown = e => { const d = e.target.closest('.dot'); if (d && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); toggle(+d.dataset.i); } }; ringBtn.onclick = () => make([...sel]); clearBtn.onclick = () => { groups = []; sel.clear(); A.off(); paint(); }; paint();
      const natural = () => { const a = []; if (q.size) { const o = pts.map((_, i) => i); for (let i = 0; i < N; i += q.size) a.push(o.slice(i, i + q.size)); } else q.dots.reduce((s, d) => { a.push(Array.from({ length: d }, (_, i) => s + i)); return s + d; }, 0); return a; };
      return { get: p.get, wrong: p.clear, pre: () => done() && (q.ways < 2 || ways.length >= q.ways) ? '' : q.ways > 1 && ways.length < q.ways ? `Find ${q.ways - ways.length === 2 ? 'two ways' : 'one more way'} first.` : 'Ring every dot first.', hint(k) { if (k === 2 && !done()) { groups = [natural()[0]]; paint(); } }, async solve() { groups = []; let n = 0; for (const g of natural()) { if (!x.live()) return; groups.push(g); n += g.length; A.ten(groups.length); paint(); p.set(n); await sleep(650); } } };
    },

    pack(q, x) { // loose gumnuts fly into the ten frame; the tenth one snaps it into a pod
      x.board.classList.add('packer'); x.board.innerHTML = `<div class="pile" data-left="${q.n}"></div><div class="bench">${frameHTML(0)}<div class="shelf" aria-live="polite"></div></div>`; const pile = $('.pile', x.board), bench = $('.bench', x.board), shelf = $('.shelf', x.board); let inF = 0, pods = 0, busy = false, queue = [];
      pile.innerHTML = Array.from({ length: q.n }, (_, i) => `<i class="nutb${q.add && i >= q.n - q.add ? ' kev' : ''}" data-i="${i}">${img('nut')}</i>`).join(''); const nuts = $$('.nutb', pile);
      onSize(() => { const s = scatter(q.n, pile.clientWidth, pile.clientHeight, q.n, 74); nuts.forEach((b, i) => { Object.assign(b.style, { width: s.size + 'px', height: s.size + 'px', left: s.at[i].x + 'px', top: s.at[i].y + 'px' }); }); });
      const p = numpad(x), one = h(button('put', '', 'Put in 1', 'soft')); x.bar.prepend(one); x.side.classList.add('wait');
      const put = b => { if (!b || b.classList.contains('used') || x.locked) return; b.classList.add('used'); queue.push(b); if (!busy) next(); };
      async function next() {
        busy = true; while (queue.length) { const b = queue.shift(), cell = $$('.frame i', bench)[inF]; flyTo(b, cell, queue.length > 3 ? 90 : 200); b.classList.add('gone'); inF++; A.one(inF - 1); const now = cell; setTimeout(() => { if (now.isConnected) now.innerHTML = img('nut'); }, queue.length > 3 ? 70 : 180); await sleep(queue.length > 3 ? 55 : 130); if (!x.live()) return; if (inF === 10) { await sleep(200); if (!x.live()) return; snap(); await sleep(430); if (!x.live()) return; } }
        busy = false; pile.dataset.left = nuts.filter(b => !b.classList.contains('used')).length; if (!nuts.some(b => !b.classList.contains('used'))) finish();
      }
      function snap() { const f = $('.frame', bench); A.snap(); sfx('SNAP!'); pods++; inF = 0; f.classList.add('snap'); setTimeout(() => { if (!f.isConnected) return; f.classList.remove('snap'); $$('i', f).forEach(i => { i.innerHTML = ''; }); }, 260); shelf.insertAdjacentHTML('beforeend', `<span class="pod">${img('pod')}</span>`); anim(shelf.lastElementChild, [{ transform: 'translateX(-70px) scale(1.5)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 420 }); if (pods === 1 && !x.quiet) say('10 ones snap into 1 ten!', 'joy'); }
      let over = false; function finish() { if (over) return; over = true; x.side.classList.remove('wait'); x.board.classList.add('full'); one.hidden = true; if (!x.locked) say(q.ask || 'All packed! How many gumnuts?', 'happy'); }
      let down = false; pile.onpointerdown = e => { down = true; put(e.target.closest('.nutb') || nuts.find(b => !b.classList.contains('used'))); }; const move = e => { if (!down) return; const u = document.elementFromPoint(e.clientX, e.clientY); put(u && u.closest('.pile .nutb')); }; pile.onpointermove = move; pile.onpointerup = pile.onpointerleave = pile.onpointercancel = () => { down = false; };
      one.onclick = () => put(nuts.find(b => !b.classList.contains('used'))); const auto = async () => { nuts.filter(b => !b.classList.contains('used')).forEach(b => { b.classList.add('used'); queue.push(b); }); if (!busy) next(); while (!over) { if (!x.live()) return; await sleep(80); } };
      const tally = async () => { let n = 0; for (const [i, e] of $$('.pod', shelf).entries()) { if (!x.live()) return; e.classList.add('lit'); n += 10; A.ten(i); p.set(n); await sleep(420); } for (const i of $$('.frame i img', bench)) { if (!x.live()) return; n++; A.one(n % 10); p.set(n); bump(i, 1.3); await sleep(260); } };
      return { get: p.get, wrong: p.clear, pre: () => over ? '' : 'Pack all the gumnuts first.', hint(k) { if (!over) auto(); else if (k === 2) $$('.pod', shelf).forEach((e, i) => { e.dataset.c = (i + 1) * 10; }); }, async solve() { x.quiet = true; await auto(); await sleep(200); await tally(); p.set(q.answer); }, auto, tally, pad: p };
    },

    build(q, x) {
      const tr = new Tray(x.board, { t: q.from ? T(q.from) : 0, o: q.from ? O(q.from) : 0 }); x.side.innerHTML = `<div class="makers"><div><button class="mk ten" data-a="t+" aria-label="Add a pod">${img('pod')}<b>+</b></button><button class="mk less" data-a="t-" aria-label="Take a pod away">−</button><span>tens</span></div><div><button class="mk one" data-a="o+" aria-label="Add one gumnut">${img('nut')}<b>+</b></button><button class="mk less" data-a="o-" aria-label="Take one gumnut away">−</button><span>ones</span></div></div>`;
      const sync = () => { $('[data-a="t-"]', x.side).disabled = !tr.t; $('[data-a="o-"]', x.side).disabled = !tr.n1; $('[data-a="t+"]', x.side).disabled = tr.t > 11; $('[data-a="o+"]', x.side).disabled = tr.n1 > 18; x.ready(tr.n > 0); }; x.side.onclick = e => { const b = e.target.closest('[data-a]'); if (!b || x.locked) return; bump(b, .94); ({ 't+': () => tr.addTen(), 'o+': () => tr.addOne(), 't-': () => { A.off(); tr.set(tr.t - 1, tr.n1); }, 'o-': () => { A.off(); tr.set(tr.t, tr.n1 - 1); } })[b.dataset.a](); sync(); }; sync();
      return { get: () => tr.n, hint(k) { if (k === 2) x.board.dataset.aid = `${to(T(q.n), O(q.n))}`; }, async solve() { while (!same([tr.t, tr.n1], [T(q.n), O(q.n)])) { if (!x.live()) return; if (tr.t < T(q.n)) tr.addTen(); else if (tr.t > T(q.n)) tr.set(tr.t - 1, tr.n1); else if (tr.n1 < O(q.n)) tr.addOne(); else tr.set(tr.t, tr.n1 - 1); await sleep(340); } } };
    },

    pop(q, x) {
      x.board.insertAdjacentHTML('beforeend', `<div class="keep"><b>${q.n}</b></div>`); const tr = new Tray(x.board, { t: T(q.n), o: O(q.n), onPod: () => { if (x.locked) return; tr.burst(); sync(); } }), pk = h(button('pack', '', 'Pack 10', 'soft')); x.bar.prepend(pk); x.side.innerHTML = '<div class="state" aria-live="polite"></div>'; let moved = false;
      const sync = () => { $('.state', x.side).innerHTML = toCard(tr.t, tr.n1); pk.disabled = tr.n1 < 10; x.ready(moved = moved || tr.t !== T(q.n)); }; pk.onclick = () => { if (x.locked) return; tr.pack(); sync(); }; sync();
      return { get: () => tr.t, label: () => to(tr.t, tr.n1), mis: a => `You have ${a} ${a === 1 ? 'pod' : 'pods'}. We want ${q.goal}.`, hint(k) { if (k === 2 && tr.t > q.goal) { tr.burst(); sync(); } }, async solve() { while (tr.t !== q.goal) { if (!x.live()) return; tr.t > q.goal ? tr.burst() : tr.pack(); sync(); await sleep(900); } } };
    },

    ways(q, x) {
      x.board.insertAdjacentHTML('beforeend', `<div class="keep"><b>${q.n}</b></div>`); const found = new Map(); const tr = new Tray(x.board, { t: T(q.n), o: O(q.n), onPod: () => { if (!x.locked) { tr.burst(); note(); } } }), pk = h(button('pack', '', 'Pack 10', 'soft')); x.bar.prepend(pk); x.side.innerHTML = '<div class="stairs" aria-live="polite"></div>';
      const note = () => { pk.disabled = tr.n1 < 10; const isNew = !found.has(tr.t); found.set(tr.t, tr.n1); $('.stairs', x.side).innerHTML = [...found].sort((a, b) => b[0] - a[0]).map(([t, o]) => `<div class="${t === tr.t ? 'now' : ''}">${toCard(t, o)}</div>`).join(''); if (isNew && found.size > 1) bump($('.stairs .now', x.side), 1.1); x.ready(found.size > 1); }; pk.onclick = () => { if (!x.locked) { tr.pack(); note(); } }; note(); x.check.lastElementChild.textContent = 'That is all!';
      return { get: () => found.size, label: () => `${found.size} ways`, mis: () => 'There is another way! Pop one more pod.', hint(k) { if (k === 2 && tr.t) { tr.burst(); note(); } }, async solve() { while (tr.t < T(q.n)) { tr.pack(); note(); await sleep(300); } while (tr.t) { if (!x.live()) return; tr.burst(); note(); await sleep(850); } } };
    },

    wall(q, x) {
      const row = n => Math.floor((n - 1) / 10), rs = q.path.map(row); let r0 = Math.max(0, Math.min(...rs) - 1), r1 = Math.min(11, Math.max(...rs) + 1); if (r1 - r0 > 5) r1 = Math.max(...rs); let sel = null; x.side.remove(); x.board.parentElement.classList.add('one');
      const w = new Wall(x.board, { r0, r1, blank: q.blank ? n => row(n) !== row(q.from) : null, onTap(n, b) { if (x.locked) return; $$('.win.sel', w.el).forEach(e => e.classList.remove('sel')); b.classList.add('sel'); sel = n; A.tap(n % 6); x.ready(true); } }); w.put(q.from); w.mark(q.from, 'from');
      return { get: () => sel, wrong(a) { const e = w.show(a); if (e) anim(e, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }]); }, hint(k) { if (k === 2) { w.put(q.path[1]); w.show(q.path[1]); w.mark(q.path[1], 'step'); Math.abs(q.hops[0]) === 10 ? A.ten(1) : A.one(1); } }, async solve() { await w.hop(q.path, x.live); w.mark(q.answer, 'sel'); } };
    },

    cross(q, x) {
      const fill = {}; let hold = null; x.board.innerHTML = `<div class="frag" style="--c:${q.grid[0].length}">${q.grid.flat().map(n => n === null ? '<i></i>' : q.gaps.includes(n) ? `<button class="win gap" data-g="${n}" aria-label="Empty window"></button>` : `<b class="win">${n}</b>`).join('')}</div>`; x.side.innerHTML = `<div class="tiles">${q.tiles.map(n => `<button class="tile" data-t="${n}">${n}</button>`).join('')}</div>`;
      const gaps = $$('.gap', x.board), tiles = $$('.tile', x.side), paint = () => { gaps.forEach(g => { const v = fill[g.dataset.g]; g.textContent = v || ''; g.classList.toggle('full', !!v); }); tiles.forEach(b => { b.classList.toggle('used', Object.values(fill).includes(+b.dataset.t)); b.classList.toggle('sel', hold === b); }); gaps.forEach(g => g.classList.toggle('want', !!hold && !fill[g.dataset.g])); x.ready(Object.keys(fill).length === q.gaps.length); };
      const place = (b, g) => { if (x.locked) return; fill[g.dataset.g] = +b.dataset.t; hold = null; A.ten(T(+b.dataset.t)); paint(); bump(g); }; tiles.forEach(b => draggable(b, '.gap', place, () => { if (x.locked || b.classList.contains('used')) return; A.tap(+b.dataset.t % 6); hold = hold === b ? null : b; paint(); })); gaps.forEach(g => g.onclick = () => { if (x.locked) return; if (hold) place(hold, g); else if (fill[g.dataset.g]) { delete fill[g.dataset.g]; A.off(); paint(); } else say('Tap a number first. Then tap a window.'); }); paint();
      return { get: () => q.gaps.map(g => fill[g] || null), ok: a => same(a, q.gaps), label: a => a.join(', '), mis: () => `${gaps.filter(g => fill[g.dataset.g] !== +g.dataset.g).length === 1 ? 'One window is' : 'Some windows are'} not right yet. Right is 1 more. Down is 10 more.`, wrong() { gaps.forEach(g => { if (fill[g.dataset.g] !== +g.dataset.g) { delete fill[g.dataset.g]; anim(g, [{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }]); } }); paint(); }, hint(k) { if (k === 2) { const g = q.gaps.find(n => fill[n] !== n); if (g) { fill[g] = g; A.ten(1); paint(); } } }, async solve() { for (const n of q.gaps) { if (!x.live()) return; if (fill[n] !== n) { fill[n] = n; A.ten(T(n)); paint(); bump($(`[data-g="${n}"]`, x.board)); await sleep(600); } } } };
    },

    line(q, x) {
      x.side.remove(); x.board.parentElement.classList.add('one'); const span = q.hi - q.lo, L = n => (n - q.lo) / span * 100; let v = null; x.board.innerHTML = `<div class="rope"><div class="cord"></div>${Array.from({ length: q.ticks ? span / q.ticks + 1 : 2 }, (_, i) => `<i class="tick" style="left:${q.ticks ? i * q.ticks / span * 100 : i * 100}%"></i>`).join('')}<b class="end" style="left:0">${q.lo}</b><b class="end" style="left:100%">${q.hi}</b><button class="hang" role="slider" aria-label="Lantern ${q.n}" aria-valuemin="${q.lo}" aria-valuemax="${q.hi}" aria-valuenow="${q.lo}">${img('lantern')}<b>${q.n}</b></button></div>`;
      const rope = $('.rope', x.board), lan = $('.hang', rope); let last = 0; const put = n => { v = Math.max(q.lo, Math.min(q.hi, n)); lan.style.left = L(v) + '%'; lan.classList.add('set'); lan.setAttribute('aria-valuenow', Math.round(v)); const k = Math.floor(v / 10); if (k !== last) { last = k; A.one(k); } x.ready(true); }; lan.style.left = '50%';
      let down = false; const at = e => { const r = rope.getBoundingClientRect(); put(q.lo + (e.clientX - r.left) / r.width * span); }; x.board.onpointerdown = e => { if (x.locked) return; down = true; try { x.board.setPointerCapture(e.pointerId); } catch (er) { /* test pointer */ } at(e); }; x.board.onpointermove = e => { if (down) at(e); }; x.board.onpointerup = x.board.onpointercancel = () => { down = false; };
      lan.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key]; if (d && !x.locked) { e.preventDefault(); put(Math.round(v ?? 50) + d); } }; const flag = (n, c = '') => rope.insertAdjacentHTML('beforeend', `<b class="flag ${c}" style="left:${L(n)}%">${n}</b>`);
      return { get: () => v === null ? null : Math.round(v), ok: a => Math.abs(a - q.n) <= q.tol, mis: a => `You are near ${a}. ${q.n} is ${a < q.n ? 'further along' : 'back a little'}.`, hint(k) { if (k === 2) { if (q.ticks) for (let i = q.lo + q.ticks; i < q.hi; i += q.ticks) flag(i, 'sm'); else flag((q.lo + q.hi) / 2, 'sm'); } }, async solve() { if (!q.ticks) { flag(50, 'sm'); put(50); await sleep(700); } const s = v ?? 0, n = 12; for (let i = 1; i <= n; i++) { if (!x.live()) return; put(s + (q.n - s) * i / n); await sleep(60); } }, good() { $$('.flag', rope).forEach(e => e.remove()); put(q.n); } };
    },

    order(q, x) {
      const N = q.list.length, slots = Array(N).fill(null); x.side.remove(); x.board.parentElement.classList.add('one'); x.board.innerHTML = `<div class="sorter" style="--n:${N}"><div class="hooks">${slots.map((_, i) => `<button class="hook" data-s="${i}" aria-label="Hook ${i + 1}"></button>`).join('')}</div><div class="labels"><span>smallest</span><span>biggest</span></div><div class="lans">${q.list.map(n => `<button class="lan" data-n="${n}">${img('lantern')}<b>${n}</b></button>`).join('')}</div></div>`;
      const hooks = $$('.hook', x.board), lans = $$('.lan', x.board), paint = () => { hooks.forEach((k, i) => { k.innerHTML = slots[i] ? `${img('lantern')}<b>${slots[i]}</b>` : ''; k.classList.toggle('full', !!slots[i]); k.setAttribute('aria-label', slots[i] ? `Hook ${i + 1} has ${slots[i]}` : `Hook ${i + 1}`); }); lans.forEach(b => { const u = slots.includes(+b.dataset.n); b.classList.toggle('used', u); b.disabled = u; }); x.ready(!slots.includes(null)); };
      const put = (n, i) => { if (x.locked) return; if (i < 0) return; slots[i] = n; A.ten(T(n) % 5); paint(); bump(hooks[i], 1.12); }; lans.forEach(b => draggable(b, '.hook', (e, k) => put(+b.dataset.n, +k.dataset.s), () => put(+b.dataset.n, slots.indexOf(null)))); hooks.forEach((k, i) => k.onclick = () => { if (x.locked || !slots[i]) return; slots[i] = null; A.off(); paint(); }); paint();
      return { get: () => slots.includes(null) ? null : [...slots], ok: a => same(a, q.answer), label: a => a.join(', '), wrong() { const i = slots.findIndex((n, k) => n !== q.answer[k]); for (let k = i; k < N; k++) slots[k] = null; paint(); }, hint(k) { if (k === 2) { slots.fill(null); slots[0] = q.answer[0]; A.ten(1); paint(); } }, async solve() { slots.fill(null); paint(); for (const [i, n] of q.answer.entries()) { if (!x.live()) return; slots[i] = n; A.ten(i); paint(); bump(hooks[i], 1.12); await sleep(550); } } };
    },

    pick(q, x) {
      x.side.remove(); x.board.parentElement.classList.add('one', 'bare'); x.check.hidden = true; x.board.innerHTML = `<div class="opts n${q.opts.length}">${q.opts.map((o, i) => `<button class="opt o-${o.v}" data-i="${i}">${o.v === 'to' ? toCard(o.t, o.o) : o.v === 'lan' ? `<span class="lan">${img('lantern')}<b>${o.n}</b></span>` : ''}<span class="mini"></span></button>`).join('')}</div>`; const bs = $$('.opt', x.board), val = o => o.n ?? o.t * 10 + o.o, show = i => { const m = $('.mini', bs[i]); if (!m.children.length) { bs[i].classList.add('shown'); new Tray(m, { t: q.opts[i].t, o: q.opts[i].o, max: 190 }); } };
      q.opts.forEach((o, i) => { if (o.v === 'tray') show(i); }); bs.forEach((b, i) => b.onclick = () => { if (x.locked || b.classList.contains('off')) return; const o = q.opts[i]; if (o.t !== undefined) A.number(Math.min(o.t, 12), Math.min(o.o, 12)); x.submit(i); });
      return { get: () => null, label: i => q.opts[i].v === 'lan' ? String(q.opts[i].n) : to(q.opts[i].t, q.opts[i].o), wrong(i) { bs[i].classList.add('off'); anim(bs[i], [{ transform: 'none' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }]); }, hint(k) { if (k === 2) bs.forEach((_, i) => show(i)); }, good() { bs[q.answer].classList.add('yes'); }, async solve() { for (const [i, b] of bs.entries()) { if (!x.live()) return; b.classList.remove('off'); show(i); b.insertAdjacentHTML('beforeend', `<b class="is">${val(q.opts[i])}</b>`); A.tap(i); await sleep(700); } bs[q.answer].classList.add('yes'); } };
    },

    digits(q, x) {
      let s = [null, null]; x.side.remove(); x.board.parentElement.classList.add('one'); x.board.innerHTML = `<div class="digs"><div class="slots2">${['tens', 'ones'].map((n, i) => `<button class="slot2 ${n}" data-s="${i}"><b></b><span>${n}</span></button>`).join('')}</div><div class="tiles">${q.cards.map((c, i) => `<button class="tile" data-i="${i}">${c}</button>`).join('')}</div></div>`; const sl = $$('.slot2', x.board), tl = $$('.tile', x.board), get = () => s.includes(null) ? null : q.cards[s[0]] * 10 + q.cards[s[1]];
      const paint = () => { sl.forEach((b, i) => { $('b', b).textContent = s[i] === null ? '' : q.cards[s[i]]; b.classList.toggle('full', s[i] !== null); }); tl.forEach((b, i) => b.classList.toggle('used', s.includes(i))); x.ready(get() !== null); if (get() !== null) A.number(T(get()), O(get())); }, put = (i, k) => { if (x.locked || k < 0) return; s = s.map(v => v === i ? null : v); s[k] = i; A.tap(i); paint(); };
      tl.forEach((b, i) => draggable(b, '.slot2', (e, k) => put(i, +k.dataset.s), () => { if (!s.includes(i)) put(i, s.indexOf(null)); })); sl.forEach((b, i) => b.onclick = () => { if (x.locked || s[i] === null) return; s[i] = null; A.off(); paint(); }); paint();
      return { get, mis: a => `${a} is close! Can you make one that is ${q.goal === 'big' ? 'bigger' : 'smaller'}?`, wrong() { s = [null, null]; paint(); }, hint(k) { if (k === 2) { s = [q.cards.indexOf(T(q.answer)), null]; paint(); } }, async solve() { s = [null, null]; paint(); await sleep(300); if (!x.live()) return; s[0] = q.cards.indexOf(T(q.answer)); paint(); await sleep(700); if (!x.live()) return; s[1] = q.cards.indexOf(O(q.answer)); paint(); await sleep(500); } };
    },

    riddle(q, x) {
      let sel = null; const r0 = Math.floor((q.lo - 1) / 10), r1 = Math.floor((q.hi - 1) / 10); x.side.innerHTML = `<div class="clues">${q.clues.map((c, i) => `<button class="clue" data-c="${i}"><i>${i + 1}</i><span>${esc(C.clueText(c))}</span></button>`).join('')}</div>`; const cl = $$('.clue', x.side);
      const w = new Wall(x.board, { r0, r1, onTap(n, b) { if (x.locked) return; $$('.win.sel', w.el).forEach(e => e.classList.remove('sel')); b.classList.add('sel'); sel = n; A.number(T(n), O(n)); x.ready(true); } }), use = i => { cl[i].classList.add('now'); $$('.win', w.el).forEach(b => { if (!C.clueTest(q.clues[i])(+b.dataset.n)) b.classList.add('out'); }); A.whoosh(); }; cl.forEach((b, i) => b.onclick = () => { A.tap(i); A.speak(C.clueText(q.clues[i])); });
      return { get: () => sel, mis: a => `${a} does not fit clue ${q.clues.findIndex(c => !C.clueTest(c)(a)) + 1}. Read it again.`, hint(k) { use(Math.min(k - 1, q.clues.length - 1)); }, async solve() { for (let i = 0; i < q.clues.length; i++) { if (!x.live()) return; use(i); A.speak(C.clueText(q.clues[i])); await sleep(1500); } w.mark(q.answer, 'sel'); } };
    }
  };

  /* ---------- one question on screen ---------- */
  function one(q, t, o = {}) {
    const el = screen(`${sayHTML}<div class="work"><div class="board"></div><div class="side"></div></div><div class="bar">${button('hint', 'bulb', 'Hint', 'ghost')}${button('check', 'v', 'Check', 'main')}</div>`, `q q-${q.type}`), hintB = $('[data-hint]', el), check = $('[data-check]', el);
    if (o.part) $('.bubble', el).insertAdjacentHTML('afterbegin', `<span class="partno">${o.part}</span>`);
    return new Promise(res => {
      const r = { tries: 0, hints: 0, shown: false, answers: [], slips: [], t0: Date.now() }; let level = 0;
      const x = { el, board: $('.board', el), side: $('.side', el), bar: $('.bar', el), check, locked: false, live: () => U.alive(t) && el.isConnected, ready(v) { check.disabled = !v || x.locked; check.classList.toggle('pulse', !check.disabled); }, submit };
      window.Play.now = x; x.q = q; x.ready(false); const m = MECH[q.type](q, x), ok = m.ok || (a => a === q.answer), label = m.label || String; x.m = m; say(o.lead ? `${o.lead} ${q.text}` : q.text, 'happy', q.say ? (o.lead ? o.lead + ' ' : '') + q.say : '');
      const finish = () => { x.locked = x.done = true; x.ready(false); hintB.disabled = true; if (m.good) m.good(); r.ms = Date.now() - r.t0; window.removeEventListener('keydown', keys); res(r); };
      function submit(a = m.get()) {
        if (x.locked || a === null) return; const wait = m.pre && m.pre(); if (wait) { A.tap(2); say(wait, 'think'); return; } r.tries++; r.answers.push(label(a));
        if (ok(a)) { finish(); return; }
        const slip = typeof m.mis === 'function' ? (q.mis ? q.mis(a) : 'other') : q.mis(a), info = C.MIS[slip] || C.MIS.other; r.slips.push(slip); S.slips[slip] = (S.slips[slip] || 0) + 1; save(); A.oops(); const words = m.mis ? m.mis(a) : info.say; if (m.wrong) m.wrong(a); hintB.classList.add('pulse'); if (r.tries >= 3 && !$('[data-together]', el)) together(); say(words, 'think');
      }
      function together() { const b = h(button('together', '', 'Do it together', 'soft')); hintB.after(b); b.onclick = solve; }
      function hint() { if (x.locked) return; level++; if (level > 2) { solve(); return; } r.hints++; hintB.classList.remove('pulse'); A.pop(); m.hint(level); say(q.hints[level - 1], 'think'); if (level === 2) $('span', hintB).textContent = 'Show me'; }
      async function solve() { if (x.locked) return; x.locked = true; x.ready(false); hintB.disabled = true; r.shown = true; const b = $('[data-together]', el); if (b) b.remove(); $$('.bar .btn', el).forEach(e => { e.disabled = true; }); const said = say('Watch with me. Let us do it together!', 'happy'); await Promise.race([said, sleep(1700)]); if (!x.live()) return; await m.solve(); await sleep(450); if (x.live()) finish(); }
      const keys = e => { if (!x.live()) { window.removeEventListener('keydown', keys); return; } if (x.locked || $('.modal,.sheet,.menu:not([hidden])') || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (x.keys && x.keys(e)) { e.preventDefault(); return; } if (e.key === 'Enter' && !e.target.closest('button,[role=button]') && !check.disabled) { e.preventDefault(); submit(); } }; /* without preventDefault the same Enter would also press Next */ window.addEventListener('keydown', keys);
      check.onclick = () => submit(); hintB.onclick = hint; if (o.ctrl) o.ctrl(x, m);
    });
  }
  const starsFor = r => r.shown ? 1 : r.hints === 0 && r.tries === 1 ? 3 : 2, PRAISE = ['Yes!', 'You got it!', 'Ripper!', 'Bonza!', 'Super thinking!', 'Spot on!'], KEPT = ['You kept going!', 'You fixed it!', 'Great fixing!', 'You worked it out!'];

  /* ask(): plays a question (or its parts), then shows why it works. Returns the record for the teacher view. */
  async function ask(q, t, o = {}) {
    const parts = q.parts || [q], all = { tries: 0, hints: 0, shown: false, answers: [], slips: [], ms: 0 };
    for (const [i, p] of parts.entries()) {
      const r = await one(p, t, { part: q.parts ? `${i + 1} of ${parts.length}` : '', lead: q.parts && i === 0 ? q.text : '', ctrl: o.ctrl }); if (!U.alive(t)) return null;
      all.tries += r.tries || 1; all.hints += r.hints; all.shown = all.shown || r.shown; all.answers.push(...r.answers); all.slips.push(...r.slips); all.ms += r.ms;
      if (i < parts.length - 1) { A.good(i + 1); sfx('YES!'); mood('joy'); await Promise.race([say(p.explain, 'joy'), sleep(2600)]); await sleep(300); if (!U.alive(t)) return null; }
    }
    all.stars = all.shown ? 1 : all.hints === 0 && all.tries === parts.length ? 3 : 2; all.right = !all.shown; if (o.noSheet) return all;
    const n = all.stars, head = all.shown ? 'Now you know how!' : C.pick(n === 3 ? PRAISE : KEPT); S.streak = all.shown ? 0 : S.streak + 1; S.best = Math.max(S.best, S.streak); save(); if (all.shown) A.note(6); else { A.good(S.streak); U.confetti(n === 3 ? 70 : 34); if (n === 3) sfx(C.pick(['POP!', 'ZAP!', 'BOOM!', 'WOW!', 'YES!'])); }
    U.stars(n); mood(all.shown ? 'happy' : 'joy'); const last = parts[parts.length - 1], why = last.explain && q.parts ? q.explain : q.explain; talkSoon(why); all.next = await sheet(head, n, `<p class="why">${esc(why)}</p><details><summary>Show every step</summary><ol>${parts.flatMap(p => p.steps).map(s => `<li>${esc(s)}</li>`).join('')}</ol></details>`, all.shown && !o.noTwin ? 'Try one like it' : 'Next', all.shown && !o.noTwin ? `<button class="btn ghost" data-alt="skip"><span>Move on</span></button>` : '');
    return all;
  }
  const talkSoon = s => { const tk = U.coach; tk.text = s; tk.said = ''; U.talk(s); };
  const starRow = n => `<span class="stars3" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}" style="--k:${k}">${icon('star')}</i>`).join('')}</span>`;
  function sheet(head, n, body, next = 'Next', more = '') {
    const old = $('.sheet'); if (old) old.remove(); const el = h(`<div class="sheet" role="dialog" aria-label="${esc(head)}"><div class="sin"><div class="shead">${n ? starRow(n) : ''}<h2>${head}</h2></div><div class="sbody">${body}</div><div class="row">${more}<button class="btn main" data-go>${icon('next')}<span>${next}</span></button></div></div></div>`);
    U.stage.append(el); anim($('.sin', el), [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340 });
    return new Promise(r => { $$('[data-go],[data-alt]', el).forEach(b => b.onclick = () => { A.click(); el.remove(); r(b.dataset.alt || 'next'); }); $('[data-go]', el).focus({ preventScroll: true }); });
  }
  window.Play = { ask, one, sheet, starRow, starsFor, toCard, MECH, numpad };
})();
