"use client";
// src/Lane.tsx
import { labelVoice } from "./label-voice.js";
import { useFontFloor } from "./scale.js";
import { useFigureHover, hoverAttrs } from "./hover.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Lane({ x, w, y, title, h, size: size0 = 11, flow }) {
  const size = useFontFloor(size0);
  const hover = useFigureHover();
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "lane", ...hoverAttrs(flow, void 0, hover), children: [
    /* @__PURE__ */ jsx("text", { x: x + w / 2, y, textAnchor: "middle", fontSize: size, fill: "currentColor", ...labelVoice, children: title }),
    h ? /* @__PURE__ */ jsx("line", { x1: x + w, y1: y + 12, x2: x + w, y2: y + h, stroke: "currentColor", strokeOpacity: 0.15, strokeDasharray: "2 6" }) : null
  ] });
}
export {
  Lane
};
