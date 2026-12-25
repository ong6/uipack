// src/ui/StatTiles.tsx
import { TrendSparkline } from "../charts/TrendSparkline.js";
import { classes } from "./links.js";
import { jsx, jsxs } from "react/jsx-runtime";
var direction = (delta) => /^\s*\+/.test(delta) ? "up" : /^\s*[-\u2212\u2013]/.test(delta) ? "down" : void 0;
function StatTiles({ items, className }) {
  return /* @__PURE__ */ jsx("dl", { className: classes("uipack-stats", className), children: items.map(({ label, value, delta, tone = "neutral", trend }) => /* @__PURE__ */ jsxs("div", { className: "uipack-stats__tile", "data-tone": tone, children: [
    /* @__PURE__ */ jsx("dt", { children: label }),
    /* @__PURE__ */ jsxs("dd", { className: "uipack-stats__value", children: [
      /* @__PURE__ */ jsx("span", { children: value }),
      trend && trend.length > 1 ? /* @__PURE__ */ jsx(TrendSparkline, { values: trend, tone, width: 72, height: 24 }) : null
    ] }),
    delta ? /* @__PURE__ */ jsx("dd", { className: "uipack-stats__delta", "data-direction": direction(delta), children: delta }) : null
  ] }, label)) });
}
export {
  StatTiles
};
