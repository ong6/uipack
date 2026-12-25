"use client";
// src/Label.tsx
import { useContext, useEffect, useRef, useState } from "react";
import { labelVoice } from "./label-voice.js";
import { FigureScaleContext, useFontFloor } from "./scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Label({ x, y, text, anchor = "start", accent, size: size0 = 11, font = "mono" }) {
  const size = useFontFloor(size0);
  const { floor } = useContext(FigureScaleContext);
  const textRef = useRef(null);
  const [measured, setMeasured] = useState(0);
  useEffect(() => {
    const node = textRef.current;
    if (!node || typeof node.getComputedTextLength !== "function") return void 0;
    const measure = () => setMeasured(node.getComputedTextLength());
    measure();
    const fonts = typeof document === "undefined" ? void 0 : document.fonts;
    fonts?.addEventListener?.("loadingdone", measure);
    return () => fonts?.removeEventListener?.("loadingdone", measure);
  }, [text, size, floor, font]);
  const w = Math.max(text.length * size * (font === "mono" ? 0.66 : 0.56), measured) + 8;
  const rx = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w + 4 : x - 4;
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "label", children: [
    /* @__PURE__ */ jsx("rect", { x: rx, y: y - size + 1, width: w, height: size + 5, fill: "var(--uipack-bg)" }),
    /* @__PURE__ */ jsx(
      "text",
      {
        ref: textRef,
        x,
        y,
        textAnchor: anchor,
        fontSize: size,
        fill: accent ? "var(--uipack-accent-ink)" : "currentColor",
        fillOpacity: accent ? 1 : 0.8,
        ...font === "mono" ? labelVoice : null,
        children: text
      }
    )
  ] });
}
export {
  Label
};
