"use client";
// src/Group.tsx
import { FocusRing, useItemSelection } from "./selection.js";
import { useFigureHover, hoverAttrs } from "./hover.js";
import { labelVoice } from "./label-voice.js";
import { useFontFloor } from "./scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Group({ x, y, w, h, title, variant = "solid", accent, flow, titleSize, hint, children }) {
  const hover = useFigureHover();
  const stroke = accent ? "var(--uipack-accent)" : "currentColor";
  const ink = accent ? "var(--uipack-accent-ink)" : "currentColor";
  const dashed = variant === "dashed";
  const ts = useFontFloor(titleSize ?? (dashed ? 11 : 14));
  const selection = useItemSelection(title ?? "Group", hint);
  return /* @__PURE__ */ jsxs(
    "g",
    {
      "data-uipack": "group",
      "data-selected": "data-selected" in selection ? selection["data-selected"] : void 0,
      ...hoverAttrs(flow, void 0, hover),
      children: [
        /* @__PURE__ */ jsxs("g", { className: "uipack__group-frame", ...selection, children: [
          /* @__PURE__ */ jsx(
            "rect",
            {
              x,
              y,
              width: w,
              height: h,
              rx: dashed ? 10 : 6,
              fill: dashed ? "none" : "var(--uipack-surface)",
              fillOpacity: dashed ? void 0 : 0.6,
              stroke,
              strokeOpacity: accent ? 1 : dashed ? 0.4 : 0.8,
              strokeWidth: 1.25,
              strokeDasharray: dashed ? "4 4" : void 0
            }
          ),
          selection.role ? /* @__PURE__ */ jsx(FocusRing, { x, y, w, h, rx: dashed ? 10 : 6 }) : null,
          title ? dashed ? /* @__PURE__ */ jsx("text", { x: x + 16, y: y + 22, fontSize: ts, fill: ink, fillOpacity: accent ? 1 : 0.75, ...labelVoice, children: title }) : /* @__PURE__ */ jsx("text", { x: x + w / 2, y: y + 24, textAnchor: "middle", fontSize: ts, fontWeight: 600, fill: ink, children: title }) : null
        ] }),
        children
      ]
    }
  );
}
export {
  Group
};
