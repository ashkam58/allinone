/* Checks the maths check:  node test-skills.mjs
   Every answer is worked out a second time here, from the words of the question. */
import fs from "node:fs";
globalThis.window = {};
for (const f of ["apps.js", "courses.js", "src/skills.js"]) (0, eval)(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const { SKILLS, APPS } = window, ids = new Set(APPS.map(a => a.id));
const nums = t => (t.replace(/,(?=\d)/g, "").replace(/−/g, "-").match(/-?\d+(\.\d+)?/g) || []).map(Number), abs = t => nums(t).map(Math.abs);
const fr = t => { const [a, b] = t.split("/").map(Number); return a / b; }, gcd = (a, b) => b ? gcd(b, a % b) : a, near = (a, b) => Math.abs(a - b) < 1e-9, v = x => nums(x)[0];
const unsup = t => t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(d));
const poly = (t, x) => { // value of "x² + 8x + 15"
  let s = 0; for (const m of t.replace(/−/g, "-").replace(/\s/g, "").matchAll(/([+-]?)(\d*)(x²|x)?/g)) { if (!m[0] || m[0] === "+" || m[0] === "-") continue; s += (m[1] === "-" ? -1 : 1) * (m[2] === "" ? 1 : +m[2]) * (m[3] === "x²" ? x * x : m[3] === "x" ? x : 1); } return s; };
const CHECK = {
  frames: (q, a) => a == q.pic[1], make10: (q, a) => nums(q.q)[0] + +a === 10, add20: (q, a) => abs(q.q)[0] + abs(q.q)[1] == a, sub20: (q, a) => abs(q.q)[0] - abs(q.q)[1] == a, tens: (q, a) => abs(q.q)[0] * 10 + abs(q.q)[1] == a,
  compare: (q, a) => +a === Math.max(...q.options.map(Number)), pattern: (q, a) => { const b = q.pic[1]; return a === b[b.length % 3]; }, shapes: (q, a) => a == q.pic[1],
  add100: (q, a) => abs(q.q)[0] + abs(q.q)[1] == a, sub100: (q, a) => abs(q.q)[0] - abs(q.q)[1] == a, skip: (q, a) => { const n = abs(q.q); return n[2] + n[1] - n[0] == a; }, clock: (q, a) => a === `${q.pic[1]}:${q.pic[2]}`, groups: (q, a) => abs(q.q)[0] * abs(q.q)[1] == a,
  place3: (q, a) => Math.floor(abs(q.q)[0] / 10) % 10 * 10 == a, sub0: (q, a) => abs(q.q)[0] - abs(q.q)[1] == a, times: (q, a) => abs(q.q)[0] * abs(q.q)[1] == a, share: (q, a) => abs(q.q)[0] / abs(q.q)[1] == a, fracname: (q, a) => a === `${q.pic[1]}/${q.pic[2]}`,
  perim: (q, a) => v(a) === 2 * (q.pic[1] + q.pic[2]), story2: (q, a) => { const n = abs(q.q); return n[0] * n[1] - n[2] == a; },
  round: (q, a) => Math.round(nums(q.q)[0] / 100) * 100 === v(a), times2: (q, a) => abs(q.q)[0] * abs(q.q)[1] == a, rem: (q, a) => { const [n, b] = abs(q.q), [f, l] = abs(a); return f * b + l === n && l < b; }, factor: (q, a) => abs(q.q)[0] % a === 0 && q.options.filter(o => abs(q.q)[0] % o === 0).length === 1,
  eqfrac: (q, a) => { const t = fr(q.q.match(/\d+\/\d+/)[0]); return near(fr(a), t) && q.options.filter(o => near(fr(o), t)).length === 1; }, fracadd: (q, a) => { const [x, y] = q.q.match(/\d+\/\d+/g).map(fr); return near(fr(a), x + y) && q.options.filter(o => near(fr(o), x + y)).length === 1; },
  deccmp: (q, a) => +a === Math.max(...q.options.map(Number)), area: (q, a) => v(a) === q.pic[1] * q.pic[2], decadd: (q, a) => near(abs(q.q)[0] + abs(q.q)[1], +a), hcf: (q, a) => gcd(...abs(q.q)) == a, multi: (q, a) => { const n = abs(q.q); return n[0] * n[1] * n[2] === v(a); }, volume: (q, a) => abs(q.q).slice(0, 3).reduce((x, y) => x * y) === v(a),
  average: (q, a) => abs(q.q).reduce((x, y) => x + y) / 4 == a, coord: (q, a) => a === `(${q.pic[1]}, ${q.pic[2]})`, intadd: (q, a) => nums(q.q)[0] + nums(q.q)[1] === v(a), fracmul: (q, a) => { const n = abs(q.q); return n[0] / n[1] * n[2] == a; }, ratio: (q, a) => { const [t, x, y] = abs(q.q); return near(t / (x + y) * Math.max(x, y), +a); },
  evalx: (q, a) => { const [x, c, d] = abs(q.q); return c * x + d == a; }, lcm: (q, a) => { const [x, y] = abs(q.q); return x * y / gcd(x, y) == a; }, angline: (q, a) => v(a) + q.pic[1] === 180, pct: (q, a) => abs(q.q)[0] * abs(q.q)[1] / 100 == a,
  intsub: (q, a) => abs(q.q)[0] + abs(q.q)[1] == a, eq2: (q, a) => { const [m, b, c] = abs(q.q); return m * v(a) + b === c; }, expo: (q, a) => { const t = unsup(q.q).match(/\d+/g), b = +q.q[0], e = [...q.q.matchAll(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g)].map(m => +unsup(m[0])); const base = +a.match(/^\d+/)[0], p = +unsup(a.slice(String(base).length)); return t && base ** p === b ** (e[0] + e[1]); },
  discount: (q, a) => { const [n, p] = abs(q.q); return n * (100 - p) / 100 === v(a); }, triang: (q, a) => parseInt(q.pic[1]) + parseInt(q.pic[2]) + v(a) === 180, fracdiv: (q, a) => abs(q.q)[0] / (abs(q.q)[1] / abs(q.q)[2]) == a, likes: (q, a) => { const n = abs(q.q), [x, y] = abs(a); return x === n[0] - n[2] && y === n[1] && /a \+ \d+b$/.test(a); }, median: (q, a) => abs(q.q).sort((x, y) => x - y)[2] == a,
  eqboth: (q, a) => { const m = q.q.replace(/−/g, "-").match(/(\d+)x - (\d+) = (\d+)x ([+-]) (\d+)/), x = v(a); return m[1] * x - m[2] === m[3] * x + (m[4] === "-" ? -1 : 1) * m[5]; }, expand: (q, a) => { const [b, c] = abs(q.q); return [2, 5, 9].every(x => (x + b) * (x + c) === poly(a, x)); }, factorise: (q, a) => { if (!/^\d+\(\d*x \+ \d+\)$/.test(a)) return false; const [g, m, n] = abs(a), [x, y] = abs(q.q); return g * m === x && g * n === y; },
  sqrt: (q, a) => { const n = abs(q.q)[0], [l, h] = abs(a); return l * l < n && n < h * h && h === l + 1; }, pctinc: (q, a) => { const [o, n] = abs(q.q); return near((n - o) / o * 100, v(a)); }, pythag: (q, a) => q.pic[1] ** 2 + q.pic[2] ** 2 === a ** 2, cubes: (q, a) => abs(q.q)[0] ** 3 == a, ci: (q, a) => { const [p, r] = abs(q.q); return Math.round(p * (1 + r / 100) ** 2) === v(a); },
  ident: (q, a) => { const b = abs(q.q)[0]; return [2, 5, 9].every(x => (x + b) ** 2 === poly(a, x)); }, remainder: (q, a) => { const [b, c, k] = abs(q.q); return k * k + b * k + c == a; }, irr: (q, a) => a[0] === "√" && !Number.isInteger(Math.sqrt(abs(a)[0])) && q.options.filter(o => o[0] === "√" && !Number.isInteger(Math.sqrt(abs(o)[0]))).length === 1, onl: (q, a) => { const [m, c] = abs(q.q), on = o => { const [x, y] = abs(o); return y === m * x + c; }; return on(a) && q.options.filter(on).length === 1; },
  sys: (q, a) => { const [s, d] = abs(q.q); return (s + d) / 2 == a; }, extang: (q, a) => abs(q.q)[0] + abs(q.q)[1] === v(a), centre: (q, a) => abs(q.q)[0] / 2 === v(a), slope: (q, a) => { const [x, y, X, Y] = abs(q.q); return (Y - y) / (X - x) == a; },
  quad: (q, a) => { const [s, p] = abs(q.q), [x, y] = nums(a); return x + y === s && x * y === p; }, ap: (q, a) => { const n = abs(q.q); return n[0] + (n[3] - 1) * (n[1] - n[0]) == a; }, sine: (q, a) => a === `${q.pic[2]}/${q.pic[3]}` && q.pic[1] ** 2 + q.pic[2] ** 2 === q.pic[3] ** 2, dist: (q, a) => { const [x, y, X, Y] = abs(q.q); return Math.hypot(X - x, Y - y) == a; },
  pair: (q, a) => { const [, s, t] = abs(q.q); return s - t == a; }, prob: (q, a) => { const [r, b] = abs(q.q); return a === `${r}/${r + b}`; }, similar: (q, a) => { const [x, X, y] = abs(q.q); return X / x * y === v(a); }, tangent: (q, a) => 90 - abs(q.q)[0] === v(a),
  unlike: (q, a) => { const [x, y] = q.q.match(/\d+\/\d+/g).map(fr); return near(fr(a), x + y) && q.options.filter(o => near(fr(o), x + y)).length === 1; }
};
let made = 0; const bad = new Map(), note = (id, m) => bad.set(id, m);
for (const id of SKILLS.all) {
  if (!CHECK[id]) note(id, "has no second check here");
  for (const app of SKILLS.info(id).apps) if (!ids.has(app)) note(id, "unknown app " + app);
  for (let i = 0; i < 2000 && !bad.has(id); i++) {
    const q = SKILLS.make(id); made++;
    if (new Set(q.options).size !== 4 || !q.options.includes(q.answer)) note(id, "options " + q.options);
    else if (/NaN|undefined|Infinity/.test(JSON.stringify(q))) note(id, "broken text " + JSON.stringify(q));
    else if (q.options.some(o => /^−?0(\D|$)/.test(o) && id !== "deccmp" && id !== "irr" && o !== "0") || q.options.some(o => /^-/.test(o))) note(id, "odd option " + q.options);
    else if (!CHECK[id](q, q.answer)) note(id, `wrong answer: ${q.q} ${JSON.stringify(q.pic || "")} -> ${q.answer}`);
    else { const twins = q.options.filter(o => o !== q.answer && !/^[a-z]/.test(o) && CHECK[id](q, o)); if (twins.length) note(id, `two right answers: ${q.q} -> ${q.answer} and ${twins}`); }
  }
}
for (const [g, list] of Object.entries(SKILLS.GRADES)) if (list.length !== 8 || list.some(s => !SKILLS.all.includes(s))) note("grade " + g, list.join());
console.log(`${SKILLS.all.length} skills, ${made} questions, problems: ${bad.size}`);
for (const [id, m] of bad) console.log(" -", id, m);
if (bad.size) process.exit(1);
if (process.argv[2] === "show") for (const g in SKILLS.GRADES) console.log(`\nGrade ${g}\n` + SKILLS.GRADES[g].map(s => { const q = SKILLS.make(s); return `  ${q.q}  [${q.options.join(" | ")}]  = ${q.answer}. ${q.why}`; }).join("\n"));
