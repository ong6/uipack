"use client";
// src/Wall.tsx
import { useFigureHover, hoverAttrs } from "./hover.js";
import { jsx } from "react/jsx-runtime";
function wallSegments(from, to, holes = [], gap = 9) {
  const segs = [];
  let s = from;
  for (const c of [...holes].sort((a, b) => a - b)) {
    if (c - gap > s) segs.push([s, c - gap]);
    s = Math.max(s, c + gap);
  }
  if (to > s) segs.push([s, to]);
  return segs;
}
function Wall({ at, from, to, holes = [], axis = "v", thickness: t = 16, gap = 9, flow }) {
  const hover = useFigureHover();
  return /* @__PURE__ */ jsx("g", { "data-uipack": "wall", ...hoverAttrs(flow, void 0, hover), children: wallSegments(from, to, holes, gap).map(([a, b]) => {
    const r = axis === "v" ? { x: at - t / 2, y: a, width: t, height: b - a } : { x: a, y: at - t / 2, width: b - a, height: t };
    return /* @__PURE__ */ jsx(
      "rect",
      {
        ...r,
        rx: 2,
        fill: "var(--uipack-surface-raised)",
        stroke: "currentColor",
        strokeOpacity: 0.55,
        strokeWidth: 1.25
      },
      a
    );
  }) });
}
export {
  Wall,
  wallSegments
};
