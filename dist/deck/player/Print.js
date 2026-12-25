"use client";
// src/deck/player/Print.tsx
import { useEffect, useRef } from "react";
import { toneOf } from "../tone.js";
import { createPortal } from "react-dom";
import { useLatest } from "../../env.js";
import { useDetailStops } from "./details.js";
import { notesOf, pad } from "./format.js";
import { Layer } from "./Layer.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function Printout({
  slides,
  theme,
  notes = false,
  inPlace = false
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: "uipack-deck-print",
      "data-notes": notes ? "" : void 0,
      tabIndex: inPlace ? 0 : void 0,
      role: inPlace ? "region" : void 0,
      "aria-label": inPlace ? "Printable pages" : void 0,
      children: slides.map((s, i) => /* @__PURE__ */ jsx(PrintSlide, { slide: s, index: i, count: slides.length, theme, notes }, s.id))
    }
  );
}
function PrintSlide({
  slide: s,
  index: i,
  count,
  theme,
  notes
}) {
  const ref = useRef(null);
  const stops = useDetailStops(ref, s);
  const talk = notesOf(s);
  const sayAt = (stop) => stop ? talk?.stops?.[stop.id] ?? talk?.say : talk?.say;
  const page = (step, stop) => {
    const detail = stop?.label;
    const say = sayAt(stop);
    return /* @__PURE__ */ jsxs(
      "section",
      {
        ref: detail ? void 0 : ref,
        className: "uipack-deck-print__page",
        "data-tone": toneOf(s),
        "data-detail": detail ? "" : void 0,
        "aria-label": `${pad(i + 1)}: ${s.title}${detail ? `, detail: ${detail}` : ""}`,
        children: [
          /* @__PURE__ */ jsx("div", { className: "uipack-deck-print__slide", children: /* @__PURE__ */ jsx("div", { className: "uipack-deck-canvas", children: /* @__PURE__ */ jsx(Layer, { slide: s, index: i, count, step, active: false, thumbnail: true, theme, reducedMotion: true }) }) }),
          notes && /* @__PURE__ */ jsxs("div", { className: "uipack-deck-print__notes", "data-theme": "light", children: [
            /* @__PURE__ */ jsxs("p", { className: "uipack-deck-print__title", children: [
              /* @__PURE__ */ jsx("span", { children: pad(i + 1) }),
              " ",
              s.title,
              detail && /* @__PURE__ */ jsx(Fragment, { children: " \xB7 detail" })
            ] }),
            /* @__PURE__ */ jsx("h2", { children: detail ?? s.headline ?? s.title }),
            !detail && talk?.delivery && /* @__PURE__ */ jsxs("p", { className: "uipack-deck-print__cue", children: [
              /* @__PURE__ */ jsx("b", { children: "Delivery" }),
              " ",
              talk.delivery
            ] }),
            !detail && talk?.next && /* @__PURE__ */ jsxs("p", { className: "uipack-deck-print__cue", children: [
              /* @__PURE__ */ jsx("b", { children: "Next" }),
              " ",
              talk.next
            ] })
          ] }),
          notes && say && /* @__PURE__ */ jsxs("div", { className: "uipack-deck-print__say", "data-theme": "light", children: [
            /* @__PURE__ */ jsx("b", { children: "Say" }),
            /* @__PURE__ */ jsx("p", { children: say })
          ] })
        ]
      },
      step
    );
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    page(Infinity),
    stops.map((stop) => page(stop.step, stop))
  ] });
}
function PrintJob({
  slides,
  theme,
  uiStyle,
  title,
  notes,
  onDone
}) {
  const doneRef = useLatest(onDone);
  useEffect(() => {
    let cancelled = false;
    const previous = document.title;
    const finish = () => {
      window.removeEventListener("afterprint", finish);
      window.removeEventListener("focus", finish);
      document.title = previous;
      if (!cancelled) doneRef.current();
      cancelled = true;
    };
    const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
    void (async () => {
      await (document.fonts?.ready ?? Promise.resolve());
      await frame();
      await frame();
      if (cancelled) return;
      document.title = title;
      window.addEventListener("afterprint", finish);
      window.print();
      setTimeout(() => !cancelled && window.addEventListener("focus", finish, { once: true }), 0);
    })();
    return () => {
      cancelled = true;
      window.removeEventListener("afterprint", finish);
      window.removeEventListener("focus", finish);
      document.title = previous;
    };
  }, [title, doneRef]);
  return createPortal(
    /* @__PURE__ */ jsx("div", { className: "uipack-deck-print-root", children: /* @__PURE__ */ jsx("div", { className: "uipack-deck", "data-theme": theme, "data-ui-style": uiStyle, children: /* @__PURE__ */ jsx(Printout, { slides, theme, notes }) }) }),
    document.body
  );
}
export {
  PrintJob,
  Printout
};
