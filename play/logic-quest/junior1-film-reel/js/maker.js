/* Film Maker: stop motion. Place things in 4 pictures, play the film, then mix it up for a friend. */
(function () {
  const C = window.Content, L = window.Logic, A = window.Sound, U = window.UI, P = window.Play;
  const { $, $$, h, sleep, anim, img, icon, say, screen, sayHTML, shotHTML, alive, progress } = U, N = 4, copy = x => JSON.parse(JSON.stringify(x)), MOODS = ['happy', 'joy', 'no'];
  const NAMES = { garden: 'Garden', kitchen: 'Kitchen', snow: 'Snow', beach: 'Beach', sea: 'Sea', space: 'Space', moon: 'Moon' }, THING = { ball: 'ball', car: 'car', kite: 'kite', balloon: 'hot-air balloon', crown: 'crown', party: 'party hat', drum: 'drum', sun: 'sun', butterfly: 'butterfly', rocket1: 'rocket', cake2: 'cake', apple0: 'apple' };
  const press = (el, s) => new Promise(r => { $(s, el).onclick = () => { A.click(); r(); }; });

  window.Maker = async function (t) {
    const film = { name: 'My film', bg: 'garden', f: [] }; C.STORIES.my = film; let star = 'momo';
    { // step 1: where, and who
      const el = screen(`${sayHTML}<div class="mkpick"><div class="bgpick" role="group" aria-label="Place">${C.BGS.map(b => `<button data-bg="${b}" aria-label="${NAMES[b]}">${img('bg-' + b)}</button>`).join('')}</div><div class="starpick" role="group" aria-label="Star of the film">${Object.keys(C.FRIENDS).map(f => `<button data-star="${f}" aria-label="${C.FRIENDS[f].name}">${U.friendImg(f)}</button>`).join('')}</div></div><div class="bar">${P.button('go', 'next', 'Make my film', 'main big')}</div>`, 'qmake'); say('Pick a place. Then pick a star for your film.');
      const paint = () => { $$('[data-bg]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.bg === film.bg)); $$('[data-star]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.star === star)); }; paint();
      el.addEventListener('click', e => { const b = e.target.closest('button[data-bg],button[data-star]'); if (!b) return; if (b.dataset.bg) film.bg = b.dataset.bg; else star = b.dataset.star; A.tap(3); anim(b, [{ transform: 'scale(.94)' }, { transform: 'scale(1.06)' }, { transform: 'none' }]); paint(); }); await press(el, '[data-go]'); if (!alive(t)) return; progress(.25);
    }
    // step 2: four pictures. A new picture starts as a copy of the one before, like real stop motion.
    film.f = [{ t: 'Picture 1', parts: [C.part('star', star + '-happy', 24, 8, 42)] }]; let now = 0, hold = null;
    const el = screen(`${sayHTML}<div class="mkedit"><div class="canvas" aria-label="Picture you are making"></div><div class="mkside"><div class="shelf" role="group" aria-label="Things to add">${C.THINGS.map(x => `<button data-add="${x}" aria-label="${THING[x]}">${img(x)}</button>`).join('')}</div><div class="cstrip big"></div></div></div><div class="bar">${P.button('next', 'film', 'Next picture', 'soft big')}${P.button('play', 'next', 'Play my film', 'main big')}</div>`, 'qmake'); say('Drag your star. Tap a thing to add it.');
    const cv = $('.canvas', el), same = k => k > 0 && JSON.stringify(film.f[k].parts) === JSON.stringify(film.f[k - 1].parts);
    function paint() {
      const old = now && film.f[now - 1]; cv.innerHTML = shotHTML('my' + now); $('.sq', cv).insertAdjacentHTML('afterbegin', old ? old.parts.map(p => `<span class="pt onion" style="left:${p.x - p.w / 2}%;bottom:${p.b}%;width:${p.w}%">${img(p.img)}</span>`).join('') : '');
      $$('.pt:not(.onion)', cv).forEach(p => { p.tabIndex = 0; p.setAttribute('role', 'button'); p.setAttribute('aria-label', p.dataset.k === 'star' ? `${C.FRIENDS[star].name}. Arrow keys move. Enter changes the face.` : `${THING[p.dataset.k]}. Arrow keys move.`); });
      $$('[data-add]', el).forEach(b => b.setAttribute('aria-pressed', film.f[now].parts.some(p => p.k === b.dataset.add)));
      $('.cstrip', el).innerHTML = Array.from({ length: N }, (_, k) => film.f[k] ? `<button class="mini ${k === now ? 'now' : ''}" data-k="${k}" aria-label="Picture ${k + 1}">${shotHTML('my' + k)}</button>` : `<span class="mini none">${k + 1}</span>`).join(''); $('[data-next]', el).disabled = film.f.length >= N; $('[data-play]', el).disabled = film.f.length < N; $('[data-play]', el).classList.toggle('pulse', film.f.length === N);
    }
    const part = e => { const p = e.target.closest('.pt:not(.onion)'); return p && film.f[now].parts.find(x => x.k === p.dataset.k); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), live = p => { const x = $(`.pt[data-k="${p.k}"]`, cv); x.style.left = p.x - p.w / 2 + '%'; x.style.bottom = p.b + '%'; };
    const face = p => { const [f, m] = p.img.split('-'); p.img = `${f}-${MOODS[(MOODS.indexOf(m) + 1) % 3]}`; A.tap(4); paint(); };
    cv.addEventListener('pointerdown', e => { const p = part(e); if (!p) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); hold = { p, x: e.clientX, y: e.clientY, px: p.x, pb: p.b, size: $('.sq', cv).clientHeight, go: false }; });
    cv.addEventListener('pointermove', e => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; if (!hold.go && Math.hypot(dx, dy) < 6) return; hold.go = true; hold.p.x = Math.round(clamp(hold.px + dx / hold.size * 100, -10, 110)); hold.p.b = Math.round(clamp(hold.pb - dy / hold.size * 100, 0, 78)); live(hold.p); });
    const drop = () => { if (!hold) return; const { p, go } = hold; hold = null; if (go) { A.pop(); paint(); } else if (p.k === 'star') face(p); }; cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
    cv.addEventListener('keydown', e => { const p = part(e), m = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (!p) return; if (m) { e.preventDefault(); p.x = clamp(p.x + m[0], -10, 110); p.b = clamp(p.b + m[1], 0, 78); } else if ((e.key === 'Enter' || e.key === ' ') && p.k === 'star') { e.preventDefault(); face(p); } else return; paint(); $(`.pt[data-k="${p.k}"]:not(.onion)`, cv).focus(); });
    el.addEventListener('click', e => { const a = e.target.closest('[data-add]'), k = e.target.closest('[data-k].mini'); if (a) { const id = a.dataset.add, ps = film.f[now].parts, i = ps.findIndex(p => p.k === id); if (i >= 0) { ps.splice(i, 1); A.pop(); } else { ps.push(C.part(id, id, 72, id === 'sun' || id === 'kite' || id === 'butterfly' || id === 'balloon' ? 52 : 8, 34)); A.tap(ps.length + 3); } paint(); } if (k) { now = +k.dataset.k; A.click(); paint(); } });
    $('[data-next]', el).onclick = () => { if (same(now)) { A.oops(); say('Move something first. Then the film will come alive!', 'think'); return; } film.f.push({ t: `Picture ${film.f.length + 1}`, parts: copy(film.f[film.f.length - 1].parts) }); now = film.f.length - 1; A.whoosh(); paint(); say('Move things a little bit. The pale shape shows where they were.'); }; paint();
    for (;;) { await press(el, '[data-play]'); if (!alive(t)) return; const k = [1, 2, 3].find(same); if (k) { now = k; paint(); A.oops(); say(`Picture ${k + 1} looks the same as the one before. Move something!`, 'think'); continue; } break; }
    film.f.forEach((m, k) => { m.y = k ? `You made this picture number ${k + 1}.` : ''; }); progress(.6); await P.show([[0, 1, 2, 3].map(k => 'my' + k)], { ok: true }); if (!alive(t)) return false;
    return 'ready';
  };
  window.Maker.puzzle = seed => { const q = C.order('my', [0, 1, 2, 3]); q.id = 'mine'; q.skill = 'Film Maker'; q.say = 'Can your friend put your film in order?'; q.tray = L.mixUp(q.tray, L.maker(seed)); return q; };
})();
