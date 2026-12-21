/* LearnFun in the browser. The pages are complete without this file;
   it adds search, the app player, shared lists, booking and the dot demo.
   Shared links:  /#app=ninja   and   /#list=ninja,primes&name=Homework   */
(() => {
  "use strict";
  const { APPS, LF, SITE } = window;
  const byId = new Map(APPS.map(a => [a.id, a]));
  const $ = id => document.getElementById(id);
  const all = (sel, root = document) => [...root.querySelectorAll(sel)];
  const body = document.body, calm = matchMedia("(prefers-reduced-motion: reduce)");

  // Links made by the first version of the hub: #grade=5&subject=maths
  const old = new URLSearchParams(location.hash.slice(1));
  if (body.classList.contains("home") && !old.has("app") && (/^([1-9]|1[0-2])$/.test(old.get("grade")) || LF.SUBJECTS[old.get("subject")])) {
    location.replace(old.get("grade") ? `/grade-${old.get("grade")}/` : `/${old.get("subject")}/`);
    return;
  }

  let toastTimer;
  function toast(text) {
    $("toast").textContent = text;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("show"), 3500);
  }

  // ---------- what the address says ----------
  function readState() {
    const p = new URLSearchParams(location.hash.slice(1));
    return {
      q: (p.get("q") || "").slice(0, 80),
      list: [...new Set((p.get("list") || "").split(","))].filter(id => byId.has(id)),
      name: (p.get("name") || "").slice(0, 60),
      app: byId.has(p.get("app")) ? p.get("app") : ""
    };
  }
  function hashFor(s) {
    const p = new URLSearchParams();
    if (s.list?.length) { p.set("list", s.list.join(",")); if (s.name) p.set("name", s.name); }
    else if (s.q) p.set("q", s.q);
    if (s.app) p.set("app", s.app);
    const text = p.toString().replace(/%2C/g, ",");
    return text && "#" + text;
  }
  const rootLink = s => location.origin + "/" + hashFor(s);
  function go(change, replace) {
    history[replace ? "replaceState" : "pushState"](null, "", location.pathname + hashFor({ ...state, ...change }));
    render();
  }

  const isOnline = !/^(localhost|127\.|\[::1\])/.test(location.hostname);
  async function copy(link, done) {
    let ok = false;
    try { await navigator.clipboard.writeText(link); ok = true; } catch { /* ask below */ }
    if (!ok) { window.prompt("Copy this link:", link); return; }
    toast(isOnline ? done : "Copied, but this is a preview. Copy links from the live site for students.");
  }

  // ---------- search results and shared lists ----------
  const search = q => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return APPS.filter(a => {
      const text = `${a.title} ${a.about} ${a.topic} ${LF.SUBJECTS[a.subject]} ${LF.gradeText(a.grades)}`.toLowerCase();
      return words.every(w => text.includes(w) || (w.length > 3 && w.endsWith("s") && text.includes(w.slice(0, -1))));
    });
  };
  function renderFound() {
    const { q, list, name } = state, isList = list.length > 0, on = isList || Boolean(q);
    body.classList.toggle("is-list", isList);
    body.classList.toggle("finding", on);
    $("found").hidden = !on;
    $("page").hidden = on;
    if (document.activeElement !== $("q")) $("q").value = q;
    if (!on) { $("foundApps").replaceChildren(); return; }
    const apps = isList ? list.map(id => byId.get(id)) : search(q);
    $("heading").textContent = isList ? name || "Your apps from LearnFun" : `${LF.plural(apps.length)} for “${q}”`;
    $("shareFound").hidden = !apps.length;
    $("foundApps").innerHTML = apps.length ? LF.cards(apps, isList)
      : `<p class="empty">No app matches that yet. Try a shorter word, like “fraction”, or <a href="/#grades">pick a grade</a>.</p>`;
    if (isList) $("foundApps").insertAdjacentHTML("beforeend", `<p class="empty"><a class="btn" href="/">See all LearnFun apps</a></p>`);
  }
  let typing;
  $("q").addEventListener("input", () => {
    clearTimeout(typing);
    typing = setTimeout(() => { go({ q: $("q").value.trim(), list: [], name: "", app: "" }, true); scrollTo(0, 0); }, 150);
  });

  // ---------- subject filter on a grade page ----------
  const filters = all("[data-filter]");
  filters.forEach(b => b.addEventListener("click", () => {
    filters.forEach(x => x.setAttribute("aria-pressed", x === b));
    all("#results .topic").forEach(t => { t.hidden = Boolean(b.dataset.filter) && !t.querySelector(".card." + b.dataset.filter); });
  }));

  // ---------- a teacher's list ----------
  const keep = (store, key, value) => { try { if (value === undefined) return store.getItem(key); store.setItem(key, value); } catch { /* private mode */ } return null; };
  let picking = keep(sessionStorage, "lf-picking") === "1", picked = [];
  try { picked = JSON.parse(keep(localStorage, "learnfun-library-list") || "[]").filter(id => byId.has(id)); } catch { /* start empty */ }
  $("listName").value = keep(sessionStorage, "lf-list-name") || "";
  $("listName").addEventListener("input", () => keep(sessionStorage, "lf-list-name", $("listName").value));
  function renderTray() {
    const on = picking && !state.list.length && (!body.classList.contains("home") || Boolean(state.q));
    $("tray").hidden = !on;
    body.classList.toggle("picking", on);
    $("pick").setAttribute("aria-pressed", on);
    $("pick").textContent = on ? "Done" : "Make a list";
    $("count").textContent = picked.length ? LF.plural(picked.length) + " in your list" : "Tap + on the apps you want";
    for (const id of ["listCopy", "listWa", "listOpen", "listClear"]) $(id).disabled = !picked.length;
    all("[data-pick]").forEach(b => {
      const at = picked.indexOf(b.dataset.pick);
      b.setAttribute("aria-pressed", at >= 0);
      b.setAttribute("aria-label", `${byId.get(b.dataset.pick).title}: ${at >= 0 ? "remove from" : "add to"} your list`);
      b.textContent = at >= 0 ? `✓ Number ${at + 1}` : "+ Add to list";
    });
  }
  const setPicked = list => { picked = list; keep(localStorage, "learnfun-library-list", JSON.stringify(picked)); renderTray(); };
  const listState = () => ({ list: picked, name: $("listName").value.trim() });
  $("pick").addEventListener("click", () => { picking = !picking; keep(sessionStorage, "lf-picking", picking ? "1" : "0"); renderTray(); });
  $("listCopy").addEventListener("click", () => copy(rootLink(listState()), "List link copied. Paste it to your student."));
  $("listWa").addEventListener("click", () => { const s = listState(); open("https://wa.me/?text=" + encodeURIComponent(`${s.name || "Your LearnFun apps"}\n${rootLink(s)}`), "_blank", "noopener"); });
  $("listOpen").addEventListener("click", () => { go({ ...listState(), q: "", app: "" }); scrollTo(0, 0); });
  $("listClear").addEventListener("click", () => setPicked([]));

  // ---------- the player ----------
  let playing = "";
  function around() {
    if (state.list.length) return state.list.map(id => byId.get(id));
    if (state.q) return search(state.q);
    const here = all("#results .topic:not([hidden]) [data-app], #results > .cards [data-app]").map(x => byId.get(x.dataset.app));
    const a = byId.get(state.app);
    return here.includes(a) ? here : APPS.filter(x => x.topic === a?.topic);
  }
  function showPlayer(a) {
    $("library").inert = Boolean(a);
    body.classList.toggle("playing", Boolean(a));
    $("player").hidden = !a;
    if (!a) { $("stage").replaceChildren(); return; }       // removing the frame stops its sound
    const near = around(), at = near.indexOf(a);
    $("playerTitle").textContent = a.title;
    $("backText").textContent = state.list.length ? "My list" : state.q ? "Search" : body.dataset.name;
    $("full").href = a.url;
    $("prev").disabled = at < 1;
    $("next").disabled = at < 0 || at >= near.length - 1;
    const wait = document.createElement("p"), frame = document.createElement("iframe");   // a fresh frame keeps the Back button working
    wait.className = "wait";
    wait.textContent = `Opening ${a.title}…`;
    frame.title = a.title;
    frame.allow = "autoplay; fullscreen; clipboard-write; gamepad";
    frame.addEventListener("load", () => wait.remove());
    frame.src = a.url;
    $("stage").replaceChildren(wait, frame);
    $("back").focus({ preventScroll: true });
  }
  const pictureOf = id => all(`[data-app="${id}"] img`).find(i => { const r = i.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
  function renderPlayer() {
    if (state.app === playing) return;
    const from = playing, to = byId.get(state.app);
    playing = state.app;
    const finish = () => { if (!to && from) all(`[data-app="${from}"]`).find(x => x.offsetParent)?.focus({ preventScroll: true }); };
    const picture = from && to ? null : pictureOf(from || playing);
    if (!document.startViewTransition || calm.matches || !picture) { showPlayer(to); finish(); return; }
    // The card's picture grows into the app, and shrinks back when it closes.
    const name = (el, on) => { el.style.viewTransitionName = on ? "app" : ""; };
    name(to ? picture : $("stage"), true);
    const move = document.startViewTransition(() => { name(to ? picture : $("stage"), false); name(to ? $("stage") : picture, true); showPlayer(to); finish(); });
    move.ready.catch(() => {});
    move.finished.catch(() => {}).then(() => { name(picture, false); name($("stage"), false); });
  }
  const step = by => { const near = around(), next = near[near.indexOf(byId.get(state.app)) + by]; if (next) go({ app: next.id }, true); };
  $("back").addEventListener("click", () => go({ app: "" }));
  $("prev").addEventListener("click", () => step(-1));
  $("next").addEventListener("click", () => step(1));
  $("playerShare").addEventListener("click", () => copy(rootLink({ app: state.app }), "App link copied. Paste it to your student."));
  addEventListener("keydown", e => { if (e.key === "Escape" && state.app) go({ app: "" }); });

  document.addEventListener("click", e => {
    const open = e.target.closest("[data-app]"), link = e.target.closest("[data-copy]"), pick = e.target.closest("[data-pick]");
    if (open && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { e.preventDefault(); go({ app: open.dataset.app }); }
    else if (link) copy(rootLink({ app: link.dataset.copy }), "App link copied. Paste it to your student.");
    else if (pick) { const id = pick.dataset.pick; setPicked(picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id]); }
  });
  document.addEventListener("error", e => {                  // an app with no picture gets a titled tile
    if (!e.target.matches?.(".pic img")) return;
    e.target.parentNode.classList.add("nopic");
    e.target.replaceWith(e.target.dataset.title);
  }, true);
  $("sharePage")?.addEventListener("click", () => copy(location.origin + location.pathname, "Link copied. Paste it to your student."));
  $("shareFound").addEventListener("click", () => copy(rootLink(state), "Link copied. Paste it to your student."));

  // ---------- booking ----------
  $("bookForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const text = `Hi LearnFun! My child is in ${$("bGrade").value} and wants to learn ${$("bSubject").value}. We live in ${$("bCountry").value}. I would like to book a free demo class.`;
    open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  });

  // ---------- live classes: prices in the visitor's currency ----------
  // The guess comes from the browser's own time zone. Nothing is sent anywhere.
  const ZONES = { "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Asia/Singapore": "SG", "Europe/London": "GB", "America/Toronto": "CA", "America/Vancouver": "CA", "America/Edmonton": "CA", "America/Halifax": "CA", "America/Winnipeg": "CA", "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US", "America/Detroit": "US" };
  let country = keep(localStorage, "lf-country");
  if (!SITE.countries[country]) { const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; country = ZONES[zone] || (zone.startsWith("Australia/") ? "AU" : "IN"); }
  const inMoney = inr => { const [, sign, format, rate] = SITE.countries[country]; return sign + Math.max(1, Math.round(inr * rate)).toLocaleString(format); };
  const reprice = root => all(".money", root).forEach(m => { m.textContent = inMoney(Number(m.dataset.inr)); });
  function setCountry(code) {
    country = code;
    all("[data-country]").forEach(s => { s.value = code; });
    if ($("bCountry")) $("bCountry").value = SITE.countries[code][0];
    reprice();
    showFee();
  }
  all("[data-country]").forEach(s => s.addEventListener("change", () => { keep(localStorage, "lf-country", s.value); setCountry(s.value); }));

  // ---------- fee slider ----------
  const fee = { level: "Foundation", size: "group" };
  function showFee() {
    if (!$("calc")) return;
    const n = Number($("howMany").value), list = SITE.prices[fee.level][fee.size], each = list[n >= 40 ? 2 : n >= 20 ? 1 : 0], off = n >= 40 ? " 12% less for a long course." : n >= 20 ? " 8% less for 20 or more." : "";
    $("howMany").style.setProperty("--at", (n - 4) / 56);
    $("feeWhat").textContent = `${n} classes, ${fee.size === "group" ? "small group" : "one to one"}`;
    $("feeTotal").dataset.inr = each * n;
    $("feeTotal").textContent = inMoney(each * n);
    $("feeEach").textContent = `${inMoney(each)} a class.${off}`;
  }
  $("howMany")?.addEventListener("input", showFee);
  all("#calc .seg button").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.level) fee.level = b.dataset.level; else fee.size = b.dataset.size;
    all("button", b.parentNode).forEach(x => x.setAttribute("aria-pressed", x === b));
    showFee();
  }));

  // ---------- class picker: the links work alone; here they swap the plan in place ----------
  all("#courses [data-course]").forEach(a => a.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    all("#courses [data-course]").forEach(x => x.toggleAttribute("aria-current", x === a));
    all("#plans > .plan").forEach(p => { p.hidden = p.id !== "plan-" + a.dataset.course; p.classList.add("swap"); });
    const top = $("plans").getBoundingClientRect().top;
    if (top > innerHeight * .75 || top < 0) $("plans").scrollIntoView({ block: "start" });
  }));
  if ($("bCountry")) setCountry(country);

  const busy = new Set();                                    // hide the floating button next to a real one
  const watch = new IntersectionObserver(items => {
    for (const i of items) busy[i.isIntersecting ? "add" : "delete"](i.target);
    $("float").classList.toggle("show", !busy.size);
  });
  [$("heroActions"), $("book"), document.querySelector(".foot")].filter(Boolean).forEach(x => watch.observe(x));

  // ---------- home: any number as rectangles of dots ----------
  if ($("dots")) {
    const field = $("field"), slider = $("n"), MAX = 36;
    const dots = Array.from({ length: MAX }, () => field.appendChild(document.createElement("i")));
    const pairs = n => Array.from({ length: Math.floor(Math.sqrt(n)) }, (_, i) => i + 1).filter(r => n % r === 0).map(r => [r, n / r]);
    let n = 12, rows = 3;
    function draw() {
      const cols = n / rows, W = field.clientWidth, H = field.clientHeight, cell = Math.min(W / cols, H / rows, 76);
      dots.forEach((d, i) => {
        const r = Math.floor(i / cols), c = i % cols, on = i < n;
        d.style.transform = `translate(${on ? (W - cell * cols) / 2 + cell * (c + .5) : W / 2}px, ${on ? (H - cell * rows) / 2 + cell * (r + .5) : H / 2}px) scale(${on ? cell / 76 * .84 : 0})`;
        d.style.transitionDelay = `${on ? i * 7 : 0}ms`;
        d.classList.toggle("alt", r % 2 === 1);
      });
    }
    function show(value, r) {
      n = value;
      const options = pairs(n);
      rows = r || options.at(-1)[0];
      const prime = n > 1 && options.length === 1, square = options.at(-1)[0] ** 2 === n;
      $("dots").classList.toggle("prime", prime);
      $("sum").textContent = `${rows} × ${n / rows} = ${n}`;
      $("say").textContent = n === 1 ? "One dot. Keep dragging!" : prime ? `${n} is prime. It only makes one straight line.`
        : `${n} dots make ${options.length} different rectangles${square ? ", and one is a square." : "."}`;
      $("shapes").replaceChildren(...options.map(([a, b]) => {
        const btn = document.createElement("button");
        btn.type = "button"; btn.textContent = `${a} × ${b}`; btn.setAttribute("aria-pressed", a === rows);
        btn.addEventListener("click", () => { stop(); show(n, a); $("shapes").querySelector("[aria-pressed=true]").focus(); });
        return btn;
      }));
      slider.value = n;
      slider.style.setProperty("--at", (n - 1) / (MAX - 1));
      draw();
    }
    let intro;
    const stop = () => { clearInterval(intro); intro = 0; };
    slider.addEventListener("input", () => { stop(); show(Number(slider.value)); });
    new ResizeObserver(draw).observe(field);
    if (calm.matches) show(12);
    else { let k = 1; show(k); $("sum").setAttribute("aria-live", "off"); intro = setInterval(() => { show(++k); if (k === 12) { stop(); $("sum").setAttribute("aria-live", "polite"); } }, 170); }
  }

  // ---------- start ----------
  const pageTitle = document.title;
  let state = { q: "", list: [], name: "", app: "" }, found = "";
  function render() {
    state = readState();
    const key = hashFor({ ...state, app: "" });
    if (key !== found) { found = key; renderFound(); }
    renderTray();
    renderPlayer();
    document.title = state.app ? `${byId.get(state.app).title} | LearnFun` : state.list.length ? `${state.name || "Your apps"} | LearnFun` : state.q ? `${state.q} | LearnFun` : pageTitle;
  }
  addEventListener("popstate", render);
  addEventListener("hashchange", render);
  render();
  const now = document.querySelector(".strip [aria-current]");
  if (now) now.parentNode.scrollLeft = now.offsetLeft - (now.parentNode.clientWidth - now.offsetWidth) / 2;
})();
