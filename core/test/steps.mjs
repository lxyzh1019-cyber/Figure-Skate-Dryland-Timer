/* ============================================================
   STATION STEPS (round 16, plan item P6 and the step-up ask of Rev 5).

   Each movement has five steps (STEPS in js/data.js). Every girl starts at
   step 1; only a grown-up changes a step (Grown-up Zone › Coaching › Station
   steps, behind the PIN — the gated actions are in actions.mjs). The session
   runs her step, shows its proper name with the tip beside it, and runs
   warm-up round 1 one step lower. On the finish screen she can ASK to step up;
   the ask waits for a grown-up. The app never changes a step by itself.
   ============================================================ */
import { engine, store, data, svm, sscreen, runSession } from "./harness.mjs";
import { exAtRound } from "../plan.js";

let passed = 0;
const ok = (cond, msg) => { if (!cond) throw new Error("FAIL: " + msg); passed++; };

const STEPS = data.STEPS;
const onTick = (ms, sess) => {
  if (sess.phase === "formcheck") { engine.pickClean(); return true; }
  if (sess.phase === "repcheck") { engine.answerRepCheck("all"); return true; }
  return false;
};
const vmOf = (extra = {}) => svm.buildSessionVM({ inSession: true, isWide: true, detailOverlay: false, detailEx: null, ...extra });

/* A training day whose main set has the Front station, and its warm-up's first station. */
const day = Object.keys(data.DAYS).find(k => !data.DAYS[k].spa
  && (data.DAYS[k].blocks.main || []).some(e => e && e.station === "front"));
ok(day, "the week has a day with the Front station");
const warmKey = data.DAYS[day].blocks.warmup[0].station;
ok(warmKey && STEPS[warmKey], "and its warm-up opens with a station (" + warmKey + ")");
const mainEx = (k) => engine.assembleCircuits(day, "green").find(c => c.block === "main").exercises.find(e => e.station === k);
const warmEx = (k) => engine.assembleCircuits(day, "green").find(c => c.block === "warmup").exercises.find(e => e.station === k);

/* ---- 1. Every station has five steps, each with a proper name ---------- */
Object.entries(STEPS).forEach(([k, def]) => {
  ok(def.levels.length === 5 && def.levels.every(l => l.name), k + ": five steps, each named");
  ok(def.label && def.tip, k + ": a label and the tool / cue tip");
  ok(def.watch && def.fix && def.transfer, k + ": what to watch, the fix and what it builds");
});

/* ---- 2. Step 1 until a grown-up sets one ---------------------------------- */
localStorage.clear(); store.migrate();
ok(store.stationStep("front") === 1, "no step stored = step 1");
let f = mainEx("front");
ok(f.name === STEPS.front.levels[0].name && f.step === 1, "the session runs step 1: " + f.name);
ok(f.cue === (STEPS.front.levels[0].cue || STEPS.front.tip) && f.stationLabel === STEPS.front.label,
   "with step 1's own tip (else the station tip) as its cue and the station's head word as its label");

/* ---- 3. A set step is the move she runs ----------------------------------- */
store.setStationStep("front", 3);
f = mainEx("front");
ok(f.name === STEPS.front.levels[2].name && f.step === 3, "step 3 set: the session runs step 3 — " + f.name);
// The dose names the step's own clock; a step that moves names its rep target
// after it (owner's D5 A, 9 Dec 2026). Since the evening of 9 Dec the reps are
// set for the effect and a moving step's clock fits them ("50 s · 8 slow reps
// each side"); her answers can tune only that clock (core/test/clocktune.mjs).
const fSecs = f.eachSide ? f.work / 2 : f.work;
ok(f.work > 0 && new RegExp("^" + fSecs + " s( each side)?( · .+)?$").test(f.dose), "the dose names the step's own clock: " + f.dose);
// Rev 8: step 1 carries the day table's own tip; a step without one shows the station tip.
ok(f.cue === (STEPS.front.levels[2].cue || STEPS.front.tip), "step 3 shows its own tip, else the station tip: " + f.cue);
// Since 9 Dec 2026 (owner's D7) steps 2-4 of Front have their own tips; step 5 still has none.
store.setStationStep("front", 5);
const f5 = mainEx("front");
ok(!STEPS.front.levels[4].cue && f5.cue === STEPS.front.tip, "step 5 of Front has no own tip, so the station tip shows");
store.setStationStep("front", 3);
f = mainEx("front");
store.setStationStep("front", 0);
ok(store.stationStep("front") === 1, "a step below 1 is stored as 1");
store.setStationStep("front", 7);
ok(store.stationStep("front") === 5, "a step above 5 is stored as 5");

/* ---- 4. Warm-up round 1 is one step lower (floor 1) ---------------------- */
store.setStationStep(warmKey, 3);
let w = warmEx(warmKey);
ok(exAtRound(w, 1).name === STEPS[warmKey].levels[1].name, "step 3: warm-up round 1 runs step 2 — " + exAtRound(w, 1).name);
ok(exAtRound(w, 2).name === STEPS[warmKey].levels[2].name, "and round 2 runs her step 3 — " + exAtRound(w, 2).name);
store.setStationStep(warmKey, 1);
w = warmEx(warmKey);
ok(exAtRound(w, 1).name === STEPS[warmKey].levels[0].name && exAtRound(w, 2).name === STEPS[warmKey].levels[0].name,
   "step 1: both rounds run step 1 (no step 0)");

/* ---- 5. The run: the screen names the step, the ledger keeps it ---------- */
let sawName = "", sawLabel = "", warmR1 = "", warmR2 = "";
// The run wipes the device first; the steps go in through its seed.
const s = await runSession({ dayKey: day, light: "red", gateUnlocked: true,
  seed: () => { store.setStationStep("front", 2); store.setStationStep(warmKey, 2); } }, {
  onTick: (ms, sess) => {
    if (onTick(ms, sess)) return;
    const ex = sess.currentEx;
    if (!ex || !["work", "reps"].includes(sess.phase)) return;
    if (ex.station === "front" && !sawName) {
      const vm = vmOf();
      sawName = ex.name; sawLabel = vm.stationLabel || "";
    }
    if (ex.station === warmKey) { if (sess.round === 1 && !warmR1) warmR1 = ex.name; if (sess.round === 2 && !warmR2) warmR2 = ex.name; }
  }
});
ok(sawName === STEPS.front.levels[1].name, "the screen showed step 2's proper name: " + sawName);
ok(sawLabel === STEPS.front.label, "with the station's head word above it: " + sawLabel);
ok(warmR1 === STEPS[warmKey].levels[0].name && warmR2 === STEPS[warmKey].levels[1].name,
   "warm-up ran step 1 then step 2: " + warmR1 + " → " + warmR2);
const frontRow = s.ledger.find(r => r.station === "front");
ok(frontRow && frontRow.step === 2 && frontRow.name === STEPS.front.levels[1].name,
   "the ledger row keeps the station and the step (for the weekly report)");

/* ---- 6. The finish screen asks; nothing moves on its own ----------------- */
ok(s.phase === "done" && s.savedEntry, "the run finished and saved");
const ask = vmOf({ stepAsk: { picked: [], sent: false } }).stepAsk;
ok(ask && ask.moves.length > 0, "the finish screen offers \"Which moves are you ready to step up?\"");
const doneKeys = [...new Set(s.ledger.filter(r => r.station && r.status !== "skipped").map(r => r.station))];
ok(ask.moves.map(m => m.key).sort().join() === doneKeys.sort().join(),
   "it lists the movements she did today: " + ask.moves.map(m => m.key).join(", "));
ok(ask.moves.find(m => m.key === "front").step === 2, "each at her current step");
const html = sscreen.sessionScreen(vmOf({ stepAsk: { picked: ["front"], sent: false } }));
ok(/data-action="toggleStepAsk"/.test(html) && /data-action="sendStepAsk"/.test(html),
   "with a chip per movement and a Send to a grown-up button");
ok(store.stationStep("front") === 2 && store.stationStep(warmKey) === 2,
   "a whole clean session moved no step by itself");
ok(!Object.keys(store.loadStationSteps().asks).length, "and asked nothing on her behalf");

/* A movement at step 5 is not listed. */
store.setStationStep("front", 5);
ok(!vmOf({ stepAsk: { picked: [], sent: false } }).stepAsk.moves.some(m => m.key === "front"),
   "a movement at step 5 is not listed");
/* Her ask is stored and waits; a sent ask shows as sent. */
store.askStepUp([warmKey]);
const asked = vmOf({ stepAsk: { picked: [warmKey], sent: true } }).stepAsk;
ok(asked.sent && asked.moves.find(m => m.key === warmKey).asked, "the sent ask shows as waiting for a grown-up");
ok(store.stationStep(warmKey) === 2, "an ask changes no step");
store.answerStepUp(warmKey, true);
ok(store.stationStep(warmKey) === 3 && !store.loadStationSteps().asks[warmKey], "Approve: one step up, the ask cleared");
store.askStepUp([warmKey]);
store.answerStepUp(warmKey, false);
ok(store.stationStep(warmKey) === 3 && !store.loadStationSteps().asks[warmKey], "Not yet: the ask cleared, the step kept");
engine.exitSession();

/* ---- 7. No ask after explore, the stretch or a recovery ------------------ */
localStorage.clear(); store.migrate();
const morning = await runSession({ dayKey: day, mode: "morning", gateUnlocked: true }, { onTick });
ok(morning.savedEntry && vmOf({ stepAsk: { picked: [], sent: false } }).stepAsk === null, "no step-up window after the stretch");
engine.exitSession();
const sunday = await runSession({ dayKey: "sunday", light: "recovery", gateUnlocked: true, limitMs: 4 * 3600000 }, { onTick });
ok(sunday.savedEntry && vmOf({ stepAsk: { picked: [], sent: false } }).stepAsk === null, "none after Sunday recovery");
engine.exitSession();
const rec = await runSession({ dayKey: day, light: "recovery", gateUnlocked: true }, { onTick });
ok(rec.savedEntry && vmOf({ stepAsk: { picked: [], sent: false } }).stepAsk === null, "none after a weekday Recovery light");
engine.exitSession();
// Review fix: none after a pain stop in the main set.
{
  let stopped = false;
  const pain = await runSession({ dayKey: day, light: "green", gateUnlocked: true }, { onTick: (ms, s) => {
    if (onTick(ms, s)) return;
    if (!stopped && s.running && s.circuits[s.ci] && s.circuits[s.ci].block === "main" && ["work", "reps"].includes(s.phase)) {
      stopped = true; engine.openStopOverlay(); engine.endFromStop("pain");
    }
  } });
  ok(stopped && pain.savedEntry && pain.savedEntry.safetyStop, "a main set ended on a pain stop");
  ok(vmOf({ stepAsk: { picked: [], sent: false } }).stepAsk === null, "none after a pain stop");
  engine.exitSession();
}
ok(!Object.keys(store.loadStationSteps().levels).length, "and no run of any kind set a step");
localStorage.clear(); store.migrate();

/* ---- 8. THE STEP LOG (round 16 PR 2, D4) ----------------------------------
   Every step a grown-up moves and every ask she sends is one row, so the
   weekly report can say what moved and what she asked for. Nothing else
   writes a row: a set to the step she is already on adds none. */
{
  const log = () => store.loadStationSteps().log;
  ok(Array.isArray(log()) && log().length === 0, "a fresh device has an empty step log");
  const last = () => log()[log().length - 1];
  const row = (r, kind, key, from, to) => r && r.kind === kind && r.key === key && r.from === from && r.to === to
    && typeof r.at === "string" && !isNaN(Date.parse(r.at));
  store.setStationStep("front", 2);
  ok(log().length === 1 && row(last(), "set", "front", 1, 2), "a grown-up's set adds one row: front 1 → 2");
  store.setStationStep("front", 2);
  ok(log().length === 1, "setting the step she is already on adds no row");
  store.setStationStep(warmKey, 1);
  ok(log().length === 1, "nor does setting step 1 on a movement that has none stored");
  store.askStepUp(["front", "hip"]);
  ok(log().length === 3 && row(log()[1], "asked", "front", 2, 3) && row(log()[2], "asked", "hip", 1, 2),
     "her ask adds one row per movement, from her step to the next");
  store.answerStepUp("front", true);
  ok(log().length === 4 && row(last(), "approved", "front", 2, 3), "Approve adds one row: front 2 → 3");
  store.answerStepUp("hip", false);
  ok(log().length === 5 && row(last(), "notyet", "hip", 1, 2) && store.stationStep("hip") === 1,
     "Not yet adds one row for the ask it answers (hip 1 → 2) and the step stays at 1");
  store.answerStepUp("hip", true);
  ok(log().length === 5, "answering with no ask waiting adds nothing");
  store.setStationStep("back", 5);
  store.askStepUp(["back"]);
  ok(log().length === 6 && row(last(), "set", "back", 1, 5), "a movement at step 5 cannot be asked for, so no ask row");
  ok(store.stationStep("front") === 3 && store.loadStationSteps().levels.back === 5, "the levels are kept beside the log");
  for (let i = 0; i < 260; i++) store.setStationStep("twist", (i % 5) + 1);
  ok(log().length <= 200 && log().length >= 150 && row(last(), "set", "twist", 4, 5), "the log keeps the newest rows, about 200 (" + log().length + ")");
  localStorage.clear(); store.migrate();
}

console.log(`✓ station steps passed (${passed} assertions)`);
