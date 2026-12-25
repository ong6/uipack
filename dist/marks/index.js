// src/marks/index.tsx
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var marks = {
  uipack: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "4", y: "4", width: "10", height: "10", rx: "2" }),
    /* @__PURE__ */ jsx("rect", { x: "18", y: "4", width: "10", height: "10", rx: "2" }),
    /* @__PURE__ */ jsx("rect", { x: "4", y: "18", width: "10", height: "10", rx: "2" }),
    /* @__PURE__ */ jsx("rect", { x: "18", y: "18", width: "10", height: "10", rx: "5", fill: "currentColor" })
  ] }),
  groundplane: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M4 22h24" }),
    /* @__PURE__ */ jsx("path", { d: "M8 22V10l8-4 8 4v12" }),
    /* @__PURE__ */ jsx("path", { d: "M8 16h16", strokeDasharray: "2 2" })
  ] }),
  jobforge: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M6 24h20" }),
    /* @__PURE__ */ jsx("path", { d: "M10 24V14h12v10" }),
    /* @__PURE__ */ jsx("path", { d: "M13 14V9h6v5M16 4v5" })
  ] }),
  skillsmith: /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("path", { d: "M16 4l3.5 7 7.5 1-5.5 5.3 1.3 7.7L16 21.4 9.2 25l1.3-7.7L5 12l7.5-1z" }) }),
  deckforge: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "4", y: "7", width: "24", height: "15", rx: "2" }),
    /* @__PURE__ */ jsx("path", { d: "M12 26h8M16 22v4M9 13h8M9 17h5" })
  ] }),
  proofpack: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("path", { d: "M8 4h11l5 5v19H8z" }),
    /* @__PURE__ */ jsx("path", { d: "M19 4v5h5" }),
    /* @__PURE__ */ jsx("path", { d: "M12 18l3 3 5-6" })
  ] }),
  fieldpack: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "5", y: "10", width: "22", height: "16", rx: "3" }),
    /* @__PURE__ */ jsx("path", { d: "M11 10V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3M5 16h22" })
  ] }),
  skillpack: /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("rect", { x: "5", y: "6", width: "22", height: "20", rx: "3" }),
    /* @__PURE__ */ jsx("path", { d: "M10 12h12M10 16h12M10 20h7" })
  ] })
};
var CELL_ORIGINS = [
  [4, 4],
  [18, 4],
  [4, 18],
  [18, 18]
];
function markCells(live, liveColor = "currentColor") {
  return CELL_ORIGINS.map(
    ([x, y], cell) => cell === live ? /* @__PURE__ */ jsx(
      "rect",
      {
        "data-cell": cell,
        "data-live": "",
        x,
        y,
        width: "10",
        height: "10",
        rx: "5",
        fill: liveColor,
        stroke: liveColor
      },
      cell
    ) : /* @__PURE__ */ jsx("rect", { "data-cell": cell, x, y, width: "10", height: "10", rx: "2", fill: "currentColor", fillOpacity: 0 }, cell)
  );
}
function Wordmark({ size = 24, live, liveColor }) {
  return /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 140 32", width: size * 140 / 32, height: size, role: "img", "aria-label": "uipack", style: { display: "block" }, children: [
    /* @__PURE__ */ jsx("g", { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: live === void 0 ? marks.uipack : markCells(live, liveColor) }),
    /* @__PURE__ */ jsx(
      "text",
      {
        x: "40",
        y: "22",
        fontSize: "18",
        fontWeight: 600,
        fontFamily: "var(--uipack-mono, var(--ui-font-label, ui-monospace, monospace))",
        letterSpacing: ".02em",
        fill: "currentColor",
        children: "uipack"
      }
    )
  ] });
}
export {
  Wordmark,
  markCells,
  marks
};
