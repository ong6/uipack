"use client";
// src/deck/consulting/frame.tsx
import { Children } from "react";
import { Morph, useDeckSlide } from "../parts.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var cx = (...names) => names.filter(Boolean).join(" ");
function Tracker({ sections, current }) {
  const at = typeof current === "number" ? current : sections.indexOf(current);
  return /* @__PURE__ */ jsx("nav", { className: "uipack-cx-tracker", "aria-label": "Sections", children: /* @__PURE__ */ jsx("ol", { children: sections.map((s, i) => /* @__PURE__ */ jsxs("li", { "aria-current": i === at ? "step" : void 0, "data-done": i < at ? "" : void 0, children: [
    /* @__PURE__ */ jsx("i", { "aria-hidden": "true" }),
    s
  ] }, s)) }) });
}
function ConsultingSlide({
  tracker,
  title,
  subtitle,
  sticker,
  takeaway,
  takeawayLabel = "So what",
  notes,
  source,
  label,
  slideNumber,
  rows,
  className,
  children
}) {
  const { index } = useDeckSlide();
  const pageNum = slideNumber ?? index + 1;
  return /* @__PURE__ */ jsxs("div", { className: cx("uipack-deck-slide uipack-cx-slide", className), children: [
    (tracker || sticker) && /* @__PURE__ */ jsxs("div", { className: "uipack-cx-top", children: [
      tracker ? /* @__PURE__ */ jsx(Tracker, { ...tracker }) : /* @__PURE__ */ jsx("span", {}),
      sticker && /* @__PURE__ */ jsx("p", { className: "uipack-cx-sticker", children: sticker })
    ] }),
    /* @__PURE__ */ jsxs("header", { className: "uipack-cx-head", children: [
      /* @__PURE__ */ jsx("h2", { className: "uipack-cx-title", children: Children.map(title, (child) => typeof child === "string" ? /* @__PURE__ */ jsx("span", { children: child }) : child) }),
      subtitle && /* @__PURE__ */ jsx("p", { className: "uipack-cx-subtitle", children: subtitle })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "uipack-cx-body", style: rows ? { gridTemplateRows: rows } : void 0, children }),
    takeaway && /* @__PURE__ */ jsxs("aside", { className: "uipack-cx-takeaway", "aria-label": "So what", children: [
      /* @__PURE__ */ jsx("b", { children: takeawayLabel }),
      /* @__PURE__ */ jsx("p", { children: takeaway })
    ] }),
    /* @__PURE__ */ jsxs("footer", { className: "uipack-deck-footer uipack-cx-footer", children: [
      /* @__PURE__ */ jsxs("div", { className: "uipack-cx-footer__notes", children: [
        notes && notes.length > 0 && /* @__PURE__ */ jsx("ol", { children: notes.map((n, i) => /* @__PURE__ */ jsxs("li", { children: [
          /* @__PURE__ */ jsx("span", { children: i + 1 }),
          n
        ] }, i)) }),
        source && /* @__PURE__ */ jsxs("p", { children: [
          /* @__PURE__ */ jsx("b", { children: "Source:" }),
          " ",
          source
        ] })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "uipack-cx-footer__page", children: [
        label && /* @__PURE__ */ jsx("span", { children: label }),
        /* @__PURE__ */ jsx("b", { children: String(pageNum).padStart(2, "0") })
      ] })
    ] })
  ] });
}
function Ref({ n }) {
  return /* @__PURE__ */ jsx("sup", { className: "uipack-cx-ref", children: n });
}
var placement = ({ cols = 12, rows = 1, col, row }) => ({
  gridColumn: col ? `${col} / span ${cols}` : `span ${cols}`,
  gridRow: row ? `${row} / span ${rows}` : `span ${rows}`
});
function Panel({ title, unit, callout, morphId, emphasis, className, children, ...grid }) {
  const body = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("header", { className: "uipack-cx-panel__head", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { children: title }),
        unit && /* @__PURE__ */ jsx("p", { children: unit })
      ] }),
      callout && /* @__PURE__ */ jsx("p", { className: "uipack-cx-panel__callout", children: callout })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "uipack-cx-panel__body", children })
  ] });
  const props = {
    className: cx("uipack-cx-panel", emphasis && "uipack-cx-panel--emphasis", className),
    style: placement(grid)
  };
  return morphId ? /* @__PURE__ */ jsx(Morph, { id: morphId, as: "section", fit: "stretch", ...props, children: /* @__PURE__ */ jsx("div", { className: "uipack-cx-panel__inner", children: body }) }) : /* @__PURE__ */ jsx("section", { ...props, children: /* @__PURE__ */ jsx("div", { className: "uipack-cx-panel__inner", children: body }) });
}
function SoWhat({ title = "So what", children, ...grid }) {
  return /* @__PURE__ */ jsxs("aside", { className: "uipack-cx-sowhat", style: placement(grid), "aria-label": "So what", children: [
    /* @__PURE__ */ jsx("b", { children: title }),
    /* @__PURE__ */ jsx("div", { children })
  ] });
}
export {
  ConsultingSlide,
  Panel,
  Ref,
  SoWhat,
  Tracker
};
