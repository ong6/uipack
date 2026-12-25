"use client";
// src/deck/player/headline.ts
import { useEffect, useRef } from "react";
var DEV = typeof process !== "undefined" && process.env.NODE_ENV !== "production";
var plain = (text) => text.replace(/[\s ]+/g, " ").trim().replace(/\.$/, "");
function headlineDrift(slide, layer) {
  if (!slide.headline) return null;
  const el = layer.querySelector("h1, h2");
  if (!el) return null;
  const heading = plain(el.textContent ?? "");
  return heading === plain(slide.headline) ? null : { headline: slide.headline, heading };
}
function useHeadlineCheck(layerRef, slide) {
  const warned = useRef(/* @__PURE__ */ new Set());
  useEffect(() => {
    const layer = layerRef.current;
    if (!DEV || !layer || warned.current.has(slide.id)) return;
    const drift = headlineDrift(slide, layer);
    if (!drift) return;
    warned.current.add(slide.id);
    console.warn(
      `uipack/deck: slide "${slide.id}" says one thing on the slide and another in its headline (the storyline view reads the headline).
  headline: ${drift.headline}
  on slide: ${drift.heading}`
    );
  }, [layerRef, slide]);
}
export {
  headlineDrift,
  useHeadlineCheck
};
