/* Bridge puzzle engine (Hashi rules). No DOM: also runs in Node for tests.
   A board is a list of strings: '.' water, '0'-'8' an island and its number, '?' an island with a hidden number.
   A "link" is a pair of islands that face each other with only water between them.
   A state is { v, m }, one entry per link: v = bridges built (0-2), m = the most that may go there (2 until a buoy says otherwise). */
(function (root) {
  const cache = new Map();
  function shape(rows) { // geometry that never changes while solving
    const key = rows.join('/'); if (cache.has(key)) return cache.get(key);
    const H = rows.length, W = rows[0].length, isl = [], at = {}, links = [];
    rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') { at[y * W + x] = isl.length; isl.push({ x, y, n: c === '?' ? null : +c, cell: y * W + x, ways: [] }); } }));
    isl.forEach((p, a) => { for (const [dx, dy] of [[1, 0], [0, 1]]) { const gap = []; let x = p.x + dx, y = p.y + dy; while (x < W && y < H && at[y * W + x] === undefined) { gap.push(y * W + x); x += dx; y += dy; } if (x < W && y < H && gap.length) links.push({ a, b: at[y * W + x], flat: !!dx, gap, cross: [] }); } });
    links.forEach((e, i) => { isl[e.a].ways.push(i); isl[e.b].ways.push(i); links.forEach((f, j) => { if (e.flat !== f.flat && e.gap.some(c => f.gap.includes(c))) e.cross.push(j); }); });
    const s = { H, W, isl, at, links, N: isl.length, other: (e, i) => links[e].a === i ? links[e].b : links[e].a, total: isl.reduce((t, p) => t + (p.n || 0), 0) };
    if (cache.size > 800) cache.clear(); cache.set(key, s); return s;
  }
  const blank = rows => { const k = shape(rows).links.length; return { v: Array(k).fill(0), m: Array(k).fill(2) }; }, copy = s => ({ v: s.v.slice(), m: s.m.slice() });

  /* ---------- reading a position ---------- */
  const have = (S, s, i) => S.isl[i].ways.reduce((t, e) => t + s.v[e], 0), need = (S, s, i) => S.isl[i].n === null ? 2 * S.isl[i].ways.length : S.isl[i].n - have(S, s, i);
  const crossed = (S, s, e) => S.links[e].cross.some(x => s.v[x] > 0);
  function room(S, s, e, o = {}) { // how many more bridges could still go on this link. o switches off one kind of limit, to find out which limit matters
    if (!o.cross && crossed(S, s, e)) return 0; const l = S.links[e], i = o.far; let r = s.m[e] - s.v[e];
    if (o.full) { r = Math.max(0, 2 - s.v[e]); return Math.max(0, Math.min(r, need(S, s, i))); }
    return Math.max(0, Math.min(r, need(S, s, l.a), need(S, s, l.b)));
  }
  function groups(S, s, open) { // islands joined by bridges (or, with open, by bridges that could still be built)
    const g = Array(S.N).fill(-1), out = []; for (let i = 0; i < S.N; i++) if (g[i] < 0) { const q = [i], list = []; g[i] = out.length; while (q.length) { const p = q.pop(); list.push(p); for (const e of S.isl[p].ways) if (s.v[e] || (open && room(S, s, e))) { const j = S.other(e, p); if (g[j] < 0) { g[j] = out.length; q.push(j); } } } out.push(list.sort((a, b) => a - b)); }
    return out;
  }
  function look(rows, s) {
    const S = shape(rows), over = [], short = []; S.isl.forEach((p, i) => { if (p.n === null) return; const k = need(S, s, i); if (k < 0) over.push(i); if (k > 0) short.push(i); });
    const parts = groups(S, s), numbers = !over.length && !short.length; return { over, short, parts, numbers, solved: numbers && parts.length === 1 };
  }
  /* A dead end: too many bridges, not enough room, or islands that can never be reached. */
  function broken(rows, s) {
    const S = shape(rows); for (let i = 0; i < S.N; i++) { const k = need(S, s, i); if (k < 0) return { why: 'over', isle: i }; if (S.isl[i].n !== null && S.isl[i].ways.reduce((t, e) => t + room(S, s, e), 0) < k) return { why: 'room', isle: i }; }
    const g = groups(S, s, true); if (g.length > 1) { g.sort((a, b) => a.length - b.length); return { why: 'cut', isles: g[0] }; } return null;
  }

  /* ---------- the six moves, easiest first ----------
     A step is { why, isle, put: [[link, howMany]], cap: [link, most] }. max: 1 counting only, 2 adds blocked ways and cut-offs, 3 adds "what if". */
  const ORDER = ['allin', 'each', 'full', 'blocked', 'cut', 'whatif'];
  function count(S, s, i) { // what one island forces, just by counting
    const k = need(S, s, i), ways = S.isl[i].ways; if (S.isl[i].n === null || k <= 0) return null;
    const force = o => { const r = ways.map(e => room(S, s, e, o)), T = r.reduce((a, b) => a + b, 0); return { r, T, put: ways.map((e, j) => [e, k - (T - r[j])]).filter(p => p[1] > 0) }; }, now = force({}); if (!now.put.length || now.T < k) return null;
    const same = o => { const f = force(o); return f.put.length === now.put.length && f.put.every((p, j) => p[0] === now.put[j][0] && p[1] === now.put[j][1]); };
    const open = ways.filter((e, j) => now.r[j] > 0); let why;
    if (!same({ cross: 1 })) why = 'blocked'; else if (!same({ full: 1, far: i })) why = 'full'; else why = now.T === k || open.length === 1 ? 'allin' : 'each';
    return { why, isle: i, put: now.put };
  }
  function cutOff(S, s, rows) {
    let best = null; const keep = c => { if (!best || c.size < best.size) best = c; };
    for (let e = 0; e < S.links.length; e++) {
      const r = room(S, s, e); if (!r) continue;
      { const t = copy(s); t.v[e] += r; const g = groups(S, t, true); if (g.length > 1) { const p = g.find(x => x.includes(S.links[e].a)), q = g.filter(x => x !== p).flat(), lone = p.length <= q.length ? p : q; keep({ why: 'cut', link: e, cap: [e, t.v[e] - 1], isles: lone, put: [], size: lone.length }); } }
      if (!s.v[e]) { const t = copy(s); t.m[e] = 0; const g = groups(S, t, true); if (g.length > 1) { const lone = g.sort((a, b) => a.length - b.length)[0]; keep({ why: 'cut', link: e, put: [[e, 1]], isles: lone, size: lone.length + .5 }); } }
    }
    return best;
  }
  function apply(s, step) { step.put.forEach(([e, n]) => { s.v[e] += n; }); if (step.cap) s.m[step.cap[0]] = step.cap[1]; return s; }
  function nextStep(rows, s, max = 3, depth = 0) {
    const S = shape(rows); let best = null; for (let i = 0; i < S.N; i++) { const c = count(S, s, i); if (c && (max > 1 || c.why !== 'blocked') && (!best || ORDER.indexOf(c.why) < ORDER.indexOf(best.why))) best = c; if (best && best.why === 'allin') break; }
    if (best || max < 2) return best; best = cutOff(S, s, rows); if (best || max < 3 || depth) return best;
    for (let e = 0; e < S.links.length; e++) { const r = room(S, s, e); if (!r) continue;
      for (const t of r > 1 ? [1, 2, 0] : [1, 0]) { const a = copy(s); if (t) a.v[e] += t; else a.m[e] = a.v[e]; const chain = []; let end; while (!(end = broken(rows, a))) { const n = nextStep(rows, a, 2, 1); if (!n || (best && chain.length >= best.chain.length)) break; apply(a, n); chain.push(n); }
        if (end && (!best || chain.length < best.chain.length)) best = t ? { why: 'whatif', link: e, try: t, put: [], cap: [e, s.v[e] + t - 1], chain, end } : { why: 'whatif', link: e, try: 0, put: [[e, 1]], chain, end }; } }
    return best;
  }
  function solve(rows, max = 3, start) {
    const s = start ? copy(start) : blank(rows), steps = [], used = {}; for (let k; !look(rows, s).solved && !broken(rows, s) && (k = nextStep(rows, s, max));) { apply(s, k); steps.push(k); used[k.why] = (used[k.why] || 0) + 1; if (steps.length > 300) break; }
    return { done: look(rows, s).solved, state: s, steps, used, hard: used.whatif ? 3 : used.cut || used.blocked ? 2 : 1 };
  }
  /* Every solution (as lists of bridge counts), up to a limit. With loose, islands do not have to be joined in one group. */
  function solutions(rows, limit = 2, start, loose) {
    const S = shape(rows), out = []; (function go(s) {
      for (;;) { if (out.length >= limit) return; let bad = false, step = null; for (let i = 0; i < S.N; i++) { const k = need(S, s, i); if (k < 0 || (S.isl[i].n !== null && S.isl[i].ways.reduce((t, e) => t + room(S, s, e), 0) < k)) { bad = true; break; } step = step || count(S, s, i); } if (bad || (!loose && groups(S, s, true).length > 1)) return; if (!step) break; apply(s, step); }
      const e = S.links.findIndex((_, j) => room(S, s, j) > 0); if (e < 0) { const l = look(rows, s); if (l.numbers && (loose || l.solved)) out.push(s.v.slice()); return; }
      for (let r = room(S, s, e), x = 0; x <= r; x++) { const t = copy(s); t.v[e] += x; t.m[e] = t.v[e]; go(t); }
    })(start ? copy(start) : blank(rows)); return out;
  }
  const filled = v => ({ v: v.slice(), m: v.map(() => 2) });

  /* ---------- making boards ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function grow(W, H, N, R) { // islands spread out from a first one, so every board can be joined up
    const g = Array(W * H).fill(0), isl = [], sum = [], dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], put = (x, y) => { isl.push([x, y]); sum.push(0); g[y * W + x] = isl.length; }; put(Math.floor(R() * W), Math.floor(R() * H));
    for (let t = 0; t < 500 && isl.length < N; t++) { const i = Math.floor(R() * isl.length), [dx, dy] = dirs[Math.floor(R() * 4)], d = 2 + Math.floor(R() * 3); let [x, y] = isl[i], ok = true; for (let k = 1; k <= d && ok; k++) { x += dx; y += dy; ok = x >= 0 && y >= 0 && x < W && y < H && !g[y * W + x]; }
      if (!ok || dirs.some(([a, b]) => x + a >= 0 && x + a < W && (g[(y + b) * W + x + a] || 0) > 0)) continue; const n = R() < .45 ? 2 : 1; for (let k = 1; k < d; k++) g[(isl[i][1] + dy * k) * W + isl[i][0] + dx * k] = -1; put(x, y); sum[i] += n; sum[sum.length - 1] += n; }
    if (isl.length < N) return null; const write = () => Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => g[y * W + x] > 0 ? String(sum[g[y * W + x] - 1]) : '.').join(''));
    for (const l of shape(write()).links) if (R() < .35 && l.gap.every(c => !g[c])) { const S = shape(write()), a = S.isl[l.a], b = S.isl[l.b]; l.gap.forEach(c => { g[c] = -1; }); sum[g[a.cell] - 1]++; sum[g[b.cell] - 1]++; } // a few loops
    return write();
  }
  /* Random board with exactly one answer. want(result) picks the kind of thinking it needs. */
  function generate([W, H, N], want, seed, tries = 3000) {
    const R = rng(seed); for (let k = 0; k < tries; k++) { const b = grow(W, H, N, R); if (!b) continue; const s = solve(b, 2), done = s.done ? s : want.whatif ? solve(b, 3) : null; if (!done || !done.done || !want.test(done)) continue; if (solutions(b, 2).length === 1) return b; } return null;
  }
  const L = { shape, blank, copy, have, need, room, crossed, groups, look, broken, nextStep, apply, solve, solutions, filled, grow, generate, rng, ORDER };
  if (typeof module !== 'undefined') module.exports = L; else root.Logic = L;
})(typeof window !== 'undefined' ? window : globalThis);
