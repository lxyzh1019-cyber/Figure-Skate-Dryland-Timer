# MediaPipe Tasks Vision — pose model for the force-line check

Round 16 PR 3 (Grown-up Zone › Form check › Force-line check). Loaded only by
`core/pose-worker.js`, in a web worker, on a frame a grown-up paused on. No
frame leaves the device. Not in the service-worker shell: the worker caches
these files in their own cache (`<prefix>pose-1.3.0`) the first time they are
fetched, so the check works offline afterwards and a release does not
download them again.

| File | From | Size |
|---|---|---|
| `vision_bundle.mjs` | npm `@mediapipe/tasks-vision` 1.3.0 | 155,808 bytes |
| `wasm/vision_wasm_module_internal.js` | same package | 336,995 bytes |
| `wasm/vision_wasm_module_internal.wasm` | same package | 14,936,553 bytes |
| `pose_landmarker_full.task` | https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task | 9,398,198 bytes |
| `LICENSE`, `NOTICE` | same package (Apache-2.0) | — |

Package: https://registry.npmjs.org/@mediapipe/tasks-vision/-/tasks-vision-1.3.0.tgz
Fetched 2026-12-07. To update: replace the files, change `POSE_CACHE` in
`core/sw-core.js` and `POSE_VERSION` in `core/video.js` to the new version.
