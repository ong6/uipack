"use client";
// src/play/useGlide.ts
import { useRef } from "react";
import { entranceOff } from "../entrance.js";
import { prefersReducedMotion, useIsoLayoutEffect } from "../env.js";
import { playTiming, TRAVEL } from "./clock.js";
function useGlide(row, mark, active, key) {
  const from = useRef(null);
  useIsoLayoutEffect(() => {
    const el = row.current;
    const bar = mark.current;
    if (!el || !bar) return;
    const place = (move) => {
      const item = el.querySelector(active);
      if (!item) {
        from.current = null;
        delete el.dataset.placed;
        return;
      }
      const to = { x: item.offsetLeft, w: item.offsetWidth };
      const was = from.current;
      from.current = to;
      bar.style.width = `${to.w}px`;
      bar.style.transform = `translateX(${to.x}px)`;
      el.dataset.placed = "";
      if (!move || !was || to.w <= 0 || was.x === to.x && was.w === to.w) return;
      if (prefersReducedMotion() || entranceOff() || typeof bar.animate !== "function") return;
      bar.animate([{ transform: `translateX(${was.x}px) scaleX(${was.w / to.w})` }, { transform: `translateX(${to.x}px)` }], {
        duration: playTiming.base,
        easing: TRAVEL
      });
    };
    place(true);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => place(false));
    for (const box of [el, ...el.children]) if (box !== bar) ro.observe(box);
    return () => ro.disconnect();
  }, [row, mark, active, key]);
}
export {
  useGlide
};
