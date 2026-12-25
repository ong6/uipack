// src/ui/SiteMark.tsx
import { markCells } from "../marks/index.js";
import { classes } from "./links.js";
import { ongSites, sheetOf } from "./sites.js";
import { jsx } from "react/jsx-runtime";
function SiteMark({ sites = ongSites, current, size = 22, hop = true, className }) {
  const { cell } = sheetOf(sites, current);
  return /* @__PURE__ */ jsx(Mark, { cell, dot: "var(--ui-accent-fill)", size, hop, className });
}
function Mark({
  cell,
  dot = "currentColor",
  size,
  hop = false,
  className
}) {
  return /* @__PURE__ */ jsx(
    "svg",
    {
      className: classes("uipack-sitemark", className),
      "data-hop": hop ? "" : void 0,
      viewBox: "3 3 26 26",
      width: size,
      height: size,
      "aria-hidden": "true",
      focusable: "false",
      children: /* @__PURE__ */ jsx("g", { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", children: markCells(cell, dot) })
    }
  );
}
export {
  Mark,
  SiteMark
};
