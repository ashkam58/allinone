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

// name in play/, folder it comes from, and (when given) the only files and folders to take
const APPS = [
  ["logic-quest", path.join(LOGIC, "logic-quest"), ["index.html", "img", "css", "js", "app1-mix-up", "app3-bridges", "junior1-film-reel", "ninja1-lanterns"]],
  ["number-nights", path.join(LOGIC, "number-nights"), ["index.html", "night03-dot-disco", "night04-root-cellar"]],
  ["year1-outback-arcade", path.join(LOGIC, "year1-outback-arcade"), ["index.html", "js", "css", "img", "app1-gumnut-spill"]],
  ["logic-lagoon", LAGOON, ["index.html", "js", "assets", ...["style", "boards", "comic", "motion", "chess", "match", "big-chess"].map(n => n + ".css")]],
  ["maths-safari", path.join(LAGOON, "maths-safari/dist"), null]
];
const SKIP = /(^|[\\/])(\.git|\.studio|node_modules|tools|tests|README\.md|robots\.txt|sitemap\.xml|debug\.log)([\\/]|$)/;

for (const [name, from, only] of APPS) {
  if (!fs.existsSync(from)) { console.log(`skipped ${name}: ${from} is not on this computer`); continue; }
  const to = path.join(ROOT, "play", name);
  fs.rmSync(to, { recursive: true, force: true });
  for (const item of only || fs.readdirSync(from)) {
    const src = path.join(from, item);
    if (fs.existsSync(src)) fs.cpSync(src, path.join(to, item), { recursive: true, filter: f => !SKIP.test(path.relative(from, f)) });
  }
  const files = fs.readdirSync(to, { recursive: true }).map(f => path.join(to, String(f))).filter(f => fs.statSync(f).isFile());

  // Very large pictures become WebP when ffmpeg is installed
  const renamed = [];
  for (const f of files.filter(f => /\.png$/i.test(f) && fs.statSync(f).size > 700 * 1024)) {
    const small = f.replace(/\.png$/i, ".webp");
    try { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", f, "-quality", "84", small]); fs.rmSync(f); renamed.push([path.basename(f), path.basename(small)]); } catch { /* keep the PNG */ }
  }
  for (const f of files.filter(f => /\.(html|css|js)$/.test(f) && fs.existsSync(f))) {
    const before = fs.readFileSync(f, "utf8");
    let text = before.replaceAll(`https://learnfun.in/${name}/`, `${ADDRESS}/play/${name}/`);
    for (const [a, b] of renamed) text = text.replaceAll(a, b);
    if (f === path.join(to, "index.html") && !/rel="canonical"/.test(text)) text = text.replace(/<\/title>/, `</title>\n<link rel="canonical" href="${ADDRESS}/play/${name}/">`);
    if (text !== before) fs.writeFileSync(f, text);
  }
  const all = fs.readdirSync(to, { recursive: true }).map(f => fs.statSync(path.join(to, String(f)))).filter(s => s.isFile());
  console.log(`${name}: ${all.length} files, ${(all.reduce((n, s) => n + s.size, 0) / 1048576).toFixed(1)} MB`);
}
