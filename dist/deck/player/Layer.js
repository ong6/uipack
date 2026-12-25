"use client";
// src/deck/player/Layer.tsx
import { forwardRef, useCallback, useRef, useState } from "react";
import { toneOf } from "../tone.js";
import { flushSync } from "react-dom";
import { useIsoLayoutEffect } from "../../env.js";
import { inertProps } from "../../inert.js";
import { DeckSlideContext, useDeckBackdrop } from "../parts.js";
import { CANVAS_WIDTH } from "../transitions.js";
import { jsx, jsxs } from "react/jsx-runtime";
function useCanvasScale() {
  const el = useRef(null);
  const [node, setNode] = useState(null);
  const ref = useCallback((next) => {
    el.current = next;
    setNode(next);
  }, []);
  const [scale, setScale] = useState(0);
  useIsoLayoutEffect(() => {
    if (!node) return;
    const measure = () => setScale(node.clientWidth / CANVAS_WIDTH);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => flushSync(measure));
    ro.observe(node);
    return () => ro.disconnect();
  }, [node]);
  return { ref, el, scale };
}
var Layer = /* @__PURE__ */ forwardRef(function Layer2({ slide, index, count, step, active, thumbnail = false, theme, reducedMotion }, ref) {
  const backdrop = useDeckBackdrop();
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      className: "uipack-deck-layer",
      "data-tone": toneOf(slide),
      "data-slide": slide.id,
      role: thumbnail ? void 0 : "group",
      "aria-roledescription": thumbnail ? void 0 : "slide",
      "aria-label": thumbnail ? void 0 : `${index + 1} of ${count}: ${slide.title}`,
      "aria-hidden": active ? void 0 : true,
      ...inertProps(!active),
      children: /* @__PURE__ */ jsxs(DeckSlideContext.Provider, { value: { step, active, thumbnail, index, count, reducedMotion }, children: [
        /* @__PURE__ */ jsx("div", { className: "uipack-deck-layer__bg", children: backdrop }),
        slide.render({ step, active, thumbnail, theme, reducedMotion })
      ] })
    }
  );
});
function SlideThumbnail({
  slide,
  index,
  count,
  theme,
  step = Infinity
}) {
  const { ref, scale } = useCanvasScale();
  return /* @__PURE__ */ jsx("div", { ref, className: "uipack-deck-thumb", "data-tone": toneOf(slide), children: /* @__PURE__ */ jsx("div", { className: "uipack-deck-canvas", style: { transform: `scale(${scale})`, visibility: scale ? void 0 : "hidden" }, children: /* @__PURE__ */ jsx(Layer, { slide, index, count, step, active: false, thumbnail: true, theme, reducedMotion: true }) }) });
}
export {
  Layer,
  SlideThumbnail,
  useCanvasScale
};
