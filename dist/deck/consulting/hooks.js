"use client";
// src/deck/consulting/hooks.ts
import { useEffect, useRef, useState } from "react";
import { useIsoLayoutEffect } from "../../env.js";
import { useDeckSlide } from "../parts.js";
var PAGE_UNITS = 1.5;
function useChartSize(fixed, fallback = { width: 640, height: 360 }) {
  const ref = useRef(null);
  const [size, setSize] = useState({
    width: fixed?.width ?? fallback.width,
    height: fixed?.height ?? fallback.height
  });
  const fixedW = fixed?.width;
  const fixedH = fixed?.height;
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || fixedW !== void 0 && fixedH !== void 0) return;
    const measure = () => {
      const units = el.closest(".uipack-deck") ? 1 : PAGE_UNITS;
      const w = (fixedW ?? el.clientWidth) * units;
      const h = (fixedH ?? el.clientHeight) * units;
      if (w > 0 && h > 0)
        setSize((s) => Math.abs(s.width - w) < 0.5 && Math.abs(s.height - h) < 0.5 ? s : { width: w, height: h });
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fixedW, fixedH]);
  const style = {
    "--uipack-cx-width": fixedW === void 0 ? void 0 : `${fixedW}px`,
    "--uipack-cx-height": fixedH === void 0 ? void 0 : `${fixedH}px`
  };
  return { ref, style, ...size };
}
function useGrown() {
  const { active, thumbnail } = useDeckSlide();
  const [grown, setGrown] = useState(!active || thumbnail);
  useEffect(() => {
    if (grown) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setGrown(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [grown]);
  return grown;
}
export {
  useChartSize,
  useGrown
};
