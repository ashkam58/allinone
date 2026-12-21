/* Lantern puzzle engine (Akari rules). No DOM: also runs in Node for tests.
   A board is a list of strings: '.' open square, '#' plain wall, '0'-'4' number wall, '?' wall with a hidden number.
   A state is a flat array, one entry per square: 0 blank, 1 lantern, -1 dot ("no lantern here"). */
(function (root) {
  const cache = new Map();
  function shape(rows) { // geometry that never changes while solving
    const key = rows.join('/'); if (cache.has(key)) return cache.get(key);
    const H = rows.length, W = rows[0].length, N = H * W, open = [], num = [], see = [], side = [], at = (r, c) => r * W + c, flat = rows.join('');
    for (let i = 0; i < N; i++) { open[i] = flat[i] === '.'; num[i] = /[0-4]/.test(flat[i]) ? +flat[i] : -1; }
    for (let i = 0; i < N; i++) {
      const r = Math.floor(i / W), c = i % W; see[i] = []; side[i] = [];
      for (const [dr, dc] of [[-1, 0], [0, 1], [1, 0], [0, -1]]) {
        let y = r + dr, x = c + dc; if (y >= 0 && y < H && x >= 0 && x < W && open[at(y, x)]) side[i].push(at(y, x));
        if (open[i]) while (y >= 0 && y < H && x >= 0 && x < W && open[at(y, x)]) { see[i].push(at(y, x)); y += dr; x += dc; }
      }
    }
    const s = { H, W, N, open, num, see, side, walls: num.map((n, i) => n >= 0 ? i : -1).filter(i => i >= 0), cells: open.map((o, i) => o ? i : -1).filter(i => i >= 0) };
    if (cache.size > 600) cache.clear(); cache.set(key, s); return s;
  }
  const blank = rows => Array(rows.length * rows[0].length).fill(0);
  const lit = (rows, st) => { const S = shape(rows), L = Array(S.N).fill(0); S.cells.forEach(i => { if (st[i] === 1) { L[i]++; S.see[i].forEach(j => L[j]++); } }); return L; };

  function look(rows, st) { // everything the rules say about the position right now
    const S = shape(rows), L = lit(rows, st), clash = S.cells.filter(i => st[i] === 1 && L[i] > 1), free = i => S.open[i] && st[i] === 0 && L[i] === 0;
    const over = S.walls.filter(w => S.side[w].filter(i => st[i] === 1).length > S.num[w]), short = S.walls.filter(w => S.side[w].filter(i => st[i] === 1).length < S.num[w]), dark = S.cells.filter(i => !L[i]);
    return { L, clash, over, short, dark, free, solved: !clash.length && !over.length && !short.length && !dark.length };
  }
  /* A dead end: too many lanterns, not enough room, or a square that can never be lit. */
  function broken(rows, st) {
    const S = shape(rows), v = look(rows, st); if (v.clash.length) return { why: 'clash', cells: v.clash };
    for (const w of S.walls) { const on = S.side[w].filter(i => st[i] === 1).length, room = S.side[w].filter(v.free).length; if (on > S.num[w]) return { why: 'over', wall: w }; if (on + room < S.num[w]) return { why: 'room', wall: w }; }
    for (const i of v.dark) if (!v.free(i) && !S.see[i].some(v.free)) return { why: 'dark', cell: i };
    return null;
  }

  /* The five ninja moves, easiest first. max = how clever the solver may be (1 easy, 2 medium, 3 hard). */
  function nextStep(rows, st, max = 3, depth = 0) {
    const S = shape(rows), v = look(rows, st), need = w => S.num[w] - S.side[w].filter(i => st[i] === 1).length;
    for (const w of S.walls) { const room = S.side[w].filter(v.free); if (need(w) === 0 && room.length) return { why: 'full', wall: w, cells: room, v: -1 }; }
    for (const w of S.walls) { const room = S.side[w].filter(v.free); if (need(w) > 0 && need(w) === room.length) return { why: 'enough', wall: w, cells: room, v: 1 }; }
    for (const i of v.dark) { const c = [i, ...S.see[i]].filter(v.free); if (c.length === 1) return { why: 'only', dark: i, cells: c, v: 1 }; }
    if (max < 2) return null;
    for (const w of S.walls) if (need(w) > 0) {
      const room = S.side[w].filter(v.free), bad = S.cells.filter(x => v.free(x) && room.filter(i => i !== x && !S.see[x].includes(i)).length + (room.includes(x) ? 1 : 0) < need(w));
      if (bad.length) return { why: 'shadow', wall: w, cells: bad, v: -1 };
    }
    if (max < 3 || depth) return null;
    let best = null;
    for (const x of S.cells.filter(v.free)) for (const t of [1, -1]) {
      const s = st.slice(); s[x] = t; const chain = []; let end;
      while (!(end = broken(rows, s))) { const n = nextStep(rows, s, 2, 1); if (!n || (best && chain.length >= best.chain.length)) break; n.cells.forEach(i => { s[i] = n.v; }); chain.push(n); }
      if (end && (!best || chain.length < best.chain.length)) best = { why: 'whatif', cells: [x], v: -t, try: t, chain, end };
      if (best && !best.chain.length) return best;
    }
    return best;
  }
  function solve(rows, max = 3, start) {
    const st = start ? start.slice() : blank(rows), steps = []; let hard = 0;
    for (let s; !look(rows, st).solved && (s = nextStep(rows, st, max));) { s.cells.forEach(i => { st[i] = s.v; }); steps.push(s); hard = Math.max(hard, s.why === 'whatif' ? 3 : s.why === 'shadow' ? 2 : 1); if (steps.length > 300) break; }
    return { done: look(rows, st).solved, state: st, steps, hard };
  }

  /* Every solution (as sorted lists of lantern squares), up to a limit. */
  function solutions(rows, limit = 2, start) {
    const S = shape(rows), out = [];
    (function go(st) {
      if (out.length >= limit || broken(rows, st)) return; const v = look(rows, st);
      if (!v.dark.length) { if (v.solved) out.push(S.cells.filter(i => st[i] === 1)); return; }
      let pick = null; for (const i of v.dark) { const c = [i, ...S.see[i]].filter(v.free); if (!pick || c.length < pick.length) pick = c; }
      const s = st.slice(); for (const c of pick) { s[c] = 1; go(s.slice()); s[c] = -1; }
    })(start ? start.slice() : blank(rows));
    return out;
  }

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* Random board with one answer whose hardest move is exactly `hard`. Solving it by logic proves the answer is the only one. */
  function generate(n, hard, seed, tries = 400) {
    const R = rng(seed), shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    for (let k = 0; k < tries; k++) {
      const g = Array(n * n).fill('.'), want = Math.round(n * n * (.17 + R() * .1)); let put = 0;
      while (put < want) { const i = Math.floor(R() * n * n); if (g[i] !== '.') continue; g[i] = '#'; put++; const j = n * n - 1 - i; if (g[j] === '.') { g[j] = '#'; put++; } }
      const rowsOf = a => Array.from({ length: n }, (_, r) => a.slice(r * n, r * n + n).join('')), S = shape(rowsOf(g));
      if (S.cells.filter(i => !S.see[i].length).length > (n > 6 ? 1 : 0)) continue;
      const st = blank(rowsOf(g)), L = Array(n * n).fill(0); for (const i of shuffle(S.cells.slice())) if (!L[i]) { st[i] = 1; L[i] = 1; S.see[i].forEach(j => { L[j] = 1; }); }
      const walls = g.map((x, i) => x === '#' ? i : -1).filter(i => i >= 0); walls.forEach(w => { g[w] = String(S.side[w].filter(i => st[i] === 1).length); });
      if (!solve(rowsOf(g), hard).done) continue;
      for (const w of shuffle(walls)) { const keep = g[w]; g[w] = '#'; if (!solve(rowsOf(g), hard).done) g[w] = keep; }
      const rows = rowsOf(g), s = solve(rows, hard); if (s.hard === hard && s.steps.length >= n) return rows;
    }
    return null;
  }
  /* Squares that light reaches from x, with their distance, for the glow animation. */
  function beam(rows, x) { const S = shape(rows); return [x, ...S.see[x]].map(i => [i, Math.abs(Math.floor(i / S.W) - Math.floor(x / S.W)) + Math.abs(i % S.W - x % S.W)]); }

  const L = { shape, blank, lit, look, broken, nextStep, solve, solutions, generate, beam, rng };
  if (typeof module !== 'undefined') module.exports = L; else root.Logic = L;
})(typeof window !== 'undefined' ? window : globalThis);
