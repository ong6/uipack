// src/deck/consulting/charts/KpiTiles.tsx
import { Morph } from "../../parts.js";
import { linearScale } from "../scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Sparkline({ values, width = 132, height = 44 }) {
  if (values.length < 2) return null;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const x = (i) => 6 + i / (values.length - 1) * (width - 12);
  const y = linearScale(lo === hi ? [lo - 1, hi + 1] : [lo, hi], [height - 6, 6]);
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  return /* @__PURE__ */ jsxs("svg", { className: "uipack-cx-spark", width, height, viewBox: `0 0 ${width} ${height}`, "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("path", { className: "uipack-cx-spark__line", d }),
    /* @__PURE__ */ jsx("circle", { className: "uipack-cx-spark__dot", cx: x(values.length - 1), cy: y(values[values.length - 1]), r: 5 })
  ] });
}
var Arrow = ({ direction }) => /* @__PURE__ */ jsxs("svg", { className: "uipack-cx-delta__arrow", width: "18", height: "18", viewBox: "0 0 18 18", "aria-hidden": "true", children: [
  direction === "up" && /* @__PURE__ */ jsx("path", { d: "M9 2 L16 14 H2 Z" }),
  direction === "down" && /* @__PURE__ */ jsx("path", { d: "M9 16 L16 4 H2 Z" }),
  direction === "flat" && /* @__PURE__ */ jsx("path", { d: "M2 7 H16 V11 H2 Z" })
] });
function KpiTiles({
  items,
  columns
}) {
  const per = Math.max(1, columns ?? items.length);
  return /* @__PURE__ */ jsx("ul", { className: "uipack-cx-kpis", style: { gridTemplateColumns: `repeat(${per}, minmax(0, 1fr))` }, children: items.map((k, i) => /* @__PURE__ */ jsxs(
    "li",
    {
      className: "uipack-cx-kpi",
      "data-highlight": k.highlight ? "" : void 0,
      "data-first-col": i % per === 0 ? "" : void 0,
      "data-last-col": i % per === per - 1 ? "" : void 0,
      "data-next-row": i >= per ? "" : void 0,
      children: [
        /* @__PURE__ */ jsx("p", { className: "uipack-cx-kpi__label", children: k.label }),
        /* @__PURE__ */ jsxs("div", { className: "uipack-cx-kpi__row", children: [
          /* @__PURE__ */ jsxs("p", { className: "uipack-cx-kpi__value", children: [
            k.morphId ? /* @__PURE__ */ jsx(Morph, { id: k.morphId, as: "span", children: k.value }) : /* @__PURE__ */ jsx("span", { children: k.value }),
            k.unit && /* @__PURE__ */ jsx("small", { children: k.unit })
          ] }),
          k.trend && /* @__PURE__ */ jsx(Sparkline, { values: k.trend })
        ] }),
        k.delta && /* @__PURE__ */ jsxs("p", { className: "uipack-cx-delta", "data-sentiment": k.delta.sentiment ?? "neutral", children: [
          /* @__PURE__ */ jsx(Arrow, { direction: k.delta.direction }),
          /* @__PURE__ */ jsx("b", { children: k.delta.text }),
          k.delta.period && /* @__PURE__ */ jsx("span", { children: k.delta.period })
        ] }),
        k.note && /* @__PURE__ */ jsx("p", { className: "uipack-cx-kpi__note", children: k.note })
      ]
    },
    k.label
  )) });
}
export {
  KpiTiles,
  Sparkline
};
