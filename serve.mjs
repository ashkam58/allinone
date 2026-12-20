// Shows the built site on this computer. Run it with:  npm start
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const DIST = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist"), port = Number(process.env.PORT || 5188);
const TYPES = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", webp: "image/webp", jpg: "image/jpeg", png: "image/png", woff2: "font/woff2", xml: "application/xml", txt: "text/plain", webmanifest: "application/manifest+json" };
http.createServer((req, res) => {
  const file = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/$/, "/index.html"));
  const send = (code, f) => fs.readFile(f, (e, data) => e ? (code === 404 ? res.writeHead(404).end() : send(404, path.join(DIST, "404.html")))
    : res.writeHead(code, { "content-type": (TYPES[path.extname(f).slice(1)] || "application/octet-stream") + "; charset=utf-8" }).end(data));
  file.startsWith(DIST) ? send(200, file) : res.writeHead(403).end();
}).listen(port, "127.0.0.1", () => console.log(`LearnFun is at http://localhost:${port}`));
