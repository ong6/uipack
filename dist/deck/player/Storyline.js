"use client";
// src/deck/player/Storyline.tsx
import { storylineOf, talkSeconds } from "../storyline.js";
import { pad } from "./format.js";
import { jsx, jsxs } from "react/jsx-runtime";
var severityLabel = { error: "Fix", warn: "Check", tip: "Tip" };
function Storyline({
  slides,
  index,
  findings,
  onPick
}) {
  const entries = storylineOf(slides);
  const deckWide = findings?.filter((f) => !f.slideId) ?? [];
  const minutes = Math.round(talkSeconds(slides) / 6) / 10;
  return /* @__PURE__ */ jsxs("div", { className: "uipack-deck-storyline", children: [
    /* @__PURE__ */ jsxs("p", { className: "uipack-deck-storyline__intro", children: [
      "Read only the headlines. They should make the whole argument. Talk track \u2248 ",
      minutes,
      " min."
    ] }),
    deckWide.length > 0 && /* @__PURE__ */ jsx("ul", { className: "uipack-deck-storyline__findings", "aria-label": "Deck checks", children: deckWide.map((f, i) => /* @__PURE__ */ jsxs("li", { "data-severity": f.severity, children: [
      /* @__PURE__ */ jsx("b", { children: severityLabel[f.severity] }),
      " ",
      f.message
    ] }, i)) }),
    /* @__PURE__ */ jsx("ol", { children: entries.map((e, i) => {
      const own = findings?.filter((f) => f.slideId === e.id) ?? [];
      return /* @__PURE__ */ jsxs("li", { "data-appendix": e.appendix ? "" : void 0, children: [
        /* @__PURE__ */ jsxs("button", { type: "button", "data-tile": "", "aria-current": i === index ? "true" : void 0, onClick: () => onPick(i), children: [
          /* @__PURE__ */ jsx("span", { className: "uipack-deck-storyline__num", children: pad(e.number) }),
          /* @__PURE__ */ jsx("span", { className: "uipack-deck-storyline__role", children: e.roleLabel ?? "\u2014" }),
          /* @__PURE__ */ jsx("span", { className: "uipack-deck-storyline__title", children: e.title })
        ] }),
        own.length > 0 && /* @__PURE__ */ jsx("ul", { className: "uipack-deck-storyline__findings", children: own.map((f, j) => /* @__PURE__ */ jsxs("li", { "data-severity": f.severity, children: [
          /* @__PURE__ */ jsx("b", { children: severityLabel[f.severity] }),
          " ",
          f.message
        ] }, j)) })
      ] }, e.id);
    }) })
  ] });
}
export {
  Storyline
};
