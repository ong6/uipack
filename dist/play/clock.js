// src/play/clock.ts
var listeners = /* @__PURE__ */ new Set();
var raf = 0;
var last = 0;
var MAX_FRAME = 64;
function tick(now) {
  const dt = Math.min(MAX_FRAME, last ? now - last : 1e3 / 60);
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
function onFrame(listener) {
  listeners.add(listener);
  if (!raf) raf = requestAnimationFrame(tick);
  return () => {
    listeners.delete(listener);
    if (!listeners.size && raf) stop();
  };
}
var playTiming = {
  quick: 160,
  base: 320,
  slow: 560,
  morph: 760,
  count: 1200,
  entrance: 600,
  /** The finished picture clears this fast before a figure plays from the start. */
  rewind: 420
};
var clamp01 = (n) => n < 0 ? 0 : n > 1 ? 1 : n;
var mix = (from, to, t) => from + (to - from) * t;
var easeOutQuint = (t) => 1 - (1 - t) ** 5;
var easeInOut = (t) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
var beat = (p, from, to) => to <= from ? p >= to ? 1 : 0 : clamp01((p - from) / (to - from));
var SETTLE = "cubic-bezier(0.2, 0.7, 0.2, 1)";
var TRAVEL = "cubic-bezier(0.55, 0, 0.15, 1)";
export {
  SETTLE,
  TRAVEL,
  beat,
  clamp01,
  easeInOut,
  easeOutQuint,
  mix,
  onFrame,
  playTiming
};
