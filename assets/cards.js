/* Shared by the page builder and the browser, so cards look the same in both. */
window.LF = (() => {
  const SUBJECTS = { maths: "Maths", coding: "Coding", logic: "Logic", science: "Science", chess: "Chess", typing: "Typing" };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const plural = n => `${n} app${n === 1 ? "" : "s"}`;
  const gradeText = ([a, b]) => a === 1 && b === 12 ? "All grades" : a === b ? `Grade ${a}` : `Grades ${a}–${b}`;

  const card = (a, number) => `<li class="card ${a.subject}">
<a class="open" href="${esc(a.url)}" data-app="${a.id}"><span class="pic"><img src="/assets/thumbs/${a.id}.webp" alt="" width="480" height="300" loading="lazy" decoding="async" data-title="${esc(a.title)}"></span>
<span class="title">${number ? number + ". " : ""}${esc(a.title)}</span><span class="about">${esc(a.about)}</span><span class="meta">${gradeText(a.grades)}${a.laptop ? " · Best on a computer" : ""}</span></a>
<button type="button" class="btn copy" data-copy="${a.id}" aria-label="Copy link to ${esc(a.title)}">Copy link</button><button type="button" class="btn pick" data-pick="${a.id}">+ Add to list</button></li>`;
  const cards = (apps, numbered) => `<ul class="cards">${apps.map((a, i) => card(a, numbered ? i + 1 : 0)).join("\n")}</ul>`;

  /* Apps under topic headings. `pages` maps a topic to its own page, when it has one. */
  function groups(apps, { mixed, pages = {} } = {}) {
    const by = new Map();
    for (const a of apps) by.set(a.topic, [...(by.get(a.topic) || []), a]);
    return [...by].map(([topic, members]) => {
      const subject = SUBJECTS[members[0].subject];
      const name = esc(mixed && topic !== subject ? `${subject}: ${topic}` : topic);
      return `<section class="topic"><h2>${pages[topic] ? `<a href="${pages[topic]}">${name}</a>` : name}</h2>${cards(members)}</section>`;
    }).join("\n");
  }
  return { SUBJECTS, esc, slug, plural, gradeText, cards, groups };
})();
