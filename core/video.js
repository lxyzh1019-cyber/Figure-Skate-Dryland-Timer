/* ============================================================
   VIDEO AND FORCE-LINE CHECK — round 16 PR 3 (D14 A), Grown-up Zone only.

   V1  A grown-up films her (or opens a clip from Photos, V1b) through the
       iPad's own sheet — one <input type=file accept="video/*">, as in the
       owner's prototype. A clip can be SAVED on this iPad (IndexedDB, with the
       move, her step and the date) or LOOKED AT ONLY (nothing copied; a clip
       from Photos stays in Photos). Share hands a clip to the iPad's share
       sheet, where Save Video puts it in Photos. Nothing is uploaded: clips are
       not in the backup, the cloud mirror or any stored key the app syncs.
   V2  On a paused frame, MediaPipe's pose model (core/pose-worker.js, in a web
       worker) finds hip, knee and ankle; the magenta hip→knee→ankle line, the
       dashed hip→ankle line and the knee reading are drawn over the frame.
       Every point can be dragged. Place by hand puts six points to drag when
       the model cannot start or finds no body.
   V3  Two panels, A and B, of the same move side by side; the compare table
       reads each knee in both and the change.

   THE READING IS SHOWN ONLY. Nothing here moves a step, pays anything, opens
   or closes a gate, or writes to the app's own stored keys. A 2D angle only
   compares her with herself — same move, same camera spot (hip height, about
   3 m away, facing her) — and the screen says so.

   The maths, the limits and the clip record are pure functions at the top of
   this file (proved in core/test/forceline.mjs). Everything that needs a
   browser sits below them and is only reached from a tap, so this module
   imports cleanly in Node.
   ============================================================ */
import { FORCE_MOVES, STEPS } from "./data.js";
import { stationStep, athleteId } from "./store.js";
import { escapeHtml, kidButton, todayISODate } from "./util.js";

const esc = (v) => escapeHtml(v == null ? "" : String(v));

/* ---------------- the words on the screen ---------------- */
export const FILM_TIP = "Film: camera at hip height, about 3 m away, facing her, whole body in frame.";
export const EMPTY_STAGE = "On iPad: “Take Video” records, “Photo Library” opens a clip you have.";
export const NOT_IN_PHOTOS = "A clip you just filmed is not in Photos yet — Save it, or Share → Save Video.";
/* A saved row's Share opens the clip in panel A first: the iPad shares a file
   only straight from a tap, and reading the clip from the database comes
   between the row tap and the share sheet. */
export const SHARE_NEXT = "Tap Share to put this clip in Photos (Save Video).";
export const PERSIST_NOTE = "This iPad may clear saved clips when it is very low on space — share the ones you want to keep to Photos.";
export const HOW_TO_READ = [
  { head: "The line:", text: "magenta runs hip → knee → ankle; the dashed line runs straight from hip to ankle. Filmed from the front, a knee on the dashed line is a straight force line." },
  { head: "“In” and “out”:", text: "“8° in” means the knee sits 8° inside the hip–ankle line (knee caving toward the other leg). Under 3° shows as “straight”." },
  { head: "Same move, same spot:", text: "a 2D angle changes with camera height, distance and how far the knee bends. Only compare her with herself, same move, same camera spot. Not a medical measure." },
  { head: "Where clips are kept:", text: "clips are saved on this iPad only — not in the backup or the cloud. Share → Save Video puts one in Photos." }
];

/* ---------------- 1. the knee reading (the prototype's maths) ----------------
   The angle at the knee (180 = straight) and how far the knee sits off the
   hip–ankle line. "In" = the knee is on the midline side of that line (the
   midline is halfway between the two hips); under 3° off reads "straight". */
export function legRead(h, k, a, midX) {
  const v1 = [h.x - k.x, h.y - k.y], v2 = [a.x - k.x, a.y - k.y];
  const c = (v1[0] * v2[0] + v1[1] * v2[1]) / ((Math.hypot(...v1) * Math.hypot(...v2)) || 1);
  const ang = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
  const t = (k.y - h.y) / ((a.y - h.y) || 1e-6);
  const lineX = h.x + t * (a.x - h.x);
  const towardMid = Math.sign(midX - lineX) === Math.sign(k.x - lineX);
  const dev = 180 - ang;
  return { ang, dev, dir: dev < 3 ? "straight" : (towardMid ? "in" : "out"), signed: dev < 3 ? 0 : (towardMid ? dev : -dev) };
}
export const fmt = (r) => r ? (r.dir === "straight" ? "straight" : Math.round(r.dev) + "° " + r.dir) : "—";

/* The six points: MediaPipe's landmarks 23–28 — her left hip, knee, ankle are
   23/25/27 and her right 24/26/28 (MediaPipe names them for the person). */
export const KEYS = ["lh", "lk", "la", "rh", "rk", "ra"];
export const IDX = { lh: 23, lk: 25, la: 27, rh: 24, rk: 26, ra: 28 };
export function pointsFromLandmarks(lm, w, h) {
  if (!Array.isArray(lm) || lm.length < 29) return null;
  const pts = {};
  KEYS.forEach(k => { const p = lm[IDX[k]]; pts[k] = { x: p.x * w, y: p.y * h, v: p.visibility == null ? 1 : p.visibility }; });
  return pts;
}
/* Place by hand: two straight legs to drag. Facing the camera, her left leg is
   on the RIGHT of the picture. */
export function handPoints(W, H) {
  return { lh: { x: W * .6, y: H * .5 }, lk: { x: W * .6, y: H * .68 }, la: { x: W * .6, y: H * .86 },
           rh: { x: W * .4, y: H * .5 }, rk: { x: W * .4, y: H * .68 }, ra: { x: W * .4, y: H * .86 } };
}
export function readsOf(pts) {
  if (!pts) return null;
  const midX = (pts.lh.x + pts.rh.x) / 2;
  return { l: legRead(pts.lh, pts.lk, pts.la, midX), r: legRead(pts.rh, pts.rk, pts.ra, midX) };
}

/* ---------------- 2. compare her with herself (V3) ---------------- */
export function compareRows(A, B) {
  return [["l", "Her left knee"], ["r", "Her right knee"]].map(([s, label]) => {
    const a = A && A[s], b = B && B[s];
    let change = "—";
    if (a && b) {
      const d = Math.abs(b.signed) - Math.abs(a.signed);
      change = Math.abs(d) < 2 ? "about the same" : (d < 0 ? Math.round(-d) + "° straighter" : Math.round(d) + "° more off");
    }
    return { label, a: fmt(a), b: fmt(b), change };
  });
}
export function verdict(A, B) {
  if (!(A && B)) return "Find the force line in both clips to compare.";
  return ["l", "r"].some(s => Math.abs(B[s].signed) - Math.abs(A[s].signed) >= 2)
    ? "One knee is further off the line in Clip B — check the same frame of the move and the same camera spot before reading more into it."
    : "Clip B's knees are as straight as or straighter than Clip A's.";
}

/* ---------------- 3. what may be saved (owner's picks Q1–Q3) ----------------
   6 clips of one move, 2 GB of clips in all, one clip up to 500 MB, and never
   into the last 100 MB the iPad has. The app never deletes a clip by itself:
   at a limit it says why, the saved clips stay listed to delete by hand, and
   the clip stays open to look at. A clip over 500 MB is look-only. */
const MB = 1024 * 1024, GB = 1024 * MB;
export const LIMITS = { perMove: 6, totalBytes: 2 * GB, clipMaxBytes: 500 * MB, marginBytes: 100 * MB };
export function sizeLabel(bytes) {
  const b = Number(bytes) || 0;
  if (b >= GB) return (Math.round(b / GB * 10) / 10) + " GB";
  return (b >= 10 * MB ? Math.round(b / MB) : Math.round(b / MB * 10) / 10) + " MB";
}
/* The storage line, always in GB (one decimal, never "0.0" for a clip that is there). */
export const usageLine = (bytes) => "Clips use " + (bytes > 0 ? Math.max(0.1, Math.round(bytes / GB * 10) / 10) : 0) + " GB of 2 GB.";
export function canSave({ size, countForMove, totalBytes, estimate }) {
  const s = Number(size) || 0;
  if (s > LIMITS.clipMaxBytes) return { ok: false, reason: "tooBig", lookOnly: true,
    text: "This clip is " + sizeLabel(s) + " — the app saves clips up to 500 MB. Look at it here; Share → Save Video keeps it in Photos." };
  if ((Number(countForMove) || 0) >= LIMITS.perMove) return { ok: false, reason: "perMove",
    text: "6 clips of this move are saved — delete one to save another." };
  if ((Number(totalBytes) || 0) + s > LIMITS.totalBytes) return { ok: false, reason: "total",
    text: "Clips use 2 GB, the most the app keeps — delete one to save another." };
  if (estimate && Number.isFinite(estimate.quota) && Number.isFinite(estimate.usage)
      && estimate.quota - estimate.usage < s + LIMITS.marginBytes) return { ok: false, reason: "space",
    text: spaceText(s) };
  return { ok: true };
}
const spaceText = (s) => "Not enough room for this clip (" + sizeLabel(s) + "). Delete an older clip below, or keep looking without saving.";

/* ---------------- 4. the clip record ---------------- */
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function dateLabel(iso) {
  const d = new Date(String(iso) + "T12:00:00Z");
  return Number.isNaN(d.getTime()) ? String(iso || "") : DOW[d.getUTCDay()] + " " + d.getUTCDate() + " " + MON[d.getUTCMonth()];
}
let idSeq = 0;
export function clipRecord({ athlete, move, moveLabel, step, iso, file, blob, now = Date.now(), name }) {
  idSeq = (idSeq + 1) % 1e6;
  return {
    id: "clip-" + now.toString(36) + "-" + idSeq.toString(36) + "-" + Math.random().toString(36).slice(2, 6),
    athlete: String(athlete), move, step: step == null ? null : step, iso, createdAt: now,
    name: (name && String(name).trim()) || (moveLabel + " · " + dateLabel(iso)),
    size: Number(file && file.size) || 0, type: (file && file.type) || "video/mp4", blob,
    frameTime: null, points: null
  };
}

/* ---------------- 5. the move list: this week's plan ----------------
   The girl's force-line moves (js/data.js FORCE_MOVES, the prototype's list
   and Freeze-on tips) plus "Other clip" for the program or anything else. A
   station move is shown at her current step. */
export function forceMoves() {
  const list = (FORCE_MOVES || []).map(m => {
    const st = m.station && STEPS && STEPS[m.station];
    const step = st ? stationStep(m.station) : null;
    const stepName = st ? ((st.levels[step - 1] || {}).name || "") : "";
    return { key: m.key, label: m.label, station: m.station || null, move: m.move || null, freeze: m.freeze, step, stepName };
  });
  list.push({ key: "other", label: "Other clip (program, anything else)", station: null, move: null, freeze: "the frame you want to check", step: null, stepName: "" });
  return list;
}

/* ---------------- 6. the state the Grown-up screen reads ---------------- */
const emptyPanel = () => ({ file: null, name: "", size: 0, type: "", saved: false, id: null, lookOnly: false,
  pts: null, reads: null, note: "", frameTime: null, url: null });
export const flState = {
  move: null,                 // the chosen force-line move key
  list: [],                   // saved clips shown under the panels: { id, name, iso, size, hasPoints, move }
  showAll: false,             // at the 2 GB / space limit the list shows every clip, biggest first
  usage: 0,                   // bytes of all clips on this device
  status: "The pose model loads the first time you tap Find force line.",
  persistNote: "",
  deleteArm: null,            // the clip id whose Delete was tapped once
  athlete: null,
  listed: false,
  panels: { a: emptyPanel(), b: emptyPanel() }
};
let onChange = () => {};
export function onForceLineChange(fn) { onChange = typeof fn === "function" ? fn : () => {}; }
const changed = () => { try { onChange(); } catch { /* a repaint failure must not lose the clip */ } };

export function currentMove() {
  const list = forceMoves();
  return list.find(m => m.key === flState.move) || list[0];
}

/* ---------------- 7. the clip store (IndexedDB) ---------------- */
const DB_NAME = "dryland-video", STORE = "clips";
let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined" || !indexedDB) return reject(new Error("no storage"));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { const s = req.result.createObjectStore(STORE, { keyPath: "id" }); s.createIndex("athlete", "athlete"); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("no storage"));
  });
  dbp.catch(() => { dbp = null; });
  return dbp;
}
const tx = async (mode, fn) => {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode), s = t.objectStore(STORE);
    let out;
    Promise.resolve(fn(s, v => { out = v; })).catch(reject);
    t.oncomplete = () => resolve(out);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error("aborted"));
  });
};
const reqVal = (req, set) => { req.onsuccess = () => set(req.result); };
export const clipStore = {
  all: () => tx("readonly", (s, set) => reqVal(s.getAll(), set)).then(v => v || []),
  get: (id) => tx("readonly", (s, set) => reqVal(s.get(id), set)),
  put: (rec) => tx("readwrite", (s) => { s.put(rec); }),
  del: (id) => tx("readwrite", (s) => { s.delete(id); })
};

/* Saved clips of this athlete: the chosen move's, or (at a space limit) all of
   them, biggest first. The usage line counts every clip on the device, both
   athletes, because the 2 GB and the iPad's room are shared. */
export async function refreshList() {
  flState.listed = true;
  try {
    const all = await clipStore.all();
    const me = athleteId();
    flState.usage = all.reduce((n, r) => n + (Number(r.size) || 0), 0);
    const mine = all.filter(r => r.athlete === me);
    const rows = (flState.showAll ? mine.slice().sort((x, y) => y.size - x.size)
      : mine.filter(r => r.move === currentMove().key).sort((x, y) => y.createdAt - x.createdAt));
    flState.list = rows.map(r => ({ id: r.id, name: r.name, iso: r.iso, size: r.size, move: r.move, hasPoints: !!r.points }));
  } catch { flState.list = []; flState.usage = 0; }
  changed();
}

/* ---------------- 8. share: the iPad's share sheet, or a download ---------------- */
export const shareSeam = {
  canShare(data) {
    try { return typeof navigator !== "undefined" && !!navigator.canShare && navigator.canShare(data); } catch { return false; }
  },
  share(data) { return navigator.share(data); },
  download(file) {
    if (!hasDom() || !document.body || typeof URL === "undefined" || !URL.createObjectURL) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file); a.download = file.name || "clip.mp4";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
};
const EXT = { "video/quicktime": ".mov", "video/mp4": ".mp4", "video/webm": ".webm" };
function asFile(P) {
  if (!P.file) return null;
  if (typeof File !== "undefined" && P.file instanceof File) return P.file;
  const base = String(P.name || "clip").replace(/[^\w .·-]+/g, "").replace(/\s+/g, " ").trim() || "clip";
  return new File([P.file], base + (EXT[P.type] || ".mp4"), { type: P.type || "video/mp4" });
}

/* ---------------- 9. the pose model client (core/pose-worker.js) ---------------- */
let worker = null, workerOk = true, seq = 0;
const waiting = new Map();
function poseWorker() {
  if (worker || !workerOk) return worker;
  try {
    worker = new Worker(new URL("./pose-worker.js", import.meta.url), { type: "module" });
    worker.onmessage = (e) => {
      const m = e.data || {};
      if (m.type === "progress") { setStatus(m.text); return; }
      const w = waiting.get(m.id);
      if (!w) return;
      waiting.delete(m.id);
      if (m.type === "result") w(m.landmarks || null);
      else { setStatus("Auto-find could not start here — place the points by hand."); w("off"); }
    };
    worker.onerror = () => { workerOk = false; worker = null; waiting.forEach(w => w("off")); waiting.clear();
      setStatus("Auto-find could not start here — place the points by hand."); };
  } catch { workerOk = false; worker = null; }
  return worker;
}
/* Find the body on one frame. Resolves to 33 landmarks, null (no body found)
   or "off" (the model could not start on this device). */
export async function detectFrame(canvas) {
  const w = poseWorker();
  if (!w || typeof createImageBitmap !== "function") return "off";
  let bitmap;
  try { bitmap = await createImageBitmap(canvas); } catch { return null; }
  const id = ++seq;
  return new Promise(resolve => {
    waiting.set(id, resolve);
    w.postMessage({ type: "detect", id, bitmap }, [bitmap]);
    // The first time includes a 24 MB download; after that a frame takes well under a second.
    setTimeout(() => { if (waiting.has(id)) { waiting.delete(id); resolve(null); } }, 240000);
  });
}
function setStatus(text) {
  flState.status = text;
  if (nodes.status) nodes.status.textContent = text;
}

/* ---------------- 10. the clip panels (browser only) ----------------
   The app redraws a screen by replacing root.innerHTML. A <video> and a
   <canvas> cannot live through that, so each panel is built ONCE here, kept in
   memory, and put back into its host element after every redraw
   (mountForceLine, called by core/main.js at the end of paint). Taps that
   store or share something carry data-action and go through the app's one
   guarded dispatch; play, seek, find, drag, place and clear are views of the
   frame and are plain listeners. */
const BTN = (kind) => kidButton(kind, { minH: 48, px: 15 }) + "padding:0 14px;";
export function panelHtml(id) {
  const L = id.toUpperCase();
  return `
  <div style="display:flex;flex-direction:column;gap:10px;background:var(--surface-2);border-radius:18px;padding:14px;min-width:0;">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
      <input type="text" data-input="clipName" data-key="${id}" aria-label="Clip ${L} name" placeholder="Clip ${L}" style="min-height:48px;font-size:16px;font-family:inherit;border:2px solid var(--hairline);border-radius:12px;background:var(--surface);color:var(--ink);padding:0 10px;flex:1 1 10em;min-width:0;">
      <label style="${BTN("primary")}display:inline-flex;align-items:center;gap:6px;position:relative;">🎥 Record or choose clip<input type="file" accept="video/*" data-input="videoClip" data-key="${id}" style="position:absolute;opacity:0;width:1px;height:1px;"></label>
    </div>
    <div data-fl-stage="${id}" style="position:relative;background:#081317;border-radius:12px;overflow:hidden;aspect-ratio:9/16;max-height:62vh;display:flex;align-items:center;justify-content:center;touch-action:none;">
      <div data-fl-empty="${id}" style="color:#9dbcc3;text-align:center;padding:20px;font-size:15px;">${esc(EMPTY_STAGE)}</div>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
      <button type="button" data-fl="play" style="${BTN("neutral")}" disabled>▶ Play</button>
      <button type="button" data-fl="back" aria-label="Back one frame" style="${BTN("neutral")}" disabled>−1 frame</button>
      <input type="range" data-fl="seek" min="0" max="1000" value="0" aria-label="Frame" style="flex:1 1 160px;min-height:48px;accent-color:#e0177f;" disabled>
      <button type="button" data-fl="fwd" aria-label="Forward one frame" style="${BTN("neutral")}" disabled>+1 frame</button>
      <span data-fl="time" style="font-variant-numeric:tabular-nums;font-size:14px;font-weight:800;color:var(--ink-soft);white-space:nowrap;">0.00 s</span>
    </div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
      <button type="button" data-fl="find" style="${BTN("primary")}" disabled>Find force line</button>
      <button type="button" data-fl="hand" style="${BTN("neutral")}" disabled>Place by hand</button>
      <button type="button" data-fl="clear" style="${BTN("neutral")}" disabled>Clear lines</button>
    </div>
    <div data-fl="saverow" style="display:none;flex-wrap:wrap;gap:8px;align-items:center;">
      <button type="button" data-action="saveClip" data-arg="${id}" data-fl="save" style="${BTN("primary")}">Save to the app</button>
      <button type="button" data-action="lookOnlyClip" data-arg="${id}" data-fl="look" style="${BTN("neutral")}">Look only</button>
      <button type="button" data-action="shareClip" data-arg="${id}" data-fl="share" style="${BTN("neutral")}">Share</button>
    </div>
    <div data-fl="note" role="status" style="font-size:14px;font-weight:800;color:var(--coral-ink);min-height:1em;line-height:1.4;"></div>
    <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;">
      <div style="background:var(--surface);border-radius:12px;padding:10px 12px;"><div style="font-size:13px;font-weight:800;color:var(--ink-soft);">Her left knee</div><span data-fl="L" style="font-size:28px;line-height:1.1;font-weight:900;color:var(--ink);">—</span> <span data-fl="La" style="font-size:13px;font-weight:700;color:var(--ink-soft);"></span></div>
      <div style="background:var(--surface);border-radius:12px;padding:10px 12px;"><div style="font-size:13px;font-weight:800;color:var(--ink-soft);">Her right knee</div><span data-fl="R" style="font-size:28px;line-height:1.1;font-weight:900;color:var(--ink);">—</span> <span data-fl="Ra" style="font-size:13px;font-weight:700;color:var(--ink-soft);"></span></div>
    </div>
  </div>`;
}
export function compareHtml(A, B, nameA, nameB) {
  const rows = compareRows(A, B);
  const th = "padding:10px 8px;border-bottom:1.5px solid var(--hairline);text-align:left;font-size:13px;font-weight:900;color:var(--ink-soft);";
  const td = "padding:10px 8px;border-bottom:1.5px solid var(--hairline);font-size:15px;font-weight:800;color:var(--ink);";
  const n = "text-align:right;font-variant-numeric:tabular-nums;";
  return `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;">
    <thead><tr><th style="${th}">Knee</th><th style="${th}${n}">A · ${esc(nameA || "Clip A")}</th><th style="${th}${n}">B · ${esc(nameB || "Clip B")}</th><th style="${th}${n}">Change</th></tr></thead>
    <tbody>${rows.map(r => `<tr><td style="${td}">${esc(r.label)}</td><td style="${td}${n}">${esc(r.a)}</td><td style="${td}${n}">${esc(r.b)}</td><td style="${td}${n}">${esc(r.change)}</td></tr>`).join("")}</tbody>
  </table></div>
  <div style="margin-top:10px;font-size:16px;font-weight:800;color:var(--ink);line-height:1.4;">${esc(verdict(A, B))}</div>`;
}

const hasDom = () => typeof window !== "undefined" && typeof document !== "undefined"
  && typeof HTMLCanvasElement !== "undefined" && typeof document.createElement === "function";
const nodes = { a: null, b: null, cmp: null, status: null };
const views = {};   // per panel: { el, video, raw, view, drag, playing, q() }

function buildPanel(id) {
  const el = document.createElement("div");
  el.innerHTML = panelHtml(id);
  const q = (k) => el.querySelector(`[data-fl="${k}"]`);
  const v = { el, q, video: document.createElement("video"), raw: document.createElement("canvas"), view: document.createElement("canvas"), drag: null, playing: false };
  v.video.muted = true; v.video.playsInline = true; v.video.setAttribute("playsinline", ""); v.video.preload = "auto";
  v.view.style.cssText = "max-width:100%;max-height:62vh;display:block;";
  const P = () => flState.panels[id];
  v.video.addEventListener("loadeddata", async () => {
    try { await v.video.play(); v.video.pause(); } catch { /* iPad may refuse autoplay; the frame still draws */ }
    const w = v.video.videoWidth, h = v.video.videoHeight, s = Math.min(1, 1280 / Math.max(w, h || 1));
    v.raw.width = v.view.width = Math.round(w * s); v.raw.height = v.view.height = Math.round(h * s);
    const stage = el.querySelector(`[data-fl-stage="${id}"]`);
    stage.innerHTML = ""; stage.appendChild(v.view); stage.style.aspectRatio = w + "/" + h;
    enable(id, true);
    const p = P();
    v.video.currentTime = Number.isFinite(p.frameTime) ? p.frameTime : 0;
    draw(id);
  });
  v.video.addEventListener("error", () => { P().note = "This clip could not be opened here. Try an MP4 or a clip from Photos."; sync(id); });
  v.video.addEventListener("seeked", () => draw(id));
  v.video.addEventListener("ended", () => { v.playing = false; q("play").textContent = "▶ Play"; });
  q("seek").addEventListener("input", e => { const d = v.video.duration || 0; v.video.currentTime = d * e.target.value / 1000; });
  const stop = () => { v.video.pause(); v.playing = false; q("play").textContent = "▶ Play"; };
  const step = n => { stop(); v.video.currentTime = Math.max(0, Math.min(v.video.duration || 0, v.video.currentTime + n / 30)); };
  q("back").addEventListener("click", () => step(-1));
  q("fwd").addEventListener("click", () => step(1));
  q("play").addEventListener("click", () => {
    if (v.playing) { stop(); return; }
    const p = P(); p.pts = null; p.reads = null; sync(id);
    v.video.play().then(() => { v.playing = true; q("play").textContent = "❚❚ Pause"; tick(); }).catch(() => {});
  });
  const tick = () => { draw(id); if (v.playing && !v.video.paused) requestAnimationFrame(tick); else { v.playing = false; q("play").textContent = "▶ Play"; } };
  q("find").addEventListener("click", async () => {
    stop();
    const p = P();
    q("find").disabled = true; p.note = "Finding hip, knee and ankle…"; sync(id);
    const lm = await detectFrame(v.raw);
    q("find").disabled = false;
    if (lm === "off") p.note = "Auto-find could not start on this device — tap Place by hand and drag the points.";
    else if (!lm) p.note = "No body found on this frame. Try another frame, or place the points by hand.";
    else {
      p.pts = pointsFromLandmarks(lm, v.raw.width, v.raw.height);
      p.note = KEYS.some(k => (p.pts[k].v ?? 1) < 0.5) ? "Some points are a guess (hidden or blurred) — drag them to the right spot." : "Drag any point that is off.";
    }
    sync(id);
  });
  q("hand").addEventListener("click", () => { const p = P(); p.pts = handPoints(v.raw.width, v.raw.height);
    p.note = "Drag each point onto her hip, knee and ankle (middle of each joint)."; sync(id); });
  q("clear").addEventListener("click", () => { const p = P(); p.pts = null; p.note = ""; sync(id); });
  const toFrame = e => { const r = v.view.getBoundingClientRect();
    return { x: (e.clientX - r.left) * v.view.width / r.width, y: (e.clientY - r.top) * v.view.height / r.height, s: v.view.width / r.width }; };
  v.view.addEventListener("pointerdown", e => {
    const p = P(); if (!p.pts) return;
    const f = toFrame(e); let best = null, bd = 34 * f.s;
    KEYS.forEach(k => { const d = Math.hypot(p.pts[k].x - f.x, p.pts[k].y - f.y); if (d < bd) { bd = d; best = k; } });
    if (best) { v.drag = best; v.view.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  v.view.addEventListener("pointermove", e => { if (!v.drag) return; const f = toFrame(e); const p = P();
    p.pts[v.drag].x = f.x; p.pts[v.drag].y = f.y; sync(id); });
  const end = () => { v.drag = null; };
  v.view.addEventListener("pointerup", end); v.view.addEventListener("pointercancel", end);
  el.querySelector('[data-input="clipName"]').addEventListener("input", e => { P().name = e.target.value; paintCompare(); });
  views[id] = v;
  return el;
}
function enable(id, on) {
  const v = views[id]; if (!v) return;
  ["play", "back", "seek", "fwd", "find", "hand", "clear"].forEach(k => { const n = v.q(k); if (n) n.disabled = !on; });
}
function draw(id) {
  const v = views[id]; if (!v || !v.raw.width) return;
  v.raw.getContext("2d").drawImage(v.video, 0, 0, v.raw.width, v.raw.height);
  const d = v.video.duration || 0;
  if (d && !v.drag) v.q("seek").value = Math.round(1000 * v.video.currentTime / d);
  v.q("time").textContent = (v.video.currentTime || 0).toFixed(2) + " s";
  paintFrame(id);
}
function paintFrame(id) {
  const v = views[id]; if (!v || !v.raw.width) return;
  const c = v.view.getContext("2d"); c.drawImage(v.raw, 0, 0);
  const p = flState.panels[id];
  if (!p.pts) return;
  const u = Math.max(2, v.view.width / 300);
  const midX = (p.pts.lh.x + p.pts.rh.x) / 2;
  [["l", "Her L"], ["r", "Her R"]].forEach(([s, lab]) => {
    const h = p.pts[s + "h"], k = p.pts[s + "k"], a = p.pts[s + "a"];
    c.setLineDash([u * 3, u * 3]); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = u;
    c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(a.x, a.y); c.stroke(); c.setLineDash([]);
    c.strokeStyle = "#e0177f"; c.lineWidth = u * 2.2; c.lineJoin = "round";
    c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(k.x, k.y); c.lineTo(a.x, a.y); c.stroke();
    [h, k, a].forEach(pt => { c.fillStyle = "#b8f02c"; c.strokeStyle = "#081317"; c.lineWidth = u; c.beginPath(); c.arc(pt.x, pt.y, u * 4, 0, 7); c.fill(); c.stroke(); });
    const r = legRead(h, k, a, midX);
    const txt = lab + " " + fmt(r); c.font = `800 ${Math.round(u * 9)}px system-ui, sans-serif`;
    const tw = c.measureText(txt).width, tx = s === "l" ? k.x + u * 8 : k.x - u * 8 - tw, ty = k.y - u * 6;
    c.fillStyle = "rgba(8,19,23,.78)"; c.fillRect(tx - u * 3, ty - u * 10, tw + u * 6, u * 13);
    c.fillStyle = "#fff"; c.fillText(txt, tx, ty);
  });
}
/* Bring one panel's controls, readings and note up to date with its state. */
function sync(id) {
  const p = flState.panels[id];
  p.reads = readsOf(p.pts);
  const v = views[id];
  if (v) {
    ["l", "r"].forEach(s => { const r = p.reads && p.reads[s];
      v.q(s.toUpperCase()).textContent = fmt(r); v.q(s.toUpperCase() + "a").textContent = r ? Math.round(r.ang) + "° at the knee" : ""; });
    v.q("note").textContent = p.note || "";
    const row = v.q("saverow");
    row.style.display = p.file ? "flex" : "none";
    v.q("save").textContent = p.saved ? "Save frame and points" : "Save to the app";
    v.q("save").style.display = (p.lookOnly && !p.saved) ? "none" : "";
    v.q("look").style.display = (p.saved || p.lookOnly) ? "none" : "";
    const nameIn = v.el.querySelector('[data-input="clipName"]');
    if (nameIn && document.activeElement !== nameIn) nameIn.value = p.name || "";
    if (!p.file) {
      const stage = v.el.querySelector(`[data-fl-stage="${id}"]`);
      if (stage && !stage.querySelector(`[data-fl-empty="${id}"]`)) stage.innerHTML = `<div data-fl-empty="${id}" style="color:#9dbcc3;text-align:center;padding:20px;font-size:15px;">${esc(EMPTY_STAGE)}</div>`;
      enable(id, false);
    }
    paintFrame(id);
  }
  paintCompare();
}
function paintCompare() {
  if (!nodes.cmp) return;
  const A = flState.panels.a, B = flState.panels.b;
  nodes.cmp.innerHTML = compareHtml(A.reads, B.reads, A.name || "Clip A", B.name || "Clip B");
}

/* After every redraw of the Grown-up screen: put the kept panels back. */
export function mountForceLine(root) {
  if (!hasDom() || !root || typeof root.querySelector !== "function") return;
  const hostA = root.querySelector('[data-fl-host="a"]');
  if (!hostA) { ["a", "b"].forEach(id => { const v = views[id]; if (v && v.playing) { v.video.pause(); v.playing = false; } }); return; }
  const me = athleteId();
  if (flState.athlete !== me) {        // another athlete: her clips, not the last one's
    flState.athlete = me; resetPanels(); flState.listed = false;
  }
  if (!nodes.a) nodes.a = buildPanel("a");
  if (!nodes.b) nodes.b = buildPanel("b");
  if (!nodes.cmp) nodes.cmp = document.createElement("div");
  if (!nodes.status) { nodes.status = document.createElement("div"); nodes.status.setAttribute("role", "status");
    nodes.status.style.cssText = "font-size:14px;font-weight:700;color:var(--ink-soft);"; }
  nodes.status.textContent = flState.status;
  const put = (sel, node) => { const h = root.querySelector(sel); if (h && node.parentNode !== h) { h.innerHTML = ""; h.appendChild(node); } };
  put('[data-fl-host="a"]', nodes.a); put('[data-fl-host="b"]', nodes.b);
  put('[data-fl-host="cmp"]', nodes.cmp); put('[data-fl-host="status"]', nodes.status);
  sync("a"); sync("b");
  if (!flState.listed) refreshList();
}

function clearPanel(id) {
  const p = flState.panels[id], v = views[id];
  if (p.url && typeof URL !== "undefined" && URL.revokeObjectURL) URL.revokeObjectURL(p.url);
  flState.panels[id] = emptyPanel();
  if (v) { v.video.pause(); v.playing = false; v.video.removeAttribute("src"); try { v.video.load(); } catch { /* nothing loaded */ } v.raw.width = v.view.width = 0; }
}
function resetPanels() { clearPanel("a"); clearPanel("b"); flState.deleteArm = null; flState.showAll = false; }

/* Load a clip (a File from the sheet, or a saved Blob) into a panel. */
function loadInto(id, blob, extra) {
  clearPanel(id);
  const p = flState.panels[id];
  Object.assign(p, { file: blob, size: Number(blob && blob.size) || 0, type: (blob && blob.type) || "" }, extra);
  const v = views[id];
  if (v && typeof URL !== "undefined" && URL.createObjectURL) {
    p.url = URL.createObjectURL(blob);
    v.video.src = p.url; v.video.load();
  }
  sync(id);
}

/* ---------------- 11. what the actions do (all gated in core/main.js) ---------------- */
export function setMove(key) {
  if (!forceMoves().some(m => m.key === key)) return;
  flState.move = key;
  resetPanels();
  refreshList();
  changed();
}
export function openClip(arg) {
  const id = arg && (arg.panel === "b" ? "b" : arg.panel === "a" ? "a" : null);
  const file = arg && arg.file;
  if (!id || !file) return;
  const m = currentMove();
  flState.deleteArm = null;
  const big = (Number(file.size) || 0) > LIMITS.clipMaxBytes;
  loadInto(id, file, { name: m.label + " · " + dateLabel(todayISODate()), saved: false, lookOnly: big,
    note: big ? canSave({ size: file.size, countForMove: 0, totalBytes: 0, estimate: null }).text : NOT_IN_PHOTOS });
  changed();
}
export function lookOnly(id) {
  const p = flState.panels[id]; if (!p || !p.file) return;
  p.lookOnly = true; p.note = "Looking only — this clip is not saved in the app.";
  sync(id); changed();
}
export async function saveClip(id) {
  const p = flState.panels[id]; if (!p || !p.file) return;
  const v = views[id];
  const frameTime = v && Number.isFinite(v.video.currentTime) ? v.video.currentTime : p.frameTime;
  try {
    if (p.saved) {                                  // Q5: the frame and the points, kept with the clip
      const rec = await clipStore.get(p.id);
      if (!rec) throw new Error("gone");
      await clipStore.put({ ...rec, name: p.name || rec.name, frameTime, points: p.pts || null });
      p.note = "Frame and points saved with this clip."; p.frameTime = frameTime;
      sync(id); await refreshList(); return;
    }
    const all = await clipStore.all();
    const m = currentMove();
    const est = (typeof navigator !== "undefined" && navigator.storage && navigator.storage.estimate)
      ? await navigator.storage.estimate().catch(() => null) : null;
    const verdictSave = canSave({ size: p.size, countForMove: all.filter(r => r.athlete === athleteId() && r.move === m.key).length,
      totalBytes: all.reduce((n, r) => n + (Number(r.size) || 0), 0), estimate: est });
    if (!verdictSave.ok) {
      p.lookOnly = true; p.note = verdictSave.text;
      flState.showAll = verdictSave.reason === "total" || verdictSave.reason === "space";
      sync(id); await refreshList(); return;
    }
    const rec = clipRecord({ athlete: athleteId(), move: m.key, moveLabel: m.label, step: m.step, iso: todayISODate(),
      file: { size: p.size, type: p.type }, blob: p.file, name: p.name });
    rec.frameTime = p.pts ? frameTime : null; rec.points = p.pts || null;
    await clipStore.put(rec);
    Object.assign(p, { saved: true, id: rec.id, lookOnly: false, name: rec.name, note: "Saved on this iPad." });
    if (!flState.persistAsked && typeof navigator !== "undefined" && navigator.storage && navigator.storage.persist) {
      flState.persistAsked = true;
      const granted = await navigator.storage.persist().catch(() => false);
      flState.persistNote = granted ? "" : PERSIST_NOTE;
    }
    sync(id); await refreshList();
  } catch (e) {
    const quota = e && (e.name === "QuotaExceededError" || /quota/i.test(String(e.message)));
    p.note = quota ? spaceText(p.size) : (e && e.message === "no storage"
      ? "This browser cannot keep clips — look at it here, or Share → Save Video." : "That clip could not be saved. Try again.");
    if (quota) { p.lookOnly = true; flState.showAll = true; }
    sync(id); changed();
  }
}
export async function pickClip(arg) {
  const [id, clipId, then] = String(arg || "").split(":");
  if (!["a", "b"].includes(id) || !clipId) return;
  flState.deleteArm = null;
  try {
    const rec = await clipStore.get(clipId);
    if (!rec || rec.athlete !== athleteId()) return;
    loadInto(id, rec.blob, { name: rec.name, saved: true, id: rec.id, frameTime: rec.frameTime, pts: rec.points || null,
      note: then === "share" ? SHARE_NEXT : (rec.points ? "Saved frame and points." : "") });
    flState.panels[id].type = rec.type;
  } catch { /* nothing saved here */ }
  changed();
  if (then === "share" && hasDom() && views[id] && views[id].el && typeof views[id].el.querySelector === "function") {
    const btn = views[id].el.querySelector('[data-fl="share"]');
    if (btn && btn.scrollIntoView) btn.scrollIntoView({ block: "center", behavior: "smooth" });
  }
}
export async function deleteClip(clipId) {
  if (!clipId) return;
  if (flState.deleteArm !== clipId) { flState.deleteArm = clipId; changed(); return; }
  flState.deleteArm = null;
  try {
    await clipStore.del(clipId);
    ["a", "b"].forEach(id => { if (flState.panels[id].id === clipId) clearPanel(id); });
    flState.showAll = false;
    ["a", "b"].forEach(sync);
  } catch { /* already gone */ }
  await refreshList();
}
export async function shareClip(id) {
  const p = flState.panels[id]; if (!p || !p.file) return;
  const file = asFile(p);
  const data = { files: [file], title: p.name || file.name };
  if (shareSeam.canShare({ files: [file] })) {
    try { await shareSeam.share(data); }
    catch (e) { if (!(e && e.name === "AbortError")) { p.note = "Sharing did not open — tap Share again."; sync(id); changed(); } }
  } else shareSeam.download(file);
}
