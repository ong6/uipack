// src/deck/consulting/HarveyTable.tsx
import { harveyQuarters, harveyWedge } from "./scale.js";
import { jsx, jsxs } from "react/jsx-runtime";
var LEVEL_WORDS = ["None", "Low", "Medium", "High", "Full"];
function HarveyBall({ level, size = 36, label }) {
  const q = harveyQuarters(level);
  const r = size / 2 - 1.5;
  const c = size / 2;
  const decorative = label === "";
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className: "uipack-cx-harvey",
      width: size,
      height: size,
      viewBox: `0 0 ${size} ${size}`,
      role: decorative ? void 0 : "img",
      "aria-label": decorative ? void 0 : label ?? `${LEVEL_WORDS[q]} (${q} of 4)`,
      "aria-hidden": decorative ? true : void 0,
      "data-level": q,
      children: [
        /* @__PURE__ */ jsx("circle", { className: "uipack-cx-harvey__ring", cx: c, cy: c, r }),
        q > 0 && /* @__PURE__ */ jsx("path", { className: "uipack-cx-harvey__fill", d: harveyWedge(q, c, c, r) })
      ]
    }
  );
}
function HarveyTable({
  columns,
  rows,
  corner = "Option",
  showKey = true,
  keyNote = "Full ball = most favourable"
}) {
  return /* @__PURE__ */ jsxs("div", { className: "uipack-cx-harvey-table", children: [
    /* @__PURE__ */ jsxs("table", { children: [
      /* @__PURE__ */ jsxs("colgroup", { children: [
        /* @__PURE__ */ jsx("col", {}),
        columns.map((c) => /* @__PURE__ */ jsx("col", { style: c.width ? { width: c.width } : void 0 }, c.key))
      ] }),
      /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
        /* @__PURE__ */ jsx("th", { scope: "col", children: corner }),
        columns.map((c) => /* @__PURE__ */ jsx("th", { scope: "col", "data-kind": c.kind ?? "harvey", children: c.label }, c.key))
      ] }) }),
      /* @__PURE__ */ jsx("tbody", { children: rows.map((r, i) => /* @__PURE__ */ jsxs("tr", { "data-highlight": r.highlight ? "" : void 0, children: [
        /* @__PURE__ */ jsxs("th", { scope: "row", children: [
          /* @__PURE__ */ jsxs("span", { className: "uipack-cx-harvey-table__name", children: [
            r.label,
            r.highlight && /* @__PURE__ */ jsx("em", { children: r.tag ?? "Recommended" })
          ] }),
          r.detail && /* @__PURE__ */ jsx("span", { className: "uipack-cx-harvey-table__detail", children: r.detail })
        ] }),
        columns.map((c) => {
          const v = r.cells[c.key];
          return /* @__PURE__ */ jsx("td", { "data-kind": c.kind ?? "harvey", children: (c.kind ?? "harvey") === "harvey" && typeof v === "number" ? /* @__PURE__ */ jsx(HarveyBall, { level: v }) : v }, c.key);
        })
      ] }, i)) })
    ] }),
    showKey && /* @__PURE__ */ jsxs("p", { className: "uipack-cx-harvey-key", children: [
      LEVEL_WORDS.map((w, q) => /* @__PURE__ */ jsxs("span", { children: [
        /* @__PURE__ */ jsx(HarveyBall, { level: q, size: 24, label: "" }),
        w
      ] }, w)),
      keyNote && /* @__PURE__ */ jsx("span", { className: "uipack-cx-harvey-key__note", children: keyNote })
    ] })
  ] });
}
export {
  HarveyBall,
  HarveyTable
};
