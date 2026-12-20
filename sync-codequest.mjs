// Builds CodeQuest Kids (github.com/ashkam58/htmlcssjs) for this site, without its server.
//   node sync-codequest.mjs                     builds into play/codequest-kids/
//   node sync-codequest.mjs --self-test <dir>   builds a test copy that also has the page /#/dev/selftest
// The original folder is only read. The lessons stay as they are: only saving, signing in and page addresses change.
// Set CODEQUEST to its folder if you move it.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url)), FROM = process.env.CODEQUEST || path.join(os.homedir(), "New folder");
const CLIENT = path.join(FROM, "client"), BASE = "/play/codequest-kids/", test = process.argv.indexOf("--self-test");
const SITE_ROOT = test > 0 ? path.resolve(process.argv[test + 1]) : ROOT, OUT = path.join(SITE_ROOT, BASE);
if (!fs.existsSync(path.join(CLIENT, "src/api.js"))) { console.error(`CodeQuest Kids is not in ${FROM}. Set CODEQUEST to its folder.`); process.exit(1); }
globalThis.window = {};
(0, eval)(fs.readFileSync(path.join(ROOT, "site.js"), "utf8"));
const ADDRESS = window.SITE.address; delete globalThis.window;

const whole = { "api.js": "api.js", "pages/Login.jsx": "Login.jsx", "pages/Signup.jsx": "Signup.jsx" };
const changes = {
  "main.jsx": [["import { BrowserRouter } from", "import { HashRouter as BrowserRouter } from"]],   // works on any host, with no server rules
  "App.jsx": test > 0 ? [["import.meta.env.DEV &&", "true &&"]] : [],
  "components/NavBar.jsx": [["navigate('/');", "navigate('/login');"], ["Log out", "Switch player"], ["Log in", "My saved work"],
    ["<SoundToggleButton compact />", '<SoundToggleButton compact />\n          <a href="/classes/web-development/" target="_top" className="nav-link">Live classes</a>']],
  "components/ProtectedRoute.jsx": [["import { Navigate } from", "import { Navigate, useLocation } from"], ["const { user, loading } = useAuth();", "const { user, loading } = useAuth(), { pathname } = useLocation();"],
    ['<Navigate to="/login" replace />', '<Navigate to="/login" replace state={{ from: pathname.startsWith("/lesson/") ? pathname : null }} />']],
  "styles/global.css": [["  .study-split {\n    grid-template-columns: 1fr;", "  .study-split {\n    grid-template-columns: minmax(0, 1fr);"], ["  .editor-split {\n    grid-template-columns: 1fr;", "  .editor-split {\n    grid-template-columns: minmax(0, 1fr);"], [".syntax-ref-row {\n  display: flex;", ".syntax-ref-row {\n  display: flex;\n  flex-wrap: wrap;"]],   // keeps the steps on a phone screen
  "pages/Playground.jsx": [["🔒 Log in to Save", "💾 Pick a nickname to save"]],
  "pages/Profile.jsx": [["@{user?.username}", "Saved in this browser, on this device"]]
};
const about = "Learn to build websites in 44 hands-on lessons on HTML, CSS and JavaScript, with a live editor that checks your code. Free to use, by LearnFun.";
const used = new Set();
const swap = {
  name: "codequest-without-a-server", enforce: "pre",
  load(id) {
    const f = path.relative(path.join(CLIENT, "src"), id.split("?")[0]).replaceAll("\\", "/");
    if (whole[f]) { used.add(f); return fs.readFileSync(path.join(ROOT, "codequest", whole[f]), "utf8"); }
    if (!changes[f]) return null;
    used.add(f);
    let text = fs.readFileSync(id.split("?")[0], "utf8").replaceAll("\r\n", "\n");
    for (const [a, b] of changes[f]) {
      if (text.split(a).length !== 2) this.error(`${f} has changed: expected to find "${a}" once. Update sync-codequest.mjs.`);
      text = text.replace(a, () => b);
    }
    return text;
  },
  // The app reads localStorage while it starts, so a browser that blocks it would show an empty page
  transformIndexHtml: html => html.replace("<head>", `<head>\n    <script>try { localStorage.length } catch { window.cqNoStorage = true; const m = new Map(); Object.defineProperty(window, "localStorage", { value: { getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: k => void m.delete(k) } }); }</script>`).replace("</title>", `</title>\n    <meta name="description" content="${about}" />\n    <link rel="canonical" href="${ADDRESS}${BASE}" />`)
    .replace('<div id="root"></div>', `<div id="root"><h1>CodeQuest Kids: learn HTML, CSS and JavaScript</h1><p>${about}</p></div>`)
};

const from = name => import(pathToFileURL(path.join(FROM, "node_modules", name)));
const { build } = await from("vite/dist/node/index.js"), { default: react } = await from("@vitejs/plugin-react/dist/index.js");
await build({
  root: CLIENT, base: BASE, configFile: false, envFile: false, logLevel: "warn", plugins: [swap, react()],
  build: { outDir: OUT, emptyOutDir: true, chunkSizeWarningLimit: 4000, rollupOptions: { output: { manualChunks: id => /[\\/]src[\\/]content[\\/]world/.test(id) ? "lessons" : /node_modules/.test(id) ? "libraries" : undefined } } }
});
const missed = [...Object.keys(whole), ...Object.keys(changes)].filter(f => !used.has(f));
const js = fs.readdirSync(path.join(OUT, "assets")).filter(f => f.endsWith(".js")).map(f => fs.readFileSync(path.join(OUT, "assets", f), "utf8")).join("\n");
if (missed.length || js.includes("/api/auth")) { console.error("Not finished: the copy still needs its server.", missed.join(", ")); process.exit(1); }

// The words of each lesson, for its own page on this site (build.mjs). Examples are shown finished, not as the starting code.
if (test < 0) {
  const { sessions } = await import(pathToFileURL(path.join(CLIENT, "src/content/index.js")));
  const lessons = sessions.map(({ id, world, title, tagline, goals, cheatSheet, concepts, quiz, guidedProject, soloProject }) => ({ id, world, title, tagline, goals, cheatSheet,
    concepts: concepts.map(({ title, body, example, trySolution, bug, goDeeper }) => ({ title, body, example: { ...example, ...trySolution }, bug, goDeeper })), quiz: quiz.slice(0, 2),
    projects: [guidedProject, soloProject].map(({ title, brief }) => ({ title, brief })) }));
  fs.writeFileSync(path.join(ROOT, "codequest/lessons.json"), JSON.stringify(lessons, null, 1));
}

// Lessons teach <img src="/assets/robot.svg">, so those pictures also live in the site's own assets folder
fs.mkdirSync(path.join(SITE_ROOT, "assets"), { recursive: true });
const pictures = fs.readdirSync(path.join(CLIENT, "public/assets"));
for (const f of pictures) fs.copyFileSync(path.join(CLIENT, "public/assets", f), path.join(SITE_ROOT, "assets", f));
const size = fs.readdirSync(OUT, { recursive: true }).map(f => fs.statSync(path.join(OUT, String(f)))).filter(s => s.isFile());
console.log(`codequest-kids: ${size.length} files, ${(size.reduce((n, s) => n + s.size, 0) / 1048576).toFixed(1)} MB, ${pictures.length} pictures`);
