"use client";
// src/deck/player/cue.ts
import { useState } from "react";
import { useIsoLayoutEffect } from "../../env.js";
function nextCue(layer, step, maxStep, upcoming) {
  const words = (el, max = 64) => {
    const t = (el?.textContent ?? "").replace(/\s+/g, " ").trim();
    return t.length > max ? `${t.slice(0, max - 1).trimEnd()}\u2026` : t;
  };
  if (layer && step < maxStep) {
    const next = step + 1;
    const tour = layer.querySelector("[data-tour]");
    if (tour) {
      const ids = (tour.dataset.tour ?? "").split(" ");
      if (next > ids.length) return `Build ${next} of ${maxStep}: camera pulls back to the whole grid`;
      const cell = tour.querySelector(`[data-bento-cell="${CSS.escape(ids[next - 1])}"]`);
      const label = words(cell?.querySelector(".uipack-deck-bento__detail > *")) || words(cell?.querySelector(".uipack-deck-bento-label")) || ids[next - 1];
      return `Build ${next} of ${maxStep}: camera to ${label}`;
    }
    const build = layer.querySelector(`[data-build="${next}"]`);
    return `Build ${next} of ${maxStep}${build ? `: ${words(build)}` : ""}`;
  }
  return upcoming ? `Next slide: ${upcoming.title}` : "End of deck";
}
function stopAt(layer, step) {
  const tour = layer?.querySelector("[data-tour]");
  const ids = (tour?.dataset.tour ?? "").split(" ").filter(Boolean);
  return step >= 1 && step <= ids.length ? ids[step - 1] : null;
}
function useNextCue(enabled, toRef, index, step, maxStep, slides) {
  const [cue, setCue] = useState({ cue: "", stop: null });
  useIsoLayoutEffect(() => {
    if (!enabled) return;
    const at = Math.min(step, maxStep);
    setCue({ cue: nextCue(toRef.current, at, maxStep, slides[index + 1]), stop: stopAt(toRef.current, at) });
  }, [enabled, toRef, index, step, maxStep, slides]);
  return cue;
}
export {
  nextCue,
  stopAt,
  useNextCue
};
