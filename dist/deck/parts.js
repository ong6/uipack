"use client";
// src/deck/parts.tsx
import { createContext, useContext } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var DeckSlideContext = /* @__PURE__ */ createContext({
  step: Infinity,
  active: true,
  thumbnail: false,
  index: 0,
  count: 1
});
var useDeckSlide = () => useContext(DeckSlideContext);
var DeckBackdropContext = /* @__PURE__ */ createContext(null);
var useDeckBackdrop = () => useContext(DeckBackdropContext);
function Morph({
  id,
  as: Tag = "div",
  fit,
  className,
  style,
  children
}) {
  return /* @__PURE__ */ jsx(Tag, { "data-morph": id, "data-morph-fit": fit, className, style, children });
}
function Build({
  step,
  as: Tag = "div",
  className,
  style,
  children
}) {
  const { step: reached } = useDeckSlide();
  const built = reached >= step;
  return /* @__PURE__ */ jsx(
    Tag,
    {
      "data-build": step,
      "data-built": built ? "" : void 0,
      "aria-hidden": built ? void 0 : true,
      className,
      style,
      children
    }
  );
}
function Slide({
  eyebrow,
  footer,
  layout = "stack",
  className,
  children
}) {
  const { index, count } = useDeckSlide();
  return /* @__PURE__ */ jsxs("div", { className: ["uipack-deck-slide", className].filter(Boolean).join(" "), "data-layout": layout, children: [
    eyebrow && /* @__PURE__ */ jsxs("p", { className: "uipack-deck-eyebrow", children: [
      /* @__PURE__ */ jsx("span", { className: "uipack-deck-eyebrow__index", "aria-hidden": "true", children: String(index + 1).padStart(2, "0") }),
      eyebrow
    ] }),
    children,
    footer !== null && /* @__PURE__ */ jsxs("footer", { className: "uipack-deck-footer", "data-morph": "deck-footer", "data-morph-fit": "stretch", children: [
      /* @__PURE__ */ jsx("span", { children: footer }),
      /* @__PURE__ */ jsx("span", { className: "uipack-deck-progress", "aria-hidden": "true", children: Array.from({ length: count }, (_, i) => /* @__PURE__ */ jsx("i", { "data-done": i < index ? "" : void 0, "data-current": i === index ? "" : void 0 }, i)) }),
      /* @__PURE__ */ jsxs("span", { children: [
        String(index + 1).padStart(2, "0"),
        " / ",
        String(count).padStart(2, "0")
      ] })
    ] })
  ] });
}
export {
  Build,
  DeckBackdropContext,
  DeckSlideContext,
  Morph,
  Slide,
  useDeckBackdrop,
  useDeckSlide
};
