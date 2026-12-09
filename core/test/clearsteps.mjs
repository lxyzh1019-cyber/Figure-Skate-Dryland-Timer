/* ============================================================
   CLEAR STEPS (owner's decisions of 9 Dec 2026: D5 A, D6 A, D7, F1, F3).

   The girls did the moving Dead Bug on the Dead Bug HOLD step: the name, the
   tip and the video all read as the moving move, and the coach said only
   "Go". So:
   - a step that needs it carries its OWN tip and its OWN spoken line (`reset`),
     and a step with its own tip after step 1 always has its own line too;
   - after a rest that ran out the coach says that line before the clock runs;
   - a block in rounds other than the main set names its round on screen (F1);
   - a hold of 30 s or more hears "20 seconds left" and "10 seconds left" (F3).
   ============================================================ */
import { engine, store, data, svm, runSession, spoken } from "./harness.mjs";
import { stationMove } from "../plan.js";

let passed = 0;
const ok = (cond, msg) => { if (!cond) throw new Error("FAIL: " + msg); passed++; };
const STEPS = data.STEPS;

/* ---- 1. Own tip after step 1 → own spoken line; both reach the move -------- */
Object.entries(STEPS).forEach(([k, def]) => def.levels.forEach((l, i) => {
  if (i > 0 && l.cue) ok(l.reset, k + " step " + (i + 1) + " (" + l.name + ") has its own tip, so it has its own spoken line");
  const m = stationMove(STEPS, k, i + 1, {});
  ok(m.reset === (l.reset || ""), k + " step " + (i + 1) + ": the move carries the step's spoken line");
}));
const hold = STEPS.front.levels[0];
ok(/^HOLD STILL/.test(hold.cue) && /^Hold still/.test(hold.reset),
   "Front step 1 (" + hold.name + ") says HOLD STILL on screen and out loud");

/* ---- 2. A session: the line is said, the round is named, the time is called -- */
const day = Object.keys(data.DAYS).find(k => !data.DAYS[k].spa
  && (data.DAYS[k].blocks.main || []).some(e => e && e.station === "front"));
ok(day, "the week has a day with the Front station");

const runDay = async (frontStep) => {
  spoken.length = 0;
  const screens = [];
  await runSession({ dayKey: day, light: "green", gateUnlocked: true,
    seed: () => { store.updateSettings({ coachVoiceOn: true }); store.setStationStep("front", frontStep); } }, {
    onTick: (ms, sess) => {
      if (sess.phase === "formcheck") { engine.pickClean(); return; }
      if (sess.phase === "repcheck") { engine.answerRepCheck("all"); return; }
      if (!["work", "reps"].includes(sess.phase)) return;
      const c = sess.circuits[sess.ci] || {};
      const vm = svm.buildSessionVM({ inSession: true, isWide: true, detailOverlay: false, detailEx: null });
      screens.push({ block: c.block, rounds: c.rounds, round: sess.round, name: (sess.currentEx || {}).name,
        roundShort: vm.roundShort, roundLabelText: vm.roundLabelText });
    },
    limitMs: 2 * 3600000 });
  return screens;
};

let screens = await runDay(1);
const mainRounds = Math.max(...screens.filter(s => s.block === "main").map(s => s.rounds));
const saidHint = spoken.filter(l => l.includes(hold.reset)).length;
ok(saidHint >= mainRounds, "the coach says \"" + hold.reset + "\" every round (" + saidHint + " of " + mainRounds + ")");
ok(spoken.includes("20 seconds left") && spoken.includes("10 seconds left"), "a 40 s hold hears the time left");

const warm = screens.filter(s => s.block === "warmup");
const warmRounds = Math.max(...warm.map(s => s.rounds));
ok(warmRounds > 1, "the warm-up runs in rounds (" + warmRounds + ")");
for (let r = 1; r <= warmRounds; r++) {
  const at = warm.find(s => s.round === r);
  ok(at && at.roundShort === "Round " + r + " of " + warmRounds && at.roundLabelText === at.roundShort,
     "warm-up round " + r + " is named on screen: " + (at && at.roundShort));
}
const main1 = screens.find(s => s.block === "main" && s.round === 1);
ok(main1 && main1.roundShort === "Round 1 of " + mainRounds, "the main set still names its round: " + (main1 && main1.roundShort));

/* Step 2 moves: its dose keeps the clock and names the target; its line is said. */
const reach = STEPS.front.levels[1];
const reachEx = stationMove(STEPS, "front", 2, { driver: "time", work: 40, dose: "40 s" });
ok(reachEx.work === 40 && /^40 s · \d+ /.test(reachEx.dose), "step 2 keeps the 40 s clock and names its reps: " + reachEx.dose);
await runDay(2);
ok(spoken.some(l => l.includes(reach.reset)), "step 2's line is said: " + reach.reset);
store.setStationStep("front", 1);

console.log("✓ clear-steps check passed (" + passed + " assertions)");
