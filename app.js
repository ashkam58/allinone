/* LearnFun App Library.
   The address after # holds everything on screen, so any view can be shared:
     #grade=5&subject=maths      one grade and subject
     #app=ninja                  one app
     #list=ninja,primes&name=... a teacher's list for a student             */
(() => {
  "use strict";
  const APPS = window.APPS;
  const byId = new Map(APPS.map(a => [a.id, a]));
  const SUBJECTS = [["maths", "Maths"], ["coding", "Coding"], ["logic", "Logic"], ["science", "Science"], ["chess", "Chess"], ["typing", "Typing"]];
  const subjectName = Object.fromEntries(SUBJECTS);
  const $ = id => document.getElementById(id);

  // ---------- small helpers ----------
  function el(tag, props = {}, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === "class") node.className = v;
      else if (k === "onclick") node.addEventListener("click", v);
      else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
    }
    node.append(...kids.filter(k => k != null));
    return node;
  }
  const plural = n => `${n} app${n === 1 ? "" : "s"}`;
  const gradeText = ([a, b]) => a === 1 && b === 12 ? "All grades" : a === b ? `Grade ${a}` : `Grades ${a}–${b}`;

  let toastTimer;
  function toast(text) {
    $("toast").textContent = text;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), 3500);
  }

  // ---------- address <-> state ----------
  function readState() {
    const p = new URLSearchParams(location.hash.slice(1));
    const grade = Number(p.get("grade"));
    const ids = (p.get("list") || "").split(",").filter(id => byId.has(id));
    return {
      grade: grade >= 1 && grade <= 12 ? grade : 0,
      subject: subjectName[p.get("subject")] ? p.get("subject") : "",
      q: p.get("q") || "",
      list: [...new Set(ids)],
      name: (p.get("name") || "").slice(0, 60),
      app: byId.has(p.get("app")) ? p.get("app") : ""
    };
  }
  function hashFor(s) {
    const p = new URLSearchParams();
    if (s.list && s.list.length) {
      p.set("list", s.list.join(","));
      if (s.name) p.set("name", s.name);
    } else {
      if (s.grade) p.set("grade", s.grade);
      if (s.subject) p.set("subject", s.subject);
      if (s.q) p.set("q", s.q);
    }
    if (s.app) p.set("app", s.app);
    return "#" + p.toString().replace(/%2C/g, ",");
  }
  const linkFor = s => location.href.split("#")[0] + hashFor(s);
  const go = change => { location.hash = hashFor({ ...state, ...change }); };

  const isOnline = location.protocol.startsWith("http") && !/^(localhost|127\.|\[::1\])/.test(location.hostname);
  async function copy(link, done) {
    let ok = false;
    try { await navigator.clipboard.writeText(link); ok = true; }
    catch {
      const box = el("textarea", { class: "sr" });
      box.value = link;
      document.body.append(box);
      box.select();
      try { ok = document.execCommand("copy"); } catch { /* shown below */ }
      box.remove();
    }
    if (!ok) { window.prompt("Copy this link:", link); return; }
    toast(isOnline ? done : "Copied, but it opens only on this computer until the hub is online.");
  }

  // ---------- what to show ----------
  let state = readState();
  const inGrade = (a, g) => !g || (a.grades[0] <= g && g <= a.grades[1]);
  const matches = (a, q) => {
    const text = `${a.title} ${a.about} ${a.topic} ${subjectName[a.subject]}`.toLowerCase();
    return q.toLowerCase().split(/\s+/).filter(Boolean).every(w => text.includes(w) || (w.length > 3 && w.endsWith("s") && text.includes(w.slice(0, -1))));
  };
  const find = ({ grade, subject, q }) => APPS.filter(a => inGrade(a, grade) && (!subject || a.subject === subject) && (!q || matches(a, q)));
  const visible = () => state.list.length ? state.list.map(id => byId.get(id)) : find(state);

  // ---------- the teacher's list ----------
  const STORE = "learnfun-library-list";
  let picking = false, picked = [];
  try { picked = JSON.parse(localStorage.getItem(STORE) || "[]").filter(id => byId.has(id)); } catch { picked = []; }
  const savePicked = () => { try { localStorage.setItem(STORE, JSON.stringify(picked)); } catch { /* private mode */ } };
  function togglePick(id) {
    picked = picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id];
    savePicked();
    document.querySelectorAll(`[data-pick="${id}"]`).forEach(paintPick);
    renderTray();
  }
  function paintPick(button) {
    const place = picked.indexOf(button.dataset.pick);
    button.setAttribute("aria-pressed", place >= 0);
    button.textContent = place >= 0 ? `✓ Number ${place + 1}` : "+ Add to list";
  }
  function renderTray() {
    const on = picking && !state.list.length;
    $("tray").hidden = !on;
    document.body.classList.toggle("picking", on);
    $("pick").setAttribute("aria-pressed", on);
    $("pick").textContent = on ? "Done" : "Make a list";
    $("count").textContent = picked.length ? plural(picked.length) + " in your list" : "Tap + on the apps you want";
    for (const id of ["listCopy", "listWa", "listOpen", "listClear"]) $(id).disabled = !picked.length;
    document.querySelectorAll("[data-pick]").forEach(paintPick);
  }

  // ---------- drawing ----------
  function navLink(label, small, change, active, cls = "") {
    return el("a", { href: hashFor({ ...state, app: "", list: [], name: "", ...change }), class: cls, "aria-current": active && "true" },
      el("b", {}, label), small == null ? null : el("small", {}, small));
  }
  function card(a, number) {
    const pic = el("span", { class: "pic" });
    const img = el("img", { src: `thumbs/${a.id}.webp`, alt: "", width: 480, height: 300, loading: "lazy", decoding: "async" });
    img.addEventListener("error", () => { img.remove(); pic.classList.add("nopic"); pic.textContent = a.title; });
    pic.append(img);
    const pick = el("button", { type: "button", class: "btn pick", "data-pick": a.id, "aria-label": `Add ${a.title} to your list`, onclick: () => togglePick(a.id) });
    return el("li", { class: "card " + a.subject },
      el("a", { class: "open", href: hashFor({ ...state, app: a.id }), "data-app": a.id },
        pic,
        el("span", { class: "title" }, number ? `${number}. ${a.title}` : a.title),
        el("span", { class: "about" }, a.about),
        el("span", { class: "meta" }, gradeText(a.grades) + (a.laptop ? " · Best on a computer" : ""))),
      el("button", { type: "button", class: "btn copy", "aria-label": `Copy link to ${a.title}`, onclick: () => copy(linkFor({ app: a.id }), `Link to ${a.title} copied.`) }, "Copy link"),
      pick);
  }
  function group(title, apps, numbered) {
    const list = el("ul", { class: "cards" }, ...apps.map((a, i) => card(a, numbered ? i + 1 : 0)));
    return title ? el("section", { class: "topic" }, el("h3", {}, title), list) : list;
  }

  function renderLibrary() {
    const { grade, subject, q, list, name } = state;
    const isList = list.length > 0;
    const home = !isList && !grade && !subject && !q;
    document.body.classList.toggle("home", home);
    document.body.classList.toggle("is-list", isList);
    $("hero").hidden = !home;
    $("grades").hidden = $("subjects").hidden = isList;
    if ($("q").value !== q) $("q").value = q;

    $("grades").replaceChildren(
      navLink("All", null, { grade: 0 }, !grade, "all"),
      ...Array.from({ length: 12 }, (_, i) => i + 1).map(g =>
        navLink(String(g), plural(find({ grade: g, subject, q }).length), { grade: g }, grade === g, `stage${g < 3 ? 1 : g < 6 ? 2 : g < 9 ? 3 : 4}`)));
    $("grades").querySelectorAll("a:not(.all)").forEach((a, i) => a.setAttribute("aria-label", `Grade ${i + 1}, ${a.lastChild.textContent}`));

    $("subjects").replaceChildren(
      navLink("All subjects", find({ grade, q }).length, { subject: "" }, !subject),
      ...SUBJECTS.map(([key, label]) => [key, label, find({ grade, q, subject: key }).length])
        .filter(([key, , n]) => n || key === subject)
        .map(([key, label, n]) => navLink(label, n, { subject: key }, subject === key, key)));

    const apps = visible();
    const where = [grade && `Grade ${grade}`, subject && subjectName[subject]].filter(Boolean).join(" ");
    $("heading").textContent = isList ? (name || "Your apps from LearnFun")
      : q ? `${plural(apps.length)} for “${q}”${where ? " in " + where : ""}`
      : where ? `${where}: ${plural(apps.length)}` : `All ${APPS.length} apps`;
    $("sharePage").hidden = home || !apps.length;

    const out = [];
    if (isList) {
      out.push(group("", apps, true), el("p", { class: "empty" }, el("a", { class: "btn", href: "#" }, "See all LearnFun apps")));
    } else if (!apps.length) {
      const box = el("div", { class: "empty" }, el("p", {}, "No apps match yet. Try a shorter word, or look in every grade."));
      if (grade || subject) box.append(el("a", { class: "btn go", href: hashFor({ q }) }, q ? `Search “${q}” in all grades` : "See all apps"));
      out.push(box);
    } else {
      const groups = new Map();
      for (const a of apps) {
        const key = subject || a.topic === subjectName[a.subject] ? a.topic : `${subjectName[a.subject]}: ${a.topic}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(a);
      }
      for (const [title, members] of groups) out.push(group(title, members));
    }
    $("results").replaceChildren(...out);
    renderTray();

    const current = $("grades").querySelector("[aria-current]");
    if (current && !home && !isList) $("grades").scrollLeft = current.offsetLeft - ($("grades").clientWidth - current.offsetWidth) / 2;
  }

  // ---------- the player ----------
  let returnTo = "";
  function renderPlayer() {
    const a = byId.get(state.app);
    $("library").hidden = Boolean(a);
    $("player").hidden = !a;
    if (!a) {
      $("stage").replaceChildren();          // stops the app's sound
      if (returnTo) document.querySelector(`[data-app="${returnTo}"]`)?.focus();
      returnTo = "";
      return;
    }
    returnTo = a.id;
    $("playerTitle").textContent = a.title;
    $("backText").textContent = state.list.length ? "My list" : state.grade ? `Grade ${state.grade}` : "All apps";
    $("full").href = a.url;
    const around = visible(), at = around.indexOf(a);
    $("prev").disabled = at < 1;
    $("next").disabled = at < 0 || at >= around.length - 1;
    // A fresh frame each time keeps the browser's Back button working.
    const frame = el("iframe", { src: a.url, title: a.title, allow: "autoplay; fullscreen; clipboard-write; gamepad", allowfullscreen: true });
    const wait = el("p", { class: "wait" }, `Opening ${a.title}…`);
    frame.addEventListener("load", () => wait.remove());
    $("stage").replaceChildren(wait, frame);
    $("back").focus({ preventScroll: true });
  }
  function step(by) {
    const around = visible(), target = around[around.indexOf(byId.get(state.app)) + by];
    if (target) go({ app: target.id });
  }

  // ---------- start ----------
  let scrollAt = 0, lastView = null;
  function render() {
    const before = state;
    state = readState();
    const view = hashFor({ ...state, app: "" });
    if (state.app && !before.app) scrollAt = window.scrollY;
    const sameView = view === lastView;
    if (!sameView) { renderLibrary(); lastView = view; }
    renderPlayer();
    if (!state.app) window.scrollTo(0, sameView ? scrollAt : state.q && before.q ? window.scrollY : 0);
    const a = byId.get(state.app);
    document.title = a ? `${a.title} | LearnFun` : state.list.length ? `${state.name || "Your apps"} | LearnFun`
      : state.grade || state.subject ? `${[state.grade && "Grade " + state.grade, subjectName[state.subject]].filter(Boolean).join(" ")} apps | LearnFun`
      : "LearnFun App Library: maths, coding and science apps by grade";
  }

  let typing;
  $("q").addEventListener("input", () => {
    clearTimeout(typing);
    typing = setTimeout(() => {
      history.replaceState(null, "", hashFor({ ...state, q: $("q").value.trim(), app: "", list: [], name: "" }));
      render();
    }, 150);
  });
  $("sharePage").addEventListener("click", () => copy(linkFor(state), "Link copied. Paste it to your student."));
  $("pick").addEventListener("click", () => { picking = !picking; renderTray(); });

  const listState = () => ({ list: picked, name: $("listName").value.trim() });
  $("listCopy").addEventListener("click", () => copy(linkFor(listState()), "List link copied. Paste it to your student."));
  $("listWa").addEventListener("click", () => {
    const s = listState();
    window.open("https://wa.me/?text=" + encodeURIComponent(`${s.name || "Your LearnFun apps"}\n${linkFor(s)}`), "_blank", "noopener");
  });
  $("listOpen").addEventListener("click", () => { location.hash = hashFor(listState()); });
  $("listClear").addEventListener("click", () => { picked = []; savePicked(); $("listName").value = ""; renderTray(); });

  $("back").addEventListener("click", () => go({ app: "" }));
  $("prev").addEventListener("click", () => step(-1));
  $("next").addEventListener("click", () => step(1));
  $("playerShare").addEventListener("click", () => copy(linkFor({ app: state.app }), `Link to ${byId.get(state.app).title} copied.`));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && state.app) go({ app: "" }); });
  window.addEventListener("hashchange", render);
  render();
})();
