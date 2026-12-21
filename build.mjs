/* Builds the whole site into dist/. Vercel runs this on every push.
   On your computer:  npm start   (builds, then opens http://localhost:5188) */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { COURSE, LESSONS } from "./codequest/search.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(ROOT, "dist");
globalThis.window = {};
for (const f of ["site.js", "apps.js", "courses.js", "guides.js", "src/cards.js", "src/skills.js"]) (0, eval)(fs.readFileSync(path.join(ROOT, f), "utf8"));
const { SITE, APPS, COURSES, GUIDES, GUIDES_UPDATED, SKILLS, LF } = window, { SUBJECTS, esc, slug, plural, gradeText, cards, groups } = LF;

const lessons = JSON.parse(fs.readFileSync(path.join(ROOT, "codequest/lessons.json"), "utf8")).map(l => {
  if (!LESSONS[l.id]) throw new Error(`codequest/search.js: lesson ${l.id} needs an address, a question and an answer`);
  const [s, q, a] = LESSONS[l.id];
  return { ...l, q, a, path: `${COURSE.path}${s}/` };
});
if (new Set(lessons.map(l => l.path)).size !== lessons.length) throw new Error("codequest/search.js: two lessons have the same address");

const host = process.env.SITE_URL || SITE.address;
const BASE = (host.startsWith("http") ? host : "https://" + host).replace(/\/$/, "");

// ---------- check the catalogue before publishing it ----------
const ids = new Set();
for (const a of APPS) {
  const bad = !/^[a-z0-9]+$/.test(a.id || "") ? "needs a simple id" : ids.has(a.id) ? "uses an id twice" : !SUBJECTS[a.subject] ? "has an unknown subject"
    : !(a.grades?.[0] >= 1 && a.grades[1] <= 12 && a.grades[0] <= a.grades[1]) ? "has wrong grades" : !/^(https:\/\/|\/play\/)/.test(a.url || "") ? "needs an https link or a /play/ folder"
    : a.url.startsWith("/play/") && !fs.existsSync(path.join(ROOT, a.url.split("#")[0], "index.html")) ? "points to a folder that is missing from play/. Run sync-apps.mjs"
    : !a.title || !a.topic || !a.about ? "is missing a title, topic or about line" : "";
  if (bad) throw new Error(`apps.js: "${a.title || a.id}" ${bad}`);
  ids.add(a.id);
}

const tier = n => n >= 40 ? 2 : n >= 20 ? 1 : 0;
for (const c of COURSES) {
  const p = SITE.prices[c.level], lost = c.apps.filter(id => !ids.has(id));
  if (!p) throw new Error(`courses.js: "${c.name}" has an unknown level`);
  if (lost.length) throw new Error(`courses.js: "${c.name}" lists apps that do not exist: ${lost}`);
  Object.assign(c, { path: `/classes/${c.slug}/`, group1: p.group[tier(c.classes)], one1: p.one[tier(c.classes)], span: Math.round(c.classes / c.perWeek) });
}
for (const id of SKILLS.all) for (const app of SKILLS.info(id).apps) if (!ids.has(app)) throw new Error(`src/skills.js: "${id}" lists an app that does not exist: ${app}`);
const rupees = n => "₹" + n.toLocaleString("en-IN");
const money = n => `<span class="money" data-inr="${n}">${rupees(n)}</span>`;

// ---------- which pages exist ----------
const inGrade = g => APPS.filter(a => a.grades[0] <= g && g <= a.grades[1]);
const span = apps => gradeText([Math.min(...apps.map(a => a.grades[0])), Math.max(...apps.map(a => a.grades[1]))]);
const span12 = apps => span(apps).replace("All grades", "Grades 1–12");
const and = list => list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list.at(-1);

const TOPICS = {
  "Warm-ups and mixed practice": ["maths-warm-ups", "Maths warm-up games", "Start a class or a study session with five to fifteen minutes of mixed maths. Choose a grade, beat the timer and find out which skills need more practice."],
  "Number sense": ["number-sense", "Number sense games", "See how numbers are built before working with them: flash dots, friends of ten, place value blocks, and counters that make negative numbers easy to picture."],
  "Abacus": ["abacus", "Online abacus practice", "Move the beads on screen, read the number, then make your own. These apps take a beginner from counting to first additions on a soroban."],
  "Adding, subtracting and measuring": ["addition-subtraction", "Addition and subtraction games", "Hop along a ruler, add money and repair a wall with subtraction. Each game ties the sum to something a child can see and move."],
  "Multiplying and dividing": ["multiplication-division", "Multiplication and division games", "Build equal groups, split arrays, practise times tables up to 12, and work through long division one step at a time."],
  "Factors and primes": ["factors-primes", "Factors, primes, HCF and LCM games", "Arrange cells into rectangles to find factors, sweep out multiples to leave the primes, and sort prime factors to find the HCF and LCM."],
  "Fractions": ["fractions", "Fraction games", "Slice, hop, match and hang fractions on a line. Children see what the numbers mean before they learn to find equivalent fractions, simplify and add."],
  "Patterns": ["patterns", "Number pattern games", "Build a pattern, hear it play, then predict bead 100 without counting. Made for Grade 5 and 6, and useful practice for Math Kangaroo."],
  "Algebra": ["algebra", "Algebra games and practice", "Balance a scale, move terms across the equals sign and solve equations step by step, from the first unknown to inequalities and functions."],
  "Geometry": ["geometry", "Geometry games and labs", "Unfold boxes, drag angles and test circle theorems by moving the points. Covers shapes, angles, congruence, transformations and first trigonometry."],
  "Coordinates": ["coordinates", "Coordinate grid games", "Drive a taxi, sink a fleet and reflect a shape using (x, y) coordinates. Good practice before straight-line graphs."],
  "Data and statistics": ["statistics", "Data and statistics apps", "Make charts, read scatter plots and see what one outlier does to a trend."],
  "First steps in coding": ["learn-coding", "Coding for beginners", "No experience needed. Give a computer its first instructions, find out what code is, and build a first project."],
  "Python": ["python", "Python for kids and teens", "Type real Python in the browser: print, variables, strings, loops and functions, with practice from first class to interview level."],
  "Web development": ["html-css-javascript", "HTML, CSS and JavaScript for kids", `Learn to build websites, free. ${lessons.length} lessons go from a first heading to games, a to-do app and a portfolio. Read a lesson here, then write the code in an editor that checks it.`,
    `HTML, CSS & JavaScript for Kids: ${lessons.length} Free Lessons`],
  "Computer science and algorithms": ["computer-science", "Computer science and algorithms", "Watch algorithms run step by step: trace tables, flowcharts, sliding windows and Big-O, for GCSE and for first interviews."]
};
const SUBJECT_INFO = {
  maths: ["Maths games and apps", "From first counting to algebra and trigonometry. Every app gives the student something to move, build or test, then asks questions about it."],
  coding: ["Coding apps for kids and teens", "Start with what a computer does, write real Python in the browser, build websites with HTML, CSS and JavaScript, then watch algorithms run line by line."],
  logic: ["Logic puzzles for kids", "Clue grids, odd one out, number paths and picture sudoku. Short puzzles that train careful thinking."],
  science: ["Science apps", "Read a measuring cylinder, move electrons and explore the periodic table."],
  chess: ["Chess endgame practice", "Learn the checkmates every player needs, on a board that answers back."],
  typing: ["Typing games for kids", "Learn where each finger goes, one key at a time, then pop bubbles at speed."]
};

// How each topic reads inside a sentence
const IN_WORDS = { "Adding, subtracting and measuring": "addition", "Multiplying and dividing": "multiplication", "Factors and primes": "factors", "Data and statistics": "statistics", "Olympiad and contests": "Olympiad problems" };

const pages = [];
// Year 1 maths: what parents in the UK and Australia search for. Maths Cove's own list of games says what each one practises.
const COVE = [...fs.readFileSync(path.join(ROOT, "play/maths-cove/games.js"), "utf8").matchAll(/\[(['"])(.+?)\1,(['"])(.+?)\3,['"][0-9a-f]{6}['"]\]/g)].map(m => [m[2], m[4]]);
if (COVE.length !== 20) throw new Error(`play/maths-cove/games.js: expected 20 games, found ${COVE.length}. Update build.mjs.`);
for (let g = 1; g <= 12; g++) {
  const apps = inGrade(g), topics = [...new Set(apps.filter(a => a.subject === "maths" && a.topic !== "Warm-ups and mixed practice").map(a => IN_WORDS[a.topic] || a.topic.toLowerCase()))].slice(0, 5);
  const others = [...new Set(apps.map(a => a.subject))].filter(s => s !== "maths").map(s => SUBJECTS[s].toLowerCase());
  pages.push({
    path: `/grade-${g}/`, crumb: `Grade ${g}`, grade: g, apps, tone: g < 3 ? "green" : g < 6 ? "yellow" : g < 9 ? "blue" : "purple",
    h1: `Grade ${g} learning apps`, title: `Grade ${g} Maths & Coding Games: ${apps.length} Free Apps | LearnFun`,
    intro: `${plural(apps.length)} for Grade ${g}, free to play in the browser. ${topics.length ? `Maths covers ${and(topics)}. ` : ""}You will also find ${and(others)}.`,
    body: groups(apps, { mixed: true, pages: Object.fromEntries(Object.entries(TOPICS).map(([t, [s]]) => [t, `/${s}/`])) })
  });
}
{
  const first = ["cove", "safari", "pip", "gumnut"], apps = [...first, ...inGrade(1).filter(a => a.subject === "maths" && !first.includes(a.id)).map(a => a.id)].map(id => APPS.find(a => a.id === id));
  pages.push({
    path: "/year-1-maths-games/", crumb: "Year 1 maths games", parent: ["Maths", "/maths/"], subject: "maths", apps, tone: "green",
    links: [["Grade 1 apps", "/grade-1/"], ["Grade 1 maths check", "/maths-check/?grade=1"], ["Number sense", "/number-sense/"], ["Addition and subtraction", "/addition-subtraction/"], ["Class 1 and 2 classes", "/classes/class-1-2-maths/"]],
    h1: "Year 1 maths games", title: "Year 1 Maths Games: Free Online Games for Ages 5 to 7 | LearnFun",
    intro: "Free maths games for Year 1 and Grade 1, ages 5 to 7. Count, add to 20, build tens and ones, share, shop, tell the time and measure. They work in the browser, with no sign-up.",
    body: `<section class="topic"><h2>20 games in Maths Cove</h2><p class="note">Each game has Easy, Medium and Hard, and eight puzzles a round. Captain Pip explains every answer.</p>
<div class="scroll"><table class="facts-table"><thead><tr><th scope="col">Game</th><th scope="col">What it practises</th></tr></thead><tbody>${COVE.map(([g, t]) => `<tr><th scope="row">${esc(g)}</th><td>${esc(t)}</td></tr>`).join("")}</tbody></table></div>
<p class="actions"><a class="btn big ink" href="/play/maths-cove/" data-app="cove">Play Maths Cove</a></p></section>
<section class="topic"><h2>How to use them at home</h2><ul class="ticks"><li>Start on Medium. If your child gets 7 or 8 out of 8 without help, try Hard.</li><li>Ask "How did you work it out?" Saying it aloud matters as much as the answer.</li><li>Ten minutes most days works better than an hour once a week.</li><li>Not sure where your child is? The free <a href="/maths-check/?grade=1">Grade 1 maths check</a> takes about five minutes.</li></ul></section>
<section class="topic"><h2>More Year 1 maths games</h2>${cards(apps.slice(1))}</section>`
  });
}
{
  const TYPES = [
    ["String", "A string is text inside quotes. Use it for a name, a label or a message.", 'label = "Pip\'s lunch"\nprint(label)'],
    ["List", "A list keeps items in order. Its positions start at 0. You can replace, add or remove items.", 'snacks = ["apple", "sandwich", "sock", "cookie"]\nsnacks[2] = "grapes"\nsnacks.append("banana")\nprint(snacks)'],
    ["Tuple", "A tuple keeps values together in a fixed order. To change a value, make a new tuple.", "meet = (10, 30)\nprint(meet[1])\nmeet = (11, 30)"],
    ["Dictionary", "A dictionary pairs a key with a value. Use the key to look up or change its value.", 'counts = {"apple": 3, "cookie": 2}\nprint(counts["apple"])\ncounts["cookie"] = 4']
  ], apps = ["picnic", "jungle", "pybegin", "loopquest"].map(id => APPS.find(a => a.id === id)), py = COURSES.find(c => c.id === "python");
  pages.push({
    path: "/python-lists-tuples-dictionaries/", crumb: "Python lists, tuples and dictionaries", parent: ["Python", "/python/"], subject: "coding", apps, tone: "purple",
    links: [["Python apps", "/python/"], ["Python classes", py.path], ["Scratch or Python?", "/parents/scratch-or-python/"], ["HTML, CSS and JavaScript", COURSE.path]],
    h1: "Python strings, lists, tuples and dictionaries for kids", title: "Python Lists, Tuples and Dictionaries for Kids: Free Lessons | LearnFun",
    intro: "Learn the four ways Python keeps data by packing a picnic with Pip the robot. Three lessons, eight puzzles and a project, with real Python running in the browser. Free, with no sign-up.",
    get body() { return `<section class="topic"><h2>The four types, in one picnic</h2><div class="pair">${TYPES.map(([t, d, c]) => `<div><h3>${t}</h3><p>${esc(d)}</p>${code(c, "Python")}</div>`).join("")}</div></section>
<section class="topic"><h2>What is in Pip's Picnic</h2><ul class="ticks"><li>Three lessons: labels and strings, lists and tuples, then dictionaries and a project. Each fits a 40-minute class.</li><li>Predict first, then run the code and see the lunchbox change.</li><li>Eight practice puzzles, and new questions when a hint is needed.</li><li>A picnic plan that uses all four types, which you can download as a .py file.</li><li>A teacher view with each learner's first runs, edits and hints. Work is saved in the learner's own browser.</li></ul>
<p class="actions"><a class="btn big ink" href="/play/pips-picnic/" data-app="picnic">Open Pip's Picnic</a></p><p class="note">Best on a laptop or desktop. The first run takes a few seconds while Python starts.</p></section>
<aside class="nudge"><p><b>Want a teacher beside you?</b> ${esc(py.name)} classes are live, ${esc(py.ages.toLowerCase())}, from ${money(py.group1)} a class.</p><a class="btn ink" href="${py.path}">See the weekly plan</a></aside>
<section class="topic"><h2>More Python to try</h2>${cards(apps.slice(1))}</section>`; }
  });
}
for (const [key, [h1, intro]] of Object.entries(SUBJECT_INFO)) {
  const apps = APPS.filter(a => a.subject === key);
  pages.push({
    path: `/${key}/`, crumb: SUBJECTS[key], subject: key, apps, tone: { maths: "blue", coding: "purple", logic: "pink", science: "green", chess: "yellow", typing: "orange" }[key],
    h1, title: `${h1}: ${apps.length} Free Apps for ${span12(apps)} | LearnFun`, intro,
    body: groups(apps, { pages: Object.fromEntries(Object.entries(TOPICS).map(([t, [s]]) => [t, `/${s}/`])) })
  });
}
const lessonList = list => `<ol class="lessons">${list.map(l => `<li value="${l.id}"><a href="${l.path}">${esc(l.q)}</a></li>`).join("")}</ol>`;
for (const [topic, [s, h1, intro, title]] of Object.entries(TOPICS)) {
  const apps = APPS.filter(a => a.topic === topic);
  if (!apps.length) continue;
  const subject = apps[0].subject;
  pages.push({
    path: `/${s}/`, crumb: topic, parent: [SUBJECTS[subject], `/${subject}/`], topic, subject, apps, tone: pages.find(p => p.path === `/${subject}/`).tone,
    h1, title: `${title || `${h1}: ${apps.length} Free Apps for ${span12(apps)}`} | LearnFun`, intro,
    body: cards(apps) + (`/${s}/` === COURSE.path ? Object.entries(COURSE.worlds).map(([w, name]) => `<section class="topic"><h2>${esc(name)}</h2>${lessonList(lessons.filter(l => l.world === w))}</section>`).join("") : "")
  });
}

// ---------- one page for all maths classes, and one for all coding classes ----------
const CLASS_PAGES = {
  maths: {
    path: "/classes/online-maths-classes/", crumb: "Online maths classes", h1: "Online maths classes for school students", title: "Online Maths Classes for Class 1 to 10 and 12: Fees",
    intro: "Live maths classes that follow your child's board and textbook, one to one or in a small group of up to 6. Choose a class to see its chapters, week by week.",
    heading: "What each class covers", head: ["Class", "First chapters in the plan"],
    rows: () => COURSES.filter(c => c.group === "maths").map(c => [c, c.weeks.slice(0, 3).map(w => w[1]).join("; ")]),
    faqs: [["Which boards do you teach?", "CBSE, ICSE and state boards. Tell us your board and textbook, and the teacher follows that order."],
      ["How do I know where my child should start?", "Take the free maths check. It asks eight questions for your child's grade and shows what is going well and what to practise. The teacher looks again in the demo class."]],
    next: ["Not sure where to start?", "Eight questions show what is going well and what to practise.", "/maths-check/", "Take the free maths check"], apps: ["mathwarmup", "slicer", "eqquest"]
  },
  coding: {
    path: "/classes/coding-for-kids/", crumb: "Coding classes for kids", h1: "Online coding classes for kids", title: "Online Coding Classes for Kids: Courses, Ages & Fees",
    intro: "Live classes in Scratch, Python, web development, game development and AI, one to one or in a small group of up to 6. Each course has a weekly plan and a clear price.",
    heading: "Which course should my child start with?", head: ["Course", "A good choice if your child"],
    rows: () => Object.entries({ scratch: "is 7 to 11 and new to coding. They join blocks to make games, so there is no typing to slow them down.", games: "is 9 or older and wants to make games.", python: "is 10 or older and ready to type real code.",
      ai: "is 11 or older and curious about how AI works.", web: "is 12 or older and wants to build websites with HTML, CSS and JavaScript." }).map(([id, t]) => [COURSES.find(c => c.id === id), t]),
    faqs: [["Does my child need any experience?", "No. Each course starts from the beginning, and the teacher moves faster if your child already knows some of it."],
      ["What do we need at home?", "A computer with a browser and an internet connection. A laptop is best for typing code."]],
    next: ["Scratch or Python?", "A short answer by age, with something free to try in each.", "/parents/scratch-or-python/", "Help me choose"], apps: ["codekids", "jungle", "loopquest"]
  }
};

// ---------- pieces used on every page ----------
const wa = text => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
const DEMO = wa("Hi LearnFun! I would like to book a free demo class.");
const v = f => "?v=" + createHash("sha1").update(fs.readFileSync(path.join(ROOT, f))).digest("hex").slice(0, 8);
const css = `/assets/style.css${v("src/style.css")}`;
const scripts = [["site.js", "site.js"], ["apps.js", "apps.js"], ["src/cards.js", "cards.js"], ["src/app.js", "app.js"]].map(([f, n]) => `<script defer src="/assets/${n}${v(f)}"></script>`).join("\n");
const script = (from, to) => `<script defer src="/assets/${to}${v(from)}"></script>`;
const ORG = {
  "@type": "EducationalOrganization", "@id": "https://learnfun.in/#org", name: "LearnFun", url: SITE.website + "/", logo: BASE + "/assets/icon-512.png",
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", telephone: "+" + SITE.whatsapp, availableLanguage: ["English", "Hindi"] },
  sameAs: [SITE.instagram, SITE.facebook, SITE.linkedin]
};
const options = (list, chosen) => list.map(([value, text]) => `<option value="${esc(value)}"${value === chosen ? " selected" : ""}>${esc(text)}</option>`).join("");

const booking = p => `<section class="book" id="book" aria-labelledby="book-title">
<div class="wrap">
<h2 id="book-title">${p.grade ? `Want a teacher for Grade ${p.grade}?` : p.course ? "Try a class free" : "Book a free demo class"}</h2>
<form id="bookForm" class="madlib" action="https://wa.me/${SITE.whatsapp}" target="_blank">
<p>My child is in <label><span class="sr">Grade</span><select id="bGrade">${options([["KG", "KG"], ...Array.from({ length: 12 }, (_, i) => [`Grade ${i + 1}`, `Grade ${i + 1}`])], `Grade ${p.grade || Number(/^c(\d+)$/.exec(p.course?.id)?.[1]) || 5}`)}</select></label>
and wants to learn <label><span class="sr">Subject</span><select id="bSubject">${options([...(p.course ? [[p.course.name, p.course.name]] : []), ...SITE.subjects.map(n => [n, n]), ["something else", "something else"]], p.course ? p.course.name : p.subject === "coding" ? "Coding" : "Maths")}</select></label>.
We live in <label><span class="sr">Country</span><select id="bCountry">${options(Object.values(SITE.countries).map(([n]) => [n, n]), "India")}</select></label>.</p>
<div class="actions"><button class="btn big ink" type="submit">Send on WhatsApp</button><a class="btn big" href="tel:${SITE.phone}">Call ${SITE.phoneText}</a></div>
<p class="note">This opens WhatsApp with your message ready to send. We reply with a time, the format and the fee before anything is booked.</p>
</form>
</div></section>`;

const footer = `<footer class="foot"><div class="wrap">
<div class="foot-top"><p class="foot-name">LearnFun</p>
<address><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp ${SITE.whatsappText}</a><a href="tel:${SITE.phone}">Call ${SITE.phoneText}</a><a href="${SITE.website}">learnfun.in</a><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram</a><a href="${SITE.facebook}" target="_blank" rel="noopener">Facebook</a><a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn</a></address></div>
<nav aria-label="All pages"><h2>Free apps</h2><ul>${pages.map(p => `<li><a href="${p.path}">${esc(p.crumb)}</a></li>`).join("")}</ul>
<h2>Help for parents</h2><ul><li><a href="/maths-check/">Free maths check</a></li>${GUIDES.map(g => `<li><a href="/parents/${g.slug}/">${esc(g.crumb)}</a></li>`).join("")}</ul>
<h2>Live classes</h2><ul><li><a href="/classes/">All classes and fees</a></li>${Object.values(CLASS_PAGES).map(g => `<li><a href="${g.path}">${esc(g.crumb)}</a></li>`).join("")}${COURSES.map(c => `<li><a href="${c.path}">${esc(c.name)}</a></li>`).join("")}</ul></nav>
</div></footer>`;

// ---------- live classes: picker, fees and reasons ----------
const country = `<label class="country">Prices for <select data-country>${options(Object.entries(SITE.countries).map(([k, [n]]) => [k, n]), "IN")}</select></label>`;
const path_ = c => `<ol class="path">${c.weeks.map(([when, topic, text], i) => `<li style="--i:${i}"><span class="when">${esc(when)}</span><h3>${esc(topic)}</h3><p>${esc(text)}</p></li>`).join("")}</ol>`;
const priceCard = (c, full) => `<div class="pay"><p><b>${money(c.group1)}</b> a class in a small group of up to 6</p><p><b>${money(c.one1)}</b> a class one to one</p>
<p class="len">${c.classes} live classes, ${c.perWeek} a week for ${c.span} weeks. The whole course is ${money(c.group1 * c.classes)} in a group or ${money(c.one1 * c.classes)} one to one.</p>
<div class="actions"><a class="btn ink" href="${wa(`Hi LearnFun! I would like a free demo class for ${c.name}.`)}" target="_blank" rel="noopener">Book a free demo</a>${full ? `<a class="btn" href="${c.path}">See the full plan</a>` : ""}</div></div>`;
const GROUPS = { maths: "School maths", coding: "Coding", contests: "Contests", skills: "Skills" };
const pickCourse = now => Object.entries(GROUPS).map(([g, title]) => `<div class="pickrow ${g}"><p>${title}</p><div>${COURSES.filter(c => c.group === g).map(c => `<a href="${c.path}" data-course="${c.id}"${c.id === now ? ' aria-current="true"' : ""}>${g === "maths" ? '<span class="sr">Class </span>' : ""}${esc(c.tile)}</a>`).join("")}</div></div>`).join("");
const courses = () => `<section class="courses" id="courses" aria-labelledby="courses-title"><div class="wrap">
<div class="side"><h2 id="courses-title">Pick a class. See every week.</h2>${country}</div>
<div class="picker">${pickCourse("c5")}</div>
<div id="plans">${COURSES.map(c => `<article class="plan" id="plan-${c.id}"${c.id === "c5" ? "" : " hidden"}><div class="plan-info"><h3>${esc(c.name)}</h3><p class="ages">${esc(c.ages)}</p><p>${esc(c.intro)}</p>${priceCard(c, true)}</div>${path_(c)}</article>`).join("\n")}</div>
</div></section>`;

const LEVELS = Object.entries(SITE.prices);
const fees = `<section class="fees" id="fees" aria-labelledby="fees-title"><div class="wrap">
<div class="side"><h2 id="fees-title">What it costs</h2>${country}</div>
<div class="calc" id="calc"><div>
<div class="seg" role="group" aria-label="Course type">${LEVELS.map(([k, p], i) => `<button type="button" data-level="${k}" aria-pressed="${!i}">${esc(p.label)}</button>`).join("")}</div>
<div class="seg" role="group" aria-label="Class size"><button type="button" data-size="group" aria-pressed="true">Small group, up to 6</button><button type="button" data-size="one" aria-pressed="false">One to one</button></div>
<label class="slide"><span>Drag the number of classes</span><input id="howMany" type="range" min="4" max="60" value="24"></label></div>
<p class="total" aria-live="polite"><span id="feeWhat">24 classes</span><b id="feeTotal" class="money" data-inr="${275 * 24}">${rupees(275 * 24)}</b><span id="feeEach">${rupees(275)} a class</span></p></div>
<div class="scroll"><table><caption>Price of one live class, for each learner</caption><thead><tr><th scope="col">Course</th><th scope="col">Class size</th><th scope="col">Under 20 classes</th><th scope="col">20 to 39</th><th scope="col">40 or more</th></tr></thead>
<tbody>${LEVELS.map(([, p]) => [["group", "Small group"], ["one", "One to one"]].map(([k, n], i) => `<tr>${i ? "" : `<th scope="rowgroup" rowspan="2">${esc(p.label)}</th>`}<td>${n}</td>${p[k].map(x => `<td>${money(x)}</td>`).join("")}</tr>`).join("")).join("")}</tbody></table></div>
<div class="incl"><div><h3>Included</h3><ul><li>Live classes with a real teacher</li><li>Class notes and practice questions</li><li>A WhatsApp message after each class</li><li>A progress update for parents every month</li><li>All ${APPS.length} apps on this site</li></ul></div>
<div><h3>Not included</h3><ul class="no"><li>Textbooks, or a Rubik's Cube</li><li>A computer or tablet, and internet</li><li>Exam and contest fees</li></ul></div>
<p>We confirm the fee, payment options, and refund and rescheduling terms in writing before you pay anything.</p></div>
</div></section>`;

const why = `<section class="why" id="why" aria-labelledby="why-title"><div class="wrap"><h2 id="why-title">Why learn with LearnFun</h2>
<ul class="comic">
<li class="a"><h3>Try it all before you pay</h3><p>Play ${APPS.length} apps today, free. Then join a free demo class with a real teacher. No payment details needed.</p></li>
<li class="b"><h3>Your child does the work</h3><p>They drag, build, type and test in every class, and say why it works.</p></li>
<li class="c"><h3>You know what happened</h3><div class="bubble"><p>Today: equivalent fractions</p><p>Homework: 6 questions, sent as a link</p><p>Next: adding unlike fractions</p></div><p class="eg">An example of the message you get after class</p></li>
<li class="d"><h3>We start where your child is</h3><p>Tell us the board, the textbook and the topic that feels hard. The teacher starts there.</p></li>
<li class="e"><h3>Prices in the open</h3><p>Every price is on this page. Longer courses cost up to 12% less a class.</p></li>
<li class="f"><h3>Honest with you</h3><p>We do not promise marks or ranks. We show you what your child has learned and what still needs work.</p></li>
</ul></div></section>`;

const header = home => `<header class="bar"><div class="wrap">
<a class="brand" href="/" aria-label="LearnFun home"><span class="brand-mark" aria-hidden="true"></span>LearnFun</a>
<label class="search"><span class="sr">Search all apps</span><input id="q" type="search" placeholder="Search ${APPS.length} apps" autocomplete="off"></label>
${home ? `<nav class="bar-nav" aria-label="Main"><a href="#grades">Free apps</a><a href="/maths-check/">Maths check</a><a href="#courses">Classes and fees</a><a href="#why">Why LearnFun</a></nav>` : ""}
<button id="pick" class="btn" type="button" aria-pressed="false">Make a list</button>
<a class="btn ink cta" href="${DEMO}" target="_blank" rel="noopener">Book a free demo</a>
</div></header>`;

const shell = `<section id="tray" class="tray" aria-label="Your list" hidden>
<strong id="count" aria-live="polite"></strong>
<label class="tray-name"><span class="sr">List name</span><input id="listName" type="text" maxlength="60" placeholder="List name, like Friday homework"></label>
<div class="tray-actions"><button id="listCopy" class="btn ink" type="button">Copy link</button><button id="listWa" class="btn" type="button">WhatsApp</button><button id="listOpen" class="btn" type="button">Preview</button><button id="listClear" class="btn plain" type="button">Clear</button></div>
</section>
<a id="float" class="btn ink float" href="${DEMO}" target="_blank" rel="noopener">Book a free demo</a>`;

const player = `<section id="player" class="player" aria-label="App" hidden>
<div class="player-bar"><button id="back" class="btn" type="button" aria-label="Close this app">← <span id="backText">Back</span></button><p id="playerTitle"></p>
<div class="player-actions"><button id="prev" class="btn" type="button" aria-label="Previous app">‹</button><button id="next" class="btn" type="button" aria-label="Next app">›</button><button id="playerShare" class="btn wide" type="button">Copy link</button><a id="full" class="btn" target="_blank" rel="noopener">Full page</a></div></div>
<div id="stage" class="stage"></div></section>
<div id="toast" class="toast" role="status"></div>`;

// Google shows about 160 characters, so a description ends at the last whole sentence that fits
const brief = t => { const all = t.split(/(?<=[.!?]) (?=[A-Z0-9&<|])/); let s = ""; for (const x of all) { if (s && (s + " " + x).length > 165) break; s = s ? s + " " + x : x; } if (s.length < 80) s = t; return s.length <= 200 ? s : s.slice(0, 160).replace(/[ ,;:]+\S*$/, "") + "…"; };

function html(p, main) {
  const url = BASE + p.path, graph = { "@context": "https://schema.org", "@graph": p.schema };
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(brief(p.description))}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#FFD23F">
<meta property="og:type" content="website"><meta property="og:site_name" content="LearnFun"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(brief(p.description))}">
<meta property="og:image" content="${BASE}/assets/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="LearnFun: maths you can play, code you can run">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/icon-180.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/bangers.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/baloo-2.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${css}">
${scripts}${p.scripts || ""}
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>
</head>
<body class="${p.kind}"${p.grade ? ` data-grade="${p.grade}"` : ""}${p.subject ? ` data-subject="${p.subject}"` : ""}${p.topic ? ` data-topic="${esc(p.topic)}"` : ""} data-name="${esc(p.crumb || "LearnFun")}">
<a class="skip" href="#main">Skip to the main content</a>
<div id="library">
${header(p.kind === "home")}
<main id="main" tabindex="-1">
<section id="found" class="found wrap" hidden><div class="head"><h1 id="heading" aria-live="polite"></h1><button id="shareFound" class="btn" type="button">Copy this page's link</button></div><div id="foundApps"></div></section>
<div id="page">
${main}
</div>
</main>
${footer}
${shell}
</div>
${player}
</body>
</html>
`;
}

// ---------- class pages ----------
const gradeClass = p => {
  const c = p.grade && COURSES.find(x => x.id === (p.grade < 3 ? "c1" : "c" + p.grade));
  return c ? `<aside class="band"><div class="wrap"><p><b>${esc(c.name)}, live online.</b> ${c.classes} classes over ${c.span} weeks, from ${money(c.group1)} a class.</p><p class="band-links">${p.grade <= 10 ? `<a class="btn" href="/maths-check/?grade=${p.grade}">Take the maths check</a>` : ""}<a class="btn" href="${c.path}">See the weekly plan</a></p></div></aside>` : "";
};
const crumbs = trail => ({ "@type": "BreadcrumbList", itemListElement: trail.map(([name, to], i) => ({ "@type": "ListItem", position: i + 1, name, item: BASE + to })) });
const lead = (trail, h1, intro, tone, extra = "") => `<div class="lead ${tone}"><div class="wrap"><p class="trail">${trail.map(([n, to]) => `<a href="${to}">${esc(n)}</a>`).join(" / ")}</p><h1>${esc(h1)}</h1><p class="intro">${esc(intro)}</p>${extra}</div></div>`;
const TONE = { maths: "blue", coding: "purple", contests: "yellow", skills: "green" };

function coursePage(c) {
  const isMaths = c.group === "maths", topics = c.weeks.map(w => w[1]);
  const title = c.title ? c.title + " | LearnFun" : `${isMaths ? `${c.name.replace(" maths", "")} Online Maths Classes: Syllabus & Fees` : `${c.h1.replace(/ online$/, "").replace(/ online classes$/, " Classes")}: Plan & Fees`} | LearnFun`;
  const faqs = [
    [`How much do ${c.name} online classes cost?`, `In India, a small group class is ${rupees(c.group1)} and one to one is ${rupees(c.one1)}. The full course of ${c.classes} classes is ${rupees(c.group1 * c.classes)} in a group or ${rupees(c.one1 * c.classes)} one to one. Choose your country above to see other prices.`],
    ["Is the demo class free?", "Yes. It is a normal class with a real teacher, and you do not need to give any payment details."],
    isMaths ? ["Which boards do you teach?", "CBSE, ICSE and state boards. Tell us your board and textbook, and the teacher follows that order."] : ["Does my child need any experience?", c.id === "ai" ? "No. Reading and typing comfortably is enough to begin." : c.group === "contests" ? "No. The teacher checks school topics first, then adds harder problems." : "No. The course starts from the beginning, and the teacher moves faster if your child already knows some of it."],
    ["What if my child needs more time?", "The teacher can slow down on a topic, and we can add classes. The plan changes to suit the learner every few classes."]
  ];
  const more = COURSES.filter(x => x !== c && x.group === c.group);
  return html({
    kind: "listing", path: c.path, crumb: c.name, title, course: c,
    description: `${c.h1}: ${c.classes} live classes over ${c.span} weeks, covering ${and(topics.slice(0, 4).map(t => t.toLowerCase()))}. From ${rupees(c.group1)} a class. Book a free demo.`,
    schema: [ORG, {
      "@type": "Course", name: c.h1, description: c.intro, url: BASE + c.path, provider: { "@id": ORG["@id"] }, inLanguage: "en", about: topics, typicalAgeRange: c.ages.replace(/[^\d]*(\d+) to (\d+).*/, "$1-$2").replace(/[^\d]*(\d+) and up.*/, "$1-"),
      offers: [["Small group", c.group1], ["One to one", c.one1]].map(([name, n]) => ({ "@type": "Offer", name, category: "Paid", price: n * c.classes, priceCurrency: "INR", url: BASE + c.path })),
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseSchedule: { "@type": "Schedule", repeatFrequency: "Weekly", repeatCount: c.span, duration: "PT1H" } }
    }, crumbs([["Home", "/"], ["Classes and fees", "/classes/"], [c.name, c.path]])]
  }, `${lead([["Home", "/"], ["Classes and fees", "/classes/"]], c.h1, c.intro, TONE[c.group], `<p class="facts"><span>${esc(c.ages)}</span><span>${c.classes} live classes</span><span>${c.span} weeks</span><span>From ${money(c.group1)} a class</span></p>`)}
<div class="wrap course"><div class="plan"><div class="plan-info"><h2>What it costs</h2>${country}${priceCard(c)}</div>
<div><h2>${isMaths ? `${esc(c.name)} chapters, week by week` : "The plan, week by week"}</h2>${path_(c)}<p class="note">The order and pace change to suit your child${isMaths ? "'s board and textbook" : ""}.</p></div></div>
<div class="two"><section><h2>What your child works towards</h2><ul class="ticks">${c.aims.map(a => `<li>${esc(a)}</li>`).join("")}</ul></section>
<section><h2>Where children get stuck, and how we help</h2><dl>${c.stuck.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join("")}</dl></section></div>
${isMaths && c.id !== "c12" ? `<aside class="nudge"><p><b>Not sure this is the right place to start?</b> Eight questions show what is going well and what to practise.</p><a class="btn ink" href="/maths-check/?grade=${/^c(\d+)$/.exec(c.id)[1]}">Take the free maths check</a></aside>` : ""}
<section id="results"><h2>Try these free before you join</h2>${cards(c.apps.map(id => APPS.find(a => a.id === id)))}</section>
<section class="faq"><div><h2>Parents ask</h2><div>${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div></section>
${c.id === "web" ? `<section><h2>Read the lessons first</h2><p class="note">${lessons.length} free lessons cover the same ground, from a first web page to a portfolio.</p>${lessonList([1, 8, 18, 24, 36, 42].map(id => lessons.find(l => l.id === id)))}<p class="actions"><a class="btn" href="${COURSE.path}">See all ${lessons.length} lessons</a></p></section>` : ""}
<nav class="chips" aria-label="Other classes">${CLASS_PAGES[c.group] ? `<a href="${CLASS_PAGES[c.group].path}">${esc(CLASS_PAGES[c.group].crumb)}</a>` : ""}${more.map(x => `<a href="${x.path}">${esc(x.name)}</a>`).join("")}<a href="/classes/">All classes and fees</a></nav></div>
${why}
${booking({ course: c, grade: 0 })}`);
}

const courseTable = g => `<div class="scroll"><table class="all"><thead><tr><th scope="col">Course</th><th scope="col">For</th><th scope="col">Length</th><th scope="col">Small group</th><th scope="col">One to one</th></tr></thead><tbody>${COURSES.filter(c => c.group === g).map(c => `<tr><th scope="row"><a href="${c.path}">${esc(c.name)}</a></th><td>${esc(c.ages)}</td><td>${c.classes} classes, ${c.span} weeks</td><td>${money(c.group1)}</td><td>${money(c.one1)}</td></tr>`).join("")}</tbody></table></div>`;

function classGroupPage(g) {
  const p = CLASS_PAGES[g], list = COURSES.filter(c => c.group === g), low = k => Math.min(...list.map(c => c[k])), high = k => Math.max(...list.map(c => c[k]));
  const faqs = [
    ["How much do the classes cost?", `In India, a small group class costs ${rupees(low("group1"))} to ${rupees(high("group1"))}, and one to one costs ${rupees(low("one1"))} to ${rupees(high("one1"))}. It depends on the course. Choose your country above to see other prices.`],
    ["Is the demo class free?", "Yes. It is a normal class with a real teacher, and you do not need to give any payment details."], ...p.faqs
  ];
  const [q, text, to, go] = p.next;
  return html({
    kind: "listing", path: p.path, crumb: p.crumb, title: p.title + " | LearnFun", description: `${p.intro} Book a free demo class.`,
    schema: [ORG, { "@type": "ItemList", name: p.h1, itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: BASE + c.path })) }, crumbs([["Home", "/"], ["Classes and fees", "/classes/"], [p.crumb, p.path]])]
  }, `${lead([["Home", "/"], ["Classes and fees", "/classes/"]], p.h1, p.intro, TONE[g], `<p class="facts"><span>${list.length} courses</span><span>From ${money(low("group1"))} a class</span><span>Free demo class</span></p>`)}
<div class="wrap course both"><section>${country}<h2>Courses and fees</h2>${courseTable(g)}<p class="note">Prices are for one live class.</p></section>
<section><h2>${esc(p.heading)}</h2><div class="scroll"><table class="facts-table"><thead><tr>${p.head.map(h => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${p.rows().map(([c, t]) => `<tr><th scope="row"><a href="${c.path}">${esc(c.name)}</a></th><td>${esc(t)}</td></tr>`).join("")}</tbody></table></div></section>
<aside class="nudge"><p><b>${esc(q)}</b> ${esc(text)}</p><a class="btn ink" href="${to}">${esc(go)}</a></aside>
<section id="results"><h2>Try these free before you join</h2>${cards(p.apps.map(id => APPS.find(a => a.id === id)))}</section>
<section class="faq"><div><h2>Parents ask</h2><div>${faqs.map(([a, b]) => `<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join("")}</div></div></section></div>
${why}
${booking({ subject: g })}`);
}

// ---------- one page for each HTML, CSS and JavaScript lesson ----------
const words = t => esc(t).split(/(`` .+? ``|`[^`]+`)/).map(x => /^`.+`$/.test(x) ? `<code>${x.replace(/^(``|`)\s?|\s?(``|`)$/g, "")}</code>` : x.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")).join("").replace(/\*\*/g, "");
const prose = t => t.split(/\n+(?=- )|(?<=\n- .*)\n(?!- )|\n{2,}/).map(b => b.trim()).filter(Boolean).reduce((out, b) => {
  if (!b.startsWith("- ")) return [...out, `<p>${words(b).replace(/\n/g, "<br>")}</p>`];
  const li = `<li>${words(b.slice(2))}</li>`;
  return out.at(-1)?.startsWith("<ul") ? [...out.slice(0, -1), out.at(-1).replace("</ul>", li + "</ul>")] : [...out, `<ul class="ticks">${li}</ul>`];
}, []).join("");
const code = (t, name) => `<figure class="code"><figcaption>${name}</figcaption><pre tabindex="0"><code>${esc(t)}</code></pre></figure>`;
const LANG = { html: "HTML", css: "CSS", js: "JavaScript" };
function example(l, e) {
  const has = ["html", "css", "js"].filter(k => e[k]);
  if (e.js) return `${code(e.js, "JavaScript")}${has.length > 1 ? `<details class="rest"><summary>The HTML and CSS for this example</summary>${has.filter(k => k !== "js").map(k => code(e[k], LANG[k])).join("")}</details>` : ""}`;
  const doc = `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><style>body{font-family:system-ui,sans-serif}</style>${e.css ? `<style>${e.css}</style>` : ""}${e.html || ""}`;
  return `<div class="pair"><div>${(l.world === "css" ? ["css", "html"] : has).filter(k => e[k]).map(k => code(e[k], LANG[k])).join("")}</div><figure class="code result"><figcaption>What you see</figcaption><iframe title="What this example looks like" loading="lazy" sandbox srcdoc="${esc(doc)}"></iframe></figure></div>`;
}
function lessonPage(l, i) {
  const trail = [["Home", "/"], ["Coding", "/coding/"], [COURSE.name, COURSE.path]], web = COURSES.find(c => c.id === "web"), open = `/play/codequest-kids/#/lesson/${l.id}`;
  const near = [lessons[i - 1], lessons[i + 1]], plain = t => t.replace(/[`*]/g, "");
  return html({
    kind: "listing", path: l.path, crumb: l.title, title: `${l.q} | LearnFun`, description: l.a,
    schema: [ORG, { "@type": "LearningResource", name: l.q, description: l.a, url: BASE + l.path, learningResourceType: "Lesson", educationalLevel: "Beginner", typicalAgeRange: "9-18", teaches: l.goals.map(plain), inLanguage: "en", isAccessibleForFree: true, provider: { "@id": ORG["@id"] }, isPartOf: { "@type": "CreativeWork", name: "HTML, CSS and JavaScript for kids", url: BASE + COURSE.path } }, crumbs([...trail, [l.title, l.path]])]
  }, `${lead(trail, l.q, l.a, "purple", `<p class="facts"><span>Lesson ${l.id} of ${lessons.length}: ${esc(l.title)}</span><span>Ages 9 and up</span><span>Free</span></p><div class="actions"><a class="btn big ink" href="${open}">Try it in the editor</a></div>`)}
<article class="wrap course guide lesson">
<section><h2>What you will learn</h2><ul class="ticks">${l.goals.map(g => `<li>${words(g)}</li>`).join("")}</ul></section>
${l.concepts.map(c => `<section><h2>${esc(c.title)}</h2>${prose(c.body)}${example(l, c.example)}<p><b>Watch out:</b> ${words(c.bug)}</p>${c.goDeeper ? `<p><b>Go deeper:</b> ${words(c.goDeeper).replace(/\n/g, "<br>")}</p>` : ""}</section>`).join("\n")}
<section><h2>Quick reference</h2><div class="scroll"><table class="facts-table ref"><thead><tr><th scope="col">Code</th><th scope="col">What it does</th></tr></thead><tbody>${l.cheatSheet.map(x => `<tr><td><code>${esc(x.code)}</code></td><td>${words(x.label)}</td></tr>`).join("")}</tbody></table></div></section>
<section><h2>Check yourself</h2>${l.quiz.map(q => `<div class="ask"><p>${words(q.q)}</p>${q.code ? code(q.code, "Code") : ""}<ul>${q.options.map(o => `<li><code>${esc(plain(o))}</code></li>`).join("")}</ul><details><summary>Show the answer</summary><p><code>${esc(plain(q.options[q.answer]))}</code></p><p>${words(q.explain)}</p></details></div>`).join("")}</section>
<section><h2>Build something with it</h2>${l.projects.map((p, n) => `<h3>${esc(p.title)}</h3><p class="kind">${n ? "On your own" : "Step by step"}</p>${prose(p.brief)}`).join("")}<p class="actions"><a class="btn big ink" href="${open}">Open this lesson in the editor</a></p><p class="note">The editor is free, with no email or password. It checks your code and saves your work in your browser.</p></section>
<aside class="nudge"><p><b>Want a teacher beside you?</b> ${esc(web.name)} classes are live, for ages 12 and up, from ${money(web.group1)} a class.</p><a class="btn ink" href="${web.path}">See the weekly plan</a></aside>
<nav class="near" aria-label="Other lessons">${near.map((x, n) => x ? `<a href="${x.path}" rel="${n ? "next" : "prev"}"><small>${n ? "Next" : "Previous"} lesson</small>${esc(x.q)}</a>` : "").join("")}<a href="${COURSE.path}"><small>The whole course</small>All ${lessons.length} lessons</a></nav></article>
${booking({ course: web })}`);
}

function classesPage() {
  const h1 = "Online classes and fees", intro = `${COURSES.length} live courses in school maths, coding, contests, cube, chess and abacus. Choose one to see what is taught each week.`;
  return html({
    kind: "listing", path: "/classes/", crumb: "Classes and fees", title: "Online Classes for Kids: Maths & Coding Courses and Fees | LearnFun",
    description: `Live online classes for Class 1 to 12: maths, coding, Python, AI, olympiad, Rubik's Cube and chess. Weekly plans and fees from ${rupees(275)} a class. Free demo.`,
    schema: [ORG, { "@type": "ItemList", name: h1, itemListElement: COURSES.map((c, i) => ({ "@type": "ListItem", position: i + 1, url: BASE + c.path })) }, crumbs([["Home", "/"], ["Classes and fees", "/classes/"]])]
  }, `${lead([["Home", "/"]], h1, intro, "yellow")}
<div class="wrap hub">${country}${Object.entries(GROUPS).map(([g, t]) => `<section class="topic"><h2>${CLASS_PAGES[g] ? `<a href="${CLASS_PAGES[g].path}">${t}</a>` : t}</h2>${courseTable(g)}</section>`).join("")}
<p class="note">Prices are for one live class. LearnFun also teaches school subjects, languages, music and more. <a href="${SITE.website}/online-courses">See every course on learnfun.in</a></p></div>
${fees}
${why}
${booking({})}`);
}

// ---------- the maths check ----------
function checkPage() {
  const grades = Object.keys(SKILLS.GRADES), h1 = "Free maths check for Grades 1 to 10";
  const intro = "Eight questions for your child's grade, about five minutes, no timer. If one is missed, we ask another like it, so a slip does not count as a gap.";
  const faqs = [
    ["Do I need to sign up?", "No. There is no login and no email. The answers stay on your screen unless you choose to send the result on WhatsApp."],
    ["Which grade should we choose?", "Choose the grade your child is in now. If most topics are missed, try the grade before. That often shows where the gap began."],
    ["Should I help my child?", "Read the question aloud if it helps, but let them answer. Not sure yet is a useful answer, because it stops lucky guesses."],
    ["Can my child take it again?", "Yes. The numbers change every time."],
    ["How accurate is it?", "It is a quick look at eight topics, not an exam. A teacher learns much more from watching your child think, which is what the free demo class is for."]
  ];
  return html({
    kind: "listing", path: "/maths-check/", crumb: "Maths check", title: "Free Maths Check for Grades 1 to 10: Find the Gaps | LearnFun",
    description: "A free five-minute maths check for Grades 1 to 10. Eight questions show which topics are going well, which need practice, and the free games that help. No sign-up.",
    scripts: "\n" + [["courses.js", "courses.js"], ["src/skills.js", "skills.js"], ["src/check.js", "check.js"]].map(([f, n]) => script(f, n)).join("\n"),
    schema: [ORG, { "@type": "LearningResource", name: h1, description: intro, url: BASE + "/maths-check/", learningResourceType: "Quiz", educationalLevel: "Grades 1–10", isAccessibleForFree: true, provider: { "@id": ORG["@id"] } }, crumbs([["Home", "/"], ["Maths check", "/maths-check/"]])]
  }, `${lead([["Home", "/"]], h1, intro, "green")}
<div class="wrap"><div id="check" class="check"><h2>Which grade is your child in?</h2><div class="pick-grade">${grades.map(g => `<button type="button" data-grade-pick="${g}"><span class="sr">Grade </span>${g}</button>`).join("")}</div><noscript><p>Please turn on JavaScript to use the check.</p></noscript></div></div>
<div class="wrap course"><section><h2>What each grade covers</h2><div class="scroll"><table class="covers"><thead><tr><th scope="col">Grade</th><th scope="col">Topics in the check</th></tr></thead><tbody>${grades.map(g => `<tr><th scope="row"><a href="/grade-${g}/">Grade ${g}</a></th><td>${SKILLS.GRADES[g].map(s => esc(SKILLS.info(s).name)).join(", ")}</td></tr>`).join("")}</tbody></table></div></section>
<section class="faq"><div><h2>Parents ask</h2><div>${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div></section>
<nav class="chips" aria-label="Answers for parents">${GUIDES.slice(0, 5).map(g => `<a href="/parents/${g.slug}/">${esc(g.crumb)}</a>`).join("")}</nav></div>
${booking({})}`);
}

// ---------- answers for parents ----------
const FILL = { group: rupees(SITE.prices.Foundation.group[0]), one: rupees(SITE.prices.Foundation.one[0]), groupLong: rupees(SITE.prices.Foundation.group[1]), oneLong: rupees(SITE.prices.Foundation.one[1]), apps: APPS.length };
const fill = t => t.replace(/\{(\w+)\}/g, (all, k) => FILL[k] ?? all);
const rich = t => esc(fill(t)).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, to) => {
  const app = /^\/#app=(\w+)$/.exec(to);
  if (app && !ids.has(app[1])) throw new Error("guides.js: no app called " + app[1]);
  return app ? `<a href="${esc(APPS.find(a => a.id === app[1]).url)}" data-app="${app[1]}">${text}</a>` : `<a href="${to}">${text}</a>`;
});
const grid = ([head, ...rows]) => `<div class="scroll"><table class="facts-table"><thead><tr>${head.map(h => h ? `<th scope="col">${rich(h)}</th>` : "<td></td>").join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${rich(c)}</td>` : `<th scope="row">${rich(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
function guidePage(g) {
  const to = `/parents/${g.slug}/`;
  return html({
    kind: "listing", path: to, crumb: g.crumb, title: `${g.q} | LearnFun`, description: fill(g.short).slice(0, 290).replace(/\s+\S*$/, ""),
    schema: [ORG, { "@type": "Article", headline: g.q, description: fill(g.short), url: BASE + to, dateModified: GUIDES_UPDATED, author: { "@id": ORG["@id"] }, publisher: { "@id": ORG["@id"] }, image: BASE + "/assets/og.jpg" }, crumbs([["Home", "/"], ["Help for parents", "/parents/"], [g.crumb, to]])]
  }, `${lead([["Home", "/"], ["Help for parents", "/parents/"]], g.q, fill(g.short), "pink")}
<article class="wrap course guide">${grid(g.table)}
${g.parts.map(([h, body]) => `<section><h2>${esc(h)}</h2>${body.map(b => Array.isArray(b) ? `<ul class="ticks">${b.map(x => `<li>${rich(x)}</li>`).join("")}</ul>` : `<p>${rich(b)}</p>`).join("")}</section>`).join("\n")}
<p class="actions">${g.next.map(([t, u], i) => `<a class="btn big${i ? "" : " ink"}" href="${u}">${esc(t)}</a>`).join("")}</p>
<nav class="more" aria-label="More answers"><h2>More answers for parents</h2><ul>${GUIDES.filter(x => x !== g).map(x => `<li><a href="/parents/${x.slug}/">${esc(x.q)}</a></li>`).join("")}</ul></nav></article>
${booking({})}`);
}
function parentsPage() {
  const h1 = "Answers for parents", intro = "Short, honest answers about maths, coding and choosing a class. Each one has a table and something free to try.";
  return html({
    kind: "listing", path: "/parents/", crumb: "Help for parents", title: "Maths and Coding for Kids: Answers for Parents | LearnFun",
    description: "Clear answers for parents: class fees, Scratch or Python, one to one or group, finding maths gaps, times tables, Math Kangaroo and choosing a tutor.",
    schema: [ORG, { "@type": "ItemList", name: h1, itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.q, url: `${BASE}/parents/${g.slug}/` })) }, crumbs([["Home", "/"], ["Help for parents", "/parents/"]])]
  }, `${lead([["Home", "/"]], h1, intro, "pink")}
<div class="wrap course"><ul class="answers-list">${GUIDES.map(g => `<li><h2><a href="/parents/${g.slug}/">${esc(g.q)}</a></h2><p>${esc(fill(g.short).split(/(?<=[.!?]) /).slice(0, 1).join(" "))}</p></li>`).join("")}</ul></div>
${booking({})}`);
}

// ---------- listing pages ----------
function listing(p) {
  const trail = [["Home", "/"], ...(p.parent ? [p.parent] : []), [p.crumb, p.path]];
  const strip = Array.from({ length: 12 }, (_, i) => i + 1).map(g => `<a href="/grade-${g}/" aria-label="Grade ${g}"${g === p.grade ? ' aria-current="page"' : ""}>${g}</a>`).join("");
  const counts = Object.keys(SUBJECTS).map(s => [s, p.apps.filter(a => a.subject === s).length]).filter(([, n]) => n);
  const chips = p.links ? `<nav class="chips" aria-label="Related pages">${p.links.map(([t, to]) => `<a class="maths" href="${to}">${esc(t)}</a>`).join("")}</nav>`
    : p.grade
    ? `<nav class="chips" aria-label="Subjects in Grade ${p.grade}"><button type="button" data-filter="" aria-pressed="true">All <small>${p.apps.length}</small></button>${counts.map(([s, n]) => `<button type="button" class="${s}" data-filter="${s}" aria-pressed="false">${SUBJECTS[s]} <small>${n}</small></button>`).join("")}</nav>`
    : `<nav class="chips" aria-label="More topics">${pages.filter(o => !o.grade && o !== p && (p.topic ? o.topic && o.subject === p.subject : !o.topic || o.subject === p.subject)).map(o => `<a class="${o.subject}" href="${o.path}">${esc(o.crumb)}</a>`).join("")}</nav>`;
  return html({
    ...p, kind: "listing", description: `${p.intro} Free to play, with live online classes from LearnFun.`.slice(0, 300),
    schema: [ORG, {
      "@type": "CollectionPage", name: p.h1, url: BASE + p.path, description: p.intro, publisher: { "@id": ORG["@id"] },
      mainEntity: { "@type": "ItemList", numberOfItems: p.apps.length, itemListElement: p.apps.map((a, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "LearningResource", name: a.title, description: a.about, url: a.url.startsWith("/") ? BASE + a.url : a.url, educationalLevel: gradeText(a.grades), learningResourceType: "Interactive app", isAccessibleForFree: true, provider: { "@id": ORG["@id"] } } })) }
    }, { "@type": "BreadcrumbList", itemListElement: trail.map(([name, to], i) => ({ "@type": "ListItem", position: i + 1, name, item: BASE + to })) }]
  }, `<nav class="strip" aria-label="Grades"><div class="wrap">${strip}</div></nav>
<div class="lead ${p.tone}"><div class="wrap">
<p class="trail">${trail.slice(0, -1).map(([n, to]) => `<a href="${to}">${esc(n)}</a>`).join(" / ")}</p>
<h1>${esc(p.h1)}</h1><p class="intro">${esc(p.intro)}</p></div></div>
${gradeClass(p)}<div class="wrap"><div class="tools">${chips}<button id="sharePage" class="btn" type="button">Copy this page's link</button></div>
<div id="results">${p.body}</div></div>
${booking(p)}`);
}

// ---------- home ----------
function home() {
  const poster = id => { const a = APPS.find(x => x.id === id); if (!a) throw new Error("site.js: no app called " + id); return `<a href="${esc(a.url)}" data-app="${a.id}"><img src="/assets/thumbs/${a.id}.webp" alt="" width="480" height="300" loading="lazy" decoding="async"><span>${esc(a.title)}</span></a>`; };
  const half = Math.ceil(SITE.posters.length / 2);
  const peek = ["pip", "glim", "frogjump", "bus", "growing", "constellation", "inequality", "corner", "algorithms", "trig", "periodic", "second"];
  const panel = (img, title, text) => `<li><img src="/assets/thumbs/${img}.webp" alt="" width="480" height="300" loading="lazy" decoding="async"><h3>${title}</h3><p>${text}</p></li>`;
  const main = `<section class="hero"><div class="wrap">
<div class="hero-copy">
<h1><span>Maths you</span> <span>can play.</span> <span>Code you</span> <span>can run.</span></h1>
<p>${APPS.length} free learning apps for Grades 1 to 12, and live online classes that use them.</p>
<div class="actions" id="heroActions"><a class="btn big ink" href="#book">Book a free demo class</a><a class="btn big" href="#grades">Play a free app</a></div>
</div>
<div class="dots" id="dots">
<p class="sum" id="sum" aria-live="polite">3 × 4 = 12</p>
<div class="field" id="field" aria-hidden="true"></div>
<p class="say" id="say">12 dots make 3 different rectangles.</p>
<div class="shapes" id="shapes"></div>
<label class="slide"><span>Drag the number</span><input id="n" type="range" min="1" max="36" value="12"></label>
</div>
</div></section>

<section class="grades" id="grades"><div class="wrap">
<h2>Pick a grade</h2>
<ul class="tiles">${Array.from({ length: 12 }, (_, i) => i + 1).map(g => `<li class="stage${g < 3 ? 1 : g < 6 ? 2 : g < 9 ? 3 : 4}"><a href="/grade-${g}/"><img src="/assets/thumbs/${peek[g - 1]}.webp" alt="" width="480" height="300" loading="lazy" decoding="async"><span class="tile"><span class="sr">Grade </span><b>${g}</b><small>${plural(inGrade(g).length)}</small></span></a></li>`).join("")}</ul>
<nav class="chips" aria-label="Subjects">${pages.filter(p => p.subject && !p.topic).map(p => `<a class="${p.subject}" href="${p.path}">${p.crumb} <small>${p.apps.length}</small></a>`).join("")}</nav>
</div></section>

<section class="gap" aria-labelledby="gap-title"><div class="wrap">
<div><h2 id="gap-title">Find the gap in five minutes</h2><p>Eight maths questions for your child's grade. You see what is going well, what to practise, and which free apps help.</p>
<a class="btn big ink" href="/maths-check/">Start the maths check</a></div>
<ul class="gap-dots" aria-label="An example result"><li class="yes">Times tables</li><li class="yes">Rounding</li><li class="no">Equal fractions</li><li class="yes">Area</li><li class="soon">Decimals</li><li class="yes">Factors</li></ul>
</div></section>

<section class="reel" aria-label="Some of the apps"><div class="row">${SITE.posters.slice(0, half).map(poster).join("")}</div><div class="row back">${SITE.posters.slice(half).map(poster).join("")}</div></section>

<section class="classes" id="classes" aria-labelledby="classes-title"><div class="wrap">
<div class="classes-head"><h2 id="classes-title">Live classes, taught with these apps</h2>
<div><p>Ashkam, the founder of LearnFun, builds these apps and teaches maths, coding and the Rubik's Cube live. Your child joins one to one, or in a group of up to six, in your own time zone.</p></div></div>
<ol class="panels">
${panel("galaxy", "Warm up", "A quick game wakes the brain up. Everyone votes and says why.")}
${panel("growing", "Touch the idea", "Your child moves the model, graph or code while the teacher asks questions.")}
${panel("loopquest", "Practise", "Three levels of questions, with help the moment it is needed.")}
${panel("density", "Show it", "A short quiz, then a project to build or finish at home.")}
</ol>
<p class="after">After every class, parents get a WhatsApp message with what was studied, the homework and links to practise.</p>
</div></section>

${courses()}

${fees}

${why}

${booking({})}

<section class="faq" aria-labelledby="faq-title"><div class="wrap">
<h2 id="faq-title">Parents ask</h2>
<div>
<details><summary>Are the apps really free?</summary><p>Yes. Every app on this site opens in the browser and is free to play. Live classes are separate and paid, and the demo class is free.</p></details>
<details><summary>How much do classes cost?</summary><p>In India, from ${rupees(SITE.prices.Foundation.group[0])} a class in a small group and ${rupees(SITE.prices.Foundation.one[0])} one to one. Courses of 20 or more classes cost 8% less a class, and 40 or more cost 12% less.</p></details>
<details><summary>Which boards do you teach?</summary><p>CBSE, ICSE and state boards, and international curricula such as IGCSE and IB. Tell us your textbook and the teacher follows its order.</p></details>
<details><summary>How long is a live class?</summary><p>Usually 45 to 60 minutes, and 30 to 45 minutes for ages 5 to 7.</p></details>
<details><summary>Can we join from outside India?</summary><p>Yes. Families can join from the UAE, the US, Canada and other countries. We agree a time that suits your time zone and check that your curriculum fits before you book.</p></details>
<details><summary>What do we need at home?</summary><p>A laptop or tablet with a browser and an internet connection. Most apps also work on a phone. The ones that need a bigger screen say so.</p></details>
</div></div></section>`;
  return html({
    kind: "home", path: "/", title: "Free Maths & Coding Apps, and Live Online Classes | LearnFun",
    description: `Play ${APPS.length} free maths, coding and science apps for Grades 1 to 12. Book a free demo of LearnFun's live online classes, one to one or in a small group.`,
    schema: [ORG, { "@type": "WebSite", "@id": BASE + "/#site", name: "LearnFun Apps", url: BASE + "/", publisher: { "@id": ORG["@id"] } },
      { "@type": "Service", name: "LearnFun live online classes", serviceType: "Online tutoring in maths and coding", url: BASE + "/classes/", provider: { "@id": ORG["@id"] }, audience: { "@type": "EducationalAudience", educationalRole: "student" } }]
  }, main);
}

// ---------- write everything ----------
fs.rmSync(OUT, { recursive: true, force: true });
for (const dir of ["assets", "play"]) fs.cpSync(path.join(ROOT, dir), path.join(OUT, dir), { recursive: true });
const PLAY = [...new Set([...APPS.filter(a => a.url.startsWith("/play/")).map(a => a.url.split("#")[0]),
  // Math Warm-Up has its own page for every grade and topic
  ...fs.readdirSync(path.join(ROOT, "play/warm-up/math-warm-up"), { recursive: true }).map(String).filter(f => f.endsWith("index.html")).map(f => "/play/warm-up/math-warm-up/" + f.replaceAll("\\", "/").replace(/index\.html$/, "")).sort()])];
for (const [from, to] of [["site.js", "site.js"], ["apps.js", "apps.js"], ["src/cards.js", "cards.js"], ["src/app.js", "app.js"], ["src/style.css", "style.css"], ["courses.js", "courses.js"], ["src/skills.js", "skills.js"], ["src/check.js", "check.js"]]) fs.copyFileSync(path.join(ROOT, from), path.join(OUT, "assets", to));
const write = (file, text) => { const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
write("index.html", home());
for (const p of pages) write(p.path + "index.html", listing(p));
write("classes/index.html", classesPage());
write("maths-check/index.html", checkPage());
write("parents/index.html", parentsPage());
for (const g of GUIDES) write(`parents/${g.slug}/index.html`, guidePage(g));
for (const c of COURSES) write(c.path + "index.html", coursePage(c));
for (const g in CLASS_PAGES) write(CLASS_PAGES[g].path + "index.html", classGroupPage(g));
lessons.forEach((l, i) => write(l.path + "index.html", lessonPage(l, i)));
for (const f of fs.readdirSync(ROOT).filter(f => /^google[0-9a-f]+\.html$/.test(f))) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f)); // Google Search Console
write("404.html", html({ kind: "listing", noindex: true, path: "/404", title: "Page not found | LearnFun", description: "This page does not exist.", schema: [ORG] },
  `<div class="lead yellow"><div class="wrap"><h1>This page is missing</h1><p class="intro">The address may have changed. Search above, or start again from the grades.</p><div class="actions"><a class="btn big ink" href="/#grades">Pick a grade</a></div></div></div>`));
// The sitemap says when each page last changed. page-dates.json remembers what every page looked like, so a rebuild alone does not change a date.
const DATES = path.join(ROOT, "page-dates.json"), seen = fs.existsSync(DATES) ? JSON.parse(fs.readFileSync(DATES, "utf8")) : {}, today = new Date().toISOString().slice(0, 10), dates = {};
const changed = u => {
  const text = fs.readFileSync(path.join(OUT, u, "index.html"), "utf8"), main = (/<main[\s\S]*<\/main>/.exec(u.startsWith("/play/") ? "" : text) || [text])[0].replace(/\?v=[0-9a-f]{8}/g, "");
  const is = createHash("sha1").update(main).digest("hex").slice(0, 10);
  dates[u] = seen[u]?.[0] === is ? seen[u] : [is, today];
  return dates[u][1];
};
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/maths-check/", "/classes/", "/parents/", ...GUIDES.map(g => `/parents/${g.slug}/`), ...Object.values(CLASS_PAGES).map(g => g.path), ...COURSES.map(c => c.path), ...pages.map(p => p.path), ...lessons.map(l => l.path), ...PLAY].map(u => `<url><loc>${BASE + u}</loc><lastmod>${changed(u)}</lastmod></url>`).join("\n")}\n</urlset>\n`);
if (!process.env.SITE_URL) fs.writeFileSync(DATES, JSON.stringify(dates, null, 0).replace(/\],/g, "],\n") + "\n");
// Hostinger and other Apache-style hosts read this; Vercel uses vercel.json instead
write(".htaccess", `ErrorDocument 404 /404.html
Options -Indexes
AddType font/woff2 .woff2
AddType image/webp .webp
AddType application/manifest+json .webmanifest
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]
RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
RewriteCond %{HTTPS} off
RewriteCond %{HTTP:X-Forwarded-Proto} !https
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>
<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
<FilesMatch "\\.(webp|woff2|svg|png|jpg)$">
Header set Cache-Control "public, max-age=604800"
</FilesMatch>
</IfModule>
`);
fs.copyFileSync(path.join(ROOT, "assets/favicon.ico"), path.join(OUT, "favicon.ico"));
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
write("site.webmanifest", JSON.stringify({ name: "LearnFun Apps", short_name: "LearnFun", start_url: "/", display: "standalone", background_color: "#FFD23F", theme_color: "#FFD23F", icons: [{ src: "/assets/icon-512.png", sizes: "512x512", type: "image/png" }] }));
console.log(`Built ${pages.length + COURSES.length + GUIDES.length + lessons.length + Object.keys(CLASS_PAGES).length + 4} pages for ${APPS.length} apps at ${BASE}`);
