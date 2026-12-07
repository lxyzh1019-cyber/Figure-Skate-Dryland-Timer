/* ============================================================
   THE WEEKLY REPORT (round 16 PR 2: W1–W3, D2–D6).

   One plain-text report per Monday–Sunday week (Edmonton dates), built from
   saved records only: the morning stretches, one line per session, one line
   per station or move (done · partial · missed), the step log, the split
   check, the Body Checks and pain stops, and her own answers. A grown-up
   emails it; the girl can send it herself after Sunday's recovery.

   Every number here is checked against the records this file seeds, never
   against today's plan. Runs against BOTH apps' content: nothing below names
   a move — names and labels come from the plan's own tables.
   ============================================================ */
import { store, data, engine, outcome, util, gvm, sport, pinClock } from "./harness.mjs";
import { exAtRound } from "../plan.js";

let passed = 0;
const ok = (cond, msg) => { if (!cond) throw new Error("FAIL: " + msg); passed++; };

const STEPS = data.STEPS;
const CORE = { front: "Front", sideplank: "Side", twist: "Twist", hip: "Hip", back: "Back" };
const SEV = { 2: "tired", 3: "not right", 4: "pain" };
const MOOD = { great: "😀", okay: "🙂", tired: "😴" };
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const shift = (iso, n) => { const t = new Date(iso + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const dow = iso => DOW[new Date(iso + "T12:00:00Z").getUTCDay()];
// Noon in Edmonton (UTC-6 in September and October).
const noon = (iso, h = 18) => iso + "T" + String(h).padStart(2, "0") + ":00:00Z";
const lines = (text) => text.split("\n");
const keyOf = r => r.station ? "s|" + r.station : "n|" + r.name;
const labelOf = r => r.station && CORE[r.station] ? CORE[r.station]
  : r.station && STEPS[r.station] ? STEPS[r.station].label : r.name;
const isWarm = block => block !== "main";

/* ---- the seed -------------------------------------------------------------
   One saved training row for `dayKey` on `date`, built from that day's own
   circuits at `light`. `fate(row)` decides each planned row: "done",
   "partial", "skipped" or "stop" (she stopped here: this row and every row
   after it are never written). Every planned row's fate is kept in `plan`, so
   the expected numbers come from the seed, not from the code under test. */
const plan = [];
let rowAt = 0;
function training(dayKey, date, light, opts = {}) {
  const circuits = engine.assembleCircuits(dayKey, light);
  const ledger = [];
  let stopped = false;
  circuits.forEach((c, ci) => {
    for (let r = 1; r <= c.rounds; r++) {
      c.exercises.forEach((ex, ei) => {
        const x = exAtRound(ex, r);
        if (!x) return;
        const byReps = !!x.byReps;
        const row = { name: x.name, block: c.block, ci, ei, round: r, driver: byReps ? "reps" : "time",
          plannedSecs: byReps ? 0 : (x.work || 0), actualSecs: 0, repsPlanned: byReps ? 10 : 0, repsCounted: 0,
          segmentsPlanned: 1, segmentsDone: 0, status: "done", at: ++rowAt,
          ...(x.station ? { station: x.station, step: (opts.stepOf && opts.stepOf(x.station)) || x.step || 1 } : {}) };
        let f = stopped ? "unreached" : (opts.fate ? opts.fate(row) : "done");
        if (f === "stop") { stopped = true; f = "unreached"; }
        // A practice run is never counted, so it is not part of what the report should show.
        if (!opts.practice) plan.push({ date, dayKey, fate: f, row: { ...row }, main: c.block === "main" });
        if (f === "unreached") return;
        row.status = f;
        if (byReps) row.repsCounted = f === "done" ? 10 : f === "partial" ? (opts.reps || 6) : 0;
        else row.actualSecs = f === "done" ? (opts.doneSecs ? opts.doneSecs(row) : row.plannedSecs)
          : f === "partial" ? (opts.partialSecs || 12) : 0;
        ledger.push(row);
      });
    }
  });
  const entry = {
    app: sport.APP_ID, athlete: store.athleteId(), dayKey, dayTitle: data.DAYS[dayKey].title,
    workoutInstanceId: dayKey + "-" + date, isoDate: opts.isoDate || noon(date), dayIso: opts.noDayIso ? null : date,
    durationSecs: (opts.minutes || 24) * 60, sessionType: "main", lightResult: light, suggestedLight: light, light,
    roundsDone: 0, roundsPlanned: engine.roundsForLight(light), dayRoundsPlanned: engine.roundsForLight(light),
    safetyStop: !!opts.pain, pain: !!opts.pain, endedEarly: stopped || !!opts.pain, ledger,
    expectedWork: engine.countExpectedWork(circuits), expectedByRound: engine.countExpectedByRound(circuits),
    outcomeVersion: outcome.OUTCOME_VERSION, completedFully: !stopped && !opts.pain,
    mood: opts.mood || null, wentWell: opts.wentWell || null, nextTime: opts.nextTime || null,
    ...(opts.practice ? { practice: true } : {})
  };
  store.saveSession(entry);
  return entry;
}
function morning(date, paid = true, extra = {}) {
  const cs = engine.morningCircuits();
  const ledger = cs.flatMap(c => c.exercises.map((ex, ei) => ({ name: ex.name, block: c.block, ci: 0, ei, round: 1,
    driver: "time", plannedSecs: ex.work || 60, actualSecs: paid ? (ex.work || 60) : 0, repsPlanned: 0, repsCounted: 0,
    status: paid ? "done" : "skipped", at: ++rowAt })));
  store.saveSession({ app: sport.APP_ID, athlete: store.athleteId(), dayKey: ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][new Date(date + "T12:00:00Z").getUTCDay()],
    isoDate: noon(date, 13), dayIso: date, durationSecs: 600, sessionType: "morning", ledger, safetyStop: false,
    expectedWork: ledger.length, outcomeVersion: outcome.OUTCOME_VERSION, completedFully: paid, ...extra });
}
function sunday(date, opts = {}) {
  const names = engine.assembleRecoveryCircuit("sunday").flatMap(c => c.exercises.map(e => e.name));
  const ledger = names.map((name, ei) => ({ name, block: "recovery", ci: 0, ei, round: 1, driver: "time",
    plannedSecs: 60, actualSecs: 60, repsPlanned: 0, repsCounted: 0, status: "done", at: ++rowAt }));
  store.saveSession({ app: sport.APP_ID, athlete: store.athleteId(), dayKey: "sunday", dayTitle: data.DAYS.sunday.title,
    isoDate: noon(date, 17), dayIso: date, durationSecs: (opts.minutes || 22) * 60, sessionType: "spa", careXp: true,
    lightResult: "recovery", light: "recovery", ledger, safetyStop: false, pain: false, expectedWork: names.length,
    outcomeVersion: outcome.OUTCOME_VERSION, completedFully: true, mood: opts.mood || null,
    wentWell: opts.wentWell || null, nextTime: opts.nextTime || null });
  return names.length;
}
const writeChecks = rows => store.writeStorage(store.LS_READINESS_LOG, rows);
const check = (date, h, extra) => ({ at: new Date(noon(date, h)).getTime(), answers: {}, zoneSev: {}, severity: null,
  suggestedLight: "green", finalLight: "green", wasOverridden: false, resultSource: "bodycheck", abnormal: false, ...extra });
/* The step log, written the way the store writes it, at a pinned time. */
function stepAt(date, fn) { const restore = pinClock(noon(date, 19)); try { fn(); } finally { restore(); } }

/* A not-reached main row can be named only when it is a station the same
   day's written rows show (a station is the same in every round); any other
   move may be a different round variant, so the report cannot name it. */
const nameable = p => !!p.row.station && plan.some(q => q.date === p.date && q.dayKey === p.dayKey && q.main
  && q.fate !== "unreached" && q.row.station === p.row.station);

/* Expected exercise tallies for one week, from the seed's own fates. */
function tallies(from, to) {
  const g = new Map();
  plan.filter(p => p.date >= from && p.date <= to).forEach(p => {
    const k = (isWarm(p.row.block) ? "w|" : "m|") + keyOf(p.row);
    const t = g.get(k) || { label: labelOf(p.row), warm: isWarm(p.row.block), core: !!CORE[p.row.station] && !isWarm(p.row.block),
      done: 0, partial: 0, missed: 0, steps: new Set() };
    if (p.fate === "done" || p.fate === "partial") {
      t[p.fate]++;
      t.steps.add(p.row.step);
    } else if (p.fate === "skipped") t.missed++;
    // Not reached: a station is the same in every round, so it is named; any other
    // move can vary by round, so the report counts it on the "not named" line.
    else if (p.fate === "unreached" && p.main && nameable(p)) t.missed++;
    g.set(k, t);
  });
  return g;
}

/* =========================================================================
   1. THE REPORT WEEK — Monday reports the week just finished; any other day
      reports this Monday–Sunday so far. Edmonton dates, both TZ runs.
   ========================================================================= */
{
  const w = util.reportWeek("2026-09-21");     // a Monday
  ok(w.from === "2026-09-14" && w.to === "2026-09-20", "Monday reports the week just finished: " + w.from + " – " + w.to);
  ok(w.label === "Sep 14–20, 2026", "and labels it Sep 14–20, 2026: " + w.label);
  const s = util.reportWeek("2026-09-20");     // a Sunday
  ok(s.from === "2026-09-14" && s.to === "2026-09-20", "Sunday reports its own week");
  const d = util.reportWeek("2026-09-16");     // a Wednesday
  ok(d.from === "2026-09-14" && d.to === "2026-09-20", "a Wednesday reports this week so far");
  ok(util.reportWeek("2026-12-01").label === "Nov 30–Dec 6, 2026", "a week across two months: " + util.reportWeek("2026-12-01").label);
  ok(util.reportWeek("2027-01-01").label === "Dec 28, 2026–Jan 3, 2027", "a week across two years: " + util.reportWeek("2027-01-01").label);
  ok(util.reportWeek("2026-12-07").from === "2026-11-30" && util.reportWeek("2026-12-13").from === "2026-12-07",
     "Mon Dec 7 reports Nov 30 – Dec 6; Sun Dec 13 reports Dec 7 – 13");
  /* The default is TODAY IN EDMONTON, not the UTC date. */
  let restore = pinClock("2026-09-21T05:00:00Z");   // Sun Sep 20, 23:00 in Edmonton
  ok(gvm.weeklyReport().range.from === "2026-09-14", "late Sunday evening in Edmonton is still Sunday: this week");
  restore();
  restore = pinClock("2026-09-22T05:30:00Z");       // Mon Sep 21, 23:30 in Edmonton
  ok(gvm.weeklyReport().range.from === "2026-09-14", "late Monday evening in Edmonton is still Monday: last week");
  restore();
  restore = pinClock("2026-09-22T07:00:00Z");       // Tue Sep 22, 01:00 in Edmonton
  ok(gvm.weeklyReport().range.from === "2026-09-21", "just past midnight Tuesday: this week");
  restore();
}

/* =========================================================================
   2. AN EMPTY WEEK — every section prints "none recorded".
   ========================================================================= */
localStorage.clear(); store.migrate();
store.updateSettings({ athleteName: "" });
{
  const r = gvm.weeklyReport("2026-09-21");
  const L = lines(r.text);
  ok(r.subject === "Weekly report — " + sport.ATHLETE_DEFAULT + " — Sep 14–20, 2026",
     "the subject names her (the default name when none is set) and the week: " + r.subject);
  ok(L[0] === r.subject, "and the first line is the subject");
  ok(L.includes("Morning stretches: 0 of 6"), "no stretch: 0 of 6");
  ["Sessions", "Exercises", "Steps", "Split check", "Body Check and pain", "Her answers"].forEach(h =>
    ok(L.includes(h + ": none recorded"), "an empty " + h + " section prints none recorded"));
  const order = ["Morning stretches", "Sessions", "Exercises", "Steps", "Split check", "Body Check and pain", "Her answers"]
    .map(h => L.findIndex(l => l.startsWith(h)));
  ok(order.every((i, n) => i > 0 && (n === 0 || i > order[n - 1])), "the seven sections, in order: " + order.join(", "));
}

/* =========================================================================
   3. A SEEDED WEEK — Mon 14 – Sun 20 September 2026.
   ========================================================================= */
localStorage.clear(); store.migrate();
store.updateSettings({ athleteName: "Robin", parentEmail: "mom+swim@example.com" });
const W = { mon: "2026-09-14", tue: "2026-09-15", wed: "2026-09-16", thu: "2026-09-17", fri: "2026-09-18", sat: "2026-09-19", sun: "2026-09-20" };
const dayHas = (dayKey, pred) => engine.assembleCircuits(dayKey, "green").some(c => c.exercises.some(pred));
const coreKey = ["front", "sideplank", "twist", "hip", "back"].find(k => dayHas("monday", e => e.station === k));
const repMove = engine.assembleCircuits("tuesday", "yellow").find(c => c.block === "main").exercises.find(e => e.byReps && !e.station);
ok(coreKey && repMove, "Monday has a core station (" + coreKey + ") and Tuesday a counted main move (" + (repMove && repMove.name) + ")");

// Monday: green, all done; one core hold short in round 2.
training("monday", W.mon, "green", { mood: "great", wentWell: "Strong holds", minutes: 24,
  fate: r => r.block === "main" && r.round === 2 && r.station === coreKey ? "partial" : "done", partialSecs: 30 });
// Tuesday: yellow; the counted main move skipped in round 1 (⏭), partial in round 2.
training("tuesday", W.tue, "yellow", { mood: "okay", nextTime: "Slow down", minutes: 19,
  fate: r => r.block === "main" && r.name === repMove.name ? (r.round === 1 ? "skipped" : "partial") : "done", reps: 6 });
// Wednesday: green, she stopped after three main moves of round 2 — the rest of round 2 and all of round 3 not reached.
{
  let mainSeen = 0;
  training("wednesday", W.wed, "green", { mood: "tired", minutes: 15,
    fate: r => { if (r.block === "main" && r.round === 2 && ++mainSeen > 3) return "stop"; return "done"; } });
}
// Thursday: red, ended on a pain stop.
training("thursday", W.thu, "red", { pain: true, minutes: 8 });
// Friday: nothing but a practice run (never counted) and a stretch that did not pay.
training("friday", W.fri, "green", { practice: true });
// Saturday: green, all done, done holds a touch short of the clock; the core station now at step 2.
ok(dayHas("saturday", e => e.station === coreKey), "Saturday runs the same core station");
training("saturday", W.sat, "green", { wentWell: "Strong holds", minutes: 26, stepOf: k => k === coreKey ? 2 : 0,
  doneSecs: r => r.plannedSecs === 40 ? 38 : r.plannedSecs });
// Sunday: the recovery.
const sunMoves = sunday(W.sun, { mood: "great", minutes: 22 });
// Outside the week: the Sunday before and the Monday after.
training("saturday", "2026-09-13", "green", { isoDate: "2026-09-14T05:30:00Z", noDayIso: true });   // Sun 13th, 23:30 Edmonton
training("monday", "2026-09-21", "green", {});
// A Sunday-night row with no dayIso, filed by its Edmonton date: Sun 20th 23:00 is IN the week.
training("friday", W.sun, "red", { isoDate: "2026-09-21T05:00:00Z", noDayIso: true, minutes: 5 });
// Morning stretches: Mon, Tue, Wed, Sat paid; Thu skipped (does not pay); Fri practice.
[W.mon, W.tue, W.wed, W.sat].forEach(d => morning(d, true));
morning(W.thu, false);
morning(W.fri, true, { practice: true });
morning("2026-09-21", true);          // next week
// Body Checks: Mon green (not listed), Tue yellow with a tired calf, Wed a stop on the knees, last week's (not listed).
const calf = data.BODY_ZONES.find(z => z.label === "Calf"), knees = data.BODY_ZONES.find(z => z.label === "Knees");
writeChecks([
  check("2026-09-11", 15, { suggestedLight: "red", finalLight: "red", abnormal: true, zoneSev: { [calf.n]: 3 } }),
  check(W.mon, 15, {}),
  check(W.tue, 15, { suggestedLight: "yellow", finalLight: "yellow", abnormal: true, zoneSev: { [calf.n]: 2 } }),
  check(W.wed, 15, { suggestedLight: "red", finalLight: null, abnormal: true, ended: "stop", zoneSev: { [knees.n]: 4 }, severity: 4 })
]);
// The step log: last week's set (not listed), Wed set, Thu her ask, Fri approved.
stepAt("2026-09-10", () => store.setStationStep("back", 2));
stepAt(W.wed, () => store.setStationStep(coreKey, 2));
stepAt(W.thu, () => store.askStepUp(["hip"]));
stepAt(W.fri, () => store.answerStepUp("hip", true));
// Split checks: last Saturday, then this Saturday (middle left blank).
store.saveSplitCheck({ left: 20, right: 22, middle: 30 }, "2026-09-12");
store.saveSplitCheck({ left: 18, right: 21, middle: null }, W.sat);

const R = gvm.weeklyReport("2026-09-21");
const T = R.text, L = lines(T);
const show = "\n--- report ---\n" + T + "\n--------------";

/* ---- subject, range ---- */
ok(R.subject === "Weekly report — Robin — Sep 14–20, 2026" && L[0] === R.subject, "subject and first line: " + R.subject);
ok(R.range.from === W.mon && R.range.to === W.sun, "the range is the week just finished");

/* ---- 1. morning stretches ---- */
ok(L.includes("Morning stretches: 4 of 6"), "4 paid stretches Mon–Sat (Thu skipped, Fri practice, next Monday outside)" + show);

/* ---- 2. sessions ---- */
const recs = outcome.dayRecords({ sessions: store.loadSessions(), dayProgress: () => null })
  .filter(r => r.date >= W.mon && r.date <= W.sun);
const sessLines = L.filter(l => /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun): (green|yellow|red|recovery),/.test(l));
ok(sessLines.length === recs.length, "one session line per day record in the week (" + recs.length + ")" + show);
recs.forEach(r => {
  const want = r.care
    ? dow(r.date) + ": recovery, " + r.performances.performed + " of " + r.performances.planned + " moves, " + r.minutes + " min"
    : dow(r.date) + ": " + r.light + ", " + r.mainRoundsDone + " of " + r.roundsPlanned + " rounds, " + r.minutes + " min";
  ok(L.includes(want), "session line: " + want);
});
ok(L.includes("Mon: green, 3 of 3 rounds, 24 min"), "Monday: green, 3 of 3 rounds, 24 min");
ok(L.includes("Wed: green, 1 of 3 rounds, 15 min"), "Wednesday stopped in round 2: 1 of 3 rounds");
ok(L.includes("Sun: recovery, " + sunMoves + " of " + sunMoves + " moves, 22 min"), "the Sunday recovery is a session line");
ok(!L.some(l => /^Fri: (green|yellow|red|recovery),/.test(l)), "Friday's practice run is not a session");

/* ---- 3. exercises ---- */
const tal = tallies(W.mon, W.sun);
// The late Sunday-night row (Edmonton date Sun 20th) is in the week, and in these counts.
const exHead = L.indexOf("Exercises (done · partial · missed):");
ok(exHead > 0, "the exercises header names the three counts" + show);
const merged = L.some(l => /^Warm-up: \d+ · \d+ · \d+$/.test(l));
const sum = (pred, f) => [...tal.values()].filter(pred).reduce((a, t) => a + t[f], 0);
// Warm-up rows she never reached (the day's saved ask less the main ask) are missed too (D6).
const warmGone = plan.filter(p => p.date >= W.mon && p.date <= W.sun && p.fate === "unreached" && !p.main).length;
if (merged) {
  ok(L.includes("Warm-up: " + sum(t => t.warm, "done") + " · " + sum(t => t.warm, "partial") + " · " + (sum(t => t.warm, "missed") + warmGone)),
     "the warm-up total equals the seeded warm-up rows, not-reached included" + show);
} else {
  for (const t of tal.values()) if (t.warm)
    ok(L.includes(t.label + ": " + t.done + " · " + t.partial + " · " + t.missed) || L.some(l => l.startsWith(t.label + ": " + t.done + " · " + t.partial + " · " + t.missed + ",")),
       "warm-up line for " + t.label + show);
  ok(warmGone ? L.includes("Warm-up not reached: " + warmGone) : !L.some(l => l.startsWith("Warm-up not reached")),
     "warm-up moves not reached: " + warmGone + show);
}
const seedRows = plan.filter(p => p.date >= W.mon && p.date <= W.sun && !isWarm(p.row.block));
for (const [k, t] of tal) {
  if (t.warm) continue;
  const rows = seedRows.filter(p => "m|" + keyOf(p.row) === k && (p.fate === "done" || p.fate === "partial"));
  const label = t.core ? t.label + " (step" + (t.steps.size > 1 ? "s " + Math.min(...t.steps) + "–" + Math.max(...t.steps) : " " + [...t.steps][0]) + ")" : t.label;
  const line = L.find(l => l.startsWith(label + ": "));
  ok(line, "a line for " + label + show);
  ok(line.startsWith(label + ": " + t.done + " · " + t.partial + " · " + t.missed),
     label + ": " + t.done + " done · " + t.partial + " partial · " + t.missed + " missed — " + line);
  if (!rows.length) continue;
  if (rows[0].row.driver === "reps") {
    const got = rows.reduce((a, p) => a + (p.fate === "done" ? 10 : 6), 0), want = rows.length * 10;
    ok(line.endsWith(", " + got + " of " + want + " reps"), label + ": reps counted of planned — " + line);
  } else {
    const secs = rows.map(p => p.fate === "partial" ? (p.dayKey === "monday" ? 30 : 12)
      : p.dayKey === "saturday" && p.row.plannedSecs === 40 ? 38 : p.row.plannedSecs);
    const planS = Math.max(...rows.map(p => p.row.plannedSecs));
    const best = Math.max(...secs), avg = Math.round(secs.reduce((a, b) => a + b, 0) / secs.length);
    ok(line.endsWith(", best " + best + " s, avg " + avg + " s of " + planS), label + ": best " + best + ", avg " + avg + " of " + planS + " — " + line);
  }
}
const coreLine = L.find(l => l.startsWith(CORE[coreKey] + " (steps 1–2): "));
ok(coreLine, "the station whose step moved mid-week shows both steps: " + coreLine);
ok(L.findIndex(l => l.startsWith("Front (")) < L.findIndex(l => l.startsWith("Back (")), "core stations first, Front … Back");
const repLine = L.find(l => l.startsWith(repMove.name + ": "));
ok(/: \d+ · 1 · [1-9]\d* ?/.test(repLine), "⏭ and partial both counted on " + repMove.name + ": " + repLine);
const unnamedWeek = plan.filter(p => p.date >= W.mon && p.date <= W.sun && p.fate === "unreached" && p.main && !nameable(p)).length;
ok(unnamedWeek > 0 && L.includes("Not reached, move not named: " + unnamedWeek),
   "moves not reached that may change by round are a total of their own (" + unnamedWeek + ")" + show);

/* ---- 4. steps ---- */
const sLabel = k => CORE[k] || (STEPS[k] && STEPS[k].label) || k;
ok(L.includes("Wed: " + sLabel(coreKey) + " 1 → 2, set by a grown-up"), "a step set by a grown-up" + show);
ok(L.includes("Thu: " + sLabel("hip") + " 1 → 2, she asked"), "her ask");
ok(L.includes("Fri: " + sLabel("hip") + " 1 → 2, approved"), "and the grown-up's answer");
ok(!L.some(l => l.includes(sLabel("back") + " 1 → 2")), "last week's step move is not in this week's report");

/* ---- 5. split check ---- */
ok(L.includes("Sat: left 18 cm (-2), right 21 cm (-1), middle —"), "the latest split check, with the change since the one before" + show);

/* ---- 6. body check and pain ---- */
ok(L.includes("Tue: Body Check yellow — Calf: tired"), "a non-green check with its zone and severity");
ok(L.includes("Wed: Body Check stop — Knees: pain"), "the stop check is listed (D5)");
ok(L.includes("Thu: session ended on a pain stop"), "the pain stop is listed");
ok(!L.some(l => /^Mon: Body Check/.test(l)) && !L.some(l => l.includes("not right")), "a green check and last week's check are not");

/* ---- 7. her answers ---- */
ok(L.includes("Mood: Mon 😀, Tue 🙂, Wed 😴, Sun 😀"), "mood per day" + show);
ok(L.includes("Went well: Strong holds ×2"), "the went-well picks, counted");
ok(L.includes("Next time: Slow down"), "the next-time picks");

/* ---- no planned seconds shown as done ---- */
{
  localStorage.clear(); store.migrate();
  // One day: every hold of the core station cut short at 12 s, the rest done.
  training("monday", "2026-10-05", "green", { fate: r => r.station === coreKey && r.block === "main" ? "partial" : "done", partialSecs: 12 });
  const one = gvm.weeklyReport("2026-10-07");
  const ln = lines(one.text).find(l => l.startsWith(CORE[coreKey] + " (step 1): "));
  ok(ln === CORE[coreKey] + " (step 1): 0 · 3 · 0, best 12 s, avg 12 s of 40", "held 12 s of 40 three times reads 12 s, never 40: " + ln);
  ok(!lines(one.text).some(l => /^Warm-up: /.test(l)), "a short week keeps one line per warm-up station");
  const warmStations = engine.assembleCircuits("monday", "green").find(c => c.block === "warmup").exercises.filter(e => e.station);
  ok(warmStations.every(e => lines(one.text).some(l => l.startsWith(STEPS[e.station].label + ": 2 · 0 · 0"))),
     "each warm-up station by its label, both rounds done");
}

/* ---- the unnamed not-reached total ---- */
{
  localStorage.clear(); store.migrate();
  let mainSeen = 0;
  training("monday", "2026-10-12", "green", { fate: r => r.block === "main" && ++mainSeen > 2 ? "stop" : "done" });
  const t = gvm.weeklyReport("2026-10-14").text;
  const want = plan.filter(p => p.date === "2026-10-12" && p.fate === "unreached" && p.main && !nameable(p)).length;
  ok(want > 0 && lines(t).includes("Not reached, move not named: " + want),
     "moves she never reached and the record never named are a total (" + want + "): " + lines(t).find(l => /^Not reached/.test(l)));
}

/* ---- warm-up moves she never reached (D6: missed = ⏭ + not reached) ---- */
{
  localStorage.clear(); store.migrate();
  // She stops at the first warm-up move of round 2: the rest of the warm-up and the whole main set are never written.
  training("tuesday", "2026-10-13", "green", { fate: r => r.block !== "main" && r.round === 2 ? "stop" : "done" });
  const t = gvm.weeklyReport("2026-10-14").text;
  const want = plan.filter(p => p.date === "2026-10-13" && p.fate === "unreached" && !p.main).length;
  ok(want > 0 && lines(t).includes("Warm-up not reached: " + want),
     "warm-up moves she never reached are counted (" + want + "): " + lines(t).find(l => /^Warm-up not reached/.test(l)));
}

/* =========================================================================
   4. THE MAILTO — RFC 6068: encoded address, subject and body; CRLF lines.
   ========================================================================= */
localStorage.clear(); store.migrate();
store.updateSettings({ athleteName: "Robin", parentEmail: "mom+swim@example.com" });
training("monday", W.mon, "green", { mood: "great" });
{
  const r = gvm.weeklyReport("2026-09-21");
  const m = r.mailto.match(/^mailto:([^?]*)\?subject=([^&]*)&body=(.*)$/);
  ok(m, "mailto:<to>?subject=…&body=…: " + r.mailto.slice(0, 80));
  ok(m[1] === "mom%2Bswim%40example.com", "the address is encoded: " + m[1]);
  ok(decodeURIComponent(m[2]) === r.subject, "the subject decodes to the subject");
  ok(decodeURIComponent(m[3]) === r.text.replace(/\n/g, "\r\n"), "the body decodes to the text, with CRLF line breaks");
  ok(/%0D%0A/.test(m[3]) && !/[\n\r ]/.test(r.mailto), "no raw line break or space in the URL");
  store.updateSettings({ parentEmail: "" });
  ok(gvm.weeklyReport("2026-09-21").mailto.startsWith("mailto:?subject="), "no parent email: the To is left empty");
}

/* =========================================================================
   5. A FULL, BUSY WEEK stays inside W3: ≤ 2,000 characters, ≤ 50 lines
      (the owner's limit, 2026-12-07: every W1 and D6 line kept).
   ========================================================================= */
localStorage.clear(); store.migrate();
store.updateSettings({ athleteName: "Robin" });
{
  const B = ["2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02", "2026-10-03"];
  const keys = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const moods = ["great", "okay", "tired", "okay", "great", "great"];
  keys.forEach((k, i) => {
    let n = 0;
    training(k, B[i], i === 3 ? "yellow" : "green", { mood: moods[i], minutes: 24 + i,
      wentWell: data.REFLECT_WELL[i % data.REFLECT_WELL.length], nextTime: data.REFLECT_NEXT[i % data.REFLECT_NEXT.length],
      pain: i === 4, fate: r => { n++; return n % 7 === 0 ? "partial" : n % 11 === 0 ? "skipped" : "done"; } });
    morning(B[i], true);
  });
  sunday("2026-10-04", { mood: "okay", wentWell: data.REFLECT_WELL[0] });
  writeChecks([
    check(B[0], 15, { suggestedLight: "yellow", finalLight: "yellow", abnormal: true, zoneSev: { 2: 2, 15: 3 } }),
    check(B[2], 15, { suggestedLight: "red", finalLight: null, abnormal: true, ended: "stop", zoneSev: { 4: 4 }, severity: 4 }),
    check(B[3], 15, { suggestedLight: "yellow", finalLight: "yellow", abnormal: true, zoneSev: { 12: 2 } })
  ]);
  stepAt(B[0], () => store.setStationStep("front", 2));
  stepAt(B[1], () => store.askStepUp(["hip", "back"]));
  stepAt(B[2], () => store.answerStepUp("hip", true));
  stepAt(B[3], () => store.answerStepUp("back", false));
  store.saveSplitCheck({ left: 22, right: 23, middle: 31 }, "2026-09-26");
  store.saveSplitCheck({ left: 21, right: 23, middle: 29 }, B[5]);
  const r = gvm.weeklyReport("2026-10-05");
  const n = lines(r.text).length;
  ok(gvm.REPORT_MAX_CHARS === 2000 && gvm.REPORT_MAX_LINES === 50, "the W3 limit is 2,000 characters and 50 lines");
  ok(r.text.length <= 2000 && n <= 50, "a full, busy week: " + r.text.length + " characters, " + n + " lines (≤ 2,000 / ≤ 50)\n" + r.text);
  // The warm-up is one total line only when its per-station lines would run past the limit (the plan's merge rule):
  // swim's busy week needs it, skate's does not. Either way every main-set line stays.
  const mergedBusy = lines(r.text).some(l => /^Warm-up: \d+ · \d+ · \d+$/.test(l));
  const warmBusy = engine.assembleCircuits("monday", "green").find(c => c.block === "warmup").exercises.filter(e => e.station);
  ok(mergedBusy || warmBusy.every(e => lines(r.text).some(l => l.startsWith(STEPS[e.station].label + ": "))),
     "the warm-up is either one total line or one line per station" + "\n" + r.text);
  console.log("  busy week warm-up: " + (mergedBusy ? "merged" : "one line per station"));
  ["Sessions:", "Exercises (done · partial · missed):", "Steps:", "Split check:", "Body Check and pain:", "Her answers:"].forEach(h =>
    ok(lines(r.text).includes(h), "and every section has content: " + h));
  console.log("  full-week report: " + r.text.length + " characters, " + n + " lines");
}

/* =========================================================================
   6. THE SPLIT CHECK STORE — a blank field is null, same day replaces,
      a backup fills entries by date.
   ========================================================================= */
localStorage.clear(); store.migrate();
{
  ok(sport.STORAGE_KEYS.splitCheck && store.PROFILE_KEYS.includes(store.LS_SPLIT_CHECK), "the split key is per athlete and in the backup");
  ok(JSON.stringify(store.loadSplitCheck()) === JSON.stringify({ entries: [] }), "nothing saved: no entries");
  store.saveSplitCheck({ left: 20, right: "", middle: 31 }, "2026-09-19");
  store.saveSplitCheck({ left: 19, right: 22, middle: null }, "2026-09-19");
  store.saveSplitCheck({ left: 21, right: 23, middle: 33 }, "2026-09-12");
  const e = store.loadSplitCheck().entries;
  ok(e.length === 2 && e[0].iso === "2026-09-12" && e[1].iso === "2026-09-19", "one entry per date, oldest first");
  ok(e[1].left === 19 && e[1].right === 22 && e[1].middle === null, "the same day's second save replaces the first; blank is null");
  const payload = store.exportProfileData();
  ok(payload.data[store.LS_SPLIT_CHECK] && payload.data[store.LS_SPLIT_CHECK].entries.length === 2, "the backup carries the split checks");
  payload.data[store.LS_SPLIT_CHECK] = { entries: [{ iso: "2026-09-05", left: 25, right: 25, middle: 35 },
    { iso: "2026-09-19", left: 99, right: 99, middle: 99 }] };
  store.importProfileData(payload, { force: true });
  const m = store.loadSplitCheck().entries;
  ok(m.map(x => x.iso).join() === "2026-09-05,2026-09-12,2026-09-19", "a restore fills in the dates this device is missing");
  ok(m[2].left === 19, "and never overwrites a date this device already has");
}

/* The parent email is a setting: it rides in the backup with the settings. */
{
  store.updateSettings({ parentEmail: "dad@example.com" });
  ok(store.exportProfileData().data[store.SETTINGS_KEY].parentEmail === "dad@example.com", "the parent email is backed up with the settings");
  ok(store.DEFAULT_SETTINGS.parentEmail === "", "and is empty until a grown-up enters it");
}
localStorage.clear(); store.migrate();

console.log(`✓ weekly report passed (${passed} assertions)`);
