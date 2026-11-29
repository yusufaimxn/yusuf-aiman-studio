// Render cast preview PNGs: node render.mjs <outdir> [scale]
// Serves the repo's longform/ folder over a tiny local http server (ES modules need http, not file://).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const out = path.resolve(process.argv[2] || path.join(here, "out"));
const scale = Number(process.argv[3] || 1);
fs.mkdirSync(out, { recursive: true });

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split("?")[0]));
  if (!p.startsWith(root) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
page.on("console", (m) => { if (m.type() === "error") console.error("page:", m.text()); });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
const views = [
  ["lineup", "view=lineup"],
  ["jensen-poses", "view=jensen"],
  ["board", "view=board"],
  ["close-jensen", "view=close&who=jensen&pose=smile"],
  ["close-kress", "view=close&who=kress&pose=smile"],
  ["close-trump", "view=close&who=trump&pose=idle"],
];
for (const [name, qs] of views) {
  await page.goto(`http://127.0.0.1:${port}/cast/preview/lineup.html?${qs}`);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  await page.locator("canvas").screenshot({ path: path.join(out, name + ".png") });
  console.log("wrote", name);
}
await browser.close();
server.close();
