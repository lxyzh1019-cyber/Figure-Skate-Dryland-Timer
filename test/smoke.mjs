/* ============================================================
   Smoke tests for THIS app's content — run with `npm test`.

   The engine, the rules and the screens are the shared core's, and the
   core's own suites (core/test/*.mjs) run here against this app's content.
   What this file checks is what only this app can get wrong: its plan, its
   ranks, its prizes, its demo links, its readiness copy — and that the
   content satisfies the shape the core builds a session from.
   ============================================================ */
import { store, data, engine, sport, tvm, svm, pvm, gvm, rvm, rscreen, sscreen, util } from "../core/test/harness.mjs";

let passed = 0;
const ok = (cond, msg) => { if (!cond) throw new Error("FAIL: " + msg); passed++; };

/* --- the content satisfies the core's shape -------------------------------
   X() throws at load on a rep dose it cannot read, so simply importing the
   plan proves every dose parses. What is checked here is what a parse cannot:
   that every move counts to something, sits in a known block, and that the
   blocks the light policy names all exist somewhere in the week. */
/* Round 16: a day lists most stations by key and the move is her step's, so
   the week is read as every move it can run — each step of each station, each
   round's move, the Sunday lists and the morning stretch. */
const allMoves = store.allPlanMoves().map(([, ex]) => ex).filter(ex => ex && ex.name);
ok(allMoves.length > 60, "the week has its moves (" + allMoves.length + ")");
const repMoves = allMoves.filter(ex => ex.byReps);
ok(repMoves.length > 15, "many of them are counted in reps (" + repMoves.length + ")");
repMoves.forEach(ex => ok(ex.prescription && ex.prescription.totalReps >= 1 && ex.prescription.segments >= 1,
  "a rep move counts to something: " + ex.name + " · " + ex.repsDetail));
allMoves.filter(ex => !ex.byReps && ex.block !== "recovery").forEach(ex => ok(Number.isFinite(ex.work) && ex.work > 0,
  "a timed move has seconds: " + ex.name));
allMoves.forEach(ex => ok(data.BLOCK_ORDER.includes(ex.block) || ["prep", "recovery", "morning"].includes(ex.block),
  "a move sits in a known block: " + ex.name + " → " + ex.block));
/* The blocks a day RUNS are its block keys plus the prep pair and recovery it
   carries; a prep move's own `block` field says "main", and the core keys the
   ledger by the circuit it ran in, not the move's field. */
const blocksUsed = new Set(Object.values(data.DAYS).flatMap(d =>
  Object.keys(d.blocks || {}).concat((d.prepMenu || []).length ? ["prep"] : [], (d.recovery || []).length ? ["recovery"] : [])));
Object.values(data.LIGHT_SESSION_POLICY).flatMap(p => p.blocks).forEach(b =>
  ok(blocksUsed.has(b), "the light policy names a block the plan actually has: " + b));
// Round 16 (P5): the skill block left the weekday plan; every light runs the
// warm-up and the main set, and only the main rounds change.
ok(["green", "yellow", "red"].every(l => data.LIGHT_SESSION_POLICY[l].blocks.join(",") === "warmup,main"),
   "every training light runs the warm-up and the main set");
ok(data.BLOCK_META[sport.SKILL_BLOCK] && data.BLOCK_LABEL[sport.SKILL_BLOCK], "the skill block has its label and colour");
ok(allMoves.filter(ex => ex.transfer).length > 20 && sport.TRANSFER_FIELD === "skateTransfer",
   "moves carry what they build for the ice, read from the plan's own field into the one the core uses");
ok(Object.values(data.DAYS).every(d => d.spa || d[sport.DAY_LOAD_FIELD] != null), "every training day says what the ice load is");

/* --- the rules are the shared ones, by construction ------------------------
   Nothing here is this app's to change; these lines exist so a well-meaning
   edit to the content file cannot quietly reprice a level or a day. */
ok(JSON.stringify(store.SESSION_XP) === JSON.stringify({ 0: 90, 1: 180, 2: 270, 3: 360 }), "a session pays the flat rates: 90 / 180 / 270 / 360");
ok(data.levelCost(1) === 500 && data.levelCost(9) === 1000 && data.levelCost(18) === 1500 && data.levelCost(26) === 1900 && data.levelCost(50) === 3100,
   "level costs are the shared curve (500/30, 1000/45, 1500/50)");
ok(JSON.stringify(data.LIGHT_ROUNDS) === JSON.stringify({ green: 3, yellow: 2, red: 1, recovery: 0 }), "the light sets 3 / 2 / 1 / 0 main rounds");
// Round 16 (R3 A): no jump gate, no gate card and no landing check.
ok(sport.FEATURES.landingCheck === false && sport.FEATURES.valgusGate === false,
   "no landing check and no jump gate in this app now (the core's landing suite still covers the rule)");

/* --- the rank ladder only ever grows upward --------------------------------
   The rungs are pinned to the swim app's levels: both moved together, once,
   when the level curve became shared. "Level 12" means the same work in both
   sisters' timers, and a rung that moved would move a rank already earned. */
const REQUIRED_RUNGS = [[1, "First Glide"], [3, "Snowflake"], [6, "Frost Spinner"],
  [9, "Edge Dancer"], [12, "Axel Rising"], [15, "Ice Star"], [18, "Rink Royalty"],
  [21, "Crystal Blade"], [24, "Aurora Edge"], [26, "Ice Legend"], [29, "Comet Spiral"],
  [32, "Solstice Flame"], [35, "Eternal Edge"], [38, "Snow Petrel"], [41, "Frost Flower"],
  [44, "Midnight Sun"], [47, "Glacier Heart"], [50, "Winter Sovereign"]];
REQUIRED_RUNGS.forEach(([lvl, name]) => ok(data.LADDER.some(r => r.level === lvl && r.name === name), `ladder keeps ${name} at level ${lvl}`));
ok(data.LADDER.length === REQUIRED_RUNGS.length, "no rung has been added or dropped");
ok(data.MAX_LEVEL === data.LADDER[data.LADDER.length - 1].level, "MAX_LEVEL is the last rung");
const cumTo = L => { let t = 0; for (let n = 1; n < L; n++) t += data.levelCost(n); return t; };
ok(cumTo(data.MAX_LEVEL) === 88260, "the summit costs the same as the swim app's");
ok(data.LADDER.every((r, i, a) => i === 0 || r.level > a[i - 1].level), "ladder levels strictly increase");
data.LADDER.forEach(r => ok(data.RANK_LORE[r.name] && data.RANK_LORE[r.name].story && data.RANK_LORE[r.name].chapter
  && data.RANK_LORE[r.name][sport.LORE_TRANSFER_FIELD], `${r.name} has lore, a chapter and what it teaches`));
localStorage.clear(); store.migrate();
ok(tvm.buildJourney().atSummit === false, "not at summit at level 1");
ok(/FROZEN POND/.test(tvm.buildTodayVM({ selectedDay: null, expanded: {}, nav: "today", isWide: true }).journey.chapter),
   "the journey card names the first chapter from the lore");

/* --- the rank stories are quiz material too, once unlocked --- */
const bank1 = store.questionBank(1), bank26 = store.questionBank(26);
ok(bank26.length > bank1.length, "the question pool grows as ranks unlock");
ok(store.rankPool(1).length === 1 && store.rankPool(data.MAX_LEVEL).length === data.LADDER.length,
   "only ranks she has reached are askable — locked chapters stay a mystery");
ok(store.rankPool(26).every(r => r.name.startsWith("Rank: ") && r.skill), "rank topics have their own key space and carry what the rank teaches");
ok(bank26.filter(([, k]) => k === "story" || k === "fact").length === store.rankPool(26).length * 2, "each unlocked rank is asked two ways");
const sq = svm.sessionQuizFor("monday");
ok(sq && sq.opts.some(o => o.ok), "the Coach's Quiz deals a question with a correct answer");
// Asked of the whole quiz, not of the one question Monday happens to draw: the
// round 16 Nordic Lower question is the same in both apps (hamstrings guard the
// knees) and names no sport, and it is Monday's draw.
const skateQs = data.SESSION_QUIZ.filter(q => /ice|skat|landing|spin|axis/i.test(q.q + q.why)).length;
ok(skateQs * 3 >= data.SESSION_QUIZ.length * 2, "the Coach's Quiz asks about skating (" + skateQs + " of " + data.SESSION_QUIZ.length + ")");
ok(!data.SESSION_QUIZ.some(q => /\bpool\b|\bswim/i.test(q.q + q.why)), "and never about swimming");

/* --- demo links: one hand-written search per move, nothing appended --------
   The builder used to glue a channel name onto every query, and the name it
   used for skate-skill work was not a findable YouTube channel — those drills
   searched a phrase matching nothing and the ranking collapsed. The contract
   is now the swim app's: every move carries its own hand-written search,
   source bias and sport context are typed INTO the phrase, and the builder
   appends nothing. Each phrase below was checked against live results. */
const demoQ = ex => data.videoSearchQuery(ex);
const listing = list => [...new Set(list.map(ex => ex.name + " -> " + demoQ(ex)))].join(" | ");

/* Round 16: the plan's new moves have no hand-checked phrase yet, so they
   build the generic fallback search until one is written and checked against
   live results; every move that HAS a phrase still gets it unmodified. */
const withHowto = allMoves.filter(ex => (data.EXERCISE_HOWTO[ex.name] || {}).search);
const noHowto = allMoves.filter(ex => !(data.EXERCISE_HOWTO[ex.name] || {}).search);
ok(withHowto.length > 0, "moves kept from the old plan keep their hand-written demo search");
noHowto.forEach(ex => ok(/exercise tutorial correct form$/.test(demoQ(ex)),
  "a new move without a phrase gets the generic search: " + ex.name + " -> " + demoQ(ex)));

const modified = withHowto.filter(ex => demoQ(ex) !== data.EXERCISE_HOWTO[ex.name].search);
ok(modified.length === 0, "the builder returns the hand-written phrase unmodified — changed: " + listing(modified));

/* Sport context is a DISAMBIGUATOR, not a decoration, so this is a named list
   rather than a blanket rule over the block: "off ice" alone reads as hockey
   on YouTube, while a move with a precise standard name ("active straight leg
   raise") ranks best on that name and drifts into journal results if a sport
   word is bolted on. Each of these was verified to need one. */
const NAMES_THE_SPORT = ["Axis Micro", "Active Split Slide", "Half-Kneeling Hip Flexor Stretch (hold)",
  "Scap Pull-Up + Dead Hang", "Spin Board Backspin Hold", "Spin Board Layback Hold",
  "Turn-and-Stick Single-Leg Landing", "Rotational Jump w/ Frozen Landing", "Band Arm-Pull-In"];
const generic = NAMES_THE_SPORT.filter(n => !/figure skat|off ice|spinner/i.test(demoQ({ name: n })));
ok(generic.length === 0, "every skating-specific drill names the sport — generic: " + generic.join(" | "));

const axis = demoQ({ name: "Axis Micro", block: "skateskill" });
ok(/figure skat/i.test(axis) && !/port de bras|releve|ballet/i.test(axis),
   "the drill with no YouTube name of its own searches skating, not ballet: " + axis);

ok(!/iSk8 Mom Maja/i.test(JSON.stringify(data.COACH_CHANNELS) + JSON.stringify(data.EXERCISE_HOWTO)),
   "the channel that does not exist is gone from the file");

ok(data.videoSearchUrl({ name: "Bird Dog", block: "main" }).startsWith("https://www.youtube.com/results?search_query="), "the demo link is a YouTube search URL");
ok(data.videoSearchUrl({ name: "No Such Move" }) === "https://www.youtube.com/results?search_query="
   + encodeURIComponent("No Such Move exercise tutorial correct form"),
   "an unknown move still builds the generic fallback search");

/* --- circuits: warm-up then main, main repeats by light (round 16) --- */
localStorage.clear(); store.migrate(); store.saveGate({ unlocked: true, cleanWeeks: [] });
const circuits = engine.assembleCircuits("wednesday", "green");
const blocks = circuits.map(c => c.block);
ok(blocks.join(",") === "warmup,main", "a power day is the warm-up and the main set: " + blocks.join(","));
ok(circuits.find(c => c.block === "main").rounds === 3, "green light = 3 main rounds");
ok(engine.assembleCircuits("wednesday", "red").find(c => c.block === "main").rounds === 1, "red light = 1 main round");
ok(!engine.assembleCircuits("monday", "green").some(c => ["prep", "finisher", "skateskill", "coordination"].includes(c.block)),
   "no prep pair, finisher, skill or coordination block on any light");
ok(!circuits.some(c => c.exercises.some(e => e.gate)), "no move carries a gate (R3 A)");
ok(engine.assembleCircuits("sunday", "recovery").every(c => c.block === "recovery"), "Sunday runs recovery only");
/* No gate: a locked gate record changes nothing about the jumps. */
store.saveGate({ unlocked: false, cleanWeeks: [] });
const lockedMain = engine.assembleCircuits("saturday", "green").find(c => c.block === "main").exercises.map(e => e.name);
store.saveGate({ unlocked: true, cleanWeeks: [] });
const openMain = engine.assembleCircuits("saturday", "green").find(c => c.block === "main").exercises.map(e => e.name);
ok(lockedMain.join("|") === openMain.join("|") && lockedMain.includes("Half-Turn Jumps (180°)"),
   "an old locked gate record swaps nothing: " + lockedMain.join(", "));

/* --- gear moves get setup time --- */
ok(data.needsSetup({ name: "Spin Board Backspin Hold" }) && data.needsSetup({ name: "Band Pass-Through" }) && data.needsSetup({ name: "Pull-Ups" }),
   "a spin board, a band and a bar all need setting up");
ok(!data.needsSetup({ name: "Dead Bug" }), "a floor move does not");

/* --- her history reads back under the same keys ---------------------------
   The storage keys are this app's own and frozen; the core reads them
   through sport.js. A journey written by the earlier draw ledger carries its
   high-water level across. */
localStorage.clear();
localStorage.setItem("skate_sessions_v2", JSON.stringify([{ dayKey: "wednesday", isoDate: "2026-08-20T20:00:00.000Z", completedFully: true, roundsDone: 3, xpEarned: 375, xpVersion: 4, cleanLandings: 3, durationSecs: 1500 }]));
localStorage.setItem("skate_journey_v1", JSON.stringify({ xp: 4600, sessionXp: 4600, prizesWon: [{ label: "Movie night", when: 1700000000000 }], drawsEarned: 9, drawLevel: 18, pendingDraws: 0 }));
store.migrate();
ok(store.loadSessions().length === 1 && store.loadSessions()[0].xpEarned === 375, "sessions logged before the shared core keep the XP they were stamped with");
ok(store.loadJourney().maxLevelSeen === 18, "the earlier ledger's high-water level is carried into the shared one");
ok(store.loadJourney().prizesWon[0].id != null, "legacy prizes gain an id for redeem");
ok(store.SETTINGS_KEY === "skateTrainingSettingsV2" && store.LS_SESSIONS === "skate_sessions_v2" && store.LS_JOURNEY === "skate_journey_v1", "the keys are the ones her device already holds");
localStorage.clear();

/* --- prize pool defaults avoid food / screen-time --- */
const prizeText = data.PRIZE_POOL.map(p => p.label.toLowerCase()).join("|");
ok(!/dinner|dessert|ice ?cream|ipad|screen/.test(prizeText), "no food/screen default prizes");

/* --- traffic-light colour survives to the CTA --- */
ok(data.LIGHT_META.red.btnColor !== data.LIGHT_META.green.btnColor, "red CTA differs from green");
ok(data.LIGHT_META.green.emoji === "🟢", "unified circle light icons");

/* --- readiness scoring + the pain gate (this app's copy, the core's rule) --- */
store.migrate();
const scored = rvm.newReadinessFlow("monday", false);
rvm.answerQuestion(scored, "q_pain", "yes");
["q_sleep", "q_light", "q_ready"].forEach(q => rvm.answerQuestion(scored, q, "yes"));
ok(scored.light === "green", "all-good readiness → green");
const r3 = rvm.newReadinessFlow("monday", false);
rvm.answerQuestion(r3, "q_pain", "no");
ok(r3.step === "bodyArea", "sore answer routes to body check");
rvm.setZoneSev(r3, 4, 3);
ok(!rvm.mayStartFromReadiness(r3), "severity 3 may not start without a grown-up");
let html = rscreen.readinessScreen(rvm.buildReadinessVM(r3, true));
ok(/rGrownupOk/.test(html), "sev3 gate rendered");
ok(/hit the ice/.test(rscreen.readinessScreen(rvm.buildReadinessVM(rvm.newReadinessFlow("monday", false), true))),
   "the check-in opens in this app's words");
rvm.confirmGrownup(r3);
ok(rvm.mayStartFromReadiness(r3), "and may once a grown-up has confirmed");
const r2 = rvm.newReadinessFlow("monday", false);
rvm.answerQuestion(r2, "q_pain", "no");
rvm.setZoneSev(r2, 6, 2);
ok(!/rGrownupOk/.test(rscreen.readinessScreen(rvm.buildReadinessVM(r2, true))), "sev2 does not gate");
ok(/skater body map/.test(rscreen.readinessScreen(rvm.buildReadinessVM(r2, true))), "the body map is a skater's");

/* --- view-models + screens render to strings, in this app's voice --- */
const state = { selectedDay: null, expanded: {}, nav: "today", weather: null, isWide: true, detailEx: null, detailOverlay: false };
ok(typeof tvm.buildTodayVM(state).dayView === "object", "today VM builds");
const sessionHtml = sscreen.sessionScreen(svm.buildSessionVM(state));
ok(typeof sessionHtml === "string" && sessionHtml.length > 500, "session screen renders");
const pv = pvm.buildProgressVM({ progressScope: "4w", logScope: "week" });
ok(Array.isArray(pv.rankStory) && pv.rankStory.length === data.LADDER.length, "the rank rail has a card per rung");
ok(typeof gvm.buildGrownupVM({ gsScope: "week", grownupTab: "overview" }).analytics === "object", "grown-up VM builds");
ok(util.refTime === engine.refTime, "refTime is single-sourced (engine re-exports util's)");


{
const PULL_S = { name: "Pull-Ups", dose: "6 a round, one group or two" };
const CALF_S = { name: "Single-Leg Calf Raise (slow)", dose: "5 each leg · up 3 s, hold 3 s, down" };
const JUMPS_S = { name: "Half-Turn Jumps (180°)", dose: "20 s, full effort" };
/* F5 (owner, 14 Dec 2026): the physio station's round order, day by day —
   the owner's table, written out. Tuesday has no physio station. */
const PHYSIO_DOSE = {"Wall Knee Press (Hip Abduction Hold)": "5 × 10 s each side", "Airplane (Single-Leg Hip Hinge)": "5 × 10 s each leg", "Lateral Band Walk (Band Toe Walk Sideways)": "20 steps (10 each way)"};
const PHYSIO_ORDER = {
  monday    : ["Wall Knee Press (Hip Abduction Hold)", "Airplane (Single-Leg Hip Hinge)", "Lateral Band Walk (Band Toe Walk Sideways)"],
  wednesday : ["Airplane (Single-Leg Hip Hinge)", "Lateral Band Walk (Band Toe Walk Sideways)", "Wall Knee Press (Hip Abduction Hold)"],
  thursday  : ["Lateral Band Walk (Band Toe Walk Sideways)", "Wall Knee Press (Hip Abduction Hold)", "Airplane (Single-Leg Hip Hinge)"],
  friday    : ["Wall Knee Press (Hip Abduction Hold)", "Airplane (Single-Leg Hip Hinge)", "Lateral Band Walk (Band Toe Walk Sideways)"],
  saturday  : ["Airplane (Single-Leg Hip Hinge)", "Lateral Band Walk (Band Toe Walk Sideways)", "Wall Knee Press (Hip Abduction Hold)"]
};
const PHYSIO_S = day => ({ name: PHYSIO_ORDER[day][0], dose: PHYSIO_DOSE[PHYSIO_ORDER[day][0]],
  rounds: PHYSIO_ORDER[day], doses: PHYSIO_ORDER[day].map(n => PHYSIO_DOSE[n]) });
const NORDIC_S = { name: "Nordic Hamstring Lower", dose: "3 slow lowers" };
const WEEK = {
  monday:    { warm: ["skips", "ninety", "balance"], main: [PULL_S, "front", "sideplank", "twist", "hip", PHYSIO_S("monday")] },
  tuesday:   { warm: ["side", "lunge", "landings"],  main: [CALF_S, "front", "sideplank", "twist", "hip", "back"] },
  wednesday: { warm: ["skips", "ninety", "pogo"],    main: [JUMPS_S, PULL_S, "sideplank", "twist", "hip", "back", PHYSIO_S("wednesday")] },
  thursday:  { warm: ["side", "lunge", "landings"],  main: [NORDIC_S, "front", "sideplank", "twist", "back", PHYSIO_S("thursday")] },
  friday:    { warm: ["skips", "ninety", "balance"], main: [CALF_S, "front", "twist", "hip", "back", PHYSIO_S("friday")] },
  saturday:  { warm: ["side", "lunge", "pogo"],      main: [JUMPS_S, PULL_S, "front", "sideplank", "hip", "back", PHYSIO_S("saturday")] }
};
// Sunday: the plan's 31 min with 2 rope rounds; rope runs 3 rounds (Q2), so +6.
const PLAN_MINS = { monday: 24, tuesday: 21.5, wednesday: 24, thursday: 23.5, friday: 25.5, saturday: 24, sunday: 37 };
const SUNDAY = ["Rope Intervals", "Foam Roll Calves", "Foam Roll Quads (or Massage Gun)", "Foam Roll Glutes",
  "Foam Roll Upper Back (arms overhead)", "Massage Gun Touch-Up", "Foam Roll IT Band (Side of the Thigh)", "Standing Quad Stretch",
  "Towel Toe Curl (sitting)", "Hip CARs", "Active Split Slide", "Half-Kneeling Hip Flexor Stretch (hold)"];   // Superman Hold left Sunday (S3, 15 Dec 2026)
const SPORT_STRETCH = "Camel Pose (kneeling backbend)";

/* =====================================================================
   ROUND 16 WEEK CHECK — every day's stations, doses and round variants
   match the plan file's tables (plan-r16, "Warm-up", "Main set per day",
   "Per app", "Sunday recovery"), and the minutes check: the app's own
   estimate is within 2 min of (plan total − 1.5) — the 10 s change makes a
   green day about 1.5 min shorter than the plan's number (Rev 3).
   Read at step 1 (no step set), the step every girl starts on.
   ===================================================================== */
{
  localStorage.clear(); store.migrate();
  const { exAtRound } = await import("../core/plan.js");
  const WARM_DOSE = { skips: "10 m there and back · 30 s", side: "10 m each way · 30 s", ninety: "12 a round (6 each way)",
    lunge: "4 each side", balance: "15 s each leg", landings: "5, hold 2 s", pogo: "10" };
  const CORE_DOSE = { front: "40 s", sideplank: "20 s each side", twist: "20 s each side", hip: "40 s", back: "40 s" };
  ok(data.WARMUP_ROUNDS === 2 && data.STATION_CHANGE === 10, "warm-up runs 2 rounds; the change is 10 s");
  Object.entries(WEEK).forEach(([day, spec]) => {
    const cs = engine.assembleCircuits(day, "green");
    ok(cs.map(c => c.block).join(",") === "warmup,main", day + ": green runs the warm-up and the main set only");
    const warm = cs.find(c => c.block === "warmup"), main = cs.find(c => c.block === "main");
    ok(warm.rounds === 2 && warm.exercises.map(e => e.station).join(",") === spec.warm.join(","),
       day + ": warm-up is " + spec.warm.join(" · ") + " × 2 rounds (" + warm.exercises.map(e => e.station).join(",") + ")");
    warm.exercises.forEach(e => ok(e.dose === WARM_DOSE[e.station], day + ": " + e.station + " dose " + e.dose));
    ok(main.rounds === 3 && main.exercises.length === spec.main.length,
       day + ": main set is " + spec.main.length + " stations × 3 rounds (" + main.exercises.length + "×" + main.rounds + ")");
    spec.main.forEach((want, i) => {
      const ex = main.exercises[i];
      if (typeof want === "string") {
        ok(ex && ex.station === want && ex.dose === CORE_DOSE[want] && ex.change === 10,
           day + ": station " + (i + 1) + " is " + want + ", " + CORE_DOSE[want] + ", 10 s change (" + (ex && ex.station) + ")");
        return;
      }
      ok(ex && ex.name === want.name && ex.dose === want.dose, day + ": station " + (i + 1) + " is " + want.name + " · " + want.dose
         + " (" + (ex && ex.name) + " · " + (ex && ex.dose) + ")");
      if (want.rounds) want.rounds.forEach((n, r) => {
        const v = exAtRound(ex, r + 1);
        ok((v ? v.name : null) === n, day + ": " + want.name + " round " + (r + 1) + " is " + n + " (" + (v && v.name) + ")");
        if (v && want.doses && want.doses[r]) ok(v.dose === want.doses[r], day + ": round " + (r + 1) + " dose " + v.dose);
      });
    });
    const est = engine.estimateSessionSecs(cs) / 60;
    /* − 0.75 (was − 1.5) since 11 Dec 2026 (item 7): the estimate now counts
       about 1 s a move and ½ s a side or set break between the clocks. */
    ok(Math.abs(est - (PLAN_MINS[day] - 0.75)) <= 2,
       day + ": the estimate " + est.toFixed(1) + " min is within 2 of the plan's " + PLAN_MINS[day] + " − 0.75");
  });
  const sun = engine.assembleCircuits("sunday", "recovery");
  ok(sun.length === 1 && sun[0].block === "recovery", "Sunday runs recovery only");
  ok(sun[0].exercises.map(e => e.name).join(" | ") === SUNDAY.join(" | "),
     "Sunday runs the plan's recovery list in order: " + sun[0].exercises.map(e => e.name).join(" | "));
  const sunMin = engine.estimateSessionSecs(sun) / 60;
  ok(Math.abs(sunMin - PLAN_MINS.sunday) <= 2, "Sunday's estimate " + sunMin.toFixed(1) + " min is within 2 of " + PLAN_MINS.sunday);
  // Decision 5 (your note): Hip CARs, not hip circles — 3 each way, each leg,
  // the controlled rotation the app ran before round 16, with its how-to and voice name.
  const cars = sun[0].exercises.find(e => e.name === "Hip CARs");
  // Rev 8: the tip is the plan file's (2026-12-07): the knee draws the circle, trunk and pelvis still.
  ok(cars && /trunk and pelvis still/.test(cars.cue) && cars.dose === "3 each way, each leg" && cars.prescription.reps === 3
     && cars.prescription.sides === 2 && cars.prescription.dirs === 2, "Hip CARs: 3 each way, each leg, trunk and pelvis still");
  ok(data.EXERCISE_HOWTO["Hip CARs"] && data.PRONUNCIATION_MAP["Hip CARs"] === "Hip Cars",
     "Hip CARs: its how-to video and its spoken name apply again");
  // The stretch, Mon–Sat, about 13 min.
  ok(data.MORNING.length === 9 && data.MORNING.map(e => e.name).includes(SPORT_STRETCH),
     "the morning stretch is the plan's nine moves, with this app's sport stretch (" + SPORT_STRETCH + ")");
  const mornMin = engine.estimateSessionSecs(engine.morningCircuits()) / 60;   // both rounds (item S, 13 Dec 2026)
  ok(Math.abs(mornMin - 13) <= 2, "the stretch is about 13 min (" + mornMin.toFixed(1) + ")");
  /* F2 (owner, 14 Dec 2026): Band Shoulder Dislocates is counted — 8 slow
     reps — and the stretch stays within 1 min of 13 min. */
  {
    const band = data.MORNING.find(e => e.name === "Band Shoulder Dislocates");
    ok(band && band.byReps && band.dose === "8 slow reps" && band.prescription.totalReps === 8,
       "Band Shoulder Dislocates is 8 counted reps (" + (band && band.dose) + ")");
    ok(Math.abs(mornMin - 13) <= 1, "the stretch stays within 1 min of 13 min (" + mornMin.toFixed(1) + ")");
  }
  /* F5 (owner, 14 Dec 2026): on a Yellow day (2 rounds) and a Red day (1
     round) the physio station runs the first rounds of that day's order, so a
     Yellow week covers each physio move at least 3 times; Green runs all 3. */
  {
    const physioAt = (day, light) => {
      const main = engine.assembleCircuits(day, light).find(c => c.block === "main");
      const st = main.exercises.find(e => PHYSIO_ORDER[day].includes(e.name));
      return Array.from({ length: main.rounds }, (_, r) => { const v = exAtRound(st, r + 1); return v ? v.name : null; });
    };
    const moves = [...new Set(Object.values(PHYSIO_ORDER).flat())];
    ok(moves.length === 3, "the physio station has three moves");
    const yellow = new Map(moves.map(n => [n, 0]));
    Object.keys(PHYSIO_ORDER).forEach(day => {
      const g = physioAt(day, "green"), y = physioAt(day, "yellow"), r = physioAt(day, "red");
      ok(g.join(" | ") === PHYSIO_ORDER[day].join(" | "), day + ": Green runs the day's three physio moves in order: " + g.join(" | "));
      ok(y.join(" | ") === PHYSIO_ORDER[day].slice(0, 2).join(" | "), day + ": Yellow runs the first two: " + y.join(" | "));
      ok(r.join(" | ") === PHYSIO_ORDER[day].slice(0, 1).join(" | "), day + ": Red runs the first: " + r.join(" | "));
      y.forEach(n => yellow.set(n, yellow.get(n) + 1));
    });
    moves.forEach(n => ok(yellow.get(n) >= 3, "a Yellow week runs " + n + " at least 3 times (" + yellow.get(n) + ")"));
    ok(!engine.assembleCircuits("tuesday", "green").find(c => c.block === "main").exercises
      .some(e => [e].concat(e.byRound || []).some(v => v && moves.includes(v.name))), "Tuesday has no physio station");
  }
  localStorage.clear(); store.migrate();
}
}

/* ROUND 16, REV 8 (2026-12-07): the week takes the names, tips and doses of the
   updated plan file (plan-r16-apps_1.md). A tip's "press" reads "push" (the
   session screen does not use that word); the station's own tip shows on steps 2–5. */
{
  const week = new Map(store.allPlanMoves().map(([, ex]) => [ex.name, ex]));
  const R8_NAMES = ["Lateral Shuffle", "Lateral Bound and Stick", "Lateral Lunge (hands on a box in front)", "Lateral Lunge", "Lateral Lunge with 2-s Pause", "90/90 Hip Switch (hands on the floor)", "90/90 Hip Switch (no hands)", "90/90 Hip Switch (lean forward)", "90/90 Hip Switch to Stand (no hands)", "Drop Landing from a 20 cm Box", "Drop Jump (Drop Landing and Rebound)", "Dead Bug Hold with a Ball Squeeze", "Kneeling Side Plank", "Full Side Plank", "Short-Lever Copenhagen Plank (top knee on a bench)", "Superman Hold (arms by the sides)", "Superman Hold (Y arms)", "Superman Hold (streamline arms)", "Superman Hold (streamline arms, small kicks)", "Single-Leg Calf Raise (slow)", "Nordic Hamstring Lower", "Lateral Band Walk (Band Toe Walk Sideways)", "Front Split (left leg forward)", "Front Split (right leg forward)", "Kneeling Lat Stretch", "Foam Roll Calves", "Foam Roll Quads (or Massage Gun)", "Foam Roll Glutes", "Foam Roll Upper Back (arms overhead)", "Massage Gun Touch-Up", "90/90 Hip Switch (lift the back knee)", "Single-Leg Pallof Press in Landing Position", "Off-Ice Spiral (reaching with a bottle)", "Half-Turn Jumps (180°)", "Wall Knee Press (Hip Abduction Hold)", "Airplane (Single-Leg Hip Hinge)", "Camel Pose (kneeling backbend)", "Foam Roll IT Band (Side of the Thigh)", "Towel Toe Curl (sitting)", "Half-Kneeling Hip Flexor Stretch (hold)"];
  R8_NAMES.forEach(n => ok(week.has(n), "Rev 8: the week runs " + n));
  // Three step-1 tips changed on 9 Dec 2026 (owner's D6 / D7): Dead Bug Hold,
  // Half-Kneeling Pallof Press and Glute Bridge Hold now say HOLD STILL first.
  const R8_TIPS = {"A-March": "Knee to hip height, foot lands under the hip", "90/90 Hip Switch (hands on the floor)": "Sit with both knees bent 90°, one leg in front and one to the side; drop both knees to the other side; tall chest. Switch side to side, 12 in all; one go, or rest 10 s after 6.", "Lateral Lunge (hands on a box in front)": "Box or chair in front for balance; sit back into one side, the other leg straight; heel down, knee over the 2nd toe", "Single-Leg Balance (eyes open)": "Lift the arch, three points of the foot down", "Drop Landing from a 20 cm Box": "Step off (do not jump), land on both feet quietly, hold 2 s", "Dead Bug Hold with a Ball Squeeze": "HOLD STILL: arms and legs do NOT move. On the back, hips and knees at 90°, arms straight up; squeeze the ball between the hands and the knees, hard (7 of 10), for 40 s. Paper under the low back stays flat. Ball drops: rest a breath, then squeeze again.", "Kneeling Side Plank": "On the forearm, elbow under the shoulder, knees bent; lift the hips into a straight line; water bottle on the top hip; stop when it falls", "Half-Kneeling Pallof Press": "PUSH OUT, THEN HOLD STILL: no pushing in and out. Band at chest height to the side; the knee nearest the band is down; push the hands straight out from the chest and hold 20 s; hands stay on the tape line; then face the other way.", "Glute Bridge Hold": "HOLD STILL: hips stay UP, no up and down. On the back, feet hip-width; mini band above the knees stays tight; hips up in a straight line for 40 s. Hips drop: rest a breath, then lift again.", "Superman Hold (arms by the sides)": "Bottles in the hands; small ball between the ankles must not drop", "Pull-Ups": "Overhand grip from a dead hang; chin over the bar, no swing. All 6 in one go, or 3, rest 10 s, then 3. Tap Done at 6.", "Single-Leg Calf Raise (slow)": "On the edge of a step, one hand on the wall, backpack on; heel below the step, up 3 s, hold 3 s at the top, down. Straight to the other leg, or rest up to 10 s between legs.", "Nordic Hamstring Lower": "Kneel, a parent holds the ankles; lower slowly, catch with the hands.", "Lateral Band Walk (Band Toe Walk Sideways)": "Band just above the ankles; toes forward; one hand on the kitchen counter.", "Warm Up: March or Jumping Jacks": "Get warm before stretching.", "Front Split (left leg forward)": "Yoga blocks under the hips; stay at 6–7 out of 10.", "Front Split (right leg forward)": "Yoga blocks under the hips; stay at 6–7 out of 10.", "Middle Split": "Legs straight out to the sides, toes up, hips square; yoga blocks under the hips; stay at 6–7 out of 10.", "Frog Stretch": "Face down, knees wide, shins parallel, ankles in line with the knees; knees on the tape line; rock the hips back.", "Kneeling Lat Stretch": "Hands on a bench holding a bottle; chest sinks down.", "Foam Roll Calves": "Slow, pause on tight spots.", "Foam Roll Quads (or Massage Gun)": "Hip to knee, slow.", "Foam Roll Glutes": "Sit on it, ankle on the knee, lean to that side.", "Foam Roll Upper Back (arms overhead)": "Never the low back or neck.", "Massage Gun Touch-Up": "A parent holds it, lowest speed, big muscles only.", "Standing Quad Stretch": "Knees together, stand tall.", "Half-Turn Jumps (180°)": "Two-foot take-off and landing, arms pull in for the turn; stop at the first loud or caving landing.", "Wall Knee Press (Hip Abduction Hold)": "Stand side-on to the wall on the outside leg; the leg next to the wall is bent, foot lifted behind; push that knee out into the wall; stand tall.", "Airplane (Single-Leg Hip Hinge)": "Stand on one leg, hinge forward until the trunk is level, arms out, thumbs up; hips stay square.", "Camel Pose (kneeling backbend)": "Kneel, hands on the lower back; push the hips forward, lift the chest, head goes back last (layback and spiral line).", "Foam Roll IT Band (Side of the Thigh)": "Or the massage gun; stay on muscle, not bone.", "Towel Toe Curl (sitting)": "Heel stays down; pull the towel with the toes.", "Hip CARs": "Hand on the wall, standing leg stays down; lift the other knee to hip height, open it out, take it behind, bring it back; trunk and pelvis still.", "Half-Kneeling Hip Flexor Stretch (hold)": "Tuck the tail under, stand tall."};
  Object.entries(R8_TIPS).forEach(([n, tip]) => ok(week.get(n) && week.get(n).cue === tip, "Rev 8: " + n + " — tip from the plan file: " + (week.get(n) || {}).cue));
  const R8_DOSES = {"Lateral Band Walk (Band Toe Walk Sideways)": "20 steps (10 each way)", "Towel Toe Curl (sitting)": "3 × 20 s each foot", "Hip CARs": "3 each way, each leg"};
  Object.entries(R8_DOSES).forEach(([n, d]) => ok(week.get(n) && week.get(n).dose === d, "Rev 8: " + n + " — " + d));
  const S = data.STEPS;
  ok(S.side.label === "Lateral moves" && S.ninety.label === "90/90 hip switch" && S.lunge.label === "Lateral lunge"
     && S.balance.label === "Single-leg balance" && S.landings.label === "Drop landing", "Rev 8: station labels from the plan file");
  // Rev 8 had only step 1 carry a tip; since 9 Dec 2026 (owner's D7) a confusing step 2-5 has its own
  // tip and spoken line (core/test/clearsteps.mjs checks the pair).
  ok(Object.values(S).every(d => d.levels.slice(1).every(l => !l.cue || l.reset)), "a step 2-5 with its own tip also has its own spoken line");
  // Your answer 2: toes forward, not on tiptoe.
  const toe = week.get("Lateral Band Walk (Band Toe Walk Sideways)");
  ok(toe && /toes forward/.test(toe.cue) && !/on the toes/.test(toe.cue), "Rev 8: band toe walk — toes forward: " + (toe || {}).cue);
  // Needs-a-look row 3: the calf raise is on a step, so Tue and Fri list a step.
  ok(/edge of a step/.test(week.get("Single-Leg Calf Raise (slow)").cue), "Rev 8: calf raise on the edge of a step");
  ok(["tuesday", "friday"].every(d => data.DAYS[d].equipment.includes("Step")), "Rev 8: Tue and Fri gear lists a step");
  ok(!["monday", "wednesday", "thursday", "saturday"].some(d => data.DAYS[d].equipment.includes("Step")), "Rev 8: only the calf days list a step");
  // Needs-a-look rows 1, 5, 7.
  const tc = week.get("Towel Toe Curl (sitting)");
  ok(tc && tc.cue === "Heel stays down; pull the towel with the toes." && tc.dose === "3 × 20 s each foot"
     && tc.parentWatch === "The heel lifts, or the toes cramp" && tc.redFlag === "Heel down; smaller pulls"
     && tc.transfer === "Strong toes and arches in the boot", "Rev 8: towel toe curl, its own watch-for, fix and transfer");
  ok(S.twist.levels[4].name === "Single-Leg Pallof Press in Landing Position", "Rev 8: Twist step 5 on a single leg");
  ok(/^Two-foot take-off and landing/.test(week.get("Half-Turn Jumps (180°)").cue), "Rev 8: half turn, two feet");
  ok(/never a passive over-split/.test(week.get("Active Split Slide").cue), "Rev 8: split slide tip from the plan file");
  ok(data.EXERCISE_HOWTO["Superman Hold"] && data.EXERCISE_HOWTO["Half-Kneeling Hip Flexor Stretch (hold)"], "Rev 8: renamed Sunday holds keep their how-to");
  ok(data.PRONUNCIATION_MAP["IT Band"] === "I T Band", "Rev 8: the voice spells IT Band");
}

/* REV 9 (2026-12-08): common, YouTube-findable names. The bracket keeps the old
   name for the girl; the YouTube search must not carry it. 11 moves have their
   own search name; a station step passes its search name through (D2). */
{
  const R9_SEARCH = {
    "Kneeling Shin Stretch (Kneeling Ankle Stretch)": "Kneeling Shin Stretch",
    "Streamline Vertical Jump (Streamline Jumps)": "Streamline Vertical Jump",
    "Lateral Band Walk (Band Toe Walk Sideways)": "Lateral Band Walk",
    "Superman Flutter Kicks (streamline arch)": "Superman Flutter Kicks",
    "Off-Ice Spiral (reaching with a bottle)": "Off-Ice Spiral",
    "Off-Ice Spin Positions (band: upright, sit, camel)": "Off-Ice Spin Positions",
    "Half-Kneeling Hip Flexor Stretch (hold)": "Half-Kneeling Hip Flexor Stretch",
    "Sleeper Stretch at Wall (standing)": "Sleeper Stretch at Wall",
    "Lateral Crossover Skip (Crossover Skip)": "Lateral Crossover Skip",
    "Drop Jump (Drop Landing and Rebound)": "Drop Jump",
    "Camel Pose (kneeling backbend)": "Camel Pose",
    // The video check (top-5 YouTube results, 2026-12-08) found the bracket sent
    // "right leg forward" to a split-squat video; both sides search "Front Split".
    "Front Split (left leg forward)": "Front Split",
    "Front Split (right leg forward)": "Front Split"
  };
  const flat = (s) => String(s).toLowerCase().replace(/-/g, " ");
  const r9Week = new Map(store.allPlanMoves().map(([, ex]) => [ex.name, ex]));
  const here = Object.keys(R9_SEARCH).filter(n => r9Week.has(n));
  ok(here.length === 9, "Rev 9: this app runs " + 9 + " of the 13 search-name moves (" + here.length + ")");
  here.forEach(n => {
    const q = data.videoSearchQuery(r9Week.get(n));
    ok(flat(q).startsWith(flat(R9_SEARCH[n])) && !/[()]/.test(q), "Rev 9: " + n + " — YouTube search starts with the common name, no bracket: " + q);
  });
  // A station step keeps its own search name in the runner too, not only in the week list.
  const dropStep = data.STEPS.landings.levels.findIndex(l => l.name === "Drop Jump (Drop Landing and Rebound)") + 1;
  ok(dropStep > 0 && data.stationMove(data.STEPS, "landings", dropStep, {}).searchableName === "Drop Jump",
     "Rev 9: the Drop Jump station step carries its search name");
  // Per day: session length, station keys and doses are the same as before the rename (frozen on main).
  // The seconds were re-frozen on 11 Dec 2026 (item 7: the estimate counts the steps between clocks); the keys and doses are unchanged.
  // Re-frozen on 14 Dec 2026 (F5): Wed, Thu and Sat start the physio station on another of its three moves, so that
  // station's first dose changed and the Yellow and Red minutes moved with the moves they now run; Green is the same to the second.
  // Seconds re-frozen on 17 Dec 2026 (round breaks per block: warm-up 10 s, main 25 s): Mon–Sat green +15 s, yellow +5 s,
  // red −5 s exactly, Sunday the same; the keys and doses are unchanged.
  localStorage.clear(); store.migrate();
  const fs = await import("node:fs");
  const before = JSON.parse(fs.readFileSync(new URL("./rev9-day-baseline.json", import.meta.url), "utf8"));
  for (const d of data.WEEK_ORDER) for (const light of ["green", "yellow", "red"]) {
    const c = engine.assembleCircuits(d, light);
    const now = { secs: engine.estimateSessionSecs(c),
      seq: c.map(ci => ci.block + ":" + (ci.exercises || []).map(e => (e.station || "-") + "|" + (e.dose || "") + "|" + (e.work ?? "") + "|" + (e.repsDetail || "")).join(";")) };
    ok(JSON.stringify(now) === JSON.stringify(before[d][light]), "Rev 9: " + d + " " + light + " — same time (" + now.secs + " s), station keys and doses as before");
  }
}

/* ---- Clear steps (owner's D5 A, D6 A, D7, F2 — 9 Dec 2026) ---------------
   The hold steps search YouTube for the HOLD, a moving step keeps its clock and
   names a rep target, and the warm-up dose names its clock. Voice, round label
   and time-left calls: core/test/clearsteps.mjs. */
{
  const HOLD_SEARCH = {
    "Dead Bug Hold with a Ball Squeeze": "dead bug isometric hold ball squeeze",
    "Glute Bridge Hold": "glute bridge isometric hold",
    "Half-Kneeling Pallof Press": "half kneeling pallof press isometric hold band",
    "Standing Pallof Press": "banded pallof press isometric hold"
  };
  Object.entries(HOLD_SEARCH).forEach(([n, q]) => ok(data.videoSearchQuery({ name: n }) === q, "Clear steps: " + n + " searches for the hold: " + q));
  const S = data.STEPS, sm = (k, i) => data.stationMove(S, k, i, { driver: "time", work: 40, dose: "40 s" });
  /* Reps are set for the effect and the clock fits them (owner, 9 Dec 2026
     evening): Dead Bug reaches 50 s, Hip Thrust 6 a side in 30 s a side,
     Pallof out-then-up 25 s a side. Each moving step can be tuned by her answers. */
  const MOVING = [["front", 2, "50 s · 8 slow reps each side", 50], ["front", 3, "50 s · 8 slow reps each side", 50],
    ["front", 4, "50 s · 8 slow reps each leg", 50], ["hip", 2, "40 s · 8 slow marches each side", 40],
    ["hip", 3, "20 s each side · 6 slow reps", 40], ["hip", 4, "20 s each side · 6 slow reps", 40],
    ["hip", 5, "30 s each side · 6 reps, 2-s hold", 60], ["twist", 3, "25 s each side · 6 slow reps", 50],
    ["sideplank", 3, "20 s each side · 6 slow lifts", 40]];
  MOVING.forEach(([k, i, d, w]) => {
    const m = sm(k, i);
    ok(m.dose === d && m.work === w, "Clear steps: " + m.name + " has a " + w + " s clock and says " + d + " (" + m.dose + ", " + m.work + ")");
    const n = (d.match(/· (\d+)/) || [])[1];
    ok(n && m.cue.startsWith(n + " ") && m.reset.includes(n), "Clear steps: " + m.name + " — tip and voice name the " + n + " reps");
    ok(m.tune && m.tune.start === w, "Clear steps: " + m.name + " — her answers can tune its clock");
    const secs = (m.dose.match(/^(\d+) s/) || [])[1];
    ok(new RegExp("\\b" + secs + " s\\b").test(m.cue), "Clear steps: " + m.name + " — the tip names the same seconds as the clock (" + secs + " s)");
  });
  ["front", "hip", "twist"].forEach(k => ok(/HOLD STILL/.test(sm(k, 1).cue) && /hold still/i.test(sm(k, 1).reset), "Clear steps: " + sm(k, 1).name + " says HOLD STILL"));
  const warm = new Map(store.allPlanMoves().map(([, ex]) => [ex.station || ex.name, ex]));
  ok(warm.get("skips").dose === "10 m there and back · 30 s" && warm.get("side").dose === "10 m each way · 30 s",
     "Clear steps: the warm-up dose names its 30 s clock");
}

console.log(`✓ smoke tests passed (${passed} assertions)`);
