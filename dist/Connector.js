"use client";
// src/Connector.tsx
import { useFigureHover, hoverAttrs } from "./hover.js";
import { pathFromPoints, trim } from "./geometry.js";
import { jsx } from "react/jsx-runtime";
function connectorStroke(kind) {
  if (!kind) return "currentColor";
  return kind === "accent" ? "var(--uipack-accent)" : `var(--uipack-token-${kind})`;
}
function Connector({
  points,
  defs,
  arrow = true,
  dashed,
  kind,
  flow,
  id,
  radius = 6,
  strokeWidth = 1.25,
  inset = 2
}) {
  const hover = useFigureHover();
  const [s, e] = Array.isArray(inset) ? inset : [inset, inset];
  const d = pathFromPoints(trim(points, s, arrow ? e + 2 : e), radius);
  const head = defs ? `url(#${defs}-head${kind ? `-${kind}` : ""})` : void 0;
  return /* @__PURE__ */ jsx(
    "path",
    {
      id,
      "data-uipack": "connector",
      ...hoverAttrs(flow, kind, hover),
      d,
      fill: "none",
      stroke: connectorStroke(kind),
      strokeOpacity: kind ? 1 : 0.6,
      strokeWidth,
      strokeDasharray: dashed ? "5 4" : void 0,
      markerEnd: arrow ? head : void 0
    }
  );
}
export {
  Connector,
  connectorStroke
};
