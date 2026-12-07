/* ============================================================
   ROUND VARIANTS (round 16, plan item P3).

   A main-set station can name a different move per round (`byRound`): the
   physio station in both apps, and in the swim app the jumps (round 3 squat
   jumps) and the shoulder row (turn-out, turn-in, none in round 3). The ledger,
   the finish screen's round count, the left panel, Back a move and a resume
   must all use the ROUND's move, never the first round's.
   ============================================================ */
import { engine, store, data, svm, runSession, pinClock } from "./harness.mjs";
import { exAtRound } from "../plan.js";

let passed = 0;
const ok = (cond, msg) => { if (!cond) throw new Error("FAIL: " + msg); passed++; };
const answer = (sess) => {
  if (sess.phase === "formcheck") { engine.pickClean(); return true; }
  if (sess.phase === "repcheck") { engine.answerRepCheck("all"); return true; }
  return false;
};
const vmOf = () => svm.buildSessionVM({ inSession: true, isWide: true, detailOverlay: false, detailEx: null });
const isMain = (sess) => (sess.circuits[sess.ci] || {}).block === "main";

/* A training day with a per-round station in its main set, after its first
   station (so Back can reach the one before it). */
const day = data.WEEK_ORDER.find(k => !data.DAYS[k].spa
  && (data.DAYS[k].blocks.main || []).some((e, i) => i > 0 && e && Array.isArray(e.byRound)));
ok(day, "the week has a day with a per-round station (" + day + ")");
const mainOf = (light) => engine.assembleCircuits(day, light).find(c => c.block === "main");
const plan = mainOf("green");
const variant = plan.exercises.find((e, i) => i > 0 && Array.isArray(e.byRound));
const vIdx = plan.exercises.indexOf(variant);
const nameAt = (e, r) => { const v = exAtRound(e, r); return v ? v.name : null; };
ok(nameAt(variant, 1) !== nameAt(variant, 2), "its move changes between rounds 1 and 2: "
   + nameAt(variant, 1) + " → " + nameAt(variant, 2));
const expected = r => plan.exercises.map(e => nameAt(e, r)).filter(Boolean);

/* ---- 1. A full green run: the ledger, the left panel, the finish screen ---- */
localStorage.clear(); store.migrate();
const panel = {};
const full = await runSession({ dayKey: day, light: "green", gateUnlocked: true, limitMs: 3 * 3600000 }, {
  onTick: (ms, sess) => {
    if (answer(sess)) return;
    if (isMain(sess) && ["work", "reps"].includes(sess.phase) && !panel[sess.round]) {
      const rows = vmOf().sessionExList;
      const head = rows.findIndex(r => r.isHeader && r.name === sess.circuits[sess.ci].name);
      panel[sess.round] = rows.slice(head + 1).filter(r => r.isEx && r.ci === sess.ci).map(r => r.name);
    }
  }
});
ok(full.phase === "done" && full.savedEntry, "the green run finished and saved");
for (let r = 1; r <= plan.rounds; r++) {
  const got = full.ledger.filter(l => l.block === "main" && Number(l.round) === r).map(l => l.name);
  ok(got.join(" | ") === expected(r).join(" | "), "ledger round " + r + " holds that round's moves: " + got.join(", "));
  ok(panel[r] && panel[r].join(" | ") === plan.exercises.map(e => nameAt(e, r) || e.name).join(" | "),
     "the left panel in round " + r + " names that round's moves: " + (panel[r] || []).join(", "));
}
ok(full.ledger.every(l => l.status === "done" || l.block !== "main"), "every main row was done");
ok(full.roundsCompleted === plan.rounds && full.savedEntry.roundsDone === plan.rounds,
   "the finish screen counts all " + plan.rounds + " rounds (a round with a missing variant is still whole)");
const exp = full.savedEntry.expectedByRound || {};
for (let r = 1; r <= plan.rounds; r++) {
  const key = Object.keys(exp).find(k => k.endsWith(":" + r) || k === String(r));
  if (key != null) ok(Number(exp[key]) === expected(r).length, "round " + r + " expects " + expected(r).length + " moves");
}
ok(engine.countExpectedWork(engine.assembleCircuits(day, "green"))
   === engine.assembleCircuits(day, "green").reduce((n, c) => {
     for (let r = 1; r <= c.rounds; r++) n += c.exercises.filter(e => exAtRound(e, engine.roundNumber(c, r))).length;
     return n; }, 0),
   "the day's expected work counts each round's own moves");

/* ---- 2. Back a move inside round 2 returns to that round's move ----------- */
localStorage.clear(); store.migrate();
let pressed = false, after = [];
const back = await runSession({ dayKey: day, light: "green", gateUnlocked: true, limitMs: 3 * 3600000 }, {
  onTick: (ms, sess) => {
    if (answer(sess)) return;
    const ex = sess.currentEx;
    if (!pressed && isMain(sess) && sess.round === 2 && ex && ex.name === nameAt(variant, 2)
        && ["work", "reps"].includes(sess.phase) && engine.canGoBack()) {
      pressed = true; engine.goBackExercise(); return;
    }
    if (pressed && isMain(sess) && sess.round === 2 && ex && ["work", "reps"].includes(sess.phase)
        && after[after.length - 1] !== ex.name) after.push(ex.name);
  }
});
ok(pressed, "Back was pressed on round 2's " + nameAt(variant, 2));
ok(after[0] === nameAt(plan.exercises[vIdx - 1], 2) && after[1] === nameAt(variant, 2),
   "the walk went back one move and then into round 2's move again: " + after.slice(0, 2).join(" → "));
ok(back.ledger.length === back.totalSteps, "one ledger row per step at the end");
ok(back.ledger.filter(l => l.block === "main" && Number(l.round) === 2).map(l => l.name).join(" | ") === expected(2).join(" | "),
   "and round 2's rows are round 2's moves");

/* ---- 3. A resume picks up the round's move -------------------------------- */
const unpin = pinClock("2026-09-23T18:00:00Z");   // a Wednesday, noon in Edmonton
const today = day;   // planResume answers for any weekday's record
localStorage.clear(); store.migrate();
const first = await runSession({ dayKey: today, light: "green", gateUnlocked: true, limitMs: 3 * 3600000 }, {
  onTick: (ms, sess) => {
    if (answer(sess)) return;
    if (isMain(sess) && sess.round === 2 && sess.currentEx && sess.currentEx.name === nameAt(variant, 2)
        && ["work", "reps"].includes(sess.phase) && sess.running) engine.endEarly();
  }
});
ok(first.endedEarly && first.roundsCompleted === 1, "the first sitting stopped on round 2's " + nameAt(variant, 2));
const resumed = engine.planResume(today, "green").circuits.find(c => c.block === "main");
ok(resumed && engine.roundNumber(resumed, 1) === 2, "the resume starts at main round 2");
ok(nameAt(resumed.exercises.find(e => e === variant || e.name === variant.name) || {}, engine.roundNumber(resumed, 1)) === nameAt(variant, 2)
   || resumed.exercises.some(e => nameAt(e, engine.roundNumber(resumed, 1)) === nameAt(variant, 2)),
   "and in it the station runs round 2's move");
const firstNames = [];
const second = await runSession({ dayKey: today, light: "green", gateUnlocked: true, wipe: false, limitMs: 3 * 3600000 }, {
  onTick: (ms, sess) => {
    if (answer(sess)) return;
    if (isMain(sess) && sess.currentEx && ["work", "reps"].includes(sess.phase)
        && firstNames[firstNames.length - 1] !== sess.currentEx.name) firstNames.push(sess.currentEx.name + "@" + sess.round);
  }
});
ok(firstNames.includes(nameAt(variant, 2) + "@2"), "the second sitting ran " + nameAt(variant, 2) + " in round 2");
ok(!firstNames.includes(nameAt(variant, 1) + "@2"), "and never round 1's move in round 2");
ok(second.ledger.filter(l => l.block === "main").every(l => {
  const st = plan.exercises.find(e => [1, 2, 3].some(r => nameAt(e, r) === l.name));
  return st && nameAt(st, Number(l.round)) === l.name;
}), "every main row of the resume is its round's move");
unpin();
engine.exitSession();
localStorage.clear(); store.migrate();

console.log(`✓ round variants passed (${passed} assertions)`);
