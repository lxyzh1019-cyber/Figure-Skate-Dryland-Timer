/* FORCE-LINE CHECK (round 16 PR 3) — the maths and the rules, without a browser.

   The owner's prototype is the minimum: the knee reading ("6° in", "4° out",
   "straight" under 3°), "in" meaning the knee sits toward her midline from the
   hip–ankle line, the compare table's change words and the verdict. Those are
   pure functions in core/video.js, so they are proved here number by number.
   The storage limits (6 clips a move, 2 GB in all, 500 MB a clip, 100 MB of
   room to spare) are a pure decision too, and so is the clip record. The real
   pose model on a real photo is the browser suite core/test/browser/pose-fixture.mjs. */
import "./harness.mjs";
const base = new URL("../", import.meta.url).href;
const V = await import(base + "video.js");
const data = await import(base + "data.js");
const store = await import(base + "store.js");

let passed = 0;
const ok = (cond, msg) => { if (!cond) throw new Error("FAIL: " + msg); passed++; };
const near = (a, b, tol = 0.05) => Math.abs(a - b) <= tol;
const deg = r => r * 180 / Math.PI;

/* ---- 1. the knee reading ---------------------------------------------- */
// A leg drawn on a frame: hip above, ankle below, the knee pushed sideways by `off`.
const leg = (off) => ({ h: { x: 100, y: 100 }, k: { x: 100 + off, y: 200 }, a: { x: 100, y: 300 } });
{
  const { h, k, a } = leg(0);
  const r = V.legRead(h, k, a, 150);
  ok(near(r.ang, 180) && near(r.dev, 0) && r.dir === "straight" && r.signed === 0,
     "a straight leg reads 180° at the knee, 0° off, straight");
}
{
  // The knee 10 px toward the midline (midline at x 150, knee moves to x 110).
  const { h, k, a } = leg(10);
  const r = V.legRead(h, k, a, 150);
  const want = deg(2 * Math.atan(10 / 100));                 // 11.42°
  ok(near(r.dev, want) && near(r.ang, 180 - want), "the angle is the hip–knee–ankle angle: " + r.ang.toFixed(2));
  ok(r.dir === "in" && near(r.signed, want), "a knee toward the midline reads \"in\", signed +");
  ok(V.fmt(r) === "11° in", "and shows as \"11° in\": " + V.fmt(r));
  // The same knee with the midline on the other side is pushed AWAY from it.
  const o = V.legRead(h, k, a, 50);
  ok(o.dir === "out" && near(o.signed, -want) && V.fmt(o) === "11° out", "away from the midline reads \"11° out\", signed −");
}
{
  // Mirrored leg (her other leg): same numbers, same words.
  const h = { x: 300, y: 100 }, k = { x: 290, y: 200 }, a = { x: 300, y: 300 };
  ok(V.legRead(h, k, a, 200).dir === "in" && V.legRead(h, k, a, 400).dir === "out", "the mirrored leg reads in / out the same way");
}
{
  // Under 3° is "straight": 2 px → 2.29°; 3 px → 3.43° is not.
  const s = leg(2), t = leg(3);
  const rs = V.legRead(s.h, s.k, s.a, 150), rt = V.legRead(t.h, t.k, t.a, 150);
  ok(rs.dir === "straight" && rs.signed === 0 && V.fmt(rs) === "straight", "2.3° off shows as \"straight\"");
  ok(rt.dir === "in" && V.fmt(rt) === "3° in", "3.4° off shows as \"3° in\"");
}
ok(V.fmt(null) === "—", "no reading shows a dash");

/* ---- 2. the points: MediaPipe's indexes, her left is MediaPipe's left -- */
ok(JSON.stringify(V.IDX) === JSON.stringify({ lh: 23, lk: 25, la: 27, rh: 24, rk: 26, ra: 28 }),
   "hip, knee, ankle are landmarks 23/25/27 (her left) and 24/26/28 (her right)");
{
  const lm = Array.from({ length: 33 }, (_, i) => ({ x: i / 100, y: i / 50, visibility: 0.9 }));
  const p = V.pointsFromLandmarks(lm, 1000, 500);
  ok(near(p.lk.x, 250) && near(p.lk.y, 250) && near(p.ra.x, 280) && p.la.v === 0.9,
     "landmarks become pixel points on the frame, with their visibility");
  ok(V.pointsFromLandmarks(null, 10, 10) === null && V.pointsFromLandmarks([], 10, 10) === null, "no body, no points");
}
{
  const p = V.handPoints(1000, 2000);
  ok(p.lh.x > p.rh.x && near(p.lh.x, 600) && near(p.rh.x, 400) && near(p.lk.y, 1360),
     "Place by hand: facing the camera, her left leg is on the RIGHT of the picture");
  ok(V.KEYS.every(k => p[k] && Number.isFinite(p[k].x) && Number.isFinite(p[k].y)), "six points to drag");
  const r = V.readsOf(p);
  ok(r.l.dir === "straight" && r.r.dir === "straight", "and they start as two straight legs");
}

/* ---- 3. the compare table and the verdict ---------------------------- */
{
  const R = (signed) => ({ ang: 180 - Math.abs(signed), dev: Math.abs(signed), dir: Math.abs(signed) < 3 ? "straight" : (signed > 0 ? "in" : "out"), signed: Math.abs(signed) < 3 ? 0 : signed });
  const A = { l: R(11.4), r: R(-4.2) }, B = { l: R(0), r: R(-5.1) };
  const rows = V.compareRows(A, B);
  ok(rows.length === 2 && rows[0].label === "Her left knee" && rows[1].label === "Her right knee", "one row per knee, her left first");
  ok(rows[0].a === "11° in" && rows[0].b === "straight" && rows[0].change === "11° straighter", "11° in → straight is \"11° straighter\"");
  ok(rows[1].change === "about the same", "under 2° of change is \"about the same\"");
  ok(V.compareRows({ l: R(4), r: R(4) }, { l: R(7), r: R(-4) })[0].change === "3° more off", "further off the line is \"N° more off\"");
  ok(V.compareRows(null, B)[0].a === "—" && V.compareRows(null, B)[0].change === "—", "a clip with no line reads a dash");
  ok(V.verdict(null, B) === "Find the force line in both clips to compare.", "verdict before both lines are found");
  ok(V.verdict(A, B) === "Clip B's knees are as straight as or straighter than Clip A's.", "verdict when B is as straight or straighter");
  ok(V.verdict({ l: R(4), r: R(4) }, { l: R(7), r: R(-4) })
     === "One knee is further off the line in Clip B — check the same frame of the move and the same camera spot before reading more into it.",
     "verdict when a knee is 2° or more further off");
}

/* ---- 4. what may be saved (Q1 ★, Q2 ★, Q3 ★) -------------------------- */
const MB = 1024 * 1024, GB = 1024 * MB;
ok(V.LIMITS.perMove === 6 && V.LIMITS.totalBytes === 2 * GB && V.LIMITS.clipMaxBytes === 500 * MB && V.LIMITS.marginBytes === 100 * MB,
   "the limits are 6 clips a move, 2 GB in all, 500 MB a clip, 100 MB to spare");
const roomy = { usage: 1 * GB, quota: 50 * GB };
{
  const r = V.canSave({ size: 12 * MB, countForMove: 0, totalBytes: 0, estimate: roomy });
  ok(r.ok === true, "a 12 MB clip with room saves");
  ok(V.canSave({ size: 12 * MB, countForMove: 5, totalBytes: 0, estimate: roomy }).ok, "the 6th clip of a move saves");
  const six = V.canSave({ size: 12 * MB, countForMove: 6, totalBytes: 0, estimate: roomy });
  ok(!six.ok && six.reason === "perMove" && six.text === "6 clips of this move are saved — delete one to save another.", "the 7th clip of a move does not: " + six.text);
  const full = V.canSave({ size: 12 * MB, countForMove: 0, totalBytes: 2 * GB - 5 * MB, estimate: roomy });
  ok(!full.ok && full.reason === "total" && full.text === "Clips use 2 GB, the most the app keeps — delete one to save another.", "nor one past 2 GB in all");
  const big = V.canSave({ size: 600 * MB, countForMove: 0, totalBytes: 0, estimate: roomy });
  ok(!big.ok && big.reason === "tooBig" && big.lookOnly === true
     && big.text === "This clip is 600 MB — the app saves clips up to 500 MB. Look at it here; Share → Save Video keeps it in Photos.",
     "a clip over 500 MB is look-only: " + big.text);
  ok(V.canSave({ size: 500 * MB, countForMove: 0, totalBytes: 0, estimate: roomy }).ok, "exactly 500 MB still saves");
  const tight = V.canSave({ size: 85 * MB, countForMove: 0, totalBytes: 0, estimate: { usage: 9.9 * GB, quota: 10 * GB } });
  ok(!tight.ok && tight.reason === "space"
     && tight.text === "Not enough room for this clip (85 MB). Delete an older clip below, or keep looking without saving.",
     "short of space (free < clip + 100 MB): nothing is written, and it says why");
  ok(V.canSave({ size: 85 * MB, countForMove: 0, totalBytes: 0, estimate: { usage: 10 * GB - 186 * MB, quota: 10 * GB } }).ok,
     "with 186 MB free an 85 MB clip still fits (85 + 100)");
  ok(V.canSave({ size: 85 * MB, countForMove: 0, totalBytes: 0, estimate: null }).ok, "a browser that cannot say how much room it has: the app's own limits only");
  ok(!V.canSave({ size: 85 * MB, countForMove: 6, totalBytes: 0, estimate: null }).ok, "and those still apply");
}
ok(V.sizeLabel(85 * MB) === "85 MB" && V.sizeLabel(0.4 * GB) === "410 MB" && V.sizeLabel(300 * 1024) === "0.3 MB" && V.sizeLabel(1.5 * GB) === "1.5 GB",
   "sizes read as MB under 1 GB, GB above: " + [V.sizeLabel(85 * MB), V.sizeLabel(0.4 * GB), V.sizeLabel(300 * 1024), V.sizeLabel(1.5 * GB)]);
ok(V.usageLine(0.4 * GB) === "Clips use 0.4 GB of 2 GB." && V.usageLine(0) === "Clips use 0 GB of 2 GB." && V.usageLine(12 * MB) === "Clips use 0.1 GB of 2 GB.",
   "the storage line is always in GB: " + V.usageLine(12 * MB));

/* ---- 5. the clip record: on this device, with the move and the date ---- */
{
  const file = { name: "IMG_0042.MOV", size: 12 * MB, type: "video/quicktime" };
  const rec = V.clipRecord({ athlete: "a1", move: "landings", moveLabel: "Drop landing", step: 2, iso: "2026-12-07", file, blob: "B", now: 1765000000000 });
  ok(rec.athlete === "a1" && rec.move === "landings" && rec.step === 2 && rec.iso === "2026-12-07"
     && rec.size === 12 * MB && rec.type === "video/quicktime" && rec.blob === "B" && rec.createdAt === 1765000000000,
     "the record keeps the athlete, the move, her step, the Edmonton date, the size and the clip");
  ok(rec.name === "Drop landing · Mon 7 Dec" && typeof rec.id === "string" && rec.id.length > 6, "and a name that says what and when: " + rec.name);
  ok(rec.frameTime === null && rec.points === null, "no frame or points until a grown-up saves them (Q5)");
  const rec2 = V.clipRecord({ athlete: "a1", move: "landings", moveLabel: "Drop landing", step: 2, iso: "2026-12-07", file, blob: "B", now: 1765000000000 });
  ok(rec2.id !== rec.id, "two clips saved in the same millisecond still have their own ids");
}

/* ---- 6. the move list: this week's plan, the prototype's tips --------- */
{
  const list = V.forceMoves();
  const FREEZE = ["the deepest point of the landing", "the deepest point after landing", "the deepest point of the lunge",
    "a steady frame; read the standing leg", "the lowest point; read the standing leg", "a ground contact", "the frame you want to check"];
  ok(Array.isArray(data.FORCE_MOVES) && list.length === 7, "six force-line moves and Other (" + list.length + ")");
  ok(list[list.length - 1].key === "other" && list[list.length - 1].freeze === "the frame you want to check", "Other is last: the program, anything else");
  ok(list[list.length - 1].label === "Other clip (program, anything else)", "its chip says what it is for (plan v1): " + list[list.length - 1].label);
  ok(list.every(m => FREEZE.includes(m.freeze)), "every Freeze-on tip is the prototype's");
  const names = new Set(store.allPlanMoves().map(([, ex]) => ex.name));
  list.filter(m => m.key !== "other").forEach(m => {
    if (m.station) ok(data.STEPS[m.station] && m.stepName === data.STEPS[m.station].levels[store.stationStep(m.station) - 1].name,
      m.label + ": a station of this week, shown at her step (" + m.stepName + ")");
    else ok(names.has(m.move), m.label + ": a move of this week's plan");
  });
  ok(list.filter(m => m.station === "landings").length === 1 && list[0].station === "landings", "Drop landing first, as in the prototype");
}
ok(V.FILM_TIP === "Film: camera at hip height, about 3 m away, facing her, whole body in frame.", "the filming tip, word for word");
ok(V.HOW_TO_READ.length === 4 && /Only compare her with herself, same move, same camera spot\. Not a medical measure\./.test(V.HOW_TO_READ[2].text),
   "How to read it: four notes, and the third says compare her with herself only");
ok(/not in the backup or the cloud/.test(V.HOW_TO_READ[3].text), "and the fourth says where clips are kept");

/* ---- 7. the reading is shown only ------------------------------------ */
{
  const src = (await import("node:fs")).readFileSync(new URL("../video.js", import.meta.url), "utf8");
  ok(!/from "\.\/store\.js"/.test(src) || !/(addXp|setStationStep|saveGate|updateSettings|saveSession)/.test(src),
     "video.js never pays XP, moves a step, opens a gate or writes a session");
  ok(!/firebase|sync\.js|backup\.js/.test(src), "and never reaches the cloud or the backup");
}

console.log("✓ force-line check passed (" + passed + " assertions)");
