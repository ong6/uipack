import { useEffect, useRef, type RefObject } from "react";
import { entranceOff } from "../entrance";
import { prefersReducedMotion, useIsoLayoutEffect } from "../env";
import { playTiming, SETTLE } from "./clock";

export interface FlipOptions {
  /** What moves, inside the container. Each needs a stable `data-flip` id. Default `[data-flip]`. */
  selector?: string;
  /** In ms. Default `playTiming.slow`. */
  duration?: number;
  /** Each item leaves this long after the one before it, in ms, all within 240. Default 0. */
  stagger?: number;
  /** Most items that move at once; the rest take their new places at once. Default 60. */
  limit?: number;
}

type Spot = { x: number; y: number };

/** The last item leaves within this window, however many there are. */
const STAGGER_WINDOW = 240;

const placesOf = (root: HTMLElement, items: HTMLElement[], boxes: DOMRect[]): Map<string, Spot> => {
  const base = root.getBoundingClientRect();
  return new Map(items.map((el, i) => [el.dataset.flip!, { x: boxes[i].left - base.left, y: boxes[i].top - base.top }]));
};

const offsetOf = (el: Element): Spot => {
  const value = getComputedStyle(el).transform;
  if (!value || value === "none") return { x: 0, y: 0 };
  const m = new DOMMatrixReadOnly(value);
  return { x: m.m41, y: m.m42 };
};

/**
 * Moves items from where they were to where they are when `key` changes: a sorted table, a filtered
 * list, a ranking. Items that were not there fade in. Only transform and opacity animate, a change
 * mid-flight carries on from where each item is, and items off screen are left alone. An item on its
 * way has `data-flying="up"` or `"down"`, so a host can give it a ground and put it over the rest.
 */
export function useFlip(container: RefObject<HTMLElement | null>, key: unknown, options: FlipOptions = {}) {
  const { selector = "[data-flip]", duration = playTiming.slow, stagger = 0, limit = 60 } = options;
  const spots = useRef<Map<string, Spot> | null>(null);
  const flights = useRef(new Map<string, Animation>());

  useIsoLayoutEffect(() => {
    const root = container.current;
    if (!root) return;
    const before = spots.current;
    const items = [...root.querySelectorAll<HTMLElement>(selector)];
    const moving = new Map<string, Spot>();
    // Where each item is mid-flight, read before its animation is cancelled.
    for (const el of items) {
      const id = el.dataset.flip!;
      if (flights.current.get(id)?.playState === "running") moving.set(id, offsetOf(el));
    }
    for (const flight of flights.current.values()) flight.cancel();
    flights.current.clear();
    for (const el of items) delete el.dataset.flying;

    const boxes = items.map((el) => el.getBoundingClientRect());
    spots.current = placesOf(root, items, boxes);
    if (!before || prefersReducedMotion() || entranceOff() || typeof root.animate !== "function") return;

    let left = limit;
    const step = Math.min(stagger, STAGGER_WINDOW / Math.max(1, items.length - 1));
    items.forEach((el, i) => {
      const id = el.dataset.flip!;
      const box = boxes[i];
      const now = spots.current!.get(id)!;
      const was = before.get(id);
      const from = was && { x: was.x + (moving.get(id)?.x ?? 0) - now.x, y: was.y + (moving.get(id)?.y ?? 0) - now.y };
      const top = Math.min(box.top, box.top + (from?.y ?? 0));
      const bottom = Math.max(box.bottom, box.bottom + (from?.y ?? 0));
      if (bottom < 0 || top > window.innerHeight || left <= 0) return;
      if (from && Math.abs(from.x) < 1 && Math.abs(from.y) < 1) return;
      left -= 1;
      const frames = from
        ? [{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: "none" }]
        : [
            { opacity: 0, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ];
      const flight = el.animate(frames, {
        duration: from ? duration : playTiming.base,
        delay: Math.round(i * step),
        easing: SETTLE,
        fill: "backwards",
      });
      flights.current.set(id, flight);
      if (!from) return;
      el.dataset.flying = from.y > 0 ? "up" : "down";
      flight.onfinish = () => {
        if (flights.current.get(id) === flight) delete el.dataset.flying;
      };
    });
  }, [key, container, selector, duration, stagger, limit]);

  // A resize moves every item without a new `key`, so where they are is read again.
  useEffect(() => {
    const root = container.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if ([...flights.current.values()].some((flight) => flight.playState === "running")) return;
      const items = [...root.querySelectorAll<HTMLElement>(selector)];
      spots.current = placesOf(
        root,
        items,
        items.map((el) => el.getBoundingClientRect()),
      );
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [container, selector]);
}
