/* Island Maker, word corner and the island jam. app.js passes in its shared screens (F). */
window.Extras = function (F) {
  const C = window.Content, L = window.Logic, A = window.Sound, U = window.UI, P = window.Play;
  const { $, $$, h, sleep, anim, img, icon, S, save, alive, newRun, screen, scene, progress, stars, sayHTML, say, talk, mood, Board, confetti, coach } = U, btn = P.button;

  /* ================= 9. Island Maker: build the bridges, and the numbers fill in by themselves ================= */
  const W = 6, H = 6, START = [[0, 3, 12, 15, 24, 27], [1, 4, 13, 16, 25, 29, 18], [0, 4, 14, 16, 24, 26, 34]]; let layout = 0;
  async function maker(t) {
    const isles = new Set(START[layout % START.length]), built = new Map(); let tool = 'bridge', sel = -1, told = '', g;
    const el = P.show(P.layout(P.counter('?', 'answers')), 'qmake norules'), box = $('.boardbox', el), bar = $('.bar', el), num = $('.left b', el);
    const geo = () => L.shape(Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => isles.has(y * W + x) ? '0' : '.').join(''))), key = (V, e) => V.isl[V.links[e].a].cell + '-' + V.isl[V.links[e].b].cell;
    const rows = () => { // drop bridges that no longer fit, then write each island's number
      const V = geo(), sum = V.isl.map(() => 0), live = new Set(V.links.map((_, e) => key(V, e))); [...built.keys()].forEach(k => { if (!live.has(k)) built.delete(k); }); V.links.forEach((l, e) => { const n = built.get(key(V, e)) || 0; sum[l.a] += n; sum[l.b] += n; }); return Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => { const i = V.at[y * W + x]; return i === undefined ? '.' : String(sum[i]); }).join(''));
    };
    const tell = (id, text, m) => { if (told !== id) { told = id; say(text, m); } };
    function paint() {
      const b = rows(), V = L.shape(b), st = { v: V.links.map((_, e) => built.get(key(V, e)) || 0), m: V.links.map(() => 2) }, parts = L.groups(V, st).length, big = V.N >= 4, n = parts === 1 && big ? L.solutions(b, 99).length : 0;
      g = new Board(b, { st, making: true, ways: () => true, noBuoy: true, onLink: tool === 'bridge' ? link : null, onCell: tool === 'isle' ? cell : null }); box.innerHTML = ''; box.append(g.el); if (tool === 'bridge' && sel >= 0 && V.at[sel] !== undefined) g.pick(V.at[sel]);
      P.bump(num, n ? (n > 98 ? '99+' : n) : '?'); const ok = n === 1;
      bar.innerHTML = `<button class="btn ghost" data-tool="bridge" aria-pressed="${tool === 'bridge'}"><span>Bridges</span></button><button class="btn ghost" data-tool="isle" aria-pressed="${tool === 'isle'}"><span>Islands</span></button>${btn('new', 'undo', 'Start again', 'ghost')}<button class="btn main ${ok ? 'pulse' : ''}" data-go ${ok ? '' : 'disabled'}>${icon('next')}<span>Play my board</span></button>`;
      if (!built.size) tell('start', 'Make your own board! Build bridges and watch the numbers fill in. Use Islands to add or remove an island.'); else if (parts > 1) tell('parts', 'Join every island in one group. Then I\'ll count the answers.', 'think'); else if (!big) tell('small', 'Add a few more islands. A good board has at least four.', 'think');
      else if (ok) { if (told !== 'one') { A.good(3); confetti(50); } tell('one', 'Exactly one answer! Your board is fair. Play it, or make it trickier.', 'joy'); } else tell('many' + n, `There ${n > 98 ? 'are very many' : `are ${n}`} answers. A fair board has one. Change a bridge, or move an island.`, 'think');
    }
    function link(e) { // the board is drawn again after each change, so remember which island was picked
      const V = g.S, k = key(V, e), was = built.get(k) || 0, l = V.links[e]; if (!was && l.cross.some(x => built.get(key(V, x)))) { g.bounce(e); return; } sel = g.sel >= 0 ? V.isl[g.sel].cell : -1; const focus = document.activeElement && document.activeElement.classList.contains('isle'); if (was === 2) built.delete(k); else built.set(k, was + 1);
      if (was === 2) A.splash(); else A.bridge(g.pitch(l.a), g.pitch(l.b), was === 1); const cellOf = sel; paint(); if (focus && cellOf >= 0) g.isles[g.S.at[cellOf]].focus({ preventScroll: true });
    }
    function cell(c) {
      const x = c % W, y = Math.floor(c / W); if (isles.has(c)) { if (isles.size < 3) { A.oops(); return; } isles.delete(c); A.splash(); } else { if ([[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => a >= 0 && a < W && b >= 0 && b < H && isles.has(b * W + a))) { A.oops(); told = ''; say('Leave some water between islands, so there is room for a bridge.', 'think'); return; } isles.add(c); A.note(2 + (H - 1 - y) * 2); } paint();
    }
    await new Promise(r => { bar.onclick = e => { const b = e.target.closest('[data-tool]'); if (b) { tool = b.dataset.tool; sel = -1; A.click(); told = ''; paint(); say(tool === 'isle' ? 'Tap the water to add an island. Tap an island to remove it.' : 'Drag from one island to the next. The numbers change as you build.'); } else if (e.target.closest('[data-new]')) { layout++; isles.clear(); START[layout % START.length].forEach(c => isles.add(c)); built.clear(); tool = 'bridge'; sel = -1; told = ''; A.whoosh(); paint(); } else if (e.target.closest('[data-go]:not([disabled])')) { A.click(); r(); } }; paint(); });
    if (!alive(t)) return; progress(.6); const b = rows(); await F.sheet('Pass it on!', 0, '<p>The bridges are gone. Only your numbers are left. Give it to a friend. Can they solve it?</p>', 'Start the puzzle'); if (!alive(t)) return;
    const q = { id: 'mine', type: 'build', skill: 'Island Maker', b }, t0 = Date.now(), r = await P.build(q, t); if (!alive(t)) return; F.log(q, 'extra', r, Date.now() - t0); stars(3); mood('joy');
    const w = L.solve(b, 3), a = await F.sheet('Your board works!', 3, `<p>It has ${L.shape(b).N} islands and exactly one answer.${w.done ? ` Its trickiest move is "${C.skillOf(b)}".` : ' It is so tricky that even the six moves are not enough!'}</p>`, 'All done', '<button class="btn ghost" data-alt="again"><span>Make another</span></button>'); if (alive(t)) { if (a === 'again') { layout++; F.go('maker'); } else F.finish('maker', t, 'You can make a board with exactly one answer.'); }
  }

  /* ================= word corner: hear it, then spell it ================= */
  function words() {
    newRun(); F.closeAll(); F.chrome(true); scene('bay', true); F.title('Word corner'); progress(Object.keys(S.words).length / C.WORDS.length);
    const el = screen(`${sayHTML}<div class="cards">${C.WORDS.map((w, k) => `<button class="card" data-k="${k}"><b>${w.w}</b>${S.words[w.w] ? F.starRow(S.words[w.w]) : '<span>Tap to spell</span>'}</button>`).join('')}</div><div class="bar">${btn('map', 'map', 'Map', 'ghost')}</div>`); say('These are bridge-builder words. Tap one to hear it and spell it.');
    $('[data-map]', el).onclick = () => { A.click(); F.map(); }; $('.cards', el).onclick = e => { const b = e.target.closest('[data-k]'); if (b) { A.tap(+b.dataset.k); spell(C.WORDS[b.dataset.k], 'Guide'); } };
  }
  function spell(w, mode) {
    const t = newRun(), N = { Guide: 1, Hint: 2, Master: 3 }; let at = 0, miss = 0; F.title('Word corner');
    const el = screen(`${sayHTML}<div class="choices modes">${Object.keys(N).map(m => `<button class="btn ghost" data-m="${m}" aria-pressed="${m === mode}"><span>${m}</span></button>`).join('')}<button class="btn soft" data-abc><span>Say each letter</span></button></div><div class="slots">${[...w.w].map((c, k) => `<span data-l="${c}" class="${mode === 'Guide' || (mode === 'Hint' && !k) ? 'ghosty' : ''}"></span>`).join('')}</div><div class="kb">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(r => `<div>${[...r].map(c => `<button class="key ${'aeiou'.includes(c) ? 'vowel' : ''}" data-c="${c}">${c}</button>`).join('')}</div>`).join('')}</div><div class="bar">${btn('back', 'undo', 'All words', 'ghost')}</div>`, 'qspell'), slots = $$('.slots span', el);
    say(mode === 'Master' ? `Spell the word that means: ${w.say.replace(new RegExp(w.w, 'ig'), '___')}` : w.tip, 'happy', { quiet: true }); talk(`${w.w}. ${w.say} ${mode === 'Guide' ? w.tip : ''}`); coach.text = `${w.w}. ${w.say}`; const mark = () => slots.forEach((s, k) => s.classList.toggle('cur', k === at)); mark();
    const type = async c => {
      if (at >= w.w.length || !alive(t)) return; if (c !== w.w[at]) { miss++; A.oops(); anim(slots[at], [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 250 }); if (miss > 1) { slots[at].classList.add('ghosty'); say(`Listen again. The next letter is ${w.w[at]}.`, 'think'); } return; }
      slots[at].textContent = c; slots[at].className = 'in'; A.note(4 + at); at++; mark(); if (at < w.w.length) return; document.onkeydown = null; S.words[w.w] = Math.max(S.words[w.w] || 0, miss > 2 ? 1 : N[mode]); stars(1); save(); A.win(); confetti(50); const up = { Guide: 'Hint', Hint: 'Master' }[mode]; await sleep(500); if (!alive(t)) return;
      const a = await F.sheet(`You spelled ${w.w}!`, N[mode], `<p>${w.say}</p>`, up ? `Try ${up} mode` : 'All words', up ? '<button class="btn ghost" data-alt="all"><span>All words</span></button>' : ''); if (alive(t)) a === 'next' && up ? spell(w, up) : words();
    };
    $('.kb', el).onclick = e => { const b = e.target.closest('[data-c]'); if (b) type(b.dataset.c); }; document.onkeydown = e => { if (!alive(t)) { document.onkeydown = null; return; } if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) type(e.key.toLowerCase()); };
    $('.modes', el).onclick = e => { const m = e.target.closest('[data-m]'); if (m) { A.click(); spell(w, m.dataset.m); } else if (e.target.closest('[data-abc]')) talk([...w.w].join(', ') + '. ' + w.w, { rate: .7 }); }; $('[data-back]', el).onclick = () => { A.click(); words(); };
  }

  /* ================= island jam: a small reward every five clean solves ================= */
  function jam(reward) {
    const old = $('.jam'); if (old) old.remove(); const cols = 8, lines = 5, on = new Set([32, 25, 18, 27, 36, 13, 22, 31]), el = h(`<div class="modal jam" role="dialog" aria-modal="true" aria-label="Island jam"><div class="panel"><h2>${reward ? 'Five in a row! Music time!' : 'Island jam'}</h2><p>Tap the water to place islands. High islands play high notes.</p><div class="jamgrid">${Array.from({ length: cols * lines }, (_, i) => `<button data-i="${i}" aria-label="Row ${Math.floor(i / cols) + 1}, beat ${i % cols + 1}">${img('isledone')}</button>`).join('')}</div><div class="row"><button class="btn soft" data-wipe><span>Clear</span></button><button class="btn main" data-x>${icon('next')}<span>${reward ? 'Back to puzzles' : 'Done'}</span></button></div></div></div>`), sq = $$('.jamgrid button', el); A.hush(); document.body.append(el); let beat = 0;
    const paint = () => sq.forEach((b, i) => { b.classList.toggle('on', on.has(i)); b.setAttribute('aria-pressed', on.has(i)); }), note = i => 3 + (lines - 1 - Math.floor(i / cols)) * 2; paint();
    const clock = setInterval(() => { if (!el.isConnected) { clearInterval(clock); return; } sq.forEach((b, i) => b.classList.toggle('beat', i % cols === beat)); for (let r = 0; r < lines; r++) { const i = r * cols + beat; if (on.has(i)) { A.note(note(i), .7); anim($('img', sq[i]), [{ transform: 'none' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 220 }); } } beat = (beat + 1) % cols; }, 270);
    $('.jamgrid', el).onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; if (on.has(i)) on.delete(i); else { on.add(i); A.note(note(i)); } paint(); }; $('[data-wipe]', el).onclick = () => { on.clear(); A.whoosh(); paint(); };
    return new Promise(r => { $('[data-x]', el).onclick = () => { clearInterval(clock); el.remove(); A.click(); r(); }; $('[data-x]', el).focus(); });
  }
  return { maker, words, jam };
};
