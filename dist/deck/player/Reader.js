"use client";
// src/deck/player/Reader.tsx
import { useEffect, useRef } from "react";
import { useDetailStops } from "./details.js";
import { notesOf, pad } from "./format.js";
import { SlideThumbnail } from "./Layer.js";
import { jsx, jsxs } from "react/jsx-runtime";
function Reader({
  slides,
  theme,
  index = 0,
  open,
  onPresent
}) {
  const listRef = useRef(null);
  const openAt = useRef({ open, index });
  useEffect(() => {
    const { open: open2, index: index2 } = openAt.current;
    if (!open2) return;
    const raf = requestAnimationFrame(() => {
      const item = listRef.current?.children[index2];
      if (!item) return;
      item.scrollIntoView({ block: "start" });
      if (open2.focus) item.querySelector(".uipack-deck-read__present")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  return /* @__PURE__ */ jsxs("div", { className: "uipack-deck-read", children: [
    /* @__PURE__ */ jsxs("div", { className: "uipack-deck-read__head", children: [
      /* @__PURE__ */ jsxs("p", { children: [
        "Reading \xB7 ",
        slides.length,
        " slides"
      ] }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: () => onPresent(index), children: index > 0 ? `Present from ${pad(index + 1)}` : "Present" })
    ] }),
    /* @__PURE__ */ jsx("ol", { ref: listRef, children: slides.map((s, i) => /* @__PURE__ */ jsx(ReadItem, { slide: s, index: i, count: slides.length, theme, onPresent }, s.id)) })
  ] });
}
function ReadItem({
  slide: s,
  index: i,
  count,
  theme,
  onPresent
}) {
  const ref = useRef(null);
  const stops = useDetailStops(ref, s);
  const notes = notesOf(s);
  return /* @__PURE__ */ jsxs("li", { children: [
    /* @__PURE__ */ jsxs("div", { ref, className: "uipack-deck-read__stills", children: [
      /* @__PURE__ */ jsx(SlideThumbnail, { slide: s, index: i, count, theme }),
      stops.map((stop) => /* @__PURE__ */ jsxs("figure", { className: "uipack-deck-read__detail", children: [
        /* @__PURE__ */ jsx(SlideThumbnail, { slide: s, index: i, count, theme, step: stop.step }),
        /* @__PURE__ */ jsxs("figcaption", { children: [
          "Detail \xB7 ",
          stop.label
        ] })
      ] }, stop.step))
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "uipack-deck-read__notes", children: [
      /* @__PURE__ */ jsxs("p", { className: "uipack-deck-read__title", children: [
        /* @__PURE__ */ jsx("span", { children: pad(i + 1) }),
        " ",
        s.title
      ] }),
      /* @__PURE__ */ jsx("h2", { children: s.headline ?? s.title }),
      notes?.say && /* @__PURE__ */ jsx("p", { children: notes.say }),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          className: "uipack-deck-read__present",
          onClick: () => onPresent(i),
          "aria-label": `Present from here, slide ${i + 1}: ${s.title}`,
          children: "Present from here"
        }
      )
    ] })
  ] });
}
export {
  Reader
};
