// One animation frame loop for every playing figure on a page, and the curves they share.

export type FrameListener = (now: number, dt: number) => void;

const listeners = new Set<FrameListener>();
let raf = 0;
let last = 0;

/** A frame after a hidden tab or a long task counts as at most this long, so nothing jumps. */
const MAX_FRAME = 64;

function tick(now: number) {
  const dt = Math.min(MAX_FRAME, last ? now - last : 1000 / 60);
  last = now;
  raf = requestAnimationFrame(tick);
  for (const listener of [...listeners]) listener(now, dt);
  if (!listeners.size) stop();
}

function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
  last = 0;
}

/** Calls `listener` every frame until the returned function is called. The loop stops when nobody listens. */
export function onFrame(listener: FrameListener): () => void {
  listeners.add(listener);
  if (!raf) raf = requestAnimationFrame(tick);
  return () => {
    listeners.delete(listener);
    if (!listeners.size && raf) stop();
  };
}

/** The timings in docs/system/style.md, in ms, for motion drawn by script. CSS reads --ui-dur-*. */
export const playTiming = {
  quick: 160,
  base: 320,
  slow: 560,
  morph: 760,
  count: 1200,
  entrance: 600,
  /** The finished picture clears this fast before a figure plays from the start. */
  rewind: 420,
} as const;

export const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);
export const mix = (from: number, to: number, t: number) => from + (to - from) * t;

/** Fast at first, landing softly: counters and anything that arrives. */
export const easeOutQuint = (t: number) => 1 - (1 - t) ** 5;
/** Slow at both ends: anything that crosses the picture. */
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The part of a story from `from` to `to` (shares of the whole), as its own 0 to 1. */
export const beat = (p: number, from: number, to: number) => (to <= from ? (p >= to ? 1 : 0) : clamp01((p - from) / (to - from)));

/** The CSS curves, for the Web Animations API, which cannot read a custom property. */
export const SETTLE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
export const TRAVEL = "cubic-bezier(0.55, 0, 0.15, 1)";
