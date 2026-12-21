/* Copies finished apps from your own folders into play/, so they live on this site.
   Run it after you improve one of them:   node sync-apps.mjs
   It only reads the original folders. Nothing there is changed. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url)), HOME = os.homedir();
globalThis.window = {};
(0, eval)(fs.readFileSync(path.join(ROOT, "site.js"), "utf8"));
const ADDRESS = window.SITE.address;
const LOGIC = path.join(HOME, "Desktop/appsLogic"), LAGOON = path.join(HOME, "Documents/ChatGPT/logicalGamesForKids");
const PICNIC = path.join(HOME, "Documents/Codex/2026-12-21/new-chat/outputs");   // made in a Codex chat: move it somewhere lasting and change this line
const WARM = path.join(HOME, "Desktop/mathWarmUp"), RENDER = path.join(HOME, "Desktop/htmlGameRenderer"), SYSTEMS = path.join(HOME, "Desktop/sajeev/systems-quest/dist");

// Math Warm-Up was written for the top of a website, so its links need the folder name in front
const intoFolder = base => (text, file) => text.replace(/\b(href|src|content)="\/(?!\/)/g, `$1="${base}`).replace(/https:\/\/learnfun\.in\/(?=["'&<]|assets|math-warm-up)/g, ADDRESS + base)
  .replaceAll("https%3A%2F%2Flearnfun.in%2F", encodeURIComponent(ADDRESS + base))
  .replace(/\bfrom '\/(?=js\/)/g, `from '${base}`).replace("shareUrl = () => `${SITE.url}/`", `shareUrl = () => '${ADDRESS}${base}'`) // Share buttons send friends to this copy
  .replace(/^(\s*(?:\{ )?"(?:start_url|src)": ")\//gm, file.endsWith(".webmanifest") ? `$1${base}` : "$&");
// A page that is one file: give it a description for Google
const onePage = (about, edit = t => t) => text => edit(text).replace(/<\/title>/, /name="description"/.test(text) ? "</title>" : `</title>\n<meta name="description" content="${about}">`);

// name in play/, folder it comes from, the only files to take (or null for all), a change to make to each file, and a file to rename to index.html
const APPS = [
  ["logic-quest", path.join(LOGIC, "logic-quest"), ["index.html", "img", "css", "js", "app1-mix-up", "app3-bridges", "junior1-film-reel", "ninja1-lanterns"]],
  ["number-nights", path.join(LOGIC, "number-nights"), ["index.html", "night03-dot-disco", "night04-root-cellar"]],
  ["year1-outback-arcade", path.join(LOGIC, "year1-outback-arcade"), ["index.html", "js", "css", "img", "app1-gumnut-spill"]],
  ["logic-lagoon", LAGOON, ["index.html", "js", "assets", ...["style", "boards", "comic", "motion", "chess", "match", "big-chess"].map(n => n + ".css")]],
  ["maths-safari", path.join(LAGOON, "maths-safari/dist"), null],
  ["maths-cove", path.join(LAGOON, "maths-cove/dist"), null],
  ["warm-up", WARM, ["index.html", "css", "js", "assets", "math-warm-up", "manifest.webmanifest"], intoFolder("/play/warm-up/")],
  ["pips-picnic", PICNIC, ["Pips-Picnic.html"], onePage("Learn Python strings, lists, tuples and dictionaries by packing a picnic with Pip. Real Python runs in the browser, with puzzles and a project. Free, by LearnFun."), "Pips-Picnic.html"],
  ["systems-quest", SYSTEMS, ["systems-quest-web.html"], null, "systems-quest-web.html"],
  ["cosmic-crunch", RENDER, ["cosmic_crunch_grade_7_math_warm_up.html"], onePage("A Grade 7 maths warm-up with four hands-on labs: integers, equations, percentages and angles. Free to play, by LearnFun."), "cosmic_crunch_grade_7_math_warm_up.html"],
  ["function-factory", RENDER, ["function_factory_tables_graphs_slopes_lab.html"], onePage("Build functions from a rule: fill the table, plot the points and read the slope. A guided lesson and six quests, by LearnFun."), "function_factory_tables_graphs_slopes_lab.html"],
  ["slope-skater", RENDER, ["jersey_shore_slope_skater_nj_grade_7_math.html"], onePage("Build a ramp and see rise over run. A Grade 7 lab on slope and the constant of proportionality, by LearnFun."), "jersey_shore_slope_skater_nj_grade_7_math.html"],
  // This site is public, so the copy greets every student instead of naming one
  ["algebra-turbo", RENDER, ["sajeev_s_algebra_1_turbo_warm_up.html"], onePage("Four Algebra 1 stations: equations with x on both sides, systems, exponents and area models. A Grade 8 warm-up by LearnFun.",
    t => t.replace(/Sajeev(?:'|’|&#39;|&apos;)s /g, "").replace(/SAJEEV/g, "CHAMPION").replace(/Sajeev(?=, )/g, "Champion").replace(/Sajeev/g, "champion")), "sajeev_s_algebra_1_turbo_warm_up.html"]
];
const SKIP = /(^|[\\/])(\.git|\.studio|node_modules|tools|tests|README\.md|robots\.txt|sitemap\.xml|debug\.log)([\\/]|$)/;

for (const [name, from, only, change, main] of APPS) {
  if (!fs.existsSync(from)) { console.log(`skipped ${name}: ${from} is not on this computer`); continue; }
  const to = path.join(ROOT, "play", name);
  fs.rmSync(to, { recursive: true, force: true });
  for (const item of only || fs.readdirSync(from)) {
    const src = path.join(from, item);
    if (fs.existsSync(src)) fs.cpSync(src, path.join(to, item), { recursive: true, filter: f => !SKIP.test(path.relative(from, f)) });
  }
  if (main) fs.renameSync(path.join(to, main), path.join(to, "index.html"));
  const files = fs.readdirSync(to, { recursive: true }).map(f => path.join(to, String(f))).filter(f => fs.statSync(f).isFile());

  // Very large pictures become WebP when ffmpeg is installed
  const renamed = [];
  for (const f of files.filter(f => /\.png$/i.test(f) && fs.statSync(f).size > 700 * 1024)) {
    const small = f.replace(/\.png$/i, ".webp");
    try { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", f, "-quality", "84", small]); fs.rmSync(f); renamed.push([path.basename(f), path.basename(small)]); } catch { /* keep the PNG */ }
  }
  for (const f of files.filter(f => /\.(html|css|js|webmanifest)$/.test(f) && fs.existsSync(f))) {
    const before = fs.readFileSync(f, "utf8");
    let text = before.replaceAll(`https://learnfun.in/${name}/`, `${ADDRESS}/play/${name}/`);
    if (change && /\.(html|js|webmanifest)$/.test(f)) text = change(text, f);
    for (const [a, b] of renamed) text = text.replaceAll(a, b);
    if (f === path.join(to, "index.html") && !/rel="canonical"/.test(text)) text = text.replace(/<\/title>/, `</title>\n<link rel="canonical" href="${ADDRESS}/play/${name}/">`);
    if (text !== before) fs.writeFileSync(f, text);
  }
  const all = fs.readdirSync(to, { recursive: true }).map(f => fs.statSync(path.join(to, String(f)))).filter(s => s.isFile());
  console.log(`${name}: ${all.length} files, ${(all.reduce((n, s) => n + s.size, 0) / 1048576).toFixed(1)} MB`);
}
