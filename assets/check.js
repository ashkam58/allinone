/* The maths check. Eight questions, then a second try at anything missed, so one
   slip does not count as a gap. Nothing is saved or sent: the result stays on
   this page until the parent chooses to send it on WhatsApp. */
(() => {
  "use strict";
  const { SKILLS, APPS, COURSES, LF, SITE } = window, { esc } = LF;
  const box = document.getElementById("check");
  if (!box) return;
  const COLORS = { red: "#FF4F8B", blue: "#3DA5FF", green: "#2ED47A", yellow: "#FFD23F" };
  const el = html => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  // ---------- pictures ----------
  const svg = (w, h, inside, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${inside}</svg>`;
  const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#1B1B2F" stroke-width="3"/>`;
  const text = (x, y, t, size = 22, at = "middle") => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="${at}" fill="#1B1B2F">${esc(t)}</text>`;
  const PICS = {
    frames: n => { let s = ""; for (let f = 0; f < Math.ceil(n / 10); f++) for (let i = 0; i < 10; i++) { const x = 34 + (i % 5) * 46 + f * 258, y = 34 + Math.floor(i / 5) * 46; s += `<rect x="${x - 23}" y="${y - 23}" width="46" height="46" fill="#fff" stroke="#1B1B2F" stroke-width="3"/>` + (f * 10 + i < n ? dot(x, y, 16, COLORS.red) : ""); } return svg(Math.ceil(n / 10) * 258 - 6, 108, s, "Ten frames with dots"); },
    beads: list => svg(list.length * 46 + 46, 56, list.map((c, i) => dot(28 + i * 46, 28, 18, COLORS[c])).join("") + text(28 + list.length * 46, 37, "?", 30), "A row of beads: " + list.join(", ")),
    shape: n => svg(180, 170, `<polygon points="${Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i + (n === 4 ? .5 : 0)) * 2 * Math.PI / n; return `${90 + 72 * Math.cos(a)},${86 + 72 * Math.sin(a)}`; }).join(" ")}" fill="${COLORS.blue}" stroke="#1B1B2F" stroke-width="5" stroke-linejoin="round"/>`, "A shape with straight sides"),
    clock: (h, m) => { const hand = (deg, len, w) => `<line x1="100" y1="100" x2="${100 + len * Math.sin(deg * Math.PI / 180)}" y2="${100 - len * Math.cos(deg * Math.PI / 180)}" stroke="#1B1B2F" stroke-width="${w}" stroke-linecap="round"/>`; return svg(200, 200, `<circle cx="100" cy="100" r="92" fill="#fff" stroke="#1B1B2F" stroke-width="6"/>` + Array.from({ length: 12 }, (_, i) => text(100 + 72 * Math.sin((i + 1) * Math.PI / 6), 108 - 72 * Math.cos((i + 1) * Math.PI / 6), i + 1, 20)).join("") + hand(h * 30 + m / 2, 42, 9) + hand(m * 6, 64, 5), "A clock face"); },
    groups: (g, n) => svg(g * 104, 104, Array.from({ length: g }, (_, i) => `<circle cx="${52 + i * 104}" cy="52" r="47" fill="#fff" stroke="#1B1B2F" stroke-width="3" stroke-dasharray="7 6"/>` + Array.from({ length: n }, (_, k) => dot(52 + i * 104 + (n === 1 ? 0 : 25 * Math.cos(k * 2 * Math.PI / n)), 52 + 25 * Math.sin(k * 2 * Math.PI / n), 10, COLORS.red)).join("")).join(""), `${g} groups of dots`),
    bar: (n, d) => svg(420, 80, Array.from({ length: d }, (_, i) => `<rect x="${4 + i * 412 / d}" y="6" width="${412 / d}" height="66" fill="${i < n ? COLORS.red : "#fff"}" stroke="#1B1B2F" stroke-width="4"/>`).join(""), `A bar cut into ${d} equal parts, some coloured`),
    rect: (w, h, u) => { const k = Math.min(300 / w, 130 / h), W = w * k, H = h * k; return svg(W + 120, H + 50, `<rect x="10" y="8" width="${W}" height="${H}" fill="${COLORS.yellow}" stroke="#1B1B2F" stroke-width="5"/>` + text(10 + W / 2, H + 38, `${w} ${u}`) + text(W + 24, 16 + H / 2, `${h} ${u}`, 22, "start"), `A rectangle, ${w} by ${h} ${u}`); },
    grid: (x, y) => { let s = ""; for (let i = 0; i <= 7; i++) s += `<path d="M${30 + i * 30} 20V230M30 ${230 - i * 30}H240" stroke="#B9B9C9" stroke-width="1.5"/>` + text(30 + i * 30, 250, i, 15) + (i ? text(16, 235 - i * 30, i, 15) : ""); return svg(260, 258, s + `<path d="M30 14V230H246" fill="none" stroke="#1B1B2F" stroke-width="4"/>` + dot(30 + x * 30, 230 - y * 30, 9, COLORS.red), "A coordinate grid with one point marked"); },
    line: (a, b, at) => { const X = v => 20 + (v - a) * 460 / (b - a); let s = `<path d="M14 40H486" stroke="#1B1B2F" stroke-width="4"/>`; for (let v = a; v <= b; v++) s += `<path d="M${X(v)} 32V48" stroke="#1B1B2F" stroke-width="3"/>` + (v % 2 ? "" : text(X(v), 70, v < 0 ? "−" + -v : v, 15)); return svg(500, 80, s + dot(X(at), 40, 10, COLORS.red), "A number line"); },
    angle: a => { const r = a * Math.PI / 180, x = 160 + 130 * Math.cos(r), y = 150 - 130 * Math.sin(r); return svg(320, 180, `<path d="M15 150H305" stroke="#1B1B2F" stroke-width="5"/><path d="M160 150L${x} ${y}" stroke="${COLORS.red}" stroke-width="6" stroke-linecap="round"/>` + text(160 + 62 * Math.cos(r / 2), 156 - 62 * Math.sin(r / 2) - 4, a + "°", 22) + text(160 + 60 * Math.cos((r + Math.PI) / 2), 150 - 56 * Math.sin((r + Math.PI) / 2), "?", 28), `A straight line with a ray. One angle is ${a} degrees`); },
    balance: (l, r) => svg(420, 130, `<path d="M210 120V44M150 122H270" stroke="#1B1B2F" stroke-width="8" stroke-linecap="round"/><path d="M60 44H360" stroke="#1B1B2F" stroke-width="7" stroke-linecap="round"/><rect x="20" y="46" width="130" height="50" rx="10" fill="${COLORS.yellow}" stroke="#1B1B2F" stroke-width="4"/><rect x="270" y="46" width="130" height="50" rx="10" fill="${COLORS.blue}" stroke="#1B1B2F" stroke-width="4"/>` + text(85, 79, l, 24) + text(335, 79, r, 24), `A balance: ${l} equals ${r}`),
    tri: (a, b, c) => svg(320, 190, `<path d="M20 165H300L130 20Z" fill="${COLORS.yellow}" stroke="#1B1B2F" stroke-width="5" stroke-linejoin="round"/>` + text(66, 156, a, 20) + text(246, 156, b, 20) + text(138, 68, c, 26), `A triangle with angles ${a} and ${b}`),
    right: (b, h, c, mark) => svg(330, 210, `<path d="M20 170H260V30Z" fill="${COLORS.yellow}" stroke="#1B1B2F" stroke-width="5" stroke-linejoin="round"/><path d="M238 170V148H260" fill="none" stroke="#1B1B2F" stroke-width="4"/>` + text(140, 198, b) + text(272, 108, h, 22, "start") + text(120, 88, c, 24) + (mark ? text(72, 162, mark, 22) : ""), "A right-angled triangle")
  };

  // ---------- the check ----------
  let grade = 5, queue = [], log = [], at = 0, first = 8;
  const started = new URLSearchParams(location.search).get("grade");
  function start(g) {
    grade = g; log = []; at = 0; first = 8;
    queue = SKILLS.GRADES[g].map(SKILLS.make);
    ask();
  }
  function ask() {
    const q = queue[at], again = at >= first;
    const words = { red: 1, blue: 1, green: 1, yellow: 1 };
    box.replaceChildren(el(`<div class="ask"><div class="progress" role="img" aria-label="Question ${at + 1} of ${queue.length}">${queue.map((_, i) => `<i class="${i < at ? "done" : i === at ? "now" : ""}"></i>`).join("")}</div>
<p class="step">${again ? "One more like this one" : `Question ${at + 1} of ${first}`}</p>
<h2 tabindex="-1">${esc(q.q)}</h2>${q.pic ? `<div class="pic-q">${PICS[q.pic[0]](...q.pic.slice(1))}</div>` : ""}
<div class="answers">${q.options.map(o => `<button type="button" data-answer="${esc(o)}">${words[o] ? `<span class="bead" style="background:${COLORS[o]}"></span>` : ""}${esc(o)}</button>`).join("")}</div>
<button type="button" class="unsure" data-answer="">I'm not sure yet</button></div>`));
    document.body.classList.add("checking");
    box.querySelector("h2").focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0 || box.getBoundingClientRect().bottom > innerHeight) box.scrollIntoView({ block: "start", behavior: "instant" });
  }
  function answer(value) {
    const q = queue[at];
    log.push({ ...q, value, ok: value === q.answer, again: at >= first });
    at++;
    if (at === first && queue.length === first) queue.push(...log.filter(x => !x.ok).slice(0, 4).map(x => { let n; do n = SKILLS.make(x.id); while (n.q === x.q && !n.pic); return n; }));
    at < queue.length ? ask() : result();
  }

  // ---------- the result ----------
  const list = names => names.length < 2 ? names.join("") : names.slice(0, -1).join(", ") + " and " + names.at(-1);
  function result() {
    document.body.classList.remove("checking");
    const strong = [], nearly = [], practise = [];
    for (const id of SKILLS.GRADES[grade]) {
      const tries = log.filter(x => x.id === id), [a, b] = tries;
      (a.ok ? strong : b?.ok ? nearly : practise).push(id);
    }
    const name = id => SKILLS.info(id).name, low = ids => list(ids.map(id => /^(HCF|LCM|Pyth)/.test(name(id)) ? name(id) : name(id)[0].toLowerCase() + name(id).slice(1)));
    const focus = [...practise, ...nearly], course = COURSES.find(c => c.id === (grade < 3 ? "c1" : "c" + grade));
    const weekOf = id => course.weeks.find(w => SKILLS.info(id).week.test(w[1]) || SKILLS.info(id).week.test(w[2]));
    const apps = [...new Set(focus.flatMap(id => SKILLS.info(id).apps))].slice(0, 6).map(id => APPS.find(a => a.id === id));
    const row = (id, kind) => { const w = kind !== "strong" && weekOf(id); return `<li><b>${esc(name(id))}</b>${w ? `<span>${esc(w[0])} of the ${esc(course.name)} plan</span>` : ""}</li>`; };
    const block = (title, note, ids, kind) => ids.length ? `<section class="group ${kind}"><h3>${title}</h3><p>${note}</p><ul>${ids.map(id => row(id, kind)).join("")}</ul></section>` : "";
    const below = practise.length > 4 && grade > 1 ? grade - 1 : 0;       // most of it was new: look one grade earlier
    const msg = `Hi LearnFun! My child is in Grade ${grade} and did the maths check.\nGoing well: ${strong.length ? low(strong) : "still finding out"}.\n${focus.length ? `To practise: ${low(focus)}.\n` : ""}I would like to book a free demo class.`;
    box.replaceChildren(el(`<div class="result"><h2 tabindex="-1">${below ? `Let's find a comfortable start in Grade ${below}` : !focus.length ? "All eight topics are going well" : practise.length ? `Start with ${esc(low(practise.slice(0, 2)))}` : "Nearly there on everything"}</h2>
<p class="intro">${below ? `Many Grade ${grade} topics are still new or have faded, which is common after a break. The Grade ${below} check will show where to begin. ` : focus.length ? `${strong.length} of 8 Grade ${grade} topics were right first time. ` : `Try Grade ${Math.min(10, grade + 1)} next for a stretch. `}This is a quick look, not an exam. A bad morning can change it.</p>
<div class="groups">${block("Practise first", "This is the place to begin.", practise, "practise")}${block("Nearly there", "Missed once, then right.", nearly, "nearly")}${block("Going well", "Right the first time.", strong, "strong")}</div>
<div class="actions">${below ? `<button type="button" class="btn big go" data-grade-pick="${below}">Try the Grade ${below} check</button>` : ""}<a class="btn big ink" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Send this to a teacher</a><a class="btn big" href="${course.path || `/classes/${course.slug}/`}">See the ${esc(course.name)} plan</a><button type="button" class="btn big" data-again>Try again</button></div>
<p class="note">Sending it opens WhatsApp with the result written for you. Nothing is sent until you press send there.</p>
${apps.length ? `<section id="results"><h3>Free apps for ${practise.length || nearly.length ? "these topics" : "more practice"}</h3>${LF.cards(apps)}</section>` : ""}
<section class="review"><h3>Look back at the questions</h3>${log.map(x => `<details><summary>${esc(x.q)}<span>${x.ok ? "Right" : x.value ? "Not yet" : "Not sure"}</span></summary>${x.pic ? `<div class="pic-q">${PICS[x.pic[0]](...x.pic.slice(1))}</div>` : ""}<p>${x.ok ? `Answer: <b>${esc(x.answer)}</b>.` : `${x.value ? `You chose ${esc(x.value)}. ` : ""}The answer is <b>${esc(x.answer)}</b>.`} ${esc(x.why)}</p></details>`).join("")}</section></div>`));
    box.querySelector("h2").focus({ preventScroll: true });
    box.scrollIntoView({ block: "start", behavior: "instant" });
  }

  box.addEventListener("click", e => {
    const g = e.target.closest("[data-grade-pick]"), a = e.target.closest("[data-answer]");
    if (g) start(Number(g.dataset.gradePick));
    else if (a) answer(a.dataset.answer);
    else if (e.target.closest("[data-again]")) start(grade);
  });
  if (/^([1-9]|10)$/.test(started || "")) start(Number(started));
})();
