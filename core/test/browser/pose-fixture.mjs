/* THE POSE MODEL ON A KNOWN PHOTO (round 16 PR 3, V2) — in a real browser.

   The force-line maths is proved in core/test/forceline.mjs. This proves the
   other half: the app's own worker (core/pose-worker.js), with the model and
   wasm the app ships (core/vendor/mediapipe/), finds hip, knee and ankle on
   MediaPipe's own test photo, and the knee readings land within ±5° of the
   readings from MediaPipe's reference points for that photo. The photo is
   1000 × 667; the reference reads her left knee about 4° in (nearly straight)
   and her right knee about 73° out (the bent front leg of a lunge). The in/out
   word is checked on a knee bent well past the tolerance, where it cannot flip.

   Needs Chromium through Playwright, so it lives outside the suites run.mjs
   finds; CI runs it as its own step. Serves the repo from an in-process server
   on 127.0.0.1 — nothing leaves the machine.
   Usage: node core/test/browser/pose-fixture.mjs */
import "../harness.mjs";            // the browser globals core/video.js's imports touch at load
import http from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
let passed = 0;
const ok = (cond, msg) => { if (!cond) throw new Error("FAIL: " + msg); passed++; };

const V = await import(new URL("../../video.js", import.meta.url).href);
const ref = JSON.parse(await readFile(path.join(root, "core/test/fixtures/pose_reference.json"), "utf8"));
const want = V.readsOf(V.pointsFromLandmarks(ref.landmarks, ref.width, ref.height));

const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".json": "application/json",
  ".jpg": "image/jpeg", ".html": "text/html", ".task": "application/octet-stream", ".css": "text/css" };
const PAGE = `<!doctype html><meta charset="utf-8"><body><script type="module">
  import { detectFrame } from "/core/video.js";
  try {
    const img = new Image(); img.src = "/core/test/fixtures/pose.jpg"; await img.decode();
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext("2d").drawImage(img, 0, 0);
    const lm = await detectFrame(c);
    window.__done = { lm, w: c.width, h: c.height };
  } catch (e) { window.__done = { error: String(e && e.message || e) }; }
</script>`;
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/__pose_fixture.html") { res.writeHead(200, { "content-type": "text/html" }); return res.end(PAGE); }
  const file = path.join(root, decodeURIComponent(url.pathname));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const logs = [];
  page.on("console", m => logs.push(m.text()));
  page.on("pageerror", e => logs.push("pageerror: " + e.message));
  await page.goto(`http://127.0.0.1:${port}/__pose_fixture.html`);
  await page.waitForFunction(() => window.__done, null, { timeout: 180000 });
  const got = await page.evaluate(() => window.__done);
  ok(!got.error, "the worker ran: " + (got.error || "") + (logs.length ? "\n    " + logs.slice(-5).join("\n    ") : ""));
  ok(Array.isArray(got.lm) && got.lm.length === 33, "the model found a body: 33 points (" + (got.lm ? got.lm.length : got.lm) + ")"
     + (logs.length ? "\n    " + logs.slice(-5).join("\n    ") : ""));
  const read = V.readsOf(V.pointsFromLandmarks(got.lm, got.w, got.h));
  for (const [s, label] of [["l", "her left knee"], ["r", "her right knee"]]) {
    const d = Math.abs(read[s].dev - want[s].dev);
    ok(d <= 5, `${label}: ${read[s].dev.toFixed(1)}° off the line, reference ${want[s].dev.toFixed(1)}° (within ±5°: ${d.toFixed(1)})`);
    if (want[s].dev >= 13) ok(read[s].dir === want[s].dir, `${label}: reads "${V.fmt(read[s])}", the reference says "${V.fmt(want[s])}"`);
  }
  console.log("  model: left " + V.fmt(read.l) + " (ref " + V.fmt(want.l) + "), right " + V.fmt(read.r) + " (ref " + V.fmt(want.r) + ")");
} finally {
  await browser.close();
  server.close();
}
console.log("✓ pose fixture passed (" + passed + " assertions)");
