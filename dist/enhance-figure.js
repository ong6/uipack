// src/enhance-figure.ts
import { entranceOff, enterOnScroll } from "./entrance.js";
import { prefersReducedMotion } from "./env.js";
import { BOXES, highlight, readDrawing } from "./highlight.js";
import { isPointer } from "./hover.js";
import { watchSeen } from "./visibility.js";
var STATIC_FIGURE_CLASS = "uipack-static";
function holdUnseen(svg) {
  if (typeof svg.pauseAnimations !== "function") return () => {
  };
  let held = false;
  const release = () => {
    if (held && !svg.closest('[data-paused="true"]')) svg.unpauseAnimations();
    held = false;
  };
  const stop = watchSeen(svg, (seen) => {
    if (seen) return release();
    if (svg.animationsPaused()) return;
    svg.pauseAnimations();
    held = true;
  });
  return () => {
    stop();
    release();
  };
}
function enhanceFigure(root, { entrance = !entranceOff() } = {}) {
  const drawings = [...root.querySelectorAll(`.${STATIC_FIGURE_CLASS}`)];
  const boxOf = (t) => t instanceof Element ? t.closest(BOXES) : null;
  const readings = /* @__PURE__ */ new Map();
  const lit = /* @__PURE__ */ new Map();
  const over = (e) => {
    if (!isPointer(e)) return;
    const drawing = e.currentTarget;
    const box = boxOf(e.target);
    if (box && box === boxOf(e.relatedTarget)) return;
    if (!box) return leave(e);
    let reading = readings.get(drawing);
    if (!reading) readings.set(drawing, reading = readDrawing(drawing));
    lit.set(drawing, highlight(drawing, box, reading));
  };
  const leave = (e) => lit.get(e.currentTarget)?.();
  for (const d of drawings) {
    d.addEventListener("pointerover", over);
    d.addEventListener("pointerleave", leave);
  }
  const svgs = drawings.flatMap((d) => [...d.querySelectorAll(":scope > svg")]);
  const releases = svgs.map(holdUnseen);
  const stopEntrance = entrance && !prefersReducedMotion() ? enterOnScroll(drawings, ":scope > g > *") : () => {
  };
  return () => {
    for (const d of drawings) {
      d.removeEventListener("pointerover", over);
      d.removeEventListener("pointerleave", leave);
      lit.get(d)?.();
    }
    for (const release of releases) release();
    stopEntrance();
  };
}
export {
  STATIC_FIGURE_CLASS,
  enhanceFigure
};
