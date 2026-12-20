/* The rules of film order. A picture is "egg2": story "egg", moment 2.
   A strip makes sense when every picture is from one story and time only moves one way. No page code here. */
(function (root) {
  const story = f => f.slice(0, -1), moment = f => +f.slice(-1);
  const joinOK = (a, b, dir = 1) => story(a) === story(b) && dir * (moment(b) - moment(a)) > 0;
  const stripOK = (s, dir = 1) => s.every((f, i) => f && (!i || joinOK(s[i - 1], f, dir)));
  const ok = (q, strips) => strips.every(s => stripOK(s, q.dir)) && new Set(strips.map(s => story(s[0]))).size === strips.length;

  /* Every way to fill the empty boxes that makes sense. Swapping two whole strips is the same answer. */
  function solutions(q) {
    const holes = [], out = new Map(), now = q.strips.map(s => s.slice()); q.strips.forEach((s, r) => s.forEach((f, i) => { if (!f) holes.push([r, i]); }));
    (function fill(k, left) {
      if (k === holes.length) { if (ok(q, now)) out.set(now.map(s => s.join()).sort().join('|'), now.map(s => s.slice())); return; }
      const [r, i] = holes[k]; left.forEach((f, n) => { const before = i && now[r][i - 1]; if (before && !joinOK(before, f, q.dir)) return; now[r][i] = f; fill(k + 1, left.filter((_, m) => m !== n)); now[r][i] = null; });
    })(0, q.tray);
    return [...out.values()];
  }

  /* Looks at a finished bench: where is the first join that does not make sense, and what kind of slip is it? */
  function judge(q, strips) {
    if (ok(q, strips)) return { ok: true };
    for (let r = 0; r < strips.length; r++) {
      const s = strips[r], i = s.findIndex((f, k) => k && !joinOK(s[k - 1], f, q.dir)); if (i < 0) continue;
      const a = s[i - 1], b = s[i], mixed = s.some(f => story(f) !== story(a)), turned = s.length > 1 && stripOK(s, -(q.dir || 1));
      return { ok: false, r, i, a, b, kind: mixed ? (q.strips.length > 1 ? 'mix' : 'stray') : turned ? 'dir' : i === 1 && s.slice(1).some(f => !joinOK(a, f, q.dir)) ? 'start' : 'order' };
    }
    return { ok: false, r: 0, i: 1, a: strips[0][0], b: strips[0][1], kind: 'mix' };
  }

  /* Small repeatable random numbers, so a set question always looks the same. */
  const maker = seed => { let s = (seed * 48271 + 11) % 2147483647 || 7; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  const shuffle = (list, rnd) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Mixed up for real: never already in order, and never simply turned around. */
  function mixUp(list, rnd) { let a = list, n = 0; do a = shuffle(list, rnd); while (n++ < 60 && list.length > 2 && (stripOK(a.filter(f => story(f) === story(list[0]))) || stripOK(a.filter(f => story(f) === story(list[0])), -1))); return a; }

  const L = { story, moment, joinOK, stripOK, ok, solutions, judge, maker, shuffle, mixUp };
  if (typeof module !== 'undefined') module.exports = L; else root.Logic = L;
})(typeof window !== 'undefined' ? window : globalThis);
