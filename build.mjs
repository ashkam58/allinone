/* Builds the whole site into dist/. Vercel runs this on every push.
   On your computer:  npm start   (builds, then opens http://localhost:5188) */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(ROOT, "dist");
globalThis.window = {};
for (const f of ["site.js", "apps.js", "src/cards.js"]) (0, eval)(fs.readFileSync(path.join(ROOT, f), "utf8"));
const { SITE, APPS, LF } = window, { SUBJECTS, esc, slug, plural, gradeText, cards, groups } = LF;

const host = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || "allinone-ecru.vercel.app";
const BASE = (host.startsWith("http") ? host : "https://" + host).replace(/\/$/, "");

// ---------- check the catalogue before publishing it ----------
const ids = new Set();
for (const a of APPS) {
  const bad = !/^[a-z0-9]+$/.test(a.id || "") ? "needs a simple id" : ids.has(a.id) ? "uses an id twice" : !SUBJECTS[a.subject] ? "has an unknown subject"
    : !(a.grades?.[0] >= 1 && a.grades[1] <= 12 && a.grades[0] <= a.grades[1]) ? "has wrong grades" : !/^https:\/\//.test(a.url || "") ? "needs an https link"
    : !a.title || !a.topic || !a.about ? "is missing a title, topic or about line" : "";
  if (bad) throw new Error(`apps.js: "${a.title || a.id}" ${bad}`);
  ids.add(a.id);
}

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
  "Computer science and algorithms": ["computer-science", "Computer science and algorithms", "Watch algorithms run step by step: trace tables, flowcharts, sliding windows and Big-O, for GCSE and for first interviews."]
};
const SUBJECT_INFO = {
  maths: ["Maths games and apps", "From first counting to algebra and trigonometry. Every app gives the student something to move, build or test, then asks questions about it."],
  coding: ["Coding apps for kids and teens", "Start with what a computer does, write real Python in the browser, then watch algorithms run line by line."],
  logic: ["Logic puzzles for kids", "Clue grids, odd one out, number paths and picture sudoku. Short puzzles that train careful thinking."],
  science: ["Science apps", "Read a measuring cylinder, move electrons and explore the periodic table."],
  chess: ["Chess endgame practice", "Learn the checkmates every player needs, on a board that answers back."],
  typing: ["Typing games for kids", "Learn where each finger goes, one key at a time, then pop bubbles at speed."]
};

// How each topic reads inside a sentence
const IN_WORDS = { "Adding, subtracting and measuring": "addition", "Multiplying and dividing": "multiplication", "Factors and primes": "factors", "Data and statistics": "statistics", "Olympiad and contests": "Olympiad problems" };

const pages = [];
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
for (const [key, [h1, intro]] of Object.entries(SUBJECT_INFO)) {
  const apps = APPS.filter(a => a.subject === key);
  pages.push({
    path: `/${key}/`, crumb: SUBJECTS[key], subject: key, apps, tone: { maths: "blue", coding: "purple", logic: "pink", science: "green", chess: "yellow", typing: "orange" }[key],
    h1, title: `${h1}: ${apps.length} Free Apps for ${span12(apps)} | LearnFun`, intro,
    body: groups(apps, { pages: Object.fromEntries(Object.entries(TOPICS).map(([t, [s]]) => [t, `/${s}/`])) })
  });
}
for (const [topic, [s, h1, intro]] of Object.entries(TOPICS)) {
  const apps = APPS.filter(a => a.topic === topic);
  if (!apps.length) continue;
  const subject = apps[0].subject;
  pages.push({
    path: `/${s}/`, crumb: topic, parent: [SUBJECTS[subject], `/${subject}/`], topic, subject, apps, tone: pages.find(p => p.path === `/${subject}/`).tone,
    h1, title: `${h1}: ${apps.length} Free Apps for ${span12(apps)} | LearnFun`, intro, body: cards(apps)
  });
}

// ---------- pieces used on every page ----------
const wa = text => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
const DEMO = wa("Hi LearnFun! I would like to book a free demo class.");
const v = f => "?v=" + createHash("sha1").update(fs.readFileSync(path.join(ROOT, f))).digest("hex").slice(0, 8);
const css = `/assets/style.css${v("src/style.css")}`;
const scripts = [["site.js", "site.js"], ["apps.js", "apps.js"], ["src/cards.js", "cards.js"], ["src/app.js", "app.js"]].map(([f, n]) => `<script defer src="/assets/${n}${v(f)}"></script>`).join("\n");
const ORG = {
  "@type": "EducationalOrganization", "@id": "https://learnfun.in/#org", name: "LearnFun", url: SITE.website + "/", logo: BASE + "/assets/icon-512.png",
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", telephone: "+" + SITE.whatsapp, availableLanguage: ["English", "Hindi"] },
  sameAs: [SITE.instagram, SITE.facebook, SITE.linkedin]
};
const options = (list, chosen) => list.map(([value, text]) => `<option value="${esc(value)}"${value === chosen ? " selected" : ""}>${esc(text)}</option>`).join("");

const booking = p => `<section class="book" id="book" aria-labelledby="book-title">
<div class="wrap">
<h2 id="book-title">${p.grade ? `Want a teacher for Grade ${p.grade}?` : "Book a free demo class"}</h2>
<form id="bookForm" class="madlib" action="https://wa.me/${SITE.whatsapp}" target="_blank">
<p>My child is in <label><span class="sr">Grade</span><select id="bGrade">${options([["KG", "KG"], ...Array.from({ length: 12 }, (_, i) => [`Grade ${i + 1}`, `Grade ${i + 1}`])], `Grade ${p.grade || 5}`)}</select></label>
and wants to learn <label><span class="sr">Subject</span><select id="bSubject">${options([...SITE.classes.map(([n]) => [n, n]), ["something else", "something else"]], p.subject === "coding" ? "Coding" : "Maths")}</select></label>.
We live in <label><span class="sr">Country</span><select id="bCountry">${options(["India", "the UAE", "the US", "Canada", "the UK", "Australia", "Singapore", "Saudi Arabia", "another country"].map(c => [c, c]), "India")}</select></label>.</p>
<div class="actions"><button class="btn big ink" type="submit">Send on WhatsApp</button><a class="btn big" href="tel:${SITE.phone}">Call ${SITE.phoneText}</a></div>
<p class="note">This opens WhatsApp with your message ready to send. We reply with a time, the format and the fee before anything is booked.</p>
</form>
</div></section>`;

const footer = `<footer class="foot"><div class="wrap">
<div class="foot-top"><p class="foot-name">LearnFun</p>
<address><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp ${SITE.whatsappText}</a><a href="tel:${SITE.phone}">Call ${SITE.phoneText}</a><a href="${SITE.website}">learnfun.in</a><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram</a><a href="${SITE.facebook}" target="_blank" rel="noopener">Facebook</a><a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn</a></address></div>
<nav aria-label="All pages"><ul>${pages.map(p => `<li><a href="${p.path}">${esc(p.grade ? p.crumb : p.crumb)}</a></li>`).join("")}</ul></nav>
</div></footer>`;

const header = home => `<header class="bar"><div class="wrap">
<a class="brand" href="/" aria-label="LearnFun home"><span class="brand-mark" aria-hidden="true"></span>LearnFun</a>
<label class="search"><span class="sr">Search all apps</span><input id="q" type="search" placeholder="Search ${APPS.length} apps" autocomplete="off"></label>
${home ? `<nav class="bar-nav" aria-label="Main"><a href="#grades">Free apps</a><a href="#classes">Live classes</a></nav>` : ""}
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

function html(p, main) {
  const url = BASE + p.path, graph = { "@context": "https://schema.org", "@graph": p.schema };
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#FFD23F">
<meta property="og:type" content="website"><meta property="og:site_name" content="LearnFun"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}">
<meta property="og:image" content="${BASE}/assets/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="LearnFun: maths you can play, code you can run">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/icon-180.png"><link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/bangers.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/assets/baloo-2.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${css}">
${scripts}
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

// ---------- listing pages ----------
function listing(p) {
  const trail = [["Home", "/"], ...(p.parent ? [p.parent] : []), [p.crumb, p.path]];
  const strip = Array.from({ length: 12 }, (_, i) => i + 1).map(g => `<a href="/grade-${g}/" aria-label="Grade ${g}"${g === p.grade ? ' aria-current="page"' : ""}>${g}</a>`).join("");
  const counts = Object.keys(SUBJECTS).map(s => [s, p.apps.filter(a => a.subject === s).length]).filter(([, n]) => n);
  const chips = p.grade
    ? `<nav class="chips" aria-label="Subjects in Grade ${p.grade}"><button type="button" data-filter="" aria-pressed="true">All <small>${p.apps.length}</small></button>${counts.map(([s, n]) => `<button type="button" class="${s}" data-filter="${s}" aria-pressed="false">${SUBJECTS[s]} <small>${n}</small></button>`).join("")}</nav>`
    : `<nav class="chips" aria-label="More topics">${pages.filter(o => !o.grade && o !== p && (p.topic ? o.topic && o.subject === p.subject : !o.topic || o.subject === p.subject)).map(o => `<a class="${o.subject}" href="${o.path}">${esc(o.crumb)}</a>`).join("")}</nav>`;
  return html({
    ...p, kind: "listing", description: `${p.intro} Free to play, with live online classes from LearnFun.`.slice(0, 300),
    schema: [ORG, {
      "@type": "CollectionPage", name: p.h1, url: BASE + p.path, description: p.intro, publisher: { "@id": ORG["@id"] },
      mainEntity: { "@type": "ItemList", numberOfItems: p.apps.length, itemListElement: p.apps.map((a, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "LearningResource", name: a.title, description: a.about, url: a.url, educationalLevel: gradeText(a.grades), learningResourceType: "Interactive app", isAccessibleForFree: true, provider: { "@id": ORG["@id"] } } })) }
    }, { "@type": "BreadcrumbList", itemListElement: trail.map(([name, to], i) => ({ "@type": "ListItem", position: i + 1, name, item: BASE + to })) }]
  }, `<nav class="strip" aria-label="Grades"><div class="wrap">${strip}</div></nav>
<div class="lead ${p.tone}"><div class="wrap">
<p class="trail">${trail.slice(0, -1).map(([n, to]) => `<a href="${to}">${esc(n)}</a>`).join(" / ")}</p>
<h1>${esc(p.h1)}</h1><p class="intro">${esc(p.intro)}</p></div></div>
<div class="wrap"><div class="tools">${chips}<button id="sharePage" class="btn" type="button">Copy this page's link</button></div>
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

<section class="learn" aria-labelledby="learn-title"><div class="wrap">
<h2 id="learn-title">What your child can learn</h2>
<ul>${SITE.classes.map(([n, t, to]) => `<li><a href="${SITE.website}${to}"><b>${esc(n)}</b><span>${esc(t)}</span></a></li>`).join("")}</ul>
<p class="price">In India, live classes start at <b>${SITE.groupPrice}</b> in a small group and <b>${SITE.oneToOnePrice}</b> one to one. <a href="${SITE.website}/pricing">See prices for your country</a></p>
</div></section>

${booking({})}

<section class="faq" aria-labelledby="faq-title"><div class="wrap">
<h2 id="faq-title">Parents ask</h2>
<div>
<details><summary>Are the apps really free?</summary><p>Yes. Every app on this site opens in the browser and is free to play. Live classes are separate and paid, and the demo class is free.</p></details>
<details><summary>How long is a live class?</summary><p>Usually 45 to 60 minutes, and 30 to 45 minutes for ages 5 to 7.</p></details>
<details><summary>Can we join from outside India?</summary><p>Yes. Families can join from the UAE, the US, Canada and other countries. We agree a time that suits your time zone and check that your curriculum fits before you book.</p></details>
<details><summary>What do we need at home?</summary><p>A laptop or tablet with a browser and an internet connection. Most apps also work on a phone. The ones that need a bigger screen say so.</p></details>
</div></div></section>`;
  return html({
    kind: "home", path: "/", title: "Free Maths & Coding Apps, and Live Online Classes | LearnFun",
    description: `Play ${APPS.length} free maths, coding and science apps for Grades 1 to 12. Book a free demo of LearnFun's live online classes, one to one or in a small group.`,
    schema: [ORG, { "@type": "WebSite", "@id": BASE + "/#site", name: "LearnFun Apps", url: BASE + "/", publisher: { "@id": ORG["@id"] } },
      { "@type": "Service", name: "LearnFun live online classes", serviceType: "Online tutoring in maths and coding", url: BASE + "/#classes", provider: { "@id": ORG["@id"] }, audience: { "@type": "EducationalAudience", educationalRole: "student" } }]
  }, main);
}

// ---------- write everything ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(ROOT, "assets"), path.join(OUT, "assets"), { recursive: true });
for (const [from, to] of [["site.js", "site.js"], ["apps.js", "apps.js"], ["src/cards.js", "cards.js"], ["src/app.js", "app.js"], ["src/style.css", "style.css"]]) fs.copyFileSync(path.join(ROOT, from), path.join(OUT, "assets", to));
const write = (file, text) => { const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
write("index.html", home());
for (const p of pages) write(p.path + "index.html", listing(p));
write("404.html", html({ kind: "listing", noindex: true, path: "/404", title: "Page not found | LearnFun", description: "This page does not exist.", schema: [ORG] },
  `<div class="lead yellow"><div class="wrap"><h1>This page is missing</h1><p class="intro">The address may have changed. Search above, or start again from the grades.</p><div class="actions"><a class="btn big ink" href="/#grades">Pick a grade</a></div></div></div>`));
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", ...pages.map(p => p.path)].map(u => `<url><loc>${BASE + u}</loc></url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
write("site.webmanifest", JSON.stringify({ name: "LearnFun Apps", short_name: "LearnFun", start_url: "/", display: "standalone", background_color: "#FFD23F", theme_color: "#FFD23F", icons: [{ src: "/assets/icon-512.png", sizes: "512x512", type: "image/png" }] }));
console.log(`Built ${pages.length + 1} pages for ${APPS.length} apps at ${BASE}`);
