"use client";
// src/deck/player/useDeckKeys.ts
import {
  useEffect,
  useRef
} from "react";
import { useLatest } from "../../env.js";
function useDeckKeys({ rootRef, keyboard, enabled, actions }) {
  const onKeyDown = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !enabled) return;
    const t = e.target;
    if (t?.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable=""], [data-deck-keys="own"]')) return;
    const onControl = Boolean(t?.closest?.("button, a, summary")) && t !== rootRef.current;
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
      case "PageDown":
        actions.next();
        break;
      case "ArrowLeft":
      case "ArrowUp":
      case "PageUp":
        actions.prev();
        break;
      case " ":
      case "Enter":
        if (onControl) return;
        if (e.shiftKey) actions.prev();
        else actions.next();
        break;
      case "Home":
        actions.first();
        break;
      case "End":
        actions.last();
        break;
      case "g":
      case "G":
      case "o":
        actions.overview();
        break;
      case "f":
      case "F":
        actions.fullscreen();
        break;
      case "s":
      case "S":
        if (!actions.presenter) return;
        actions.presenter();
        break;
      default:
        return;
    }
    e.preventDefault();
  };
  const handlerRef = useLatest(onKeyDown);
  useEffect(() => {
    if (keyboard !== "global") return;
    const handler = (e) => {
      if (rootRef.current?.contains(e.target)) return;
      handlerRef.current(e);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [keyboard, rootRef, handlerRef]);
  return onKeyDown;
}
function useSwipe(next, prev) {
  const start = useRef(null);
  return {
    onPointerDown: (e) => {
      start.current = e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
    },
    onPointerCancel: () => {
      start.current = null;
    }
  };
}
export {
  useDeckKeys,
  useSwipe
};
