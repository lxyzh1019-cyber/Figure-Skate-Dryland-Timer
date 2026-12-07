# Test fixtures

- `pose.jpg` — MediaPipe's own pose test photo (an adult in a yoga lunge), from
  https://storage.googleapis.com/mediapipe-assets/pose.jpg (MediaPipe test data, Apache-2.0).
- `pose_reference.json` — MediaPipe's reference landmarks for that photo, converted from
  https://storage.googleapis.com/mediapipe-assets/pose_landmarks.pbtxt (normalized x, y and visibility of the 33 points).

Used by `core/test/browser/pose-fixture.mjs` (round 16 PR 3). Never add a photo or clip of the athletes here.
