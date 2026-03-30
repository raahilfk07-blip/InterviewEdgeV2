# Gaze review UI — product / design prompt

## Intent

After a practice answer, students should **see** how their **eye gaze moved over time**, not only a single eye-contact percentage. The visualization must:

1. **Explain** what “good” means (iris near the centre of the eye opening = toward the webcam lens).
2. **Show time on the x-axis** so they can relate moments to **video replay** (same clock as the answer).
3. **Avoid shame** — frame as coaching (“toward screen vs lens”), not failure.

## What we show

- **Strip chart**: each sampled moment coloured **green** when gaze matched “on camera” and **amber** when it did not.
- **Vertical gaze trace**: line plot of average vertical iris position in the eye box; **shaded band** = tuned “camera” region (same thresholds as live scoring).
- **Summary sentence**: computed from samples (aligned %, typical bias up/down/horizontal).

## Data

`GazeSample[]` on `SessionResponse` — captured client-side during recording only; optional for legacy sessions or if models fail.

## Non-goals

- No raw video upload for gaze re-analysis.
- No 3D head model diagram in v1.
