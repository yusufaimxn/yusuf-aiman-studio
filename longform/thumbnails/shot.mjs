import { createRequire } from "node:module"; const require = createRequire(import.meta.url);
const { chromium } = require("playwright"); const path = require("node:path");
const [, , html, out] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto("file://" + path.resolve(html)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
await p.locator(".t").screenshot({ path: out }); await b.close();
