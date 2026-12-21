/* Dot Disco — the six hands-on labs. Each lab gets a screen (x), the floor, and next().
   x: { play, acts, prompt(md), tell(kind, msg), pow(text), mood(m,ms) } */
(function () {
  'use strict';
  const { isPrime, divisors, primeFactors, primesBetween, range } = window.DD, A = window.DDAudio;
  const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
  const btn = (txt, cls, fn) => { const b = el(`<button class="btn ${cls || ''}">${txt}</button>`); b.onclick = () => fn(b); return b; };

  /* slider with − and + buttons. onMove fires at once, onRest after the learner settles. */
  function slider({ min, max, value, label, onMove, onRest }) {
    const s = el(`<div class="slide"><button class="btn" aria-label="Less">−</button><input type="range" min="${min}" max="${max}" value="${value}" aria-label="${label}"><button class="btn" aria-label="More">+</button></div>`);
    const i = s.querySelector('input'), [less, more] = s.querySelectorAll('button'); let t, last = value;
    const go = () => { const v = +i.value; if (v === last) return; last = v; A.tap(v); onMove(v); clearTimeout(t); t = setTimeout(() => s.isConnected && onRest && onRest(v), 420); };
    i.oninput = go; less.onclick = () => { i.value = +i.value - 1; go(); }; more.onclick = () => { i.value = +i.value + 1; go(); };
    s.set = v => { i.value = v; last = v; }; return s;
  }
  const nextBtn = (x, label, fn) => { const b = btn(label, 'go big', fn); x.acts.append(b); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); return b; };

  /* pick primes from a shelf and drop them in the slots */
  function pairPicker(x, floor, { options, count, target, onChange }) {
    const v = [], box = el('<div class="play"></div>'), slots = el('<div class="slots" aria-live="polite"></div>'), shelf = el('<div class="shelf"></div>');
    const draw = () => {
      slots.innerHTML = ''; for (let i = 0; i < count; i++) { if (i) slots.append(' + '); const s = el(`<button class="slot ${v[i] ? 'full' : ''}" ${v[i] ? `aria-label="Take out ${v[i]}"` : 'disabled aria-label="Empty space"'}>${v[i] || '?'}</button>`); s.onclick = () => { v.splice(i, 1); A.tap(0); change(); }; slots.append(s); }
      slots.append(v.length ? ` = ${v.reduce((a, b) => a + b, 0)}` : ` = ${target}?`);
      shelf.querySelectorAll('button').forEach(b => { b.disabled = v.length >= count; });
    };
    const change = () => { draw(); floor.run(v.length ? { c: 'rings', a: v.slice() } : { c: 'swarm', n: target }); onChange(v.slice()); };
    options.forEach((p, i) => shelf.append(btn(p, '', () => { if (v.length < count) { v.push(p); A.note(3 + i); change(); } })));
    draw(); box.append(slots, shelf); box.reset = () => { v.length = 0; change(); }; return box;
  }

  const LABS = {
    /* 1. every way to split 12, then stubborn 7 */
    split(x, floor, next) {
      const found = new Set(), line = el('<p class="line" aria-live="polite"></p>'), chips = el('<div class="chips" aria-label="Neat splits found"></div>');
      const need = 5, draw = () => { chips.innerHTML = ''; [...found].forEach(k => chips.append(el(`<span class="chip">${k} × ${12 / k}</span>`))); for (let i = found.size; i < need; i++) chips.append(el('<span class="chip empty"></span>')); };
      const show = (n, g) => { floor.run({ c: 'split', n, count: g }); const r = n % g; line.textContent = `${n} ÷ ${g} = ${Math.floor(n / g)}` + (r ? `, ${r} left over` : ''); };
      x.prompt('**12** dancers need equal groups. Find **5** splits with nobody left over!');
      const s = slider({ min: 1, max: 12, value: 5, label: 'Number of groups', onMove: g => show(12, g), onRest: g => {
        if (12 % g) { x.mood('think', 900); A.soft(); return; }
        if (found.has(g) || found.size >= need) return; found.add(g); draw(); x.pow('NEAT!'); A.good(found.size); x.mood('wow', 1000); floor.cheer();
        if (found.size === need) { x.tell('good', '12 is so friendly! Now meet a stubborn crew.'); nextBtn(x, 'Bring on 7', phase2); }
      } });
      draw(); x.play.append(line, s, chips); show(12, 5);
      function phase2() {
        x.clear(); const tried = new Set(); x.prompt('Now **7** dancers. Try at least **4** different numbers of groups.');
        const l2 = line.cloneNode(); l2.textContent = ''; const g2 = g => { floor.run({ c: 'split', n: 7, count: g }); const r = 7 % g; l2.textContent = `7 ÷ ${g} = ${Math.floor(7 / g)}` + (r ? `, ${r} left over` : ''); };
        x.play.append(l2, slider({ min: 1, max: 7, value: 2, label: 'Number of groups', onMove: g2, onRest: g => { tried.add(g); 7 % g ? A.soft() : A.good(1); if (tried.size === 4) { x.tell('good', 'Only 1 group or 7 groups work. Remember stubborn 7. It will be back!'); nextBtn(x, 'Next', next); } } })); g2(2); tried.add(2);
      }
    },

    /* 2. take away the same number again and again; with 0 it never ends */
    zero(x, floor, next) {
      const line = el('<p class="line" aria-live="polite"></p>'), opts = el('<div class="opts nums"></div>'), done = new Set(); let zero = false;
      x.prompt('It\'s late. Send dancers home in trips. How many leave **each trip**?');
      const stopB = btn('STOP!', 'go big', () => {
        floor.stop(); const t = floor.hud ? floor.hud.trips : 0; stopB.hidden = true; opts.hidden = false; zero = true; x.pow('GLITCH!'); A.win(); x.mood('wow', 1200);
        line.textContent = '12 ÷ 0 = ???'; x.tell('good', `${t} trips, and all 12 are still here! You could go on for ever and never finish.`); finish();
      });
      stopB.hidden = true;
      const run = async d => {
        x.tell(); opts.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === String(d)));
        if (!d) { opts.hidden = true; stopB.hidden = false; line.textContent = 'Anyone gone yet?'; x.mood('think'); floor.run({ c: 'take', n: 12, d: 0 }); stopB.focus({ preventScroll: true }); return; }
        line.textContent = '…'; await floor.run({ c: 'take', n: 12, d }); line.textContent = `12 ÷ ${d} = ${12 / d}`; done.add(d); A.good(done.size); x.mood('wow', 900);
        x.tell('good', `${12 / d} trips and the floor is empty.` + (done.size > 1 && !zero ? ' Now try 0!' : '')); finish();
      };
      let ended = false; const finish = () => { if (ended) return; if (zero && done.size) { ended = true; nextBtn(x, 'Next', next); } else if (zero) x.tell('tip', 'All 12 are still here! Now try 3 or 4 and compare.'); };
      [4, 3, 2, 0].forEach(d => opts.append(btn(d, '', () => run(d)))); floor.run({ c: 'swarm', n: 12 }); x.play.append(line, opts, stopB);
    },

    /* 3. turn the dial and collect the numbers that only make one ring */
    prime(x, floor, next) {
      const line = el('<p class="line" aria-live="polite"></p>'), chips = el('<div class="chips" aria-label="Rings found"></div>'), found = []; let n = 6;
      x.prompt('Turn the dial. Find **4** numbers that only dance in **one ring**.');
      const groups = k => { const f = primeFactors(k), p = f[f.length - 1]; return f.length < 2 ? (k === 1 ? 'Just one dancer' : `${k} = one ring`) : `${k} = ${p} groups of ${k / p}`; };
      const show = k => { n = k; floor.run({ c: 'shape', n: k }); line.textContent = groups(k); };
      const draw = () => { chips.innerHTML = ''; found.forEach(k => chips.append(el(`<span class="chip">${k}</span>`))); for (let i = found.length; i < 4; i++) chips.append(el('<span class="chip empty"></span>')); };
      const row = el('<div class="acts"></div>');
      row.append(btn('♪ Hear it', 'lite', () => { const f = primeFactors(n); floor.count(f.length > 1 ? n / f[f.length - 1] : 0); }), btn('Save this ring', 'yes', () => {
        if (found.length >= 4) return;
        if (n === 1) { x.tell('tip', 'One lonely dancer. Strange! We\'ll come back to 1 later.'); x.mood('think', 1200); return; }
        if (!isPrime(n)) { const f = primeFactors(n), p = f[f.length - 1]; x.tell('try', `Look again: ${n} made ${p} groups of ${n / p}. Find one single ring.`); A.soft(); x.mood('think', 1200); return; }
        if (found.includes(n)) { x.tell('tip', `You already have ${n}. Find a different ring.`); return; }
        found.push(n); draw(); A.good(found.length); x.pow(`${n}!`); floor.cheer(); x.mood('wow', 900); x.tell();
        if (found.length === 4) { x.tell('good', 'Four lone rings! None of them can split into equal groups.'); nextBtn(x, 'Next', next); }
      }));
      draw(); x.play.append(line, slider({ min: 1, max: 40, value: 6, label: 'Number of dancers', onMove: show }), row, chips); show(6);
    },

    /* 4. the sieve, on a spiral */
    sieve(x, floor, next) {
      const line = el('<p class="line" aria-live="polite"></p>'), opts = el('<div class="opts nums" style="grid-template-columns:repeat(3,1fr)"></div>'); let busy = false, i = 0;
      const plan = [[2, null], [3, [3, 4, 5]], [5, [5, 6, 7]], [7, [7, 8, 9]]];
      floor.run({ c: 'spiral', max: 50, outs: [] }); x.play.append(line, opts);
      const ask = () => {
        const [k, o] = plan[i]; opts.innerHTML = ''; busy = false;
        if (!o) { x.prompt('All the lamps are lit. The **2-hopper** stays on 2, then stomps every second lamp.'); opts.style.gridTemplateColumns = '1fr'; opts.append(btn('HOP!', 'go big', () => go(2))); return; }
        x.prompt(`Who hops next? Tap the **smallest lamp still lit** after ${plan[i - 1][0]}.`); opts.style.gridTemplateColumns = 'repeat(3,1fr)'; o.forEach(v => opts.append(btn(v, '', () => pick(v)))); floor.onLamp = pick;
      };
      const pick = v => {
        if (busy) return; const k = plan[i][0]; if (v === k) return go(k); A.soft(); x.mood('think', 1000);
        const off = floor.sp && floor.sp.out[v]; x.tell('try', off ? `${v} is dark. The ${off}-hopper stomped it.` : v < k ? `${v} has already hopped. Look after ${plan[i - 1][0]}.` : `${v} is lit, but a smaller lamp is lit too.`);
      };
      const go = async k => {
        busy = true; floor.onLamp = null; x.tell(); opts.innerHTML = ''; line.textContent = `${k}-hopper!`; x.mood('dance');
        const fresh = await floor.run({ c: 'stomp', k }); if (!line.isConnected) return;
        line.textContent = `${fresh} lamps out`; A.good(i); x.mood('wow', 900); i++;
        if (i < plan.length) ask(); else { const lit = range(2, 50).filter(isPrime); x.prompt('Look! **15** lamps are still lit. What kind of numbers are they?'); line.textContent = 'Lone rings!'; x.pow('PRIMES!'); floor.cheer(); A.win(); x.tell('good', `Only primes survived: ${lit.join(', ')}.`); nextBtn(x, 'Next', next); }
      };
      ask();
    },

    /* 5. build even numbers from two primes */
    pair(x, floor, next) {
      const goals = [[10, 1], [16, 1], [24, 1], [24, 2]], seen = new Set(); let i = 0, t;
      const ask = () => {
        x.clear(); const [target, way] = goals[i]; x.prompt(way === 2 ? 'Now make **24** in a **different** way!' : `Join two lone rings to make **${target}** dancers.`); floor.run({ c: 'swarm', n: target });
        const p = pairPicker(x, floor, { options: [2, 3, 5, 7, 11, 13, 17, 19], count: 2, target, onChange: v => {
          clearTimeout(t); if (v.length < 2) return;
          t = setTimeout(() => {
            if (!p.isConnected) return; const s = v[0] + v[1], key = target + ':' + v.slice().sort((a, b) => a - b).join('+');
            if (s !== target) { A.soft(); x.mood('think', 1100); x.tell('try', `${v.join(' + ')} = ${s}. That is ${Math.abs(s - target)} too ${s < target ? 'few' : 'many'}. Tap a number to take it out.`); return; }
            if (seen.has(key)) { A.soft(); x.tell('tip', 'You used that pair last time. Find another way!'); return; }
            seen.add(key); A.good(i + 1); x.pow(`${target}!`); floor.cheer(); x.mood('wow', 1000); p.querySelectorAll('button').forEach(b => { b.disabled = true; }); i++;
            x.tell('good', `${v.join(' + ')} = ${target}. It works!`); nextBtn(x, i < goals.length ? 'Another one' : 'Next', i < goals.length ? ask : next);
          }, 550);
        } }); x.play.append(p);
      };
      ask();
    },

    /* 6. slide the beam and try to empty it */
    double(x, floor, next) {
      const line = el('<p class="line" aria-live="polite"></p>'), chips = el('<div class="chips" aria-label="Places tested"></div>'), tried = [];
      x.prompt('The beam shines from a number to its **double**. Can you find a spot with **no primes**? Test 6 spots.');
      const show = n => { floor.run({ c: 'beam', n, max: 100, lit: true }); const k = primesBetween(n, 2 * n).length; line.textContent = `${n} to ${2 * n}: ${k} prime${k > 1 ? 's' : ''}`; };
      const draw = () => { chips.innerHTML = ''; tried.forEach(n => chips.append(el(`<span class="chip">${n}</span>`))); for (let i = tried.length; i < 6; i++) chips.append(el('<span class="chip empty"></span>')); };
      const rest = n => { if (tried.includes(n) || tried.length >= 6) return; tried.push(n); draw(); A.note(tried.length + 3); if (tried.length === 6) { x.tell('good', 'Never empty! At least one prime is always inside.'); x.mood('wow', 1200); x.pow('EVERY TIME!'); nextBtn(x, 'Next', next); } };
      draw(); x.play.append(line, slider({ min: 2, max: 50, value: 10, label: 'Start of the beam', onMove: show, onRest: rest }), chips); show(10); rest(10);
    }
  };
  window.DDLabs = { LABS, slider, pairPicker, el, btn, nextBtn, divisors };
})();
