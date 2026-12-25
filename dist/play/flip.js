"use client";
// src/play/flip.ts
import { useEffect, useRef } from "react";
import { entranceOff } from "../entrance.js";
import { prefersReducedMotion, useIsoLayoutEffect } from "../env.js";
import { playTiming, SETTLE } from "./clock.js";
var STAGGER_WINDOW = 240;
var placesOf = (root, items, boxes) => {
  const base = root.getBoundingClientRect();
  return new Map(items.map((el, i) => [el.dataset.flip, { x: boxes[i].left - base.left, y: boxes[i].top - base.top }]));
};
var offsetOf = (el) => {
  const value = getComputedStyle(el).transform;
  if (!value || value === "none") return { x: 0, y: 0 };
  const m = new DOMMatrixReadOnly(value);
  return { x: m.m41, y: m.m42 };
};
function useFlip(container, key, options = {}) {
  const { selector = "[data-flip]", duration = playTiming.slow, stagger = 0, limit = 60 } = options;
  const spots = useRef(null);
  const flights = useRef(/* @__PURE__ */ new Map());
  useIsoLayoutEffect(() => {
    const root = container.current;
    if (!root) return;
    const before = spots.current;
    const items = [...root.querySelectorAll(selector)];
    const moving = /* @__PURE__ */ new Map();
    for (const el of items) {
      const id = el.dataset.flip;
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
      const id = el.dataset.flip;
      const box = boxes[i];
      const now = spots.current.get(id);
      const was = before.get(id);
      const from = was && { x: was.x + (moving.get(id)?.x ?? 0) - now.x, y: was.y + (moving.get(id)?.y ?? 0) - now.y };
      const top = Math.min(box.top, box.top + (from?.y ?? 0));
      const bottom = Math.max(box.bottom, box.bottom + (from?.y ?? 0));
      if (bottom < 0 || top > window.innerHeight || left <= 0) return;
      if (from && Math.abs(from.x) < 1 && Math.abs(from.y) < 1) return;
      left -= 1;
      const frames = from ? [{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: "none" }] : [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" }
      ];
      const flight = el.animate(frames, {
        duration: from ? duration : playTiming.base,
        delay: Math.round(i * step),
        easing: SETTLE,
        fill: "backwards"
      });
      flights.current.set(id, flight);
      if (!from) return;
      el.dataset.flying = from.y > 0 ? "up" : "down";
      flight.onfinish = () => {
        if (flights.current.get(id) === flight) delete el.dataset.flying;
      };
    });
  }, [key, container, selector, duration, stagger, limit]);
  useEffect(() => {
    const root = container.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if ([...flights.current.values()].some((flight) => flight.playState === "running")) return;
      const items = [...root.querySelectorAll(selector)];
      spots.current = placesOf(
        root,
        items,
        items.map((el) => el.getBoundingClientRect())
      );
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [container, selector]);
}
export {
  useFlip
};
