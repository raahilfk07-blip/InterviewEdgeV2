# Eye tracking (camera-aligned gaze)

## Goal

Score **“eye contact”** as **looking toward the webcam lens**, not at the screen, notes, or off-camera. This matches how HireVue-style recordings are interpreted: recruiters see **where your eyes point in the frame**.

## Approach (implemented)

1. **MediaPipe Face Mesh** via `@tensorflow-models/face-landmarks-detection` (TensorFlow.js runtime, `refineLandmarks: true`).
2. **478 landmarks** including **iris centers** (indices **468** and **473**) and full eyelid contours.
3. **2D iris geometry**: For each eye, normalize the iris center within that eye’s bounding box:
   - **Vertical** \([0,1]\): iris \(y\) between min/max \(y\) of the lid contour.
   - **Horizontal** \([0,1]\): iris \(x\) between min/max \(x\) of the same contour.
4. **“Green” / camera-aligned** when both eyes sit near the **center** of those boxes (not biased down toward the laptop screen), horizontal gaze is symmetric, and **head yaw** (eyes midpoint vs face box) is small.
5. **EMA smoothing** on metrics before thresholding to reduce jitter at ~4–5 Hz sampling.

## Why this beats 68-point face-api heuristics

- Older stacks inferred “forward face” from **eye corner symmetry** and **nose position**, which **does not measure gaze**.
- **Iris position inside the eye opening** is a direct proxy for **where the person is looking** in 2D, which is what matters for “eyes on camera” on a laptop (camera above the display).

## Runtime requirements

- **WebGL** backend preferred (`@tensorflow/tfjs-backend-webgl`); falls back to **CPU** if WebGL fails.
- Models load from **TensorFlow Hub** on first use (network required once); no `public/models` face-api weights.

## Tuning

Thresholds live in `lib/eye-tracking/iris-gaze.ts` (`DEFAULT_GAZE_THRESHOLDS`). Tighten `GAZE_VERTICAL_*` if users still get credit while reading the screen; loosen slightly if legitimate camera gaze is scored too harshly on certain webcams or distances.

## Privacy

All processing runs **locally in the browser**; no video frames are uploaded for eye tracking.

## Review UI

Per-sample gaze traces are stored on `SessionResponse.gazeTimeline` for feedback. Product spec: [GAZE_REVIEW_UI.md](./GAZE_REVIEW_UI.md).
