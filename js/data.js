/* ============================================================
   CONTENT MODEL — workout data, overload, and static tables.
   Round 16 (Dec 2026): each training day = Warm-up (2 rounds) → Main set
   (Traffic-Light rounds); a morning stretch card every day (Sunday too since 15 Dec 2026); Sunday = Spa
   (recovery only). See the ROUND 16 HOME PLAN section below.
   Plan content is the Jenn Skating Dryland 2026.2 (v10) plan on the
   Splash-style engine: GO always runs the day's main workout.
   ============================================================ */

/* The mechanism these tables are built with — the X() move factory, the
   structured prescription, overload and the level curve — lives in the shared
   core. This file is content only. */
import { X } from "../core/plan.js";


export const MANTRA = "I am STRONG. I am GRACEFUL. I can SKATE THIS.";

export const PRONUNCIATION_MAP = {
  "Pallof Press": "Pal-off Press",
  "SL-RDL": "Single-Leg Romanian Deadlift",
  "Carioca": "Ka-ree-oh-ka",
  "Copenhagen Plank": "Copen-hah-gen Plank",
  "Hip CARs": "Hip Cars",
  "IT Band": "I T Band",
  "90/90": "ninety ninety"
};

export const ENCOURAGEMENTS_BY_STYLE = {
  classic: [
    "Strong finish.",
    "Good control on that set.",
    "Clean round. Stay steady.",
    "Solid effort.",
    "Discipline is showing. Nice work.",
    "Power and calm. Good combo.",
    "That round looked sharp.",
    "Quality work.",
    "Hold your line.",
    "Keep the form tidy."
  ],
  fun: [
    "Boom. That was awesome!",
    "Level up unlocked!",
    "Big energy. Love it!",
    "You're a beast — keep rolling!",
    "Crushing it. High five!",
    "Whoa, that was clean!",
    "Sparkly form. So good!",
    "You stayed cool under pressure. Nice!",
    "Banger of a round!",
    "That was straight up fire!"
  ],
  encouraging: [
    "You're doing great. Keep going.",
    "Every rep counts. Proud of you.",
    "One round at a time. You've got this.",
    "Breathe — you're strong.",
    "Trust the work. It's adding up.",
    "Steady. Strong. Calm.",
    "You showed up. That matters.",
    "Small wins build big wins.",
    "Your body remembers. Keep teaching it.",
    "Soft knees, strong core. Beautiful."
  ]
};

/* ------------------------------------------------------------
   HOW-TO / VALIDATED COACHING CHANNELS — a reference list, not a
   mechanism. Nothing appends these names. Where a move's best demo
   comes from one of these channels, the name is written INTO that
   move's `search` string by hand, the way the swim app does it.
   ------------------------------------------------------------ */
export const COACH_CHANNELS = {
  skate:    { label: "Figure-skating off-ice", name: "FLEXAFIT by Signe Ronka", url: "https://www.youtube.com/@FLEXAFIT" },
  mobility: { label: "Mobility & warm-up",     name: "Tom Merrick",   url: "https://www.youtube.com/@TomMerrick" },
  speed:    { label: "Speed & coordination",   name: "ALTIS",         url: "https://www.youtube.com/@ALTIS" },
  strength: { label: "Strength & core",        name: "ATHLEAN-X",     url: "https://www.youtube.com/@athleanx" }
};
export const BLOCK_CHANNEL = {
  warmup: "mobility", recovery: "mobility",
  coordination: "speed",
  main: "strength", prep: "strength", finisher: "strength",
  skateskill: "skate"
};
/* Appending a channel name to EVERY query made the results worse, not better.
   The name this file used to append for skate-skill work was not a findable
   YouTube channel, so those eight drills searched a phrase matching nothing
   and the ranking collapsed. Sport context belongs IN the search string
   ("off ice ... figure skating"), never glued on as a channel — and a move
   with a precise standard name ranks best on that name alone. One builder,
   no appending, same as the swim app. */

export const EXERCISE_HOWTO = {
  // Video check 2026-12-09: the plain names found moving dead bugs, bridge reps and press-outs.
  "Dead Bug Hold with a Ball Squeeze": { search: "dead bug isometric hold ball squeeze" },
  "Glute Bridge Hold": { search: "glute bridge isometric hold" },
  "Half-Kneeling Pallof Press": { search: "half kneeling pallof press isometric hold band" },
  "Standing Pallof Press": { search: "banded pallof press isometric hold" },
  // — skate-skill drills —
  "Axis Micro": {
    text: "Stand tall in front of a mirror, crown of the head stacked over the skating foot. Hold your arm carriage and run the 4 self-checks OUT LOUD: Am I stacked? Did I lean right? Was my checkout quiet? Am I holding without gripping?",
    search: "figure skating off ice balance and posture drill"
  },
  "Spin Board Backspin Hold": {
    text: "On the spinner board, set your backspin position: crown up, free leg checked, arms pulled in tight. Hold 10+ rotations. You can't change feet on the board. Dizzy for more than 30–45 seconds → STOP.",
    search: "off ice spinner board backspin position"
  },
  "Spin Board Layback Hold": {
    text: "Start with a clean upright hold on the spinner board. Only then add a small layback line — chest opens up, hips stay pressed forward, crown stays tall. Follow the 10/15/20-second on-ramp.",
    search: "off ice spinner board layback position"
  },
  "Turn-and-Stick Single-Leg Landing": {
    text: "Small jump with a ¼ or ½ turn, land on ONE foot and freeze for 2 full seconds — knee over toe, free leg checked, arms in landing position. If you can't freeze it, make the turn smaller.",
    search: "figure skating off ice single leg jump landing hold"
  },
  "Active Split Slide": {
    text: "Slide slowly toward YOUR end-range split with hips square, using sliders or a smooth floor. Active flexibility only — never a passive over-split, never partner-pressed. Post-session only.",
    search: "active split flexibility drill safe progression figure skating"
  },
  "Active Hamstring Lengthening": {
    text: "Lie on your back, raise one straight leg as high as YOUR muscles can hold it — no hands pulling. Hold 3 seconds, lower with control. The strength holds the flexibility.",
    search: "active straight leg raise hamstring exercise tutorial"
  },
  "Half-Kneeling Hip-Flexor Hold": {
    text: "Half-kneel, tuck the pelvis (posterior tilt), grow tall through the crown. You should feel the front of the kneeling-side hip lengthen — this serves the spiral and layback line.",
    search: "half kneeling hip flexor stretch posterior tilt figure skating"
  },
  // — jumps & landings (the heart of the plan) —
  "Box Jump → Stick": {
    text: "Jump onto a low plyo box with a fast, quiet contact — then FREEZE for 2 seconds. Knees track over toes, chest tall. The freeze IS the exercise: a landing you can't hold doesn't count.",
    search: "box jump stick landing drill youth"
  },
  "Lateral Bound → Stick": {
    text: "Push sideways off one leg, land on the other and FREEZE 2 seconds. Stillness is the training — no continuous bouncing. Land soft, knee over toe.",
    search: "lateral bound stick landing drill"
  },
  "Skater Jump": {
    text: "Bound side to side, single-leg to single-leg, landing soft with a frozen finish each side. Grade each landing 1–5 in your head — wobbly past 2 seconds means shorten the distance.",
    search: "skater jump lateral bound landing technique"
  },
  "Rotational Jump w/ Frozen Landing": {
    text: "Two-foot jump with a ¼ turn, then ½, then full — crown up, free arms checked, freeze the landing 2–3 seconds. Progress the turn only when the landing stays quiet.",
    search: "off ice rotation jump landing hold"
  },
  "Band Arm-Pull-In": {
    text: "Hold a light band out wide, then snap the arms into your rotation position — fast pull, FROZEN finish. This is your air-position speed, trained on the floor.",
    search: "figure skating off ice rotation arm pull in drill"
  },
  "Eccentric Step-Down": {
    text: "Stand on a low step on one leg. Lower the free heel to the floor over a slow 4-count — knee tracking over the toe the whole way. This builds the landing leg.",
    search: "single leg eccentric step down knee control"
  },
  "Low Box Step-Up Drive": {
    text: "Step onto a low box driving through the WHOLE foot, then punch the opposite knee up tall. Control down. Left knee tracks over the toe — no caving.",
    search: "box step up knee drive exercise"
  },
  // — strength & core —
  "SL-RDL": {
    text: "Single-leg Romanian deadlift: hinge from the hip with a flat back, free leg reaching long behind. Right-side quality matters most. Feel the hamstring, not the low back.",
    search: "single leg romanian deadlift bodyweight tutorial"
  },
  "Push-up": {
    text: "Ribs down, body in one line, full range — chest to just above the floor. Use an incline (bench or counter) if the hips sag. Quality beats count.",
    search: "push up progression incline correct form"
  },
  "Suitcase Carry": {
    text: "Carry one weight at your side and walk tall. Don't side-bend — resist the lean. This is your axis, under load.",
    search: "suitcase carry anti lateral core exercise"
  },
  "Pallof Press": {
    text: "Hold a band at your chest, press straight out and hold 2 seconds while the band tries to twist you. Hips square, no rotation. Anti-rotation = quiet checkouts.",
    search: "pallof press anti rotation exercise The Prehab Guys"
  },
  "Glute Bridge": {
    text: "Lie on your back, feet flat, drive the hips up and SQUEEZE at the top 2 seconds — don't arch the low back. The hip is the motor for every jump.",
    search: "glute bridge exercise correct form"
  },
  "Dead Bug": {
    text: "Low back glued to the floor. Extend opposite arm and leg while exhaling slowly. If the back lifts, make the range smaller.",
    search: "dead bug exercise correct form The Prehab Guys"
  },
  "Bird Dog": {
    text: "From all fours, reach opposite arm and leg LONG — length, not lift. Flat back, no low-back arch, no hip rotation.",
    search: "bird dog exercise correct form The Prehab Guys"
  },
  "Superman": {
    text: "Lie face-down, lift arms and legs into a long line — thoracic extension, length not crunch. Hold, breathe, lower.",
    search: "superman exercise back extension correct form"
  },
  "Copenhagen Plank": {
    text: "Side plank with the top foot on a low bench, bottom leg lifted. Adductors actively working — this is edge control, not just hanging. Short holds, switch sides.",
    search: "copenhagen plank adductor exercise progression"
  },
  "Resisted Band March": {
    text: "Band around the hips anchored behind you. March with fast knee drive, trunk tall — don't let the band fold you forward.",
    search: "resisted band march knee drive drill"
  },
  "Pull-Up (heavy)": {
    text: "3 slow 4-second eccentric lowers, then max CLEAN reps. Shoulders depress first, then pull. Never to failure, never kipping — one swing = set over.",
    search: "strict pull up eccentric lower tutorial"
  },
  "Scap Pull-Up + Dead Hang": {
    text: "Hang from the bar, slide the shoulders DOWN away from the ears (no elbow bend), then relax into a dead hang and decompress.",
    search: "scapular pull up dead hang exercise figure skater shoulder"
  },
  // — prep pair —
  "Monster Walk": {
    text: "Mini-band around the ankles or knees, quarter-squat, step sideways keeping tension — knees pushed OUT over the toes. This wakes up the muscles that guard your landing knee.",
    search: "monster walk lateral band walk glute exercise"
  },
  "Side Plank Reach": {
    text: "Side plank, hips stacked and lifted; reach the top arm under and back through. If the hip drops, shorten the reach.",
    search: "side plank reach under exercise tutorial"
  },
  "Band External Rotation": {
    text: "Elbow pinned to your side, rotate the forearm out slowly against the band. Builds shoulder durability for carriage and pull work.",
    search: "band external rotation shoulder exercise The Prehab Guys"
  },
  "Side-Lying ER": {
    text: "Lie on your side, elbow on ribs, rotate a light weight up slowly. Second cuff angle — light and slow beats heavy and fast.",
    search: "side lying external rotation shoulder exercise The Prehab Guys"
  },
  // — warm-up / mobility (biased toward clean mobility demos) —
  "Jump Rope": { search: "jump rope basic bounce technique tutorial" },
  "Band Shoulder Dislocates": { search: "band shoulder dislocates mobility exercise tutorial" },
  "Seated Shoulder Extension Stretch": { search: "seated shoulder extension stretch hands behind tutorial" },
  "Band Pass-Through": { search: "resistance band pass through shoulder mobility drill Tom Merrick" },
  "Cat-Camel": { search: "cat camel spine mobility exercise tutorial" },
  "90/90 Hip Switch": { search: "90 90 hip switch mobility drill Tom Merrick" },
  "Leg Swings": { search: "leg swings dynamic warm up drill tutorial" },
  "Wall Slides": { search: "wall slides shoulder mobility exercise tutorial" },
  "Knee-to-Wall Ankle": { search: "knee to wall ankle mobility drill tutorial" },
  "Half-Kneeling Ankle Rock": { search: "half kneeling ankle dorsiflexion rock mobility drill" },
  "Calf Raise": { search: "calf raise off a step heel drops below how to proper form" },
  "Hip CARs": { search: "hip CARs controlled articular rotations tutorial Tom Merrick" },
  // — coordination / running mechanics —
  "A-March": { search: "A march running drill technique" },
  "A-Skip": { search: "A skip running drill technique" },
  "Carioca": { search: "carioca drill running technique" },
  "Skip for Height": { search: "skip for height power drill technique" },
  "Lateral Shuffle → Stick": { search: "lateral shuffle stop stick agility drill" },
  // — recovery (foam rolling / breathing) —
  "Calves — foam roller": { search: "foam rolling calves technique tutorial" },
  "Quads — roller or gun": { search: "foam rolling quads technique tutorial" },
  "Lats / upper back — roller, arms overhead": { search: "foam rolling lats upper back technique tutorial" },
  "Glutes — foam roller": { search: "foam rolling glutes technique tutorial" },
  "Touch-up — massage gun (parent)": { search: "massage gun technique legs safe use tutorial" }
};
/* Round 16 (Rev 8): the week's new names keep the how-to of the move they renamed. */
for (const [was, now] of [["Calves — foam roller", "Foam Roll Calves"], ["Glutes — foam roller", "Foam Roll Glutes"], ["Touch-up — massage gun (parent)", "Massage Gun Touch-Up"], ["Superman", "Superman Hold"], ["Half-Kneeling Hip-Flexor Hold", "Half-Kneeling Hip Flexor Stretch (hold)"]]) EXERCISE_HOWTO[now] = EXERCISE_HOWTO[was];

/* Best available YouTube search query for an exercise: a hand-picked
   query (biased toward a specific, kid-appropriate demo source) when
   one exists in EXERCISE_HOWTO, else a generic fallback. */
export function videoSearchQuery(ex) {
  if (!ex || !ex.name) return "";
  const howto = EXERCISE_HOWTO[ex.name];
  if (howto && howto.search) return howto.search;
  return (ex.searchableName || ex.name) + " exercise tutorial correct form";
}
export function videoSearchUrl(ex) {
  const q = videoSearchQuery(ex);
  return q ? "https://www.youtube.com/results?search_query=" + encodeURIComponent(q) : "#";
}

/* ONE LIGHT, ONE WHOLE-SESSION DOSE. The light decides which BLOCKS run as
   well as how many main rounds. Warm-up and skate-skill survive every light:
   one prepares the body, the other is technique work at almost no load. The
   same policy as the swim app's, block for block. */
export const LIGHT_SESSION_POLICY = {
  // Round 16 (P5): every light runs the warm-up and the main set; the light
  // only sets the main rounds. Coordination, prep, finisher and skill blocks
  // left the weekday plan.
  green:    { mainRounds: 3, blocks: ["warmup", "main"] },
  yellow:   { mainRounds: 2, blocks: ["warmup", "main"] },
  red:      { mainRounds: 1, blocks: ["warmup", "main"] },
  recovery: { mainRounds: 0, blocks: ["recovery"] }
};

/* Light → number of rounds for the Main block. Derived from the policy above so
   the rounds and the blocks can never drift apart. */
export const LIGHT_ROUNDS = Object.fromEntries(
  Object.entries(LIGHT_SESSION_POLICY).map(([k, v]) => [k, v.mainRounds]));

/* ---- the valgus gate ------------------------------------------------------
   LOCKED means every jump stays at the box jump and its frozen landing;
   UNLOCKED means the bounds, rotational and single-leg jumps are allowed. The
   gate is a CEILING on jump progressions, and the floor is the drill she
   earns her way up from — never the thing held back. */
export const VALGUS_FLOOR = "Box Jump → Stick";
export const VALGUS_PROGRESSIONS = ["Lateral Bound → Stick", "Rotational Jump w/ Frozen Landing", "Skater Jump", "Turn-and-Stick Single-Leg Landing"];

/* ---- structured prescriptions -------------------------------------------
   The runner counts a rep move from `prescription` (sets × reps × sides ×
   directions, tempo, hold), never from the display string. Where a dose is
   written the way a coach says it — "8/side (+2 R)", "3 × 4s ecc + max
   clean" — the structure is given explicitly on the move, beside the
   unchanged dose text; the parser reads the plain ones itself and throws on
   anything it cannot, so a new dose format fails at load rather than quietly
   counting to ten. The Pull-Up's "then max clean" is self-paced after its
   three eccentric singles. */

/* The Independence Ladder (round 16, decision 1A): the main set's seven
   stations as the plan's main-set table names them. A core station's moves
   carry the name as their stationLabel; the power and physio moves are listed
   in TOP7_OF, below the moves. */
export const TOP7 = ["Power", "Front", "Side", "Twist", "Hip", "Back", "Physio"];

/* The one question the coach asks out loud at the end of the skill block. The
   options used to be hardcoded in shared core/ as the swimmer's three — so the
   right answer to THIS question was never on screen and every attempt scored
   wrong, and the coach answered "It's the hips" to a question about landings.
   They live here now, beside the answer; the smoke test enforces that `a` is
   one of `opts`. */
export const MICRO_LOOP = {
  q: "Where does a clean landing freeze?",
  a: "knee over toe",
  opts: ["knee over toe", "knee inside the toe", "flat on the heel"],
  yes: "Yes — knee over toe!",
  no: "It freezes with the knee over the toe."
};
export const BREATH_REHEARSAL =
  "Axis self-check out loud: Am I stacked? Did I lean right? Was my checkout quiet? Did I hold without gripping?";
/* Same rehearsal, written to be heard rather than read. The engine used to
   speak the swimmer's breathing line here; each app now says its own. */
export const BREATH_SAY =
  "Axis self-check. Am I stacked? Did I lean? Was my checkout quiet? Did I hold without gripping?";

/* The two reflection chip sets on the finish screen. These lived in shared
   core/ with swimming words in them — "Point my toes", "Breathe out loud" —
   which this app then offered to a skater. They are skating words now. */
export const REFLECT_WELL = ["Quiet landings", "Strong holds", "Clean edges", "Staying focused"];
export const REFLECT_NEXT = ["Slow down", "Stand taller", "Knee over toe", "Keep core tight"];

/* Coach-handoff + landing-fork notes shown on the skate-skill brief. */
export const COACH_HANDOFF = "Jump TIMING is an ICE skill — hand the coach: on-ice rotation timing, entry edges, and checkout under speed. Land builds the parts (landing leg, air position, spin posture); the ice assembles the timing.";
export const BREATH_DECISION = "Landing = land and FREEZE, knee over toe — never ride out a wobble to save the rep. A landing you can't hold for 2 seconds doesn't count. Coach preference overrides this.";

/* Intent words picked AFTER Round 1 (targets what R1 revealed). */
export const INTENT_WORDS = ["SHARP", "LOCK", "DRIVE", "HOLD", "PULL"];

/* ============================================================
   ROUND 16 HOME PLAN (approved 2026-12-06, built 2026-12-07).
   Each training day = Warm-up (3 moves × 2 rounds) → Main set (one power
   station + 5 core stations × the light's rounds, 40 s work, 10 s change).
   The morning stretch is its own card (MORNING). Sunday = recovery only.
   A station names its five steps in STEPS; a grown-up sets her step, and the
   session runs that step (warm-up round 1 one step lower).
   ============================================================ */
export const WARMUP_ROUNDS = 2;
export const STATION_CHANGE = 10;   // seconds after every main-set station (between rounds: the main round-rest setting, 25 s, since 17 Dec 2026)

/* A day lists a station by key; `base` is the dose, the same at every step. */
const ST = (station, base) => ({ station, base });
/* A station whose move changes per round: the first round's move stands for
   the station, `byRound` holds each round's move (null = none that round). */
const XR = (first, rounds) => X({ ...first, byRound: rounds.map(o => o ? X(o) : null) });

export const STEPS = {
  skips: { label: "Skips", tip: "Knee to hip height, foot under the hip",
    watch: "Knee below the hip, or the foot lands in front of the hip", fix: "Slow down to a march, then skip again",
    transfer: "Quick, light feet for stroking and footwork",
    levels: [{ name: "A-March", cue: "Knee to hip height, foot lands under the hip" }, { name: "A-Skip" }, { name: "B-March" }, { name: "B-Skip" }, { name: "Fast A-Skip and B-Skip" }] },
  side: { label: "Lateral moves", tip: "Chest forward, hips turn",
    watch: "Chest turns sideways or the feet tangle", fix: "Go one step down and slower",
    transfer: "Hip turn for crossovers and footwork",
    levels: [{ name: "Lateral Shuffle" }, { name: "Slow Carioca" }, { name: "Fast Carioca" }, { name: "Lateral Crossover Skip (Crossover Skip)", searchableName: "Lateral Crossover Skip warm up drill" }, { name: "Lateral Bound and Stick" }] },
  ninety: { label: "90/90 hip switch", tip: "Tall chest, knees drop together", area: 7,
    watch: "Hands push off the floor or the chest falls back", fix: "Hands down until the chest stays tall",
    transfer: "Free hips for spirals and spins",
    levels: [{ name: "90/90 Hip Switch (hands on the floor)", cue: "Sit with both knees bent 90°, one leg in front and one to the side; drop both knees to the other side; tall chest" }, { name: "90/90 Hip Switch (no hands)" },
      { name: "90/90 Hip Switch (lean forward)" }, { name: "90/90 Hip Switch (lift the back knee)" },
      { name: "90/90 Hip Switch to Stand (no hands)" }] },
  lunge: { label: "Lateral lunge", tip: "Heel down, knee over the 2nd toe", area: 7,
    watch: "Heel lifts or the knee falls in past the toes", fix: "Smaller step; hold the box again",
    transfer: "Deep, safe knees for edges and landings",
    levels: [{ name: "Lateral Lunge (hands on a box in front)", cue: "Box or chair in front for balance; sit back into one side, the other leg straight; heel down, knee over the 2nd toe" }, { name: "Lateral Lunge" }, { name: "Lateral Lunge with 2-s Pause" },
      { name: "Cossack Squat" }, { name: "Cossack Squat with Twist Reach" }] },
  balance: { label: "Single-leg balance", tip: "Arch lifted", area: 10,
    watch: "The arch drops or the foot rolls in", fix: "Eyes open; go one step down",
    transfer: "A steady skating foot",
    levels: [{ name: "Single-Leg Balance (eyes open)", cue: "Lift the arch, three points of the foot down" }, { name: "Single-Leg Balance (eyes closed)" },
      { name: "Single-Leg Balance (head turns)" }, { name: "Single-Leg Balance on a Cushion" },
      { name: "Single-Leg Balance in Landing Position" }] },
  landings: { label: "Drop landing", tip: "Quiet; hold 2 s", area: 4,
    watch: "Loud landing or the knees cave in", fix: "Lower box; land softer",
    transfer: "Soft, strong jump landings",
    levels: [{ name: "Drop Landing from a 20 cm Box", cue: "Step off (do not jump), land on both feet quietly, hold 2 s" }, { name: "Drop Landing from 30 cm" }, { name: "Single-Leg Drop Landing", cue: "Step off and land on ONE foot, quietly; hold 2 s. Switch legs each rep (5 in all).", reset: "One foot. Land quietly, hold 2 seconds, switch legs each time." },
      { name: "Drop Jump (Drop Landing and Rebound)", cue: "Step off the box, land on both feet and jump straight up AT ONCE; land quietly and HOLD 2 s. 5 jumps.", reset: "Step off, land, jump straight up at once. Land and hold 2 seconds.", searchableName: "Drop Jump" }, { name: "Drop Landing with ¼ Turn" }] },
  pogo: { label: "Pogo hops", tip: "Stiff ankle, quick off the floor", area: 10,
    watch: "Heels touch down or the ankles go soft", fix: "Fewer hops, stiffer ankles",
    transfer: "Springy ankles for take-offs",
    levels: [{ name: "Pogo Hops in Place" }, { name: "Forward Pogo Hops" }, { name: "Pogo Hops with Turns" },
      { name: "Pogo Hops with a ¼ Turn" }, { name: "Single-Leg Pogo Hops", cue: "10 hops: 5 on the LEFT foot, then 5 on the RIGHT. Stiff ankle, quick off the floor.", reset: "Five on the left foot, then five on the right." }] },
  front: { label: "Front", tip: "Paper under the low back; ball must not drop", area: 6,
    watch: "The low back lifts off the paper or the ball drops", fix: "Go one step down; reach slower",
    transfer: "A tight middle in the air",
    levels: [{ name: "Dead Bug Hold with a Ball Squeeze", cue: "HOLD STILL: arms and legs do NOT move. On the back, hips and knees at 90°, arms straight up; squeeze the ball between the hands and the knees, hard (7 of 10), for 40 s. Paper under the low back stays flat. Ball drops: rest a breath, then squeeze again.", reset: "Hold still. Squeeze the ball hard. Arms and legs do not move." }, { name: "Dead Bug Single-Arm Reach", cue: "8 slow reps on the LEFT, then 8 on the RIGHT, in 50 s. On the back, hips and knees at 90°, legs stay still; one arm reaches back overhead, then returns. Paper under the low back stays flat.", reset: "Legs still. One arm reaches back slowly. 8 on the left, then 8 on the right.", watch: "The low back lifts off the paper", tune: { reps: 16, minRep: 2.5 }, base: { work: 50, dose: "50 s · 8 slow reps each side" } },
      { name: "Dead Bug Reach with 0.5 L Bottle", cue: "8 slow reps on the LEFT, then 8 on the RIGHT, in 50 s. 0.5 L bottle in the reaching hand; LEFT arm reaches back overhead as the RIGHT leg reaches out, then both return; move the bottle to the right hand for the other side. Paper under the low back stays flat.", reset: "Opposite arm and leg reach out slowly. 8 on the left, then 8 on the right.", watch: "The low back lifts off the paper", tune: { reps: 16, minRep: 2.5 }, base: { work: 50, dose: "50 s · 8 slow reps each side" } }, { name: "Dead Bug (1 L bottle overhead, legs take turns)", cue: "8 slow reps with each leg, in 50 s. Both hands hold a 1 L bottle overhead and keep it STILL; the legs take turns reaching out and coming back. Paper under the low back stays flat.", reset: "Bottle stays still. Legs take turns reaching out. 8 with each leg.", watch: "The low back lifts off the paper or the bottle moves", tune: { reps: 16, minRep: 2.5 }, base: { work: 50, dose: "50 s · 8 slow reps each leg" } },
      { name: "Hollow Body Hold (ball between the feet, bottle hugged to the chest)" }] },
  sideplank: { label: "Side", tip: "Bottle on the top hip must not fall", area: 6,
    watch: "Hips sag or the bottle falls", fix: "Knees down; shorter hold",
    transfer: "A straight axis in spins and jumps",
    levels: [{ name: "Kneeling Side Plank", cue: "On the forearm, elbow under the shoulder, knees bent; lift the hips into a straight line; water bottle on the top hip; stop when it falls" }, { name: "Full Side Plank" }, { name: "Side Plank with Band (top-leg lift)", cue: "6 slow top-leg lifts on each side (20 s a side). Side plank on the forearm, band above the knees; lift the top leg, lower it; hips stay up. No bottle for this one.", reset: "Hips up. Lift the top leg slowly, 6 times. No bottle.", watch: "Hips sag or the band goes slack", tune: { reps: 12, minRep: 2.5 }, base: { dose: "20 s each side · 6 slow lifts" } },
      { name: "Side Plank (top hand holds a bottle up)", cue: "Side plank on the forearm; top arm straight up holding the bottle; hips stay up in a straight line; 20 s each side.", reset: "Top arm up with the bottle. Hips stay up.", watch: "Hips sag or the top arm drifts" }, { name: "Short-Lever Copenhagen Plank (top knee on a bench)" }] },
  twist: { label: "Twist", tip: "Push out, then HOLD STILL; hands stay on the tape line", area: 6,
    watch: "The hands drift off the tape line", fix: "Step closer to the anchor for less pull",
    transfer: "A quiet upper body in spins",
    levels: [{ name: "Half-Kneeling Pallof Press", cue: "PUSH OUT, THEN HOLD STILL: no pushing in and out. Band at chest height to the side; the knee nearest the band is down; push the hands straight out from the chest and hold 20 s; hands stay on the tape line; then face the other way.", reset: "Push out and hold still. Hands on the tape line." }, { name: "Standing Pallof Press", cue: "PUSH OUT, THEN HOLD STILL for 20 s each side: no pushing in and out. Stand side-on to the band, feet hip-width; hands straight out from the chest on the tape line.", reset: "Push out and hold still. Hands on the tape line." }, { name: "Pallof Press (out then up)", cue: "6 slow reps on each side (25 s a side): push the hands out, raise them overhead, bring them back down and in. Hips and chest keep facing forward.", reset: "Out, up, down, in. Slowly, 6 each side.", tune: { reps: 12, minRep: 2.5 }, base: { work: 50, dose: "25 s each side · 6 slow reps" } },
      { name: "Off-Ice Spin Positions (band: upright, sit, camel)", cue: "Hold each spin position about 6 s: upright, then sit, then camel (20 s a side). Band around the thighs; arms in the spin position; tall over the standing foot. Then the other foot.", reset: "Upright, sit, camel. About six seconds each.", watch: "You lean off the standing foot", searchableName: "Off-Ice Spin Positions" }, { name: "Single-Leg Pallof Press in Landing Position" }] },
  hip: { label: "Hip", tip: "Band above the knees stays tight; then a bottle on the hip", area: 13,
    watch: "The band goes slack (knees fall in) or the hips drop", fix: "Both feet down; shorter hold",
    transfer: "Strong hips for take-offs and landings",
    levels: [{ name: "Glute Bridge Hold", cue: "HOLD STILL: hips stay UP, no up and down. On the back, feet hip-width; mini band above the knees stays tight; hips up in a straight line for 40 s. Hips drop: rest a breath, then lift again.", reset: "Hold still. Hips up and stay up. Knees push out on the band." }, { name: "Glute Bridge March", cue: "8 slow marches with the LEFT knee, then 8 with the RIGHT, in 40 s. Hips up and level; lift one foot a little, put it down; band above the knees stays tight.", reset: "Hips up. 8 marches with the left knee, then 8 with the right.", tune: { reps: 16, minRep: 2.5 }, base: { dose: "40 s · 8 slow marches each side" } },
      { name: "Single-Leg Glute Bridge", cue: "6 slow reps on each leg (20 s a side). One foot on the floor, the other leg straight; hips up, then down; hips stay level.", reset: "One leg. Hips up and down slowly, 6 times.", watch: "The hips drop or tilt to one side", tune: { reps: 12, minRep: 2.5 }, base: { eachSide: true, dose: "20 s each side · 6 slow reps" } },
      { name: "Single-Leg Bridge (feet on a step)", cue: "6 slow reps on each leg (20 s a side). Heel of the working foot on a step, the other leg up; hips up, then down; hips stay level.", reset: "Foot on the step. Hips up and down slowly, 6 times.", watch: "The hips drop or tilt to one side", tune: { reps: 12, minRep: 2.5 }, base: { eachSide: true, dose: "20 s each side · 6 slow reps" } },
      { name: "Single-Leg Hip Thrust (shoulders on the couch, 2-s hold)", cue: "6 reps on each leg (30 s a side): hips up, HOLD 2 s at the top, then down. Shoulders on the couch, one foot on the floor, the other leg up; hips stay level.", reset: "Hips up, hold two seconds, down. 6 each side.", watch: "The hips drop or tilt to one side", tune: { reps: 12, minRep: 4 }, base: { eachSide: true, work: 60, dose: "30 s each side · 6 reps, 2-s hold" } }] },
  back: { label: "Back", tip: "Small ball between the ankles must not drop", area: 11,
    watch: "The ball drops or the neck cranks up", fix: "Arms by the sides; smaller lift",
    transfer: "A long back for spirals and laybacks",
    levels: [{ name: "Superman Hold (arms by the sides)", cue: "Bottles in the hands; small ball between the ankles must not drop" }, { name: "Superman Hold (Y arms)" }, { name: "Superman Hold (streamline arms)" },
      { name: "Superman Hold (streamline arms, small kicks)", cue: "No ball for this one: on the tummy, arms in streamline, chest and legs a little off the floor; small quick kicks for 40 s.", reset: "Arms in streamline, small quick kicks. No ball.", watch: "The legs drop to the floor or the neck cranks up" }, { name: "Off-Ice Spiral (reaching with a bottle)", cue: "Spiral on one leg: free leg high behind, chest up, reach the bottle forward. Switch legs halfway, when the clock shows 0:20. No ball for this one.", reset: "Free leg high, chest up. Switch legs halfway, at 20 on the clock.", watch: "The chest drops or the standing knee locks", searchableName: "Off-Ice Spiral" }] }
};

/* ROUND 16 PR 3 — the force-line check (Grown-up Zone › Form check).
   The moves the owner's prototype films for Jenn, as this week's plan names
   them, in the prototype's order, each with its "Freeze on" tip. A station
   move is shown at her current step. core/video.js adds "Other clip". */
export const FORCE_MOVES = [
  { key: "landings", label: "Drop landing", station: "landings", freeze: "the deepest point of the landing" },
  { key: "halfturn", label: "Half-Turn Jumps (180°)", move: "Half-Turn Jumps (180°)", freeze: "the deepest point after landing" },
  { key: "lunge", label: "Lateral lunge", station: "lunge", freeze: "the deepest point of the lunge" },
  { key: "balance", label: "Single-leg balance", station: "balance", freeze: "a steady frame; read the standing leg" },
  { key: "airplane", label: "Airplane (Single-Leg Hip Hinge)", move: "Airplane (Single-Leg Hip Hinge)", freeze: "the lowest point; read the standing leg" },
  { key: "pogo", label: "Pogo hops", station: "pogo", freeze: "a ground contact" }
];

/* ---- warm-up (3 moves × 2 rounds; dose the same at every step) ---- */
const W = {
  skips:    ST("skips",    { block: "warmup", driver: "time", work: 30, dose: "10 m there and back · 30 s" }),
  side:     ST("side",     { block: "warmup", driver: "time", work: 30, dose: "10 m each way · 30 s" }),
  // P-B (owner, 16 Dec 2026): one count of 12, side to side.
  ninety:   ST("ninety",   { block: "warmup", driver: "reps", prescription: { reps: 12 }, dose: "12 a round (6 each way)",
    roundDose: "12 a round (6 each way)", roundTip: "Switch side to side, 12 in all; one go, or rest 10 s after 6." }),
  lunge:    ST("lunge",    { block: "warmup", driver: "reps", prescription: { reps: 4, sides: 2 }, dose: "4 each side" }),
  balance:  ST("balance",  { block: "warmup", driver: "time", work: 30, eachSide: true, dose: "15 s each leg" }),
  landings: ST("landings", { block: "warmup", driver: "reps", prescription: { reps: 5, holdSeconds: 2 }, dose: "5, hold 2 s" }),
  pogo:     ST("pogo",     { block: "warmup", driver: "reps", prescription: { reps: 10, secondsPerRep: 1 }, dose: "10" })
};

/* ---- main set: core stations, 40 s work, 10 s change ---- */
const core = (key, extra = {}) => ST(key, { block: "main", driver: "time", work: 40, dose: "40 s", change: STATION_CHANGE, ...extra });
const C = {
  front: core("front"),
  side: core("sideplank", { eachSide: true, dose: "20 s each side" }),
  twist: core("twist", { eachSide: true, dose: "20 s each side" }),
  hip: core("hip"),
  back: core("back")
};

/* ---- power stations (counted; a reminder clock of the station's length) ---- */
const PULL = X({ name: "Pull-Ups", block: "main", driver: "reps", leadInSeconds: 5, setup: true,
  /* P-B (owner, 16 Dec 2026): 6 a round, in one group or two, her choice;
     one count of 6, the Done wait covers a rest in the middle. */
  prescription: { reps: 6 }, remindSecs: 40, change: STATION_CHANGE,
  dose: "6 a round, one group or two", roundDose: "6 a round, one group or two",
  roundTip: "All 6 in one go, or 3, rest 10 s, then 3. Tap Done at 6.",
  cue: "Overhand grip from a dead hang; chin over the bar, no swing.",
  parentWatch: "Kicking, swinging or half reps", fix: "Count clean reps only; rest 10 s if needed, then finish the round",
  transfer: "Strong arms and back for lifts and jump arms" });
const CALF = X({ name: "Single-Leg Calf Raise (slow)", block: "main", driver: "reps",
  prescription: { reps: 5, sides: 2, sideWord: "leg", tempo: [3, 3, 1] }, tempoWords: ["Up", "Hold", "Down"],
  remindSecs: 70, change: STATION_CHANGE,
  // P-B (owner, 16 Dec 2026): the round's number in the lists; the pause before the other leg is hers, up to 10 s.
  roundDose: "10 a round (5 each leg)", sideRest: 10,
  roundTip: "Straight to the other leg, or rest up to 10 s between legs.", dose: "5 each leg · up 3 s, hold 3 s, down", area: 15,
  cue: "On the edge of a step, one hand on the wall, backpack on; heel below the step, up 3 s, hold 3 s at the top, down.",
  parentWatch: "The heel drops fast or the ankle rolls out", fix: "Hand on the wall; lighter backpack",
  transfer: "Strong ankles for take-offs and landings" });
const NORDIC = X({ name: "Nordic Hamstring Lower", block: "main", driver: "reps",
  prescription: { reps: 3, tempo: [5, 0, 3] }, tempoWords: ["Lower", "Hold", "Back up"],
  remindSecs: 40, change: STATION_CHANGE, dose: "3 slow lowers", area: 14,
  cue: "Kneel, a parent holds the ankles; lower slowly, catch with the hands.",
  parentWatch: "The hips bend before the lower", fix: "Shorter lower; push back up with the hands",
  transfer: "Strong hamstrings guard the knees" });
const JUMPS = X({ name: "Half-Turn Jumps (180°)", block: "main", driver: "time", work: 20, change: 0,
  dose: "20 s, full effort", area: 4,
  cue: "Two-foot take-off and landing, arms pull in for the turn; stop at the first loud or caving landing.",
  parentWatch: "A loud landing or the knees cave in", fix: "Stop the set at the first loud or caving landing",
  transfer: "Jump height and clean landings" });

/* ---- physio station: one full set a round, a different move each round ---- */
const PHYSIO_R1_O = ({ name: "Wall Knee Press (Hip Abduction Hold)", block: "main", driver: "reps",
  prescription: { reps: 5, sides: 2, holdSeconds: 10 }, change: STATION_CHANGE, dose: "5 × 10 s each side", area: 4,
  note: "side to the wall",
  cue: "Stand side-on to the wall on the outside leg; the leg next to the wall is bent, foot lifted behind; push that knee out into the wall; stand tall.",
  parentWatch: "The hips turn or the knee drops in", fix: "Push lighter; stand taller",
  transfer: "Knees that track over the toes on landings" });
const PHYSIO_R2_O = ({ name: "Airplane (Single-Leg Hip Hinge)", block: "main", driver: "reps",
  prescription: { reps: 5, sides: 2, sideWord: "leg", holdSeconds: 10 }, change: STATION_CHANGE, dose: "5 × 10 s each leg", area: 13,
  note: "one-leg hip hinge, arms out",
  cue: "Stand on one leg, hinge forward until the trunk is level, arms out, thumbs up; hips stay square.",
  parentWatch: "The hips tip open or the knee caves in", fix: "Smaller hinge; hand on a wall",
  transfer: "Hip control on the landing leg" });
const PHYSIO_R3_O = ({ name: "Lateral Band Walk (Band Toe Walk Sideways)", searchableName: "Lateral Band Walk", block: "main", driver: "reps", setup: true,
  prescription: { reps: 20, unit: "steps", secondsPerRep: 1.5 }, change: STATION_CHANGE, dose: "20 steps (10 each way)", area: 10,
  note: "band above the ankles",
  cue: "Band just above the ankles; toes forward; one hand on the kitchen counter.",
  parentWatch: "The toes turn out or the band goes slack", fix: "Smaller steps; keep the band tight",
  transfer: "Stable ankles and hips for edges" });
/* The round order turns day by day (owner, 14 Dec 2026, F5), so a Yellow day
   (2 rounds) and a Red day (1 round) do not always drop the same move: every
   move runs at least 3 times in a Yellow week. A Green day runs all three.
   Mon and Fri: 1-2-3 · Wed and Sat: 2-3-1 · Thu: 3-1-2. */
const PHYSIO_A = XR(PHYSIO_R1_O, [PHYSIO_R1_O, PHYSIO_R2_O, PHYSIO_R3_O]);
const PHYSIO_B = XR(PHYSIO_R2_O, [PHYSIO_R2_O, PHYSIO_R3_O, PHYSIO_R1_O]);
const PHYSIO_C = XR(PHYSIO_R3_O, [PHYSIO_R3_O, PHYSIO_R1_O, PHYSIO_R2_O]);
// The Ladder row of each power and physio move (TOP7, above).
export const TOP7_OF = Object.fromEntries([
  ...[PULL, CALF, NORDIC, JUMPS].map(o => [o.name, "Power"]),
  ...[PHYSIO_R1_O, PHYSIO_R2_O, PHYSIO_R3_O].map(o => [o.name, "Physio"])]);

/* ---- the morning stretch (every day; Sunday since 15 Dec 2026, S1): the whole list twice, about 13 min ---- */
/* Two rounds at the SAME total time (owner, 13 Dec 2026, item S): the list
   twice with each hold halved — not twice the time. The warm-up runs in round 1
   only (`rounds: 1`, see exAtRound). Splits are one 45 s hold a round (90 s a
   day), no timed sets. Timed holds: 325 s in round 1, 265 s in round 2, 590 s in
   all; Band Shoulder Dislocates is counted, 8 reps a round (about 30 s). The Today card's stretch minutes are estimated from this list. */
export const MORNING_ROUNDS = 2;
const M = (o) => X({ block: "morning", driver: "time", ...o });
export const MORNING = [
  M({ name: "Warm Up: March or Jumping Jacks", rounds: 1, work: 60, dose: "60 s", parentWatch: "Stopping before 60 s", fix: "Keep moving the full 60 s", transfer: "A warm body stretches further, safely", cue: "Get warm before stretching." }),
  M({ name: "Front Split (left leg forward)", searchableName: "Front Split", work: 45, dose: "45 s", area: 14,
      parentWatch: "Pain past 7 of 10, or bouncing", fix: "Add a block; ease back to 6–7", transfer: "Splits for spirals and split jumps", cue: "Yoga blocks under the hips; stay at 6–7 out of 10." }),
  M({ name: "Front Split (right leg forward)", searchableName: "Front Split", work: 45, dose: "45 s", area: 14,
      parentWatch: "Pain past 7 of 10, or bouncing", fix: "Add a block; ease back to 6–7", transfer: "Splits for spirals and split jumps", cue: "Yoga blocks under the hips; stay at 6–7 out of 10." }),
  M({ name: "Middle Split", work: 45, dose: "45 s", area: 7,
      parentWatch: "Pain past 7 of 10, or bouncing", fix: "Add a block; ease back to 6–7", transfer: "Turned-out hips for spirals and spread eagles", cue: "Legs straight out to the sides, toes up, hips square; yoga blocks under the hips; stay at 6–7 out of 10." }),
  M({ name: "Frog Stretch", work: 35, dose: "35 s", area: 7,
      parentWatch: "Knees off the tape line, or pain past 7", fix: "Knees back on the line; ease to 6–7", transfer: "Turned-out hips for spirals and spread eagles", cue: "Face down, knees wide, shins parallel, ankles in line with the knees; knees on the tape line; rock the hips back." }),
  M({ name: "Camel Pose (kneeling backbend)", searchableName: "Camel Pose", work: 35, dose: "35 s", area: 11,
      parentWatch: "A pinch in the low back, or pain past 7", fix: "Squeeze the glutes; lean back less", transfer: "A back for laybacks and spirals", cue: "Kneel, hands on the lower back; push the hips forward, lift the chest, head goes back last (layback and spiral line)." }),
  M({ name: "Kneeling Lat Stretch", work: 30, dose: "30 s", area: 11,
      parentWatch: "Arms out of one line, or low back sags", fix: "Bottle back in line; chest down less", transfer: "Free shoulders for arms overhead", cue: "Hands on a bench holding a bottle; chest sinks down." }),
  /* Counted, not timed (owner, 14 Dec 2026, F2): 8 slow reps a round at
     3.75 s a rep — the same 30 s a round the clock gave it. */
  M({ name: "Band Shoulder Dislocates", driver: "reps", prescription: { reps: 8, secondsPerRep: 3.75 }, dose: "8 slow reps", area: 5,
      parentWatch: "Elbows bend, or the arms go fast", fix: "Widen the grip; go slower", transfer: "Shoulders that move freely overhead",
      cue: "Wide grip, arms straight, slow; narrow the grip as it gets easier." }),
  M({ name: "Seated Shoulder Extension Stretch", work: 30, dose: "30 s", area: 5,
      parentWatch: "Shoulders shrug up to the ears", fix: "Shoulders down; slide the hips less far", transfer: "An open chest for a tall line",
      cue: "Hands behind, fingers pointing back; slide the hips forward." })
];
export const MORNING_RULES = [
  "No pressing by a parent.",
  "Mornings feel tighter — that is normal.",
  "Take one block away after 2 easy days.",
  "Splits: 45 s a round, 2 rounds (90 s a day)"
];

const DAY = (o) => ({ defaultLight: "green", ...o });
export const DAYS = {
  monday: DAY({
    title: "Pull-Ups + Core", subtitle: "PM · ice day", badge: "MON",
    theme: "Pull-Ups + Core", tag: "PULL + CORE",
    mantra: "Crown up. Land and freeze.", iceLoad: "pm",
    timeLo: 24, timeHi: 24,
    equipment: ["Pull-up bar", "Resistance band", "Small ball", "Water bottles", "Mat"],
    prSentinel: "Pull-Ups — clean reps in Round 1",
    blocks: { warmup: [W.skips, W.ninety, W.balance],
      main: [PULL, C.front, C.side, C.twist, C.hip, PHYSIO_A] }
  }),
  tuesday: DAY({
    title: "Calf Raise + Core", subtitle: "PM · ice day", badge: "TUE",
    theme: "Calf Raise + Core", tag: "CALF + CORE",
    mantra: "Quiet spins. Strong shoulders.", iceLoad: "pm",
    timeLo: 21.5, timeHi: 21.5,
    equipment: ["Backpack", "Step", "Resistance band", "Small ball", "Water bottles", "Mat"],
    prSentinel: "Single-Leg Calf Raise (slow) — clean reps each leg",
    blocks: { warmup: [W.side, W.lunge, W.landings],
      main: [CALF, C.front, C.side, C.twist, C.hip, C.back] }
  }),
  wednesday: DAY({
    title: "Jumps + Pull-Ups + Core", subtitle: "AM · NO ice", badge: "WED",
    theme: "Jumps + Pull-Ups + Core", tag: "POWER + CORE",
    mantra: "I am SHARP. I am STRONG. I can SKATE THIS.", iceLoad: "none",
    timeLo: 24, timeHi: 24,
    equipment: ["Pull-up bar", "Resistance band", "Small ball", "Water bottles", "Mat"],
    prSentinel: "Half-Turn Jumps (180°) — clean landings",
    blocks: { warmup: [W.skips, W.ninety, W.pogo],
      main: [JUMPS, PULL, C.side, C.twist, C.hip, C.back, PHYSIO_B] }
  }),
  thursday: DAY({
    title: "Nordic + Core", subtitle: "PM · ice day", badge: "THU",
    theme: "Nordic + Core", tag: "NORDIC + CORE",
    mantra: "Crown up. Land and freeze.", iceLoad: "pm",
    timeLo: 23.5, timeHi: 23.5,
    equipment: ["Resistance band", "Small ball", "Water bottles", "Mat"],
    prSentinel: "Nordic Hamstring Lower — slow, clean lowers",
    blocks: { warmup: [W.side, W.lunge, W.landings],
      main: [NORDIC, C.front, C.side, C.twist, C.back, PHYSIO_C] }
  }),
  friday: DAY({
    title: "Calf Raise + Core", subtitle: "PM · ice day", badge: "FRI",
    theme: "Calf Raise + Core", tag: "CALF + CORE",
    mantra: "Sweat in training, no tears in competition.", iceLoad: "pm",
    timeLo: 25.5, timeHi: 25.5,
    equipment: ["Backpack", "Step", "Resistance band", "Small ball", "Water bottles", "Mat"],
    prSentinel: "Single-Leg Calf Raise (slow) — clean reps each leg",
    blocks: { warmup: [W.skips, W.ninety, W.balance],
      main: [CALF, C.front, C.twist, C.hip, C.back, PHYSIO_A] }
  }),
  saturday: DAY({
    // Round 16 PR 2 (D3): a grown-up measures the splits after the morning stretch.
    splitCheck: true,
    title: "Jumps + Pull-Ups + Core", subtitle: "AM · NO ice", badge: "SAT",
    theme: "Jumps + Pull-Ups + Core", tag: "POWER + CORE",
    mantra: "I am SHARP. I am STRONG. I can SKATE THIS.", iceLoad: "none",
    timeLo: 24, timeHi: 24,
    equipment: ["Pull-up bar", "Resistance band", "Small ball", "Water bottles", "Mat"],
    prSentinel: "Half-Turn Jumps (180°) — clean landings",
    blocks: { warmup: [W.side, W.lunge, W.pogo],
      main: [JUMPS, PULL, C.front, C.side, C.hip, C.back, PHYSIO_B] }
  }),
  sunday: {
    title: "Rope + Foam Roll — Recovery Only",
    subtitle: "Rope intervals, foam roll, physio stretches, easy holds",
    badge: "SUN", theme: "Recovery", tag: "",
    mantra: "Rest IS training.", iceLoad: "none",
    defaultLight: "recovery", timeLo: 37, timeHi: 37, spa: true,
    equipment: ["Jump rope", "Foam roller", "Massage gun (parent-operated)", "Towel", "Mat"],
    safety: "Roller slow (2–3 cm/sec), pause on tender spots. NEVER roll the low back or neck. Massage gun is PARENT-OPERATED only, lowest speed, big muscles only.",
    recovery: [
      // Round 16 (Q2): 3 rope rounds, each up to 4 min, 2 min rest; she taps Done at 500.
      { block: "recovery", name: "Rope Intervals", parentWatch: "Loud landings or heels touching down", redFlag: "Slower turns; stay on the toes", transfer: "Fitness and springy ankles for a full program", area: 15, work: 720, timedSets: 3, setRest: 120, openEnded: true,
        dose: "500 fast skips, up to 4 min · 3 rounds, 2 min rest",
        cue: "500 skips fast; tap Done when you reach 500.", why: "Rope intervals for the legs and lungs." },
      { block: "recovery", name: "Foam Roll Calves", parentWatch: "Rolling fast, or holding the breath on a sore spot", redFlag: "Slow down; stop on the spot and breathe", transfer: "Fresh calves for jumps", area: 15, dose: "60s/side", cue: "Slow, pause on tight spots.", why: "Rope and landing volume lands here." },
      { block: "recovery", name: "Foam Roll Quads (or Massage Gun)", parentWatch: "Rolling fast, or holding the breath on a sore spot", redFlag: "Slow down; stop on the spot and breathe", transfer: "Fresh legs for landings", area: 8, dose: "60s/side", cue: "Hip to knee, slow.", why: "Jump days." },
      { block: "recovery", name: "Foam Roll Glutes", parentWatch: "Rolling fast, or holding the breath on a sore spot", redFlag: "Slow down; stop on the spot and breathe", transfer: "Loose hips for take-offs", area: 13, dose: "45s/side", cue: "Sit on it, ankle on the knee, lean to that side.", why: "Bridges and landings." },
      { block: "recovery", name: "Foam Roll Upper Back (arms overhead)", parentWatch: "Rolling onto the low back or neck", redFlag: "Stay between the shoulder blades", transfer: "A tall line in spins", area: 11, dose: "60s", cue: "Never the low back or neck.", why: "Pull work." },
      { block: "recovery", name: "Massage Gun Touch-Up", parentWatch: "Gun on the spine or neck, or it hurts", redFlag: "Lowest speed; on the muscle only", transfer: "An easier start to the new week", work: 120, dose: "2 min", cue: "A parent holds it, lowest speed, big muscles only.", why: "Parent only." },
      { block: "recovery", name: "Foam Roll IT Band (Side of the Thigh)", physio: true, parentWatch: "Rolling fast, or onto the knee or hip bone", redFlag: "Slow down; stay on the muscle", transfer: "Loose outer thighs for edges", area: 8, work: 240, eachSide: true, dose: "2 × 1 min each side",
        cue: "Or the massage gun; stay on muscle, not bone.", why: "Physio stretch." }
    ],
    recoveryHolds: [
      X({ name: "Standing Quad Stretch", physio: true, parentWatch: "Knee swings forward or out, or the back arches", fix: "Knees together; hold the wall", transfer: "A loose front of thigh for landings", area: 8, block: "recovery", driver: "reps", prescription: { reps: 3, sides: 2, holdSeconds: 20, sideWord: "leg" }, dose: "3 × 20 s each leg", cue: "Knees together, stand tall." }),
      X({ name: "Towel Toe Curl (sitting)", physio: true, parentWatch: "The heel lifts, or the toes cramp", fix: "Heel down; smaller pulls", transfer: "Strong toes and arches in the boot", area: 15, block: "recovery", driver: "reps", prescription: { reps: 3, sides: 2, holdSeconds: 20, sideWord: "foot" }, dose: "3 × 20 s each foot", cue: "Heel stays down; pull the towel with the toes." }),
      X({ name: "Hip CARs", parentWatch: "The pelvis or trunk moves, or the body tips", fix: "Hand on a wall; smaller circle", transfer: "Free hips for spins and spirals", area: 7, block: "recovery", driver: "reps", prescription: { reps: 3, sides: 2, dirs: 2 }, dose: "3 each way, each leg", cue: "Hand on the wall, standing leg stays down; lift the other knee to hip height, open it out, take it behind, bring it back; trunk and pelvis still." }),
      // 15 Dec 2026 (owner, S3): Superman Hold dropped here — she does it 5 times a week.
      X({ name: "Active Split Slide", parentWatch: "Your pelvis twisting to let you slide further", fix: "Slide less far and keep both hip bones facing the same way", transfer: "Splits for spirals and split jumps", area: 14, block: "recovery", driver: "time", work: 60, eachSide: true, dose: "30 s each side", cue: "Socks on a smooth floor; slide slowly into the front split only as far as she controls, then pull back with the legs; hips square; never a passive over-split.", searchableName: "active split flexibility drill" }),
      X({ name: "Half-Kneeling Hip Flexor Stretch (hold)", parentWatch: "Low back arches or the chest leans", fix: "Tuck the tail under; stand taller", transfer: "Long hips for spirals and a tall line", area: 7, block: "recovery", driver: "time", work: 60, eachSide: true, dose: "30 s each side", cue: "Tuck the tail under, stand tall.", searchableName: "half kneeling hip flexor stretch" })
    ],
    blocks: { warmup: [], main: [] },
    prepMenu: []
  }
};

export const STANDING_RULES = [
  "No-Debt / Stop: a missed day is never doubled. Quality over quantity.",
  "Jump sets end at the first loud or caving landing.",
  "Pull-Ups: full hang to chin over the bar; count clean reps only.",
  "Stretch: no pressing by a parent; she says a number 0–10 and stays at 6–7.",
  "Sunday: never roll the low back or neck; massage gun by a parent only."
];

export const ENGAGEMENT_SYSTEMS = {
  peer: { label: "Peer Challenge vs Parent", desc: "Same timer/drill, parent genuinely tries. Compare after both are done." },
  roleflip: { label: "Role Flip", desc: "Jenn demos one exercise + gives the parent ONE coaching cue before the round." }
};

/* ------------------------------------------------------------
   Day keys — repo uses monday..sunday; the design's week strip
   runs Mon-first with short keys. One mapping, applied everywhere.
   ------------------------------------------------------------ */
export const WEEK_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
export const DAY_SHORT = {
  monday: "Mon", tuesday: "Tue", wednesday: "Wed", thursday: "Thu",
  friday: "Fri", saturday: "Sat", sunday: "Sun"
};
export const DAY_LONG = {
  monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday",
  friday: "Friday", saturday: "Saturday", sunday: "Sunday"
};

export const BLOCK_ORDER = ["warmup", "coordination", "main", "finisher", "skateskill"];
export const BLOCK_LABEL = {
  warmup: "Warm-up", coordination: "Coordination", main: "Main",
  prep: "Prep Pair", finisher: "Finisher", skateskill: "Skate-Skill", recovery: "Recovery",
  morning: "Morning stretch"
};
/* Per-block emoji + token color so the kid always knows which part she's in. */
export const BLOCK_META = {
  warmup:       { emoji: "🔥", color: "var(--coral)",  wash: "var(--coral-wash)",  ink: "var(--coral-ink)" },
  coordination: { emoji: "⚡", color: "var(--sun)",    wash: "var(--sun-wash)",    ink: "var(--sun-ink)" },
  main:         { emoji: "💪", color: "var(--sea)",    wash: "var(--sea-wash)",    ink: "var(--sea-ink)" },
  prep:         { emoji: "🎯", color: "var(--grape)",  wash: "var(--grape-wash)",  ink: "var(--grape-ink)" },
  finisher:     { emoji: "🪝", color: "var(--mint)",   wash: "var(--mint-wash)",   ink: "var(--mint-ink)" },
  skateskill:   { emoji: "⛸️", color: "var(--aqua)",   wash: "var(--aqua-wash)",   ink: "var(--aqua-ink)" },
  recovery:     { emoji: "🧊", color: "var(--grape)",  wash: "var(--grape-wash)",  ink: "var(--grape-ink)" },
  morning:      { emoji: "🌅", color: "var(--sun)",    wash: "var(--sun-wash)",    ink: "var(--sun-ink)" }
};

/* ---- moves that need setting up ------------------------------------------
   A band has to be anchored, a box walked to, a rope untangled, a spin board
   placed. Those moves used to start on the same five-second rest as a floor
   move, so the clock was already running while she was still rigging.
   Recognised two ways: an explicit `setup: true` on a move whose name says
   nothing about its gear, and a name test for everything that announces
   itself. */
export const SETUP_SECONDS = 5;
const SETUP_NAME = /\bband\b|pull-?up|dead hang|jump rope|roller|massage gun|spin board|\bbox\b|slider/i;
export function needsSetup(ex) {
  if (!ex) return false;
  if (ex.setup === true) return true;
  return SETUP_NAME.test(String(ex.name || ""));
}

/* Re-exported from the core so the constant has exactly one definition. */
export { SIDE_SWITCH_BUFFER } from "../core/util.js";

/* ============================================================
   SKATE WITH GRACE DESIGN DATA — journey ranks, lore, prizes, readiness.
   ============================================================ */

export const CHEERS = [
  "Boom — that was awesome! 🌟", "Sparkly form, keep it up! ✨", "Big energy. Love it! 💪",
  "You stayed steady. Nice! ❄️", "Clean round — power and grace! ⛸️"
];

/* Rank ladder — the same 18 rungs at the same levels as the swim app, so that
   "level 12" and "the seventh rank" mean the same amount of work in both
   sisters' timers. The rung LEVELS moved when the level curve became shared:
   the old spacing (1,3,5,8,12,16,21,26,31,36,41,46,50,55,60,65,70,75) was
   drawn for a curve that cost a third as much, and on that curve the top rung
   would now cost 180,760 XP — somewhere in 2029. The names, order and stories
   are untouched.

   The top three (41/46/50) extend the summit past Ice Legend. Reason: at the
   real 6-day training pace (~1,180 XP/week) level 36 arrived only ~13 weeks
   into the program, which put the whole ladder out of reach of the intended
   December horizon. Raising the ceiling — rather than re-pricing levels or
   clawing XP back — is the only lever that lands the summit in December
   WITHOUT moving an already-earned level backwards. */
export const LADDER = [
  { level: 1,  name: "First Glide",    icon: "❄️", habitat: "#F5C2CE" },
  { level: 3,  name: "Snowflake",      icon: "❄️", habitat: "#E8EEF7" },
  { level: 6,  name: "Frost Spinner",  icon: "🌀", habitat: "#C9D8F0" },
  { level: 9,  name: "Edge Dancer",    icon: "⛸️", habitat: "#D9A7B8" },
  { level: 12, name: "Axel Rising",    icon: "🌟", habitat: "#E8B54D" },
  { level: 15, name: "Ice Star",       icon: "⭐", habitat: "#C77A93" },
  { level: 18, name: "Rink Royalty",   icon: "👑", habitat: "#B0486B" },
  { level: 21, name: "Crystal Blade",  icon: "💎", habitat: "#9FD8EA" },
  { level: 24, name: "Aurora Edge",    icon: "🌌", habitat: "#8E7CC3" },
  { level: 26, name: "Ice Legend",     icon: "🏆", habitat: "#F2C14E" },
  { level: 29, name: "Comet Spiral",   icon: "☄️", habitat: "#5B6ABF" },
  { level: 32, name: "Solstice Flame", icon: "🔥", habitat: "#E8703A" },
  { level: 35, name: "Eternal Edge",   icon: "♾️", habitat: "#A8E6DF" },
  { level: 38, name: "Snow Petrel",    icon: "🕊️", habitat: "#DDE7F2" },
  { level: 41, name: "Frost Flower",   icon: "🌸", habitat: "#F2D6E4" },
  { level: 44, name: "Midnight Sun",   icon: "☀️", habitat: "#F4B860" },
  { level: 47, name: "Glacier Heart",  icon: "🏔️", habitat: "#7FB2D9" },
  { level: 50, name: "Winter Sovereign", icon: "👑", habitat: "#C9A227" }
];

/* The final rung — nothing above this level changes rank, so the UI can
   honestly say "you're at the summit" instead of teasing a next rank. */
export const MAX_LEVEL = LADDER[LADDER.length - 1].level;

// Each rank gets a rich story chapter + a skating tie-in + a real ice/winter fact.
// Future ranks stay locked (mystery cards) so there's always something to discover.
export const RANK_LORE = {
  "First Glide":   { chapter: "Chapter 1 · The Frozen Pond", story: "Every champion's story starts with one push. The first glide is wobbly and short — and that's exactly how it's supposed to be. You showed up, you pushed off, and the ice remembered you. Courage comes before skill, always.", skate: "This is your body learning to balance over one blade — the base of everything.", fact: "Ice is slippery because your blade melts a micro-thin layer of water as it glides — you're really skating on water!" },
  "Snowflake":     { chapter: "Chapter 1 · The Frozen Pond", story: "No two snowflakes are the same — and no two skaters are either. You've stopped copying and started finding YOUR way of moving: your rhythm, your carriage, your line. Light, unique, unafraid to fall and float back up.", skate: "Soft knees and light landings — falling quietly is a skill, and you're building it.", fact: "Every snowflake has exactly six sides, but scientists have never found two identical ones." },
  "Frost Spinner": { chapter: "Chapter 2 · The Practice Rink", story: "The world blurs, but you don't. A spinner learns the biggest secret on the ice: the calmer your centre, the faster you can turn. While everything whirls around you, your crown stays tall and your core stays quiet.", skate: "Your spin-board holds become real spins here — centred, stacked, unhurried.", fact: "Elite skaters spin up to 6 times per second — faster than a ceiling fan — and train their brains to ignore the dizziness." },
  "Edge Dancer":   { chapter: "Chapter 2 · The Practice Rink", story: "Now the blade sings. An edge dancer doesn't fight the ice — she leans into it and lets the curve carry her. Inside edge, outside edge, one smooth line into the next. This is where skating stops being steps and starts being dancing.", skate: "Side planks, up to the Short-Lever Copenhagen Plank (top knee on a bench), built this: your edges hold because your middle does.", fact: "A skating blade has TWO edges with a hollow groove between them — every curve you carve uses just one edge at a time." },
  "Axel Rising":   { chapter: "Chapter 3 · The Cold Air", story: "The axel is the only jump that takes off facing FORWARD — a leap of pure bravery into an extra half-turn. Rising means you're not afraid of the hard thing anymore; you take off toward it. Land, freeze, smile, again.", skate: "Every Half-Turn Jump and frozen landing was practice for this exact moment.", fact: "The axel is named after Axel Paulsen, who first landed it in 1882 — on speed-skating blades!" },
  "Ice Star":      { chapter: "Chapter 3 · The Cold Air", story: "A star doesn't shine because someone is watching — it shines because that's what it is. Your practice habits glow now: you check your own axis, grade your own landings, coach your own corrections. The work became part of you.", skate: "The 4 self-checks out loud — stacked, no lean, quiet checkout, no gripping — are YOUR voice now.", fact: "Starlight you see tonight left its star years ago — steady work, like starlight, shows up later and lasts." },
  "Rink Royalty":  { chapter: "Chapter 4 · The Big Ice", story: "The rink is yours now. Royalty isn't about a crown — it's about how you carry yourself when a program gets hard: tall, calm, generous to other skaters, brave on the big ice. Younger skaters watch how you practice. That's the real crown.", skate: "Strength, spins, landings, and grace — the whole week's work, skating as one.", fact: "Olympic rinks are 30×60 metres — big enough that a full program can cover more than a kilometre of skating." },
  "Crystal Blade": { chapter: "Chapter 4 · The Big Ice", story: "A crystal forms under pressure, slowly, layer by layer — and comes out harder and clearer than everything around it. Seasons of practice pressed you into something rare: precision that looks effortless because it isn't.", skate: "Your jump landings freeze crystal-still now — 2 whole seconds, knee over toe, every time.", fact: "Glacier ice looks deep blue because centuries of pressure squeeze out every air bubble — the clearest ice is the oldest." },
  "Aurora Edge":   { chapter: "Chapter 5 · The Midnight Ice", story: "Some nights the sky itself dances. The aurora doesn't perform for anyone — it moves because the energy inside it has to come out. Your skating is like that now: power and artistry in the same breath, impossible to look away from.", skate: "Spirals, laybacks, split lines — flexibility you OWN, held by your own strength.", fact: "The northern lights happen when particles from the sun crash into the sky 100 km up — nature's own light show over the ice." },
  "Ice Legend":    { chapter: "Chapter 5 · The Midnight Ice", story: "Legends aren't born on competition day. They're built on quiet Tuesday drylands, on landings frozen when nobody was watching, on getting up one more time than falling down. You did the work every single day — and now the ice tells your story.", skate: "Everything you built — axis, edges, spins, jumps, grace — all in one skater.", fact: "The oldest ice skates ever found are over 3,000 years old, carved from horse bones — skating is one of humanity's oldest joys." },
  "Comet Spiral":  { chapter: "Chapter 6 · The Long Winter", story: "A comet only gets its tail when it comes close to the fire — the pressure is what makes it visible. You're past the part where anyone is impressed by talent. What people see now is the long, bright trail of every session behind you, and it's the trail that makes the light.", skate: "Spirals held long and calm at full speed, because the engine underneath never runs out.", fact: "Halley's Comet takes about 76 years to come back around — some things are worth waiting years for, and worth the trip." },
  "Solstice Flame":{ chapter: "Chapter 6 · The Long Winter", story: "The solstice is the longest, darkest night of the whole year — and it's exactly when the light starts coming back. This rank belongs to the skater who kept training through the cold months when it was hard to get up, hard to care, hard to keep going. You carried your own flame through the dark part.", skate: "Full programs with power left in the tank at the end — winter conditioning showing up on the ice.", fact: "The winter solstice around Dec 21 is the shortest day of the year, and every single day after it is brighter than the last." },
  "Eternal Edge":  { chapter: "Chapter 7 · The Far Ice", story: "Here is the secret the edge was keeping: it doesn't end. Skaters who get this far stop asking how much further there is to go, because the answer stopped mattering — they'd skate anyway. You're past the part where a ladder is what keeps you going, and the ice ahead is wide open.", skate: "Everything is yours now: axis, edges, spins, jumps, grace. From here you're refining a skater, not building one.", fact: "Antarctic ice sheets hold ice that has been frozen for over 800,000 years — the deepest ice keeps the longest record." },
  "Snow Petrel":   { chapter: "Chapter 8 · Beyond the Rink", story: "A snow petrel is a small white bird that flies straight into blizzards on purpose. It doesn't wait for the weather to be kind — it has learned to read the wind so well that rough air carries it instead of knocking it down. That's you on the days that used to stop you.", skate: "Bad ice, cold rinks, early mornings, tired legs — none of them change how you skate any more.", fact: "Snow petrels nest up to 300 km inland in Antarctica, farther from open water than almost any other bird on Earth." },
  "Frost Flower":  { chapter: "Chapter 8 · Beyond the Rink", story: "Frost flowers grow on brand-new sea ice when the air is far colder than the water — tiny crystal blooms built out of nothing but vapour, in the harshest place there is. They only appear because the conditions are brutal. Your best skating is made of the same stuff: it exists because the hard days happened.", skate: "The delicate parts — carriage, hands, the finish of a spiral — held together by everything underneath.", fact: "Frost flowers bloom on young sea ice in still, bitter cold, each one grown from vapour in a few hours — and gone just as fast." },
  "Midnight Sun":  { chapter: "Chapter 9 · The Endless Season", story: "Far enough north, the sun stops setting. For weeks the light just keeps going, and the day has no edge to it at all. That's what your practice has become — not a thing you start and stop, but something always running quietly underneath everything else.", skate: "Training stopped being an event on the calendar. It's just how you live now.", fact: "North of the Arctic Circle the sun stays above the horizon for weeks — and at the North Pole itself, for six straight months." },
  "Glacier Heart": { chapter: "Chapter 9 · The Endless Season", story: "A glacier looks like it's standing still. It isn't — it is moving, every hour, with more force than anything else on land, carving valleys out of mountains because it simply never stops. Nobody watching sees it happen. Everybody sees what it made.", skate: "Years of quiet work showing up as something people can see from across the rink.", fact: "Glaciers really do flow — some surge more than 20 metres in a single day — and the ice at the bottom can be thousands of years old." },
  "Winter Sovereign": { chapter: "Chapter 9 · The Endless Season", story: "The very top. Not because you beat anyone — because you kept going long after the ladder stopped being the reason. Winter belongs to the skater who was still showing up when it was dark at four in the afternoon and nobody would have noticed if she hadn't. There is nothing above this one. Go skate for the love of it.", skate: "Nothing left to prove on this ladder. Every session from here is yours to spend how you like.", fact: "Figure skating was the FIRST winter sport in the Olympics — it appeared at the 1908 Summer Games in London, sixteen years before the first Winter Olympics existed." }
};
export const RANK_TEASE = {
  "Snowflake": "Something one-of-a-kind is drifting closer…", "Frost Spinner": "A calm centre in a spinning world awaits…",
  "Edge Dancer": "The blade is learning to sing…", "Axel Rising": "A brave forward leap lies ahead…",
  "Ice Star": "A steady glow is starting to shine…", "Rink Royalty": "A crown waits on the big ice…",
  "Crystal Blade": "Something rare is forming under pressure…", "Aurora Edge": "The midnight sky is starting to dance…",
  "Ice Legend": "The legend of the ice awaits at the very top…",
  "Comet Spiral": "Something is burning a long bright trail out past the legend…",
  "Solstice Flame": "A flame that only lights on the year's darkest night…",
  "Eternal Edge": "Past the legend the ice keeps going — nobody has said how far…",
  "Snow Petrel": "Something small and white flies straight into the storm…",
  "Frost Flower": "Something delicate grows where it has no right to…",
  "Midnight Sun": "Somewhere ahead, the light stops going out…",
  "Glacier Heart": "Something enormous is moving, too slowly to see…",
  "Winter Sovereign": "The very summit. No one has told you what's up there yet…"
};

// Level-up prize pool — a grown-up curates this in Settings.
// Default rewards lean on experiences, privileges, and autonomy rather than food
// or screen time — linking a child's training to food ("earn dessert") or iPad
// bargaining is a pattern child-sport psychologists caution against. Grown-ups
// can still add whatever they like in Settings; this is only the starting pool.
export const PRIZE_POOL = [
  { icon: "🎡", label: "Plan a weekend outing" },
  { icon: "✨", label: "Skip one chore" },
  { icon: "⚽", label: "+30 min play time" },
  { icon: "🎬", label: "Family movie pick" },
  { icon: "🛌", label: "Stay up 20 min later" },
  { icon: "🎯", label: "Choose the next family activity" },
  { icon: "⛸️", label: "Pick a fun game at practice" },
  { icon: "🎨", label: "One-on-one time with a grown-up" }
];

/* Rank for a given level — highest ladder entry at or below the level. */

/* ------------------------------------------------------------
   READINESS CHECK (4-Q + body map).
   ------------------------------------------------------------ */
/* ------------------------------------------------------------
   KID COACHING — the watch-out and the fix, in her words.

   The Quiz Deck asks "what should you watch out for?" and "if this feels wrong,
   what's the fix?" and used to answer from `parentWatch` and `redFlag` — notes
   written for a grown-up watching from the side. Two problems came out of that.

   The wrong answers on a card are drawn from OTHER moves' text, and four moves
   here shared the same watch-out word for word: "Left knee caves inward" on Eccentric
   Step-Down, Turn-and-Stick, Box Jump and Low Box Step-Up. Put two of those on
   one card and more than one option is genuinely correct, so a right answer gets
   marked wrong. The fixes had the same problem — "Reduce range." twice, "Reduce
   the turn." twice, "Slow down" twice.

   Every line here names the move's OWN body part and shape, so no two of them
   can be mistaken for each other, and reads as something a coach would say to an
   eleven-year-old rather than about her. `parentWatch` / `redFlag` stay exactly
   as they are for the grown-up's Form Check tab — this is the kid-facing pair.
   ------------------------------------------------------------ */
/* ---- the cue rule ---------------------------------------------------------
   A move can carry a different `cue:` on different days, and that is on
   purpose: the FIRST day she meets it in a week gets the full cue, later days
   get a SHORT REMINDER OF THE SAME CUE -- the same words, fewer of them.

       full   "Crown up, free leg checked, freeze 2-3s."
       short  "Crown up, freeze 2-3s."

   What is NOT allowed is a second cue that says the same thing in DIFFERENT
   words ("resist the rotation" one day, "resist the twist" the next). She has
   to recognise the short form as the long one, and she cannot do that if the
   vocabulary moves. When you shorten a cue, delete words from it -- never
   rewrite them.
   ------------------------------------------------------------ */
export const KID_COACHING = {
  /* Round 16 (Rev 8): the short card form of a long tip from the plan file;
     the session screen shows the full tip. */
  "90/90 Hip Switch (hands on the floor)": { cue: "Drop both knees to the other side; tall chest." },
  /* P-B (16 Dec 2026): the round tip made these tips long; the card keeps a
     short form (the session screen shows the full tip). */
  "90/90 Hip Switch (no hands)": { cue: "Tall chest, knees drop together" },
  "90/90 Hip Switch (lean forward)": { cue: "Tall chest, knees drop together" },
  "90/90 Hip Switch (lift the back knee)": { cue: "Tall chest, knees drop together" },
  "90/90 Hip Switch to Stand (no hands)": { cue: "Tall chest, knees drop together" },
  "Pull-Ups": { cue: "Overhand grip from a dead hang; chin over the bar, no swing." },
  "Dead Bug Hold with a Ball Squeeze": { cue: "Hold still; squeeze the ball hard; no arm or leg moves." },
  "Kneeling Side Plank": { cue: "Hips in a straight line; bottle on the top hip." },
  "Half-Kneeling Pallof Press": { cue: "Push the hands out and hold; hands on the tape line." },
  "Glute Bridge Hold": { cue: "Mini band stays tight; hips up in a straight line." },
  "Lateral Band Walk (Band Toe Walk Sideways)": { cue: "Band just above the ankles; toes forward." },
  "Lateral Lunge (hands on a box in front)": { cue: "Sit back into one side; knee over the 2nd toe." },
  "Single-Leg Calf Raise (slow)": { cue: "Heel below the step; up 3 s, hold 3 s, down." },
  "Superman Hold (arms by the sides)": { cue: "Bottles in the hands; the ball must not drop." },
  "Nordic Hamstring Lower": { cue: "A parent holds the ankles; lower slowly." },
  "Middle Split": { cue: "Legs straight out to the sides; stay at 6–7 out of 10." },
  "Frog Stretch": { cue: "Knees on the tape line; rock the hips back." },
  "Band Shoulder Dislocates": { cue: "Arms straight, slow; narrow the grip as it gets easier." },
  "Seated Shoulder Extension Stretch": { cue: "Fingers point back; slide the hips forward." },
  "Wall Knee Press (Hip Abduction Hold)": { cue: "Push that knee out into the wall; stand tall." },
  "Airplane (Single-Leg Hip Hinge)": { cue: "Hinge until the trunk is level; hips stay square." },
  "Half-Turn Jumps (180°)": { cue: "Two-foot take-off and landing; arms pull in." },
  "Hip CARs": { cue: "Knee up, out, behind, back; trunk and pelvis still." },
  "Camel Pose (kneeling backbend)": { cue: "Push the hips forward, lift the chest, head last." },
  "Eccentric Step-Down": { watch: "Your standing knee drifting inward while you lower",
                           fix: "Step down from a lower box and keep the knee tracking over the toe" },
  "Turn-and-Stick Single-Leg Landing": { watch: "Landing and then hopping, instead of freezing on the spot",
                           fix: "Turn a smaller amount, until you can freeze the landing for two full seconds" },
  "Box Jump → Stick":    { watch: "Landing soft and then shuffling your feet to catch yourself",
                           fix: "Use a lower box and freeze the landing before you step down" },
  "Low Box Step-Up Drive": { watch: "Pushing off the back foot instead of driving from the top leg",
                           fix: "Lower the box and let only the top leg do the work" },
  "SL-RDL":              { watch: "Your back rounding as your chest comes down",
                           fix: "Come down less far and keep your chest flat like a tabletop" },
  "Dead Bug":            { watch: "Your low back peeling up off the floor as you reach out",
                           fix: "Reach a shorter way out, until your low back stays glued down" },
  "Bird Dog":            { watch: "Your low back sagging into an arch as you reach",
                           fix: "Lead the reach from your upper back and reach less far" },
  "Active Split Slide":  { cue: "Slide to your own end-range, hips square.",
                           watch: "Your pelvis twisting to let you slide further",
                           fix: "Slide less far and keep both hip bones facing the same way" },
  "Monster Walk":        { cue: "Band on, knees pushed OUT over the toes.",
                           watch: "Your knees collapsing inward between steps",
                           fix: "Take smaller steps and keep the band tight the whole way" },
  "Side Plank Reach":    { watch: "Your bottom hip sagging down toward the floor",
                           fix: "Push your bottom hip up to the ceiling and reach less far" },
  "Push-up":             { watch: "Your hips sagging so your middle makes a banana shape",
                           fix: "Put your hands on something higher until your body stays in one line" },
  "Suitcase Carry":      { watch: "Your whole trunk tipping toward the weight",
                           fix: "Carry something lighter and walk tall with both shoulders level" },
  "Pallof Press":        { watch: "Your hips turning toward the band as your arms press out",
                           fix: "Widen your feet and keep both hips facing straight ahead" },
  "Glute Bridge":        { watch: "Your low back arching to push your hips higher",
                           fix: "Lift a little lower and finish the last bit with your glutes, not your back" },
  "Band External Rotation": { watch: "Your elbow floating away from your ribs",
                           fix: "Pin your elbow to your ribs and turn slower" },
  "Side-Lying ER":       { watch: "Rushing the turn, or using a weight you have to throw",
                           fix: "Go lighter and take two whole seconds each way" },
  "Skater Jump":         { cue: "Full push, land soft, then freeze.",
                           watch: "Wobbling after the first second instead of holding still",
                           fix: "Jump a shorter distance and hold each landing for a full two seconds" },
  "Rotational Jump w/ Frozen Landing": { watch: "Your free leg flailing out to find balance",
                           fix: "Turn a smaller amount and pull the free leg tight before you land" },
  "Band Arm-Pull-In":    { watch: "Your arms drifting loose at the finish",
                           fix: "Finish with the arms locked tight to your chest and hold it" },
  "Resisted Band March": { watch: "Your trunk leaning back against the band",
                           fix: "Walk taller with your ribs down, and take shorter steps" },
  "Pull-Up (heavy)":     { cue: "Shoulders down first, no kipping.",
                           watch: "Your legs swinging and your shoulders shrugging up",
                           fix: "Hang dead still first, then pull — no swing, no shrug" },
  "Lateral Bound → Stick": { watch: "Bouncing straight into the next bound without stopping",
                           fix: "Land, freeze, count one — then go" },

  /* Moves the grown-up notes never covered, so the deck could never ask about
     them. A watch-out and a fix each is what makes them askable at all. */
  /* Short cue forms for the quiz card only — see movePool in core/store.js. */
  "Active Hamstring Lengthening": { cue: "Hold the leg up with your own muscles, no hands." },
  "A-Skip":              { cue: "Same as A-March, with a skip rhythm." },

  "Copenhagen Plank":    { watch: "Your bottom hip dropping toward the floor",
                           fix: "Bend the top knee onto the bench and keep your body in one line" },
  "Spin Board Backspin Hold": { cue: "Backward one-foot spin, weight over one spot.",
                           watch: "Your weight sliding back toward your heel",
                           fix: "Find the spot just behind the ball of your foot and stay over it" },
  "Spin Board Layback Hold": { cue: "Hold it upright first, then a small layback line.",
                           watch: "Your head dropping back before your upper back opens",
                           fix: "Open from the upper back first and let the head follow last" },
  "Scap Pull-Up + Dead Hang": { watch: "Bending your elbows instead of sliding your shoulders down",
                           fix: "Keep your arms dead straight and move only your shoulder blades" },
  "Calf Raise":          { watch: "Your ankles rolling out toward your little toes",
                           fix: "Press up through your big toe and come down slowly" },
  "Knee-to-Wall Ankle":  { watch: "Your heel lifting as your knee reaches for the wall",
                           fix: "Move closer only while your heel stays stuck to the floor" },
  "Axis Micro":          { cue: "Four axis self-checks, said out loud.",
                           watch: "Your ribs flaring so your middle bends instead of stacking",
                           fix: "Pull your ribs down and stack your head over your hips" },
  "Jump Rope":           { watch: "Loud, flat landings on your whole foot",
                           fix: "Stay on the balls of your feet and make every landing quiet" },
  "Cat-Camel":           { watch: "Moving your whole back at once instead of bit by bit",
                           fix: "Move one part of your spine at a time, slowly" },
  "Band Pass-Through":   { watch: "Your shoulders shrugging up to get the band over",
                           fix: "Widen your hands and keep your shoulders down the whole way round" },
  "Wall Slides":         { watch: "Your low back arching off the wall as your arms go up",
                           fix: "Press your ribs to the wall and go only as high as they stay there" },
  "90/90 Hip Switch":    { watch: "Slumping backwards as your knees swap over",
                           fix: "Sit tall, lean on your hands less, and let your knees lead the switch" },
  "A-March":             { watch: "Your foot landing out in front of your body",
                           fix: "Put your foot down underneath your hip, toe pulled up" },
  "Carioca":             { watch: "Your shoulders turning along with your hips",
                           fix: "Keep your chest facing forward and turn only your hips" },
  "Superman":            { watch: "Your neck craning up and your arms flapping fast",
                           fix: "Lift lower, look at the floor, and hold the shape still" },
  "Half-Kneeling Ankle Rock": { watch: "Your heel lifting as you rock the knee forward",
                           fix: "Rock a shorter way, with the heel pinned to the floor" },
  "Lateral Shuffle → Stick": { watch: "Standing tall between shuffles instead of staying low",
                           fix: "Stay low the whole way and freeze the last step" },
  "Superman Hold (streamline arms, small kicks)": { cue: "Arms in streamline; small quick kicks; no ball." },
  "Side Plank (top hand holds a bottle up)": { cue: "Top arm up with the bottle; hips stay up." },
  "Dead Bug Single-Arm Reach": { cue: "Legs still; one arm reaches back slowly; back flat." },
  "Dead Bug Reach with 0.5 L Bottle": { cue: "Opposite arm and leg reach out slowly; back flat." },
  "Dead Bug (1 L bottle overhead, legs take turns)": { cue: "Bottle stays still; legs take turns; back flat." },
  "Side Plank with Band (top-leg lift)": { cue: "Hips up; lift the top leg slowly." },
  "Standing Pallof Press": { cue: "Push out and hold still; hands on the tape line." },
  "Pallof Press (out then up)": { cue: "Out, up, down, in; chest keeps facing forward." },
  "Glute Bridge March": { cue: "Hips up and level; one knee at a time." },
  "Single-Leg Glute Bridge": { cue: "One leg; hips up and down slowly, level." },
  "Single-Leg Bridge (feet on a step)": { cue: "Heel on the step; hips up and down, level." },
  "Single-Leg Hip Thrust (shoulders on the couch, 2-s hold)": { cue: "Hips up, hold 2 s at the top, then down." },
  "Single-Leg Drop Landing": { cue: "Land quietly on one foot; hold 2 s." },
  "Drop Jump (Drop Landing and Rebound)": { cue: "Land and jump straight up at once." },
  "Single-Leg Pogo Hops": { cue: "Stiff ankle; 5 on each foot." },
  "Off-Ice Spin Positions (band: upright, sit, camel)": { cue: "Upright, sit, camel; tall over the standing foot." },
  "Off-Ice Spiral (reaching with a bottle)": { cue: "Free leg high behind; chest up; reach forward." },
};

/* ------------------------------------------------------------
   TRAINING PRINCIPLES — attitude, efficiency, and why it works.

   Everything else the app asks about is a move or a rank: what a cue is, which
   chapter taught what. Nothing ever asked her about training itself — whether a
   bad-sleep day is worth training, whether ten sloppy reps beat six clean ones,
   or why the same moves keep coming back week after week.

   That last one is the point of this set. Results come from repeating the SAME
   movement, not a similar one. A different exercise that works the same muscles
   builds a different skill, and swapping it in restarts the learning — which is
   the single thing a kid bored of week six most needs to hear, and the single
   thing she is most likely to get wrong on her own.

   Authored, not generated: a principle has no sibling move to borrow a wrong
   answer from. Every wrong option here is something an eleven-year-old actually
   believes, so the card cannot be solved by spotting the silly one.

   `tier: 2` waits until the `after` question is mastered — see questionPrereq
   in core/store.js.
   ------------------------------------------------------------ */
export const TRAINING_QS = [
  { id: "honest", kind: "attitude", tier: 1,
    q: "You slept badly and you feel flat. What does the Body Check want to hear?",
    why: "Honest answers are the only thing Coach can pick a day from. A smaller day done properly still builds you — a big day faked doesn't.",
    opts: [
      { t: "The truth — then train the day Coach gives me", ok: true },
      { t: "That I feel great, so I still get the full session", ok: false },
      { t: "Nothing — skip today and do double tomorrow", ok: false } ] },

  { id: "wrongrep", kind: "attitude", tier: 2, after: "honest",
    q: "You graded a landing wobbly and the app wrote it down. What is that worth?",
    why: "A landing you missed and noticed is worth more than one you got right by luck — it tells you exactly what to fix on the next one.",
    opts: [
      { t: "It tells me which part to fix on the next landing", ok: true },
      { t: "Nothing — wobbly landings don't count", ok: false },
      { t: "It cancels out the landings I froze clean", ok: false } ] },

  { id: "showup", kind: "attitude", tier: 1,
    q: "Which week makes a stronger skater?",
    why: "Four ordinary sessions beat one heroic one. Your body changes from what you do most weeks, not from your best day.",
    opts: [
      { t: "Four ordinary sessions I actually finished", ok: true },
      { t: "One huge session and three days off", ok: false },
      { t: "Whichever week felt hardest", ok: false } ] },

  { id: "clean6", kind: "efficiency", tier: 1,
    q: "Ten sloppy jumps or six frozen landings — which one builds the axel?",
    why: "Your body learns the shape you repeat. Sloppy reps are still practice; they just teach the sloppy shape.",
    opts: [
      { t: "Six frozen landings", ok: true },
      { t: "Ten sloppy jumps — more reps is more work", ok: false },
      { t: "Neither — only ice time builds jumps", ok: false } ] },

  { id: "twowobbly", kind: "efficiency", tier: 2, after: "clean6",
    q: "Your landing goes loud or the knee caves in. Why stop the set instead of pushing through?",
    why: "A loud or caving landing means your landing leg is done. Every jump after it teaches a wobbly landing — the shape you'd take to the ice.",
    opts: [
      { t: "Tired legs would only practise the wobble", ok: true },
      { t: "Pushing through is how you get tougher", ok: false },
      { t: "The app is being careful because I might get bored", ok: false } ] },

  { id: "rest", kind: "efficiency", tier: 2, after: "clean6",
    q: "Why is the rest between rounds part of the workout?",
    why: "Rest is what buys the next round its quality. Skip it and round three teaches your body a tired, messy shape.",
    opts: [
      { t: "It's what lets the next round be as clean as the first", ok: true },
      { t: "It's a break so the session isn't boring", ok: false },
      { t: "It's there to stretch the session out to 30 minutes", ok: false } ] },

  { id: "sameagain", kind: "results", tier: 1,
    q: "Why do the same moves keep coming back every week?",
    why: "A movement only becomes automatic when you repeat THE SAME movement. Variety feels fun; repetition is what actually changes you.",
    opts: [
      { t: "Repeating the same movement is what makes it automatic", ok: true },
      { t: "So the app doesn't have to think up new ones", ok: false },
      { t: "Because they're the easiest ones to set up at home", ok: false } ] },

  { id: "swapit", kind: "results", tier: 2, after: "sameagain",
    q: "A different exercise works the same muscles. Can you swap it in?",
    why: "Your body learns the exact movement you practise, not the muscle group. A similar exercise builds a similar skill — not the same one — and the swap starts the learning over.",
    opts: [
      { t: "No — a similar movement builds a similar skill, not the same one", ok: true },
      { t: "Yes — same muscles means the same result", ok: false },
      { t: "Yes, as long as the new one is harder", ok: false } ] },

  { id: "comeback", kind: "attitude", tier: 1,
    q: "You missed two sessions because you were sick. What happens now?",
    why: "Missed days are gone, not owed. Picking up at the day your body is on today is what gets you back fastest — doubling up just buys a worse week.",
    opts: [
      { t: "Pick up at the day Coach gives me today", ok: true },
      { t: "Add the two I missed on top of this week", ok: false },
      { t: "Start the whole plan again from week one", ok: false } ] },

  { id: "helpask", kind: "attitude", tier: 2, after: "honest",
    q: "Something hurts and you can't tell whether it's the bad kind. What's the rule?",
    why: "Sore that settles in a minute is training. Anything that changes how you move is a grown-up's call, not yours — that's the whole point of the Body Check.",
    opts: [
      { t: "Tell a grown-up before I train it — they decide, not me", ok: true },
      { t: "Train around it and see whether it goes away", ok: false },
      { t: "Stop training altogether until it's completely gone", ok: false } ] },

  { id: "compare", kind: "attitude", tier: 1,
    q: "Someone at your rink is landing a jump you aren't. What should that change about your training?",
    why: "Your plan is built on what your body can do now. Copying someone else's week is how you end up doing their training badly instead of yours well.",
    opts: [
      { t: "Nothing — my plan is built on what my body can do now", ok: true },
      { t: "I should copy whatever they're doing", ok: false },
      { t: "I should push harder than my plan says", ok: false } ] },

  { id: "warmup", kind: "efficiency", tier: 1,
    q: "Why does every session start with the same warm-up?",
    why: "The warm-up isn't filler before the real work — it's what makes the real work worth doing. Cold, your shapes are worse, so you'd be practising worse shapes.",
    opts: [
      { t: "It gets me ready to make good shapes, so the main set counts", ok: true },
      { t: "It uses up time before the hard part starts", ok: false },
      { t: "It's the part that actually makes me stronger", ok: false } ] },

  { id: "halfrange", kind: "efficiency", tier: 2, after: "clean6",
    q: "You can freeze a landing properly 6 times, but the plan says 10. What do you do?",
    why: "Quality sets the number. Four rough landings on the end don't add four reps of training — they add four reps of the wrong shape.",
    opts: [
      { t: "Do the ones I can do properly and say so honestly", ok: true },
      { t: "Do all 10, however they come out", ok: false },
      { t: "Do 6 and tell the app it was 10", ok: false } ] },

  { id: "tempo", kind: "efficiency", tier: 2, after: "clean6",
    q: "Why does Coach count the seconds instead of letting you go at your own speed?",
    why: "The speed IS part of the movement. A slow lower and a fast lower are two different exercises, so rushing it means practising something the plan never asked for.",
    opts: [
      { t: "The speed is part of the exercise — faster is a different exercise", ok: true },
      { t: "So the session always finishes at the same time", ok: false },
      { t: "To make it harder than it really needs to be", ok: false } ] },

  { id: "missweek", kind: "results", tier: 1,
    q: "You skip a whole week. What does that actually cost?",
    why: "A movement fades when you stop repeating it. Missing one rep costs a rep; missing a week costs some of what the weeks before it built.",
    opts: [
      { t: "Some of what the repeating had already built", ok: true },
      { t: "Nothing, as long as I train twice as hard afterwards", ok: false },
      { t: "Only the XP I would have earned that week", ok: false } ] },

  { id: "automatic", kind: "results", tier: 2, after: "sameagain",
    q: "How do you know a movement has actually become automatic?",
    why: "Automatic is about attention, not effort. When the shape holds while you're thinking about something else, it's yours.",
    opts: [
      { t: "I can do it right without thinking about the cue", ok: true },
      { t: "It doesn't feel hard any more", ok: false },
      { t: "I can do more reps than I used to", ok: false } ] },

  { id: "harder", kind: "results", tier: 2, after: "sameagain",
    q: "You want to make a move harder. Which one is still the SAME movement?",
    why: "Same shape, more challenge — that's progress. Change the shape and you haven't made it harder, you've started a different skill.",
    opts: [
      { t: "The same shape, done slower and with more weight", ok: true },
      { t: "A new exercise that works the same muscles", ok: false },
      { t: "The same muscles, but on a machine instead", ok: false } ] },

  { id: "gotboring", kind: "results", tier: 2, after: "sameagain",
    q: "Six weeks of Single-Leg Glute Bridge and it feels easy now. What should change?",
    why: "Same movement, more challenge — slower, longer, heavier. Trading it for a new exercise throws away six weeks of learning and starts a different skill from zero.",
    opts: [
      { t: "Keep the same move and make it harder — slower, longer, more load", ok: true },
      { t: "Swap it for a new exercise so it stays interesting", ok: false },
      { t: "Drop it — easy means I've finished learning it", ok: false } ] }
];

/* The pain question is LAST, and that ordering is load-bearing.

   It used to be first here, and answering "a bit sore" jumps straight to the
   body map — so on a sore morning the other three were never asked and the
   general readiness score was never computed at all. The body map's severity
   then produced the light on its own: a skater sleeping badly, flat and out of
   energy, with one merely tired ankle, was handed a Yellow day. Asking pain
   last costs no extra taps and means both signals always exist, so the light
   can be the more cautious of the two. Nothing reads this list positionally —
   every consumer is by `id`. */
export const READINESS_QS = [
  { id: "q_sleep", text: "How well did you sleep last night?", yesLabel: "😴 Good", noLabel: "🥱 Not great" },
  { id: "q_light", text: "How do your muscles feel from your last skate?", yesLabel: "💪 Fresh", noLabel: "😮‍💨 Tired" },
  { id: "q_ready", text: "What's your energy like right now?", yesLabel: "⚡️ Full", noLabel: "💤 Low" },
  { id: "q_pain",  text: "Any aches or sore spots today?", isPain: true, yesLabel: "😊 All good", noLabel: "😣 A bit sore" }
];

// Anatomically distinct front vs. back regions — only true shared joints
// (head/neck, shoulders, arms, knees) carry one zone number across both views.
export const BODY_ZONES = [
  { n: 1,  label: "Head",         group: "shared" },
  { n: 17, label: "Neck",         group: "shared" },
  { n: 2,  label: "Shoulders",    group: "shared" },
  { n: 3,  label: "Arms",         group: "shared" },
  { n: 4,  label: "Knees",        group: "shared" },
  { n: 5,  label: "Chest / Ribs", group: "front" },
  { n: 6,  label: "Abs / Core",   group: "front" },
  { n: 7,  label: "Hip / Groin",  group: "front" },
  { n: 8,  label: "Quads (Front Thigh)", group: "front" },
  { n: 9,  label: "Shin",         group: "front" },
  { n: 10, label: "Ankle / Foot", group: "front" },
  { n: 11, label: "Upper Back",   group: "back" },
  { n: 12, label: "Lower Back",   group: "back" },
  { n: 13, label: "Glutes",       group: "back" },
  { n: 14, label: "Hamstrings (Back Thigh)", group: "back" },
  { n: 15, label: "Calf",         group: "back" },
  { n: 16, label: "Achilles / Heel", group: "back" }
];

export const SEVERITY_LEVELS = [
  { level: 1, emoji: "🙂", label: "OK",                   color: "var(--mint)",  desc: "Moved normally. Both sides feel similar." },
  { level: 2, emoji: "😐", label: "Tired but controlled", color: "var(--sun)",   desc: "Tired or shaky, but still controlled. Better after 1–2 min rest." },
  { level: 3, emoji: "😟", label: "Changed movement",     color: "var(--coral)", desc: "Limp, lean, twist, shake, or less range. Tell coach or parent." },
  { level: 4, emoji: "🥺", label: "Pain / Stop",          color: "var(--stop)",  desc: "Pain, sharp pain, swelling, numbness, tingling, or affects normal activity. Stop now." }
];

// Unified colored-circle icon set (🟢🟡🔴🟣). The CTA carries the light's OWN
// color — a red-light day shows a warm caution button, not the same yellow as
// a green day — so the safety signal survives all the way to the action.
export const LIGHT_META = {
  green:    { emoji: "🟢", color: "var(--mint)",  titleInk: "var(--mint-ink)",  btnColor: "var(--btn-go-bg)",  btnDeep: "var(--btn-go-edge)",  btnText: "var(--btn-go-text)", btnIcon: "💪", label: "Green Light — Full power!",  btnLabel: "Start training", desc: "You're good to go! Full 3 rounds. Focus on quality." },
  yellow:   { emoji: "🟡", color: "var(--sun)",   titleInk: "var(--sun-ink)",   btnColor: "var(--sun)",   btnDeep: "var(--sun-deep)",   btnText: "var(--sun-ink)", btnIcon: "❄️", label: "Yellow Light — Go easy",     btnLabel: "Start training", desc: "2 rounds max. Listen to your body — clean form over effort." },
  red:      { emoji: "🔴", color: "var(--stop)",  titleInk: "var(--stop-ink)",  btnColor: "var(--coral)", btnDeep: "var(--coral-deep)", btnText: "var(--text-on-coral)", btnIcon: "💙", label: "Red Light — Light day",      btnLabel: "Start easy day",  desc: "1 round only. Something feels off — take it easy today." },
  recovery: { emoji: "🟣", color: "var(--grape)", titleInk: "var(--grape-ink)", btnColor: "var(--btn-grape-bg)", btnDeep: "var(--grape-ink)", btnText: "#fff",           btnIcon: "🧊", label: "Recovery — Rest is training", btnLabel: "Start recovery",  desc: "Rest day. Tell a grown-up, then stretch and hydrate." }
};

export const BODY_RESULTS = {
  1: { emoji: "✅", color: "var(--mint)",  desc: "You are OK. Keep moving with control.",          cta: "Start training",    ctaIcon: "💪", ctaColor: "var(--btn-go-bg)", ctaDeep: "var(--btn-go-edge)", ctaText: "var(--btn-go-text)", action: "continue" },
  2: { emoji: "⏱️", color: "var(--sun)",   desc: "Take 1–2 min rest, then go easy — 2 rounds max, clean form.", cta: "Start easy — yellow light", ctaIcon: "💛", ctaColor: "var(--sun)", ctaDeep: "var(--sun-deep)", ctaText: "var(--sun-ink)", action: "continue", secondary: "retry", secondaryLabel: "Rest 1–2 min, then re-check" },
  3: { emoji: "🗣️", color: "var(--coral)", desc: "Tell your coach or parent first. If they say OK — light day only, 1 easy round.", cta: "Start light day — red light", ctaIcon: "💙", ctaColor: "var(--coral)", ctaDeep: "var(--coral-deep)", ctaText: "var(--text-on-coral)", action: "continue", secondary: "back", secondaryLabel: "Stop — back to Today", needsGrownup: true },
  4: { emoji: "🛑", color: "var(--stop)",  desc: "Stop now. Tell your coach or parent right away.",   cta: "Stop — back to Today",    ctaIcon: "🛑", ctaColor: "var(--btn-stop-bg)", ctaDeep: "var(--btn-stop-edge)", ctaText: "#fff", action: "back" }
};

/* Per-day mascot greeting rotates through the illustration set. */
export const POSES = {
  welcome: "assets/skate/illo-welcome.png",
  greatwork: "assets/skate/illo-great-job.png",
  celebrate: "assets/skate/illo-way-to-go.png",
  keepgoing: "assets/skate/illo-keep-going.png",
  breath: "assets/skate/illo-take-a-breath.png",
  think: "assets/skate/illo-focus.png",
  seeyou: "assets/skate/illo-nice-work.png",
  remember: "assets/skate/illo-you-can-do-it.png"
};

/* Coach's Quiz — the questions the finish screen asks, connecting today's
   land work to the ice. Rotated by core/vm/session.js sessionQuizFor(). */
/* ------------------------------------------------------------
   THE COACH'S QUIZ — one card at the end of every session.

   This bank had six questions and every wrong answer was a joke: "To pose for a
   photo", "Warmer skates", "Louder toe picks". The right answer was always the
   only real coaching sentence, so she could score six out of six knowing
   nothing at all — which is exactly why the quiz stopped meaning anything to
   her. A wrong answer here is now something TRUE of a different move, or
   something a skater her age genuinely believes. You have to know which one
   applies.

   Eighteen of them now, not six, so the end-of-session card stops coming back
   round every few days.

   `tier: 2` questions are application — you felt this, so what do you change —
   and stay closed until the `after` question is mastered. Ids are the XP ledger
   keys ("coach|<id>"), so the original six keep theirs and nothing she has
   already learned gets charged for twice.
   ------------------------------------------------------------ */
export const SESSION_QUIZ = [
  { id: "freeze", tier: 1, q: "Why do we land and FREEZE for 2 seconds on every jump?", why: "A landing you can hold is a landing you own — the freeze teaches your leg the checkout.", opts: [
    { t: "A frozen landing means the landing leg is really in control", ok: true },
    { t: "It gives the next jump time to build up height", ok: false },
    { t: "It stops you getting dizzy between jumps", ok: false } ] },

  { id: "boxjump", tier: 1, q: "Half-Turn Jumps make your legs stronger. Where does that power show up on the ice?", why: "Every jump takeoff is leg power — land power becomes ice height.", opts: [
    { t: "Higher, stronger jump take-offs", ok: true },
    { t: "Longer glides on every stroke", ok: false },
    { t: "A tighter spin once you're already turning", ok: false } ] },

  { id: "clean", tier: 1, q: "Why does Coach say \u201cslow and clean beats fast and sloppy\u201d?", why: "Your body learns the shape you practise — so practise the good one.", opts: [
    { t: "Clean shapes on land become clean landings on the ice", ok: true },
    { t: "Slow reps use up more energy, so they count for more", ok: false },
    { t: "Going slowly is how you avoid getting out of breath", ok: false } ] },

  { id: "core", tier: 1, q: "Why do we brace our core (like a strong tube) during land work?", why: "A braced core keeps your axis stacked, so spins stay centred and landings stay quiet.", opts: [
    { t: "A stiff middle keeps your axis tall for spins and landings", ok: true },
    { t: "It opens the hips so your edges can go deeper", ok: false },
    { t: "It trains you to hold your breath through a long programme", ok: false } ] },

  { id: "balance", tier: 1, q: "Balance moves (like Single-Leg Balance in Landing Position) — what do they build for skating?", why: "A steady knee over the toe is the landing leg every jump comes home to.", opts: [
    { t: "A landing leg that stays steady, knee over toe", ok: true },
    { t: "More height on the takeoff of every jump", ok: false },
    { t: "A faster rotation once you're in the air", ok: false } ] },

  { id: "crown", tier: 1, q: "Why do we keep the crown of the head UP in spins and landings?", why: "A tall crown stacks your axis — lean the head and the whole spin drifts.", opts: [
    { t: "A tall crown keeps your axis stacked so spins stay centred", ok: true },
    { t: "Looking up is what stops you feeling dizzy", ok: false },
    { t: "It keeps your weight back over the heel of the blade", ok: false } ] },

  { id: "nordic", tier: 1, q: "Nordic Hamstring Lower — lower slowly in one straight line. What is that protecting?", why: "Strong hamstrings guard the knees. The slow lower is where they get strong.", opts: [
    { t: "Your knees — strong hamstrings guard them", ok: true },
    { t: "Your ankles, by keeping them stiff", ok: false },
    { t: "Your shoulders, by keeping them pulled down", ok: false } ] },

  { id: "skater", tier: 1, q: "Lateral Bound and Stick — bound sideways and stick the landing. What is it for?", why: "Jumps land sideways, not straight ahead. Sticking a side landing is the skill the ice actually asks for.", opts: [
    { t: "Landing under control when you're travelling sideways", ok: true },
    { t: "Spinning faster once you're already turning", ok: false },
    { t: "Building the height you need for a double", ok: false } ] },

  { id: "pullup", tier: 1, q: "Pull-Ups — full hang, chin over the bar, clean reps only. What does the “clean” part build?", why: "A pull you control is upper body you can hold still in the air. A swing borrows from your legs and teaches your arms nothing.", opts: [
    { t: "An upper body you can hold still and tight in the air", ok: true },
    { t: "Grip strength for holding the boards", ok: false },
    { t: "Bigger arms, so the pull-in is faster", ok: false } ] },

  { id: "spinholds", tier: 1, q: "Off-Ice Spin Positions with the band — upright, sit, camel. What is the band training?", why: "The band tries to turn you. Holding the shape still is the job your upper body does in a spin.", opts: [
    { t: "A quiet upper body that doesn't twist in spins", ok: true },
    { t: "Getting used to being dizzy so it stops bothering you", ok: false },
    { t: "Spinning faster by pulling the arms in harder", ok: false } ] },

  { id: "copenhagen", tier: 1, q: "Short-Lever Copenhagen Plank (top knee on a bench) — it works the inside of the leg. Why does a skater want that?", why: "Every edge pushes sideways. The inside of the leg is what holds the knee over the toe when it does.", opts: [
    { t: "It holds the knee over the toe when you push on an edge", ok: true },
    { t: "It makes the free leg easier to lift behind you", ok: false },
    { t: "It stops your ankles rolling inside the boot", ok: false } ] },

  { id: "airplane", tier: 1, q: "Airplane (single-leg hip hinge) — arms out, hips level. What is it for?", why: "Every landing is on one leg. Level hips there keep the knee over the toe.", opts: [
    { t: "Hip control on the landing leg", ok: true },
    { t: "Longer arms for a wider spin", ok: false },
    { t: "More height on the take-off", ok: false } ] },

  { id: "fixlanding", tier: 2, after: "freeze", q: "Your landings keep travelling instead of stopping. Which land move goes after that?", why: "Fix the checkout where you can hold it still, then take it to the ice.", opts: [
    { t: "Drop Landing — the same landing, held 2 s", ok: true },
    { t: "Half-Turn Jumps — you need a stronger take-off", ok: false },
    { t: "Off-Ice Spin Positions — your axis must be off", ok: false } ] },

  { id: "kneein", tier: 2, after: "balance", q: "Your knee dives inward as you land. What does that mean and what changes?", why: "Knee over toe, every time. A knee that dives in is the landing leg giving up — go lower and slower until it stops.", opts: [
    { t: "The landing leg is losing control — go lower, slower, knee over toe", ok: true },
    { t: "It's normal on a hard landing; keep going", ok: false },
    { t: "You're landing too softly and need more height", ok: false } ] },

  { id: "roundthree", tier: 2, after: "clean", q: "Round three, and your form has gone. What's the right call?", why: "The shape is the point of the round. A round trained sloppy is practice at being sloppy.", opts: [
    { t: "Slow down and hold the shape — a clean round is what counts", ok: true },
    { t: "Push harder, the last round is where the gains are", ok: false },
    { t: "Skip ahead and come back to it at the end", ok: false } ] },

  { id: "spindrift", tier: 2, after: "crown", q: "Your spin travels across the ice instead of staying in one spot. What's the first thing to check?", why: "A head that leans takes the axis with it, and a leaning axis travels. Crown up first, then look at the foot.", opts: [
    { t: "Whether the head is leaning — a tipped axis travels", ok: true },
    { t: "Whether you're pulling the arms in fast enough", ok: false },
    { t: "Whether the entry edge was deep enough", ok: false } ] },

  { id: "bracewhen", tier: 2, after: "core", q: "Why brace your middle BEFORE the hard part, not during it?", why: "A middle braced late has already bent, and the power leaked out through the bend.", opts: [
    { t: "Brace late and it has already bent — the power leaked", ok: true },
    { t: "Bracing after means you get one more breath in first", ok: false },
    { t: "It makes no difference as long as you brace at some point", ok: false } ] },

  { id: "toewalk", tier: 2, after: "balance", q: "Lateral Band Walk (Band Toe Walk Sideways) — your toes keep turning out. What do you change?", why: "Toes forward is the move. Smaller steps keep the band tight and the hips working.", opts: [
    { t: "Smaller steps, and keep the band tight", ok: true },
    { t: "Bigger steps so you finish faster", ok: false },
    { t: "Take the band off so it stops pulling", ok: false } ] }
];
