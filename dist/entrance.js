"use client";
// src/entrance.ts
import { useEffect } from "react";
import { watchSeen } from "./visibility.js";
function entranceOff() {
  const g = globalThis;
  return g.__UIPACK_ENTRANCE__ === false || g.document?.documentElement?.dataset.uipackEntrance === "off";
}
var ENTRANCE_SWEEP = 240;
var ENTRANCE_SETTLE_MS = ENTRANCE_SWEEP + 1200;
var ENTRANCE_LATE = 0.25;
var shownDrawing = (frame) => {
  const all = [...frame.querySelectorAll(":scope > svg")];
  return all.find((s) => s.getClientRects().length > 0) ?? all[0];
};
function wash(frame, partsOf) {
  const view = window.innerHeight;
  const box = frame.getBoundingClientRect();
  const inView = Math.min(box.bottom, view) - Math.max(box.top, 0);
  if (inView > Math.min(box.height, view) * ENTRANCE_LATE) return () => {
  };
  const svg = shownDrawing(frame);
  if (!svg) return () => {
  };
  const drawn = svg.getBoundingClientRect();
  const unseen = [...svg.querySelectorAll(partsOf)].flatMap((part) => {
    const r = part.getBoundingClientRect();
    if (!r.width && !r.height || r.top < view && r.bottom > 0) return [];
    const at = drawn.height > 0 ? Math.min(1, Math.max(0, (r.top - drawn.top) / drawn.height)) : 0;
    return [{ part, delay: Math.round(at * ENTRANCE_SWEEP) }];
  });
  for (const { part, delay } of unseen) {
    part.style.setProperty("--uipack-d", `${delay}ms`);
    part.setAttribute("data-enter", "in");
  }
  const clear = () => {
    for (const { part } of unseen) {
      part.style.removeProperty("--uipack-d");
      part.removeAttribute("data-enter");
    }
  };
  const timer = setTimeout(clear, ENTRANCE_SETTLE_MS);
  return () => {
    clearTimeout(timer);
    clear();
  };
}
function enterOnScroll(frames, partsOf) {
  if (typeof IntersectionObserver === "undefined") return () => {
  };
  const inView = (el) => {
    const box = el.getBoundingClientRect();
    return box.top < window.innerHeight && box.bottom > 0;
  };
  if (frames.some(inView)) return () => {
  };
  let undo = () => {
  };
  const stops = frames.map(
    (frame) => watchSeen(frame, (seen) => {
      if (!seen) return;
      stop();
      undo = wash(frame, partsOf);
    })
  );
  const stop = () => stops.forEach((s) => s());
  return () => {
    stop();
    undo();
  };
}
function useFigureEntrance(ref, disabled) {
  useEffect(() => {
    if (!ref.current || disabled || entranceOff()) return;
    return enterOnScroll([ref.current], ":scope > *");
  }, [ref, disabled]);
}
export {
  enterOnScroll,
  entranceOff,
  useFigureEntrance
};
