var playTiming = {
  quick: 160,
  base: 320,
  slow: 560,
  morph: 760,
  count: 1200,
  entrance: 600,
  /** The finished picture clears this fast before a figure plays from the start. */
  rewind: 420
}, clamp01 = (n) => n < 0 ? 0 : n > 1 ? 1 : n, mix = (from, to, t) => from + (to - from) * t, easeOutQuint = (t) => 1 - (1 - t) ** 5, easeInOut = (t) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, beat = (p, from, to) => to <= from ? p >= to ? 1 : 0 : clamp01((p - from) / (to - from));
import { usePlayback } from "../play/usePlayback.js";
import { PlayButton } from "../play/PlayButton.js";
import { Ticker } from "../play/Ticker.js";
import { useFlip } from "../play/flip.js";
import { useGlide } from "../play/useGlide.js";
import { useSwapFade } from "../play/swap.js";
export {
  PlayButton,
  Ticker,
  beat,
  clamp01,
  easeInOut,
  easeOutQuint,
  mix,
  playTiming,
  useFlip,
  useGlide,
  usePlayback,
  useSwapFade
};
