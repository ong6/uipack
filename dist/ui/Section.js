// src/ui/Section.tsx
import { useId } from "react";
import { DimensionRule } from "./DimensionRule.js";
import { classes } from "./links.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Section({ id, title, eyebrow, note, rule = false, level = 2, className, children }) {
  const auto = useId();
  const titleId = `${id ?? auto}-title`;
  const Heading = `h${level}`;
  return /* @__PURE__ */ jsxs("section", { id, className: classes("uipack-section", className), "data-level": level, "aria-labelledby": titleId, children: [
    rule ? /* @__PURE__ */ jsx(DimensionRule, {}) : null,
    /* @__PURE__ */ jsx("div", { className: "uipack-section__head", children: /* @__PURE__ */ jsxs("div", { className: "uipack-section__row", "data-note": note ? "" : void 0, children: [
      /* @__PURE__ */ jsxs("div", { children: [
        eyebrow ? /* @__PURE__ */ jsx("p", { className: "uipack-section__eyebrow", children: eyebrow }) : null,
        /* @__PURE__ */ jsx(Heading, { id: titleId, className: "uipack-section__title", children: title })
      ] }),
      note ? /* @__PURE__ */ jsx("div", { className: "uipack-section__note", children: note }) : null
    ] }) }),
    children
  ] });
}
export {
  Section
};
