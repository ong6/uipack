// src/deck/archetypes.tsx
import { Slide } from "./parts.js";
import { jsx, jsxs } from "react/jsx-runtime";
function PointsSlide({ eyebrow, headline, points, source, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "points", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    /* @__PURE__ */ jsx("ul", { className: "uipack-deck-points", children: points.map((p) => /* @__PURE__ */ jsx("li", { children: p }, p)) }),
    source && /* @__PURE__ */ jsx("p", { className: "uipack-deck-label uipack-deck-points__source", children: source })
  ] });
}
function SectionSlide({ eyebrow, headline, number, lede, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "section", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    lede && /* @__PURE__ */ jsx("p", { className: "uipack-deck-lede", children: lede }),
    /* @__PURE__ */ jsx("p", { className: "uipack-deck-section-number", "aria-hidden": "true", children: number })
  ] });
}
function QuoteSlide({ eyebrow, headline, quote, attribution, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "quote", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    /* @__PURE__ */ jsxs("figure", { className: "uipack-deck-quote", children: [
      /* @__PURE__ */ jsx("blockquote", { children: /* @__PURE__ */ jsx("p", { children: quote }) }),
      /* @__PURE__ */ jsx("figcaption", { className: "uipack-deck-label", children: attribution })
    ] })
  ] });
}
function FactSlide({ eyebrow, headline, value, unit, baseline, source, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "fact", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    /* @__PURE__ */ jsxs("div", { className: "uipack-deck-fact", children: [
      /* @__PURE__ */ jsxs("p", { className: "uipack-deck-number", children: [
        value,
        unit && /* @__PURE__ */ jsx("span", { className: "uipack-deck-fact__unit", children: unit })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "uipack-deck-fact__baseline", children: baseline })
    ] }),
    source && /* @__PURE__ */ jsx("p", { className: "uipack-deck-label uipack-deck-fact__source", children: source })
  ] });
}
function EndSlide({ eyebrow, headline, action, owner, date, lede, footer }) {
  return /* @__PURE__ */ jsxs(Slide, { eyebrow, footer, layout: "end", children: [
    /* @__PURE__ */ jsx("h2", { className: "uipack-deck-heading", children: headline }),
    lede && /* @__PURE__ */ jsx("p", { className: "uipack-deck-lede", children: lede }),
    /* @__PURE__ */ jsxs("dl", { className: "uipack-deck-end", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("dt", { className: "uipack-deck-label", children: "Decision" }),
        /* @__PURE__ */ jsx("dd", { children: action })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("dt", { className: "uipack-deck-label", children: "Owner" }),
        /* @__PURE__ */ jsx("dd", { children: owner })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("dt", { className: "uipack-deck-label", children: "By" }),
        /* @__PURE__ */ jsx("dd", { children: date })
      ] })
    ] })
  ] });
}
function pointsSlide({ eyebrow, headline, points, source, footer, ...meta }) {
  return {
    ...meta,
    headline,
    eyebrow,
    points,
    source,
    ...source ? { slots: { source } } : {},
    render: () => /* @__PURE__ */ jsx(PointsSlide, { eyebrow, headline, points, source, footer })
  };
}
function sectionSlide({ eyebrow, headline, number, lede, footer, ...meta }) {
  return {
    ...meta,
    headline,
    eyebrow,
    lede,
    slots: { number },
    render: () => /* @__PURE__ */ jsx(SectionSlide, { eyebrow, headline, number, lede, footer })
  };
}
function quoteSlide({ eyebrow, headline, quote, attribution, footer, ...meta }) {
  return {
    ...meta,
    headline,
    eyebrow,
    slots: { quote, attribution },
    render: () => /* @__PURE__ */ jsx(QuoteSlide, { eyebrow, headline, quote, attribution, footer })
  };
}
function factSlide({
  eyebrow,
  headline,
  value,
  unit,
  baseline,
  source,
  footer,
  ...meta
}) {
  return {
    ...meta,
    headline,
    eyebrow,
    source,
    slots: { value, baseline, ...unit ? { unit } : {}, ...source ? { source } : {} },
    render: () => /* @__PURE__ */ jsx(
      FactSlide,
      {
        eyebrow,
        headline,
        value,
        unit,
        baseline,
        source,
        footer
      }
    )
  };
}
function endSlide({
  eyebrow,
  headline,
  action,
  owner,
  date,
  lede,
  footer,
  ...meta
}) {
  return {
    ...meta,
    headline,
    eyebrow,
    lede,
    slots: { action, owner, date },
    render: () => /* @__PURE__ */ jsx(EndSlide, { eyebrow, headline, action, owner, date, lede, footer })
  };
}
export {
  EndSlide,
  FactSlide,
  PointsSlide,
  QuoteSlide,
  SectionSlide,
  endSlide,
  factSlide,
  pointsSlide,
  quoteSlide,
  sectionSlide
};
