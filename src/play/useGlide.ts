import { useRef, type RefObject } from "react";
import { entranceOff } from "../entrance";
import { prefersReducedMotion, useIsoLayoutEffect } from "../env";
import { playTiming, TRAVEL } from "./clock";

/**
 * Slides the mark under the chosen item in a row (a nav, a set of tabs) from the old one to the new.
 * `active` finds the chosen item inside `row`; `mark` is an absolutely placed element in the same
 * row. The host draws its own mark on the active item until this one is placed (`data-placed`), so
 * the row is complete without JavaScript.
 */
export function useGlide(row: RefObject<HTMLElement | null>, mark: RefObject<HTMLElement | null>, active: string, key: unknown) {
  const from = useRef<{ x: number; w: number } | null>(null);
  useIsoLayoutEffect(() => {
    const el = row.current;
    const bar = mark.current;
    if (!el || !bar) return;
    const place = (move: boolean) => {
      const item = el.querySelector<HTMLElement>(active);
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
      if (!move || !was || to.w <= 0 || (was.x === to.x && was.w === to.w)) return;
      if (prefersReducedMotion() || entranceOff() || typeof bar.animate !== "function") return;
      bar.animate([{ transform: `translateX(${was.x}px) scaleX(${was.w / to.w})` }, { transform: `translateX(${to.x}px)` }], {
        duration: playTiming.base,
        easing: TRAVEL,
      });
    };
    place(true);
    if (typeof ResizeObserver === "undefined") return;
    // The items as well: a late font widens them inside a row that keeps its own size.
    const ro = new ResizeObserver(() => place(false));
    for (const box of [el, ...el.children]) if (box !== bar) ro.observe(box);
    return () => ro.disconnect();
  }, [row, mark, active, key]);
}
