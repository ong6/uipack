"use client";
// src/roving.ts
import { useEffect } from "react";
var ITEM = 'a[href], [role="button"]';
var DRAWING = 'svg[role="group"]';
var itemsOf = (drawing) => Array.from(drawing.querySelectorAll(ITEM)).filter((el) => el.closest(DRAWING) === drawing);
var shown = (el) => el.getClientRects().length > 0;
function setTabIndex(el, value) {
  if (el.getAttribute("tabindex") !== value) el.setAttribute("tabindex", value);
}
function useRovingFocus(ref, key) {
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof MutationObserver === "undefined") return;
    const stops = /* @__PURE__ */ new WeakMap();
    const settle = (drawing, focused) => {
      const items = itemsOf(drawing);
      if (!items.length) return;
      const remembered = focused ?? stops.get(drawing);
      const stop = (remembered && items.includes(remembered) ? remembered : null) ?? items.find((el) => el.getAttribute("aria-pressed") === "true") ?? items[0];
      stops.set(drawing, stop);
      for (const el of items) setTabIndex(el, el === stop ? "0" : "-1");
    };
    const settleAll = () => root.querySelectorAll(DRAWING).forEach((d) => settle(d));
    const itemAt = (target) => {
      const el = target instanceof Element ? target : null;
      const drawing = el?.matches(ITEM) ? el.closest(DRAWING) : null;
      return drawing && root.contains(drawing) ? { el, drawing } : null;
    };
    const onFocusIn = (e) => {
      const at = itemAt(e.target);
      if (at) settle(at.drawing, at.el);
    };
    const onKeyDown = (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const at = itemAt(e.target);
      if (!at) return;
      const items = itemsOf(at.drawing).filter(shown);
      const i = items.indexOf(at.el);
      let next;
      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
          next = items[i + 1];
          break;
        case "ArrowLeft":
        case "ArrowUp":
          next = items[i - 1];
          break;
        case "Home":
          next = items[0];
          break;
        case "End":
          next = items[items.length - 1];
          break;
        default:
          return;
      }
      e.preventDefault();
      if (!next || next === at.el) return;
      settle(at.drawing, next);
      next.focus();
    };
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => {
        queued = false;
        settleAll();
      });
    });
    settleAll();
    observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ["tabindex", "role", "href"] });
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("keydown", onKeyDown);
    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("keydown", onKeyDown);
    };
  }, [ref, key]);
}
export {
  useRovingFocus
};
