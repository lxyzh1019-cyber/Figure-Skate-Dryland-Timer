/* ============================================================
   POSE WORKER — round 16 PR 3 (V2), the force-line check's model.

   A module worker, started by core/video.js the first time a grown-up taps
   "Find force line". It loads MediaPipe's Pose Landmarker (tasks-vision 1.3.0,
   the full model) from core/vendor/mediapipe/ — the app's own copies, never a
   CDN — and answers one question per message: where are the 33 body points on
   this frame? The frame arrives as an ImageBitmap and is closed after use.
   Nothing is sent anywhere: the only network requests are for the model and
   wasm files, same-origin, and the service worker keeps those in their own
   cache after the first time, so the check works with no network after that.

   Messages in:  { type: "detect", id, bitmap }
   Messages out: { type: "progress", text }
                 { type: "result", id, landmarks: [{ x, y, visibility }] × 33 | null }
                 { type: "error", id, message }

   CPU delegate, image mode, one pose: a single paused frame does not need the
   GPU, and the CPU path is the one every iPad can run in a worker.
   ============================================================ */
import { FilesetResolver, PoseLandmarker } from "./vendor/mediapipe/vision_bundle.mjs";

const BASE = new URL("./vendor/mediapipe/", import.meta.url).href;
const MODEL = BASE + "pose_landmarker_full.task";
let ready = null;

const say = (text) => self.postMessage({ type: "progress", text });

/* Fetch one file with a running count, so the grown-up sees the first-time
   download move rather than a frozen button. */
async function fetchCounted(url, before, total) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("model file missing: " + url.split("/").pop());
  if (!res.body || !res.body.getReader) return { bytes: new Uint8Array(await res.arrayBuffer()), got: before };
  const rd = res.body.getReader(), parts = [];
  let got = before, n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value); got += value.length; n += value.length;
    say("Loading the pose model (first time only): " + (got / 1048576).toFixed(1) + " of " + total + " MB…");
  }
  const bytes = new Uint8Array(n);
  let at = 0;
  for (const p of parts) { bytes.set(p, at); at += p.length; }
  return { bytes, got };
}

function load() {
  if (ready) return ready;
  ready = (async () => {
    say("Loading the pose model…");
    const files = await FilesetResolver.forVisionTasks(BASE + "wasm", true);
    // The wasm (15 MB) and the model (9 MB), counted together: 24 MB.
    const wasm = await fetchCounted(files.wasmBinaryPath, 0, 24);
    const model = await fetchCounted(MODEL, wasm.got, 24);
    say("Starting the pose model…");
    const wasmUrl = URL.createObjectURL(new Blob([wasm.bytes], { type: "application/wasm" }));
    const lm = await PoseLandmarker.createFromOptions({ ...files, wasmBinaryPath: wasmUrl }, {
      baseOptions: { modelAssetBuffer: model.bytes, delegate: "CPU" },
      runningMode: "IMAGE",
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
    URL.revokeObjectURL(wasmUrl);
    say("Pose model ready.");
    return lm;
  })();
  // A failed start is not remembered: the next tap tries again (the network
  // may be back).
  ready.catch(() => { ready = null; });
  return ready;
}

self.onmessage = async (e) => {
  const msg = e.data || {};
  if (msg.type !== "detect") return;
  const { id, bitmap } = msg;
  try {
    const lm = await load();
    const res = lm.detect(bitmap);
    const pose = res && res.landmarks && res.landmarks[0];
    self.postMessage({ type: "result", id, landmarks: pose
      ? pose.map(p => ({ x: p.x, y: p.y, visibility: p.visibility == null ? 1 : p.visibility })) : null });
  } catch (err) {
    self.postMessage({ type: "error", id, message: String((err && err.message) || err) });
  } finally {
    try { bitmap && bitmap.close && bitmap.close(); } catch { /* already closed */ }
  }
};
