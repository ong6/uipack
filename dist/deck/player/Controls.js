"use client";
// src/deck/player/Controls.tsx
import { pad, railAt } from "./format.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function Controls({
  slides,
  index,
  atStart,
  atEnd,
  mode,
  canFullscreen,
  fullscreen,
  overviewButtonRef,
  onPrev,
  onNext,
  onRead,
  onPrint,
  onOverview,
  onPresenter,
  onFullscreen
}) {
  const count = slides.length;
  return /* @__PURE__ */ jsxs("div", { className: "uipack-deck-controls", children: [
    /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-deck-step", onClick: onPrev, disabled: atStart, "aria-label": "Previous", children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2190" }) }),
    /* @__PURE__ */ jsxs("div", { className: "uipack-deck-rail", "aria-hidden": "true", children: [
      slides.map((s, i) => /* @__PURE__ */ jsx("span", { style: { left: railAt(i, count) }, "data-passed": i <= index ? "" : void 0 }, s.id)),
      /* @__PURE__ */ jsx("i", { style: { left: railAt(index, count) } })
    ] }),
    /* @__PURE__ */ jsxs("span", { className: "uipack-deck-counter", children: [
      pad(index + 1),
      " / ",
      pad(count)
    ] }),
    /* @__PURE__ */ jsx("button", { type: "button", className: "uipack-deck-step", onClick: onNext, disabled: atEnd, "aria-label": "Next", children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: "\u2192" }) }),
    /* @__PURE__ */ jsxs("span", { className: "uipack-deck-tools", children: [
      mode === "audience" && /* @__PURE__ */ jsx("button", { type: "button", onClick: onRead, children: "Read" }),
      mode === "audience" && /* @__PURE__ */ jsx("button", { type: "button", onClick: onPrint, title: "Download as PDF or print: one slide per 16:9 page", children: /* @__PURE__ */ jsx(Label, { long: "PDF / Print", short: "PDF" }) }),
      /* @__PURE__ */ jsx("button", { type: "button", ref: overviewButtonRef, onClick: onOverview, "aria-keyshortcuts": "G", children: /* @__PURE__ */ jsx(Label, { long: "All slides", short: "Slides" }) }),
      mode === "audience" && /* @__PURE__ */ jsx("button", { type: "button", onClick: onPresenter, "aria-keyshortcuts": "S", children: /* @__PURE__ */ jsx(Label, { long: "Speaker view", short: "Speaker" }) }),
      canFullscreen && /* @__PURE__ */ jsx("button", { type: "button", onClick: onFullscreen, "aria-keyshortcuts": "F", "aria-pressed": fullscreen, children: fullscreen ? /* @__PURE__ */ jsx(Label, { long: "Exit full screen", short: "Exit" }) : "Full screen" })
    ] })
  ] });
}
function Label({ long, short }) {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-deck-tool-long", children: long }),
    /* @__PURE__ */ jsx("span", { className: "uipack-deck-tool-short", "aria-hidden": "true", children: short })
  ] });
}
export {
  Controls
};
