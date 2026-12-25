// src/ui/DimensionRule.tsx
import { classes } from "./links.js";
import { jsx } from "react/jsx-runtime";
function DimensionRule({ label, className }) {
  const labelled = label !== void 0 && label !== null && label !== "";
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: classes("uipack-dimension", className),
      "data-labelled": labelled ? "" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      children: labelled ? /* @__PURE__ */ jsx("span", { className: "uipack-dimension__label", children: label }) : null
    }
  );
}
export {
  DimensionRule
};
