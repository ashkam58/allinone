/* Root Cellar — the six hands-on labs. Each gets a screen (x), its chamber (ch) and next(). */
(function () {
  'use strict';
  const { divide, isSquare, flr } = window.RC, { Chamber } = window.RCScenes, A = window.RCAudio;
  const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const btn = (t, cls, fn) => { const b = el(`<button class="btn ${cls || ''}">${t}</button>`); b.onclick = () => fn(b); return b; };
  const nextBtn = (x, label, fn) => { const b = btn(label, 'go big', fn); x.acts.append(b); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); return b; };
  const lineP = () => el('<p class="line" aria-live="polite"></p>'), wait = ms => new Promise(r => setTimeout(r, ms));
  const sq = t => (t * t / 100).toFixed(2), ten = t => (t / 10).toFixed(1);

  /* − value + */
  function stepper({ label, min, max, value, by = 1, show = v => v, onMove, cls = '' }) {
    const s = el(`<div class="stepper ${cls}" role="group" aria-label="${label}"><button class="btn" aria-label="Less">−</button><output aria-live="polite"></output><button class="btn" aria-label="More">+</button></div>`), [a, b] = s.querySelectorAll('button'), o = s.querySelector('output');
    const put = (v, quiet) => { value = Math.round(Math.max(min, Math.min(max, v)) * 100) / 100; o.textContent = show(value); a.disabled = value <= min; b.disabled = value >= max; if (!quiet) onMove(value); };
    a.onclick = () => put(value - by); b.onclick = () => put(value + by); s.set = v => put(v, true); s.get = () => value; put(value, true); return s;
  }
  const chipRow = (label, n) => { const c = el(`<div class="chips" aria-label="${label}"></div>`); c.show = a => { c.innerHTML = a.map(t => `<span class="chip">${t}</span>`).join('') + '<span class="chip empty"></span>'.repeat(Math.max(0, n - a.length)); }; c.show([]); return c; };

  const LABS = {
    /* 1. grow beds for exactly so many carrots, then meet 12 */
    square(x, ch, next) {
      const goals = [9, 16, 36, 64], chips = chipRow('Beds grown', 4), tried = new Set(); let i = 0, t, side = 2, odd = false, M = 5;
      const show = s => { side = s; st.set(s); A.side(s); clearTimeout(t); t = setTimeout(rest, 480); };
      const st = stepper({ label: 'Side of the bed', min: 1, max: 9, value: 2, cls: 'eq', show: v => `${v} × ${v} = ${v * v}`, onMove: s => { M = Math.max(M, Math.min(9, s + 1)); ch.run({ c: 'bed', side: s, M, handle: true }); show(s); } }), line = st.querySelector('output');
      const zoom = m => { M = m; ch.run({ c: 'bed', side, M, handle: true }); };
      const ask = () => x.prompt(odd ? 'Now grow a bed for exactly **12** carrots. Try it!' : i ? `Now grow a square bed for **${goals[i]}** carrots.` : `Drag the pink corner. Grow a square bed for exactly **${goals[0]}** carrots.`);
      const rest = () => {
        if (!line.isConnected || ch.drag) return; const a = side * side;
        if (odd) { if (side === 3) { tried.add(3); x.tell('tip', '3 × 3 = 9. Three carrots don\'t fit!'); } else if (side === 4) { tried.add(4); x.tell('tip', '4 × 4 = 16. Four spots are empty!'); } if (tried.size === 2 && !x.acts.children.length) { x.tell('good', '3 is too small and 4 is too big. 12 is not a square number!'); A.good(4); nextBtn(x, 'Next', next); } return; }
        if (i < 4 && a === goals[i]) { i++; chips.show(goals.slice(0, i)); A.good(i); x.pow('FULL!'); x.mood('wow', 1000); if (i === 4) { odd = true; x.tell('good', 'Four perfect beds!'); setTimeout(() => line.isConnected && (x.tell(), ask(), zoom(8)), 1300); } else { ask(); zoom([5, 5, 7, 9][i]); } }
      };
      ch.onDrag = show; ch.onDrop = () => { clearTimeout(t); t = setTimeout(rest, 250); };
      ask(); x.play.append(st, chips); ch.run({ c: 'bed', side: 2, M, handle: true });
    },

    /* 2. you know the crop. How wide is the bed? */
    root(x, ch, next) {
      const goals = [25, 64, 121], line = lineP(), chips = chipRow('Roots pulled', 3), done = []; let i = 0, busy = false;
      const st = stepper({ label: 'Your guess for the side', min: 1, max: 12, value: 3, show: v => `${v} wide`, onMove: v => A.side(v) });
      const ask = () => { busy = false; pull.disabled = false; x.prompt(i ? `Here are **${goals[i]}** beets. How wide is their square bed?` : `These **${goals[0]}** beets came from a square bed. How **wide** was it? Guess, then pull!`); line.textContent = `? × ? = ${goals[i]}`; ch.run({ c: 'crops', n: goals[i] }); };
      const pull = btn('Pull!', 'go big', async () => {
        if (busy) return; busy = true; const g = st.get(), n = goals[i]; A.dirt(); x.tell(); line.textContent = `${g} × ${g} = ${g * g}`;
        if (g * g !== n) { await ch.run({ c: 'bed', side: g, M: Math.max(g, flr(n)) + 1 }); if (!line.isConnected) return; A.soft(); x.mood('think', 1200); x.tell('try', `${g * g} is too ${g * g < n ? 'small. Go wider' : 'big. Go narrower'}.`); busy = false; return; }
        pull.disabled = true; await ch.run({ c: 'crops', n, square: true }); if (!line.isConnected) return; done.push(`${n} → ${g}`); chips.show(done); A.good(i + 1); x.pow('POP!'); x.mood('wow', 1100); i++;
        if (i === 3) { x.tell('good', 'You went backwards: from the area to the side. That side is called the root!'); pull.remove(); nextBtn(x, 'Next', next); } else { x.tell('good', `${g} × ${g} = ${n}. Out it comes!`); setTimeout(() => { if (line.isConnected) { x.tell(); ask(); } }, 1500); }
      });
      x.play.append(line, st, chips); x.acts.append(pull); ask();
    },

    /* 3. sides with tenths: how close can you get? */
    between(x, ch, next) {
      const goals = [10, 20, 50], chips = chipRow('Crops trapped', 3), done = []; let i = 0, t, side, line;
      const best = n => { const k = Math.floor(Math.sqrt(n * 100)); return n * 100 - k * k < (k + 1) ** 2 - n * 100 ? k : k + 1; };
      const eq = s => { const k = Math.round(s * 10); return `${ten(k)} × ${ten(k)} = ${sq(k)}`; }, show = s => { side = s; st.set(s); A.side(s); clearTimeout(t); t = setTimeout(rest, 500); };
      let st; const ask = () => { const n = goals[i], M = flr(n) + 1; x.clear(); side = flr(n); st = stepper({ label: 'Side of the bed', min: 1, max: M, value: side, by: .1, cls: 'eq', show: eq, onMove: s => { ch.run({ c: 'bed', side: s, M, handle: true, step: .1 }); show(s); } }); x.prompt(i ? `Now get as close to area **${n}** as you can.` : `No whole number works for **${n}**. Drag the corner to get the area as **close to ${n}** as you can.`); line = st.querySelector('output'); x.play.append(st, chips); ch.run({ c: 'bed', side, M, handle: true, step: .1 }); };
      const rest = () => {
        if (!line.isConnected || ch.drag || x.acts.children.length) return; const n = goals[i], k = Math.round(side * 10), b = best(n);
        if (k === b) { done.push(`${n} ≈ ${ten(b)}²`); chips.show(done); A.good(i + 1); x.pow('SO CLOSE!'); x.mood('wow', 1100); ch.onDrag = ch.onDrop = null; ch.s.handle = false; ch.draw(); st.querySelectorAll('button').forEach(z => { z.disabled = true; }); x.tell('good', `${ten(b)} gives ${sq(b)}. No other tenth gets closer.`); i++; nextBtn(x, i < 3 ? 'Another one' : 'Next', i < 3 ? () => { wire(); ask(); } : next); }
        else if (Math.abs(k - b) === 1) x.tell('tip', `${sq(k)} is close! One tiny step could be closer.`); else x.tell();
      };
      const wire = () => { ch.onDrag = show; ch.onDrop = () => { clearTimeout(t); t = setTimeout(rest, 250); }; }; wire(); ask();
    },

    /* 4. the endless zoom towards √2 */
    digits(x, ch, next) {
      const line = lineP(), keys = el('<div class="digits" role="group" aria-label="Test a digit"></div>'); let z, depth = 0, busy = false; const bs = [];
      const val = k => { const d = z.lo + k; return { d, n: BigInt(d.replace('.', '')), p: depth + 1 }; };
      const fmtSq = (n, p) => { const s = (n * n).toString().padStart(2 * p + 1, '0'); return s.slice(0, s.length - 2 * p) + '.' + s.slice(s.length - 2 * p); };
      const load = () => { z = Chamber.zoomAt(2, depth); z.tested = depth ? {} : {}; ch.run(z); busy = false; bs.forEach(b => { b.className = 'btn'; b.disabled = false; }); x.prompt(depth ? `Deeper! Which digit comes after **${z.lo}**?` : 'We need a bed with area exactly **2**. Its side starts with **1**. Test digits until you trap it!'); line.textContent = `${z.lo}? × ${z.lo}?`; };
      const test = k => {
        if (busy || k > 9) return; const v = val(k), small = v.n * v.n < 2n * 10n ** BigInt(2 * v.p); ch.s.tested[k] = small ? -1 : 1; bs[k].classList.add(small ? 'small' : 'bigg'); ch.s.eq = `${v.d} × ${v.d} = ${fmtSq(v.n, v.p)}`; ch.s.eqc = small ? -1 : 1; ch.draw(); A.note(small ? 3 + k : 12 - k);
        line.textContent = `${v.d} × ${v.d} = ${fmtSq(v.n, v.p)}`; const T = ch.s.tested, d = z.digit;
        if (T[d] === -1 && T[d + 1] === 1) { busy = true; ch.s.show = true; ch.draw(); A.good(depth); x.pow('TRAPPED!'); x.mood('wow', 900); bs.forEach(b => { b.disabled = true; }); x.tell('good', `${z.lo}${d} is too small and ${z.lo}${d + 1} is too big. The root is in between.`); x.acts.innerHTML = ''; x.acts.append(btn('Zoom in!', 'go big', dive)); x.acts.lastChild.focus({ preventScroll: true }); }
        else x.tell('tip', small ? 'Too small. Try a bigger digit.' : 'Too big. Try a smaller digit.');
      };
      const dive = async () => { x.acts.innerHTML = ''; x.tell(); ch.s.into = z.digit; A.slide(220, 660, .8, .4); await ch.anim(900, t => { ch.s.z = t; }); if (!line.isConnected) return; depth++; if (depth < 4) load(); else machine(); };
      const machine = () => {
        keys.remove(); ch.run(z = Chamber.zoomAt(2, depth)); ch.s.show = true; ch.draw(); x.prompt('1.4142… and still not there! Let the **digging machine** take over.'); line.textContent = `√2 = ${z.lo}…`; line.classList.remove('dup'); line.classList.add('long'); let go = false;
        const stop = btn('STOP!', 'go big', () => { go = false; }); const start = btn('Start the machine', 'go big', async () => {
          go = true; start.remove(); x.acts.append(stop); stop.focus({ preventScroll: true }); x.mood('dance');
          while (go && line.isConnected && depth < 90) { ch.s.into = z.digit; const ms = Math.max(70, 520 - depth * 24); A.dig(depth); await ch.anim(ms, t => { ch.s.z = t; }); if (!line.isConnected) return; depth++; z = Chamber.zoomAt(2, depth); ch.run(z); ch.s.show = true; ch.draw(); line.textContent = `√2 = ${z.lo}…`; await wait(20); }
          stop.remove(); A.win(); x.pow('STILL GOING!'); x.mood('wow', 1400); x.tell('good', `${depth} digits, and the root is still between two ticks. Zoom as far as you like. It never lands on one!`); nextBtn(x, 'Next', next);
        }); x.acts.append(start);
      };
      for (let k = 0; k < 10; k++) { const b = btn(k, '', () => test(k)); bs.push(b); keys.append(b); } ch.onKey = test; line.classList.add('dup'); x.play.append(line, keys); load();
    },

    /* 5. share 1 between any number, and watch the remainders */
    loops(x, ch, next) {
      const line = lineP(), S = new Set(), L = new Set(), row = el('<div class="two-chips"></div>'), a = chipRow('Decimals that stop', 2), b = chipRow('Decimals that loop', 2), seen = new Set(); let busy = false; row.append(el('<b>Stops</b>'), a, el('<b>Loops</b>'), b);
      const st = stepper({ label: 'Bottom number', min: 2, max: 13, value: 4, show: v => `1 ÷ ${v}`, onMove: v => A.tap(v) });
      const go = btn('Divide!', 'go big', async () => {
        if (busy) return; busy = true; const n = st.get(), d = divide(1, n); x.tell(); line.textContent = `1 ÷ ${n} = ?`; await ch.run({ c: 'wheel', a: 1, b: n }); if (!line.isConnected) return; busy = false;
        line.textContent = `1 ÷ ${n} = ${window.RC.decimal(1, n, d.pre.length + Math.max(d.loop.length, d.loop.length && d.loop.length < 4 ? 4 : d.loop.length))}${d.loop.length ? '…' : ''}`; const was = seen.has(n); seen.add(n);
        if (d.loop.length) { L.add(`1/${n}`); x.tell(was ? 'tip' : 'good', `A remainder came back, so the digits loop. The loop has ${d.loop.length} digit${d.loop.length > 1 ? 's' : ''}.`); } else { S.add(`1/${n}`); x.tell(was ? 'tip' : 'good', 'Remainder 0! Nothing left to share, so it stops.'); }
        a.show([...S]); b.show([...L]); if (!was) { A.good(seen.size); x.mood('wow', 900); }
        if (S.size >= 2 && L.size >= 2 && !x.acts.querySelector('.done')) nextBtn(x, 'Next', next).classList.add('done');
      });
      x.prompt('Share 1 between some moles. Find **2** decimals that **stop** and **2** that **loop**.'); x.play.append(line, st, row); x.acts.append(go); line.textContent = 'Pick a number, then divide'; ch.run({ c: 'wheel', a: 1, b: 4 });
    },

    /* 6. fold up √2, then tilt beds on the pegs */
    tilt(x, ch, next) {
      const line = lineP(); let n = 0; x.prompt('Two small beds, each cut **corner to corner**. Tap the 4 pieces to build **one** square.');
      const fold = async i => { if (!await ch.fold(i)) return; if (!line.isConnected || ch.s.c !== 'fold') return; n++; A.note(5 + n * 2); line.textContent = `${n} of 4 pieces`; if (n < 4) return; b.remove(); A.win(); x.pow('SNAP!'); x.mood('wow', 1300); line.textContent = 'Area 1 + 1 = 2'; x.tell('good', 'One square with area exactly 2! So its side is exactly √2. You built it!'); x.acts.append(btn('Now tilt some beds', 'go big', pegs)); x.acts.lastChild.focus({ preventScroll: true }); };
      const b = btn('Move a piece', '', () => { const i = ch.s.p.findIndex(p => !p); if (i >= 0) fold(i); }); ch.onKey = fold; x.play.append(line); x.acts.append(b); line.textContent = '0 of 4 pieces'; ch.run({ c: 'fold' });
      function pegs() {
        x.clear(); ch.onKey = null; const goals = [5, 10, 13], l2 = lineP(), chips = chipRow('Beds made', 3), done = []; let i = 0, t, v = [1, 0];
        const show = p => { v = p; l2.textContent = `${v[0]} across, ${v[1]} up: area ${v[0] ** 2 + v[1] ** 2}`; sa.set(v[0]); sb.set(v[1]); A.side(Math.hypot(...v)); clearTimeout(t); t = setTimeout(rest, 450); };
        const mk = (label, max, k) => stepper({ label, min: 0, max, value: v[k], show: q => `${q} ${label}`, onMove: q => { const p = v.slice(); p[k] = q; if (!p[0] && !p[1]) p[k] = 1; ch.run({ c: 'tilt', a: p[0], b: p[1], drag: true }); show(p); } }), sa = mk('across', 4, 0), sb = mk('up', 3, 1), pair = el('<div class="pair"></div>'); pair.append(sa, sb);
        const ask = () => x.prompt(`Drag the pink corner. Tilt the bed until its area is **${goals[i]}**.`);
        const rest = () => { if (!l2.isConnected || ch.drag || i > 2) return; if (v[0] ** 2 + v[1] ** 2 !== goals[i]) return; done.push(`${goals[i]} = ${v[0] ** 2} + ${v[1] ** 2}`); chips.show(done); A.good(i + 1); x.pow(`${goals[i]}!`); x.mood('wow', 1000); i++; if (i < 3) ask(); else { x.tell('good', 'Look at the sums! Square the steps across, square the steps up, and add.'); nextBtn(x, 'Next', next); } };
        ch.onDrag = show; ch.onDrop = () => { clearTimeout(t); t = setTimeout(rest, 200); }; ask(); x.play.append(l2, pair, chips); l2.textContent = '1 across, 0 up: area 1'; ch.run({ c: 'tilt', a: 1, b: 0, drag: true });
      }
    }
  };
  window.RCLabs = { LABS, el, btn, nextBtn, stepper, isSquare };
})();
