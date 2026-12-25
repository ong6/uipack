"use client";
// src/Badge.tsx
import { useFontFloor } from "./scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Badge({ cx, cy, text, accent, r = 9, size: size0 = 10 }) {
  const size = useFontFloor(size0);
  const stroke = accent ? "var(--uipack-accent)" : "currentColor";
  return /* @__PURE__ */ jsxs("g", { "data-uipack": "badge", children: [
    /* @__PURE__ */ jsx("circle", { cx, cy, r, fill: "var(--uipack-bg)", stroke, strokeOpacity: accent ? 1 : 0.6, strokeWidth: 1.25 }),
    /* @__PURE__ */ jsx(
      "text",
      {
        x: cx,
        y: cy + size * 0.35,
        textAnchor: "middle",
        fontSize: size,
        fontFamily: "var(--uipack-mono)",
        fontWeight: 600,
        fill: accent ? "var(--uipack-accent-ink)" : "currentColor",
        children: text
      }
    )
  ] });
}
export {
  Badge
};
