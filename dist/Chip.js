"use client";
// src/Chip.tsx
import { FocusRing, useItemSelection } from "./selection.js";
import { useFigureHover, hoverAttrs } from "./hover.js";
import { labelVoice } from "./label-voice.js";
import { useFontFloor } from "./scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Chip({ x, y, w, h = 24, label, dashed, kind, flow, size: size0 = 10, hint, shape = "pill", soft }) {
  const hover = useFigureHover();
  const size = useFontFloor(size0);
  const fill = !kind ? "var(--uipack-surface)" : kind === "accent" ? "var(--uipack-accent)" : `var(--uipack-token-${kind})`;
  const selection = useItemSelection(label || "Empty slot", hint);
  const rx = shape === "tag" ? 4 : h / 2;
  const tint = soft ? "var(--uipack-chip-soft, 0.2)" : "var(--uipack-chip-tint, 0.55)";
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "chip", ...hoverAttrs(flow, kind === "accent" ? void 0 : kind, hover), ...selection, children: [
    /* @__PURE__ */ jsx(
      "rect",
      {
        x,
        y,
        width: w,
        height: h,
        rx,
        fill,
        fillOpacity: kind ? tint : void 0,
        "data-wash": kind,
        "data-soft": kind && soft ? "" : void 0,
        stroke: "currentColor",
        strokeOpacity: dashed ? 0.5 : 0.8,
        strokeWidth: 1.25,
        strokeDasharray: dashed ? "3 3" : void 0
      }
    ),
    selection.role ? /* @__PURE__ */ jsx(FocusRing, { x, y, w, h, rx }) : null,
    label ? /* @__PURE__ */ jsx(
      "text",
      {
        x: x + w / 2,
        y: y + h / 2 + size * 0.36,
        textAnchor: "middle",
        fontSize: size,
        fill: "currentColor",
        ...labelVoice,
        letterSpacing: shape === "tag" ? labelVoice.letterSpacing : void 0,
        children: label
      }
    ) : null
  ] });
}
export {
  Chip
};
