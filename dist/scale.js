"use client";
// src/scale.tsx
import { FIGURE_GRID } from "./geometry.js";
import { createContext, useContext, useEffect, useState } from "react";
import { jsx } from "react/jsx-runtime";
var FigureScaleContext = /* @__PURE__ */ createContext({ floor: 0 });
var DEFAULT_RENDER_WIDTH = 1088;
function fontFloor(vbWidth, renderWidth, minFont) {
  if (!vbWidth || !renderWidth || !minFont) return 0;
  return minFont * vbWidth / renderWidth;
}
function FigureScaleProvider({ floor, children }) {
  return /* @__PURE__ */ jsx(FigureScaleContext.Provider, { value: { floor }, children });
}
function useFontFloor(size) {
  const { floor } = useContext(FigureScaleContext);
  return Math.max(size, floor);
}
var TOUCH_TARGET_PX = 44;
var UNMEASURED_TARGET = 54;
function useTouchTarget(w, h) {
  const { unitsPerPx } = useContext(FigureScaleContext);
  const min = unitsPerPx ? (TOUCH_TARGET_PX + 1) * unitsPerPx : 0;
  return { w: Math.max(w, min), h: Math.max(h, UNMEASURED_TARGET, min) };
}
var NARROW_SWITCH_MAX = FIGURE_GRID.narrowSwitchMax;
function useCanvasWidth(ref, layoutKey) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const read = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) setW(Math.round(width));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, layoutKey]);
  return w;
}
export {
  DEFAULT_RENDER_WIDTH,
  FigureScaleContext,
  FigureScaleProvider,
  NARROW_SWITCH_MAX,
  TOUCH_TARGET_PX,
  fontFloor,
  useCanvasWidth,
  useFontFloor,
  useTouchTarget
};
