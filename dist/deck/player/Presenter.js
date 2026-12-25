"use client";
// src/deck/player/Presenter.tsx
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "../../env.js";
import { SLIDE_ROLES, WORDS_PER_MINUTE } from "../storyline.js";
import { notesOf, pad } from "./format.js";
import { SlideThumbnail } from "./Layer.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var clock = (seconds) => {
  const s = Math.round(seconds);
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
};
function slidePlan(slides, budget) {
  const own = slides.map(
    (s) => s.role === "appendix" ? 0 : (notesOf(s)?.say.match(/\S+/g)?.length ?? 0) / WORDS_PER_MINUTE * 60
  );
  const total = own.reduce((a, b) => a + b, 0);
  const k = budget && total ? budget / total : 1;
  let at = 0;
  return own.map((sec) => {
    const start = at;
    at += sec * k;
    return { start, end: at };
  });
}
function Presenter({
  slides,
  index,
  theme,
  stage,
  cue,
  stop,
  minutes
}) {
  const [started, setStarted] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1e3);
    return () => clearInterval(t);
  }, []);
  const hydrated = useHydrated();
  const elapsed = hydrated ? Math.max(0, Math.floor((now - started) / 1e3)) : 0;
  const plan = slidePlan(slides, minutes ? minutes * 60 : void 0);
  const budget = plan.length ? plan[plan.length - 1].end : 0;
  const { start, end } = plan[index] ?? { start: 0, end: 0 };
  const drift = elapsed > end ? elapsed - end : elapsed < start ? elapsed - start : 0;
  const pace = Math.abs(drift) < 15 ? "on pace" : drift > 0 ? `${clock(drift)} behind` : `${clock(-drift)} ahead`;
  const notes = notesOf(slides[index]);
  const notesRef = useRef(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = notesRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const check = () => setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 4);
    check();
    el.addEventListener("scroll", check, { passive: true });
    el.addEventListener("toggle", check, true);
    const ro = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(check);
    ro?.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      el.removeEventListener("toggle", check, true);
      ro?.disconnect();
    };
  }, [index, stop]);
  const upcoming = slides[index + 1];
  const role = slides[index].role;
  const stopSay = stop ? notes?.stops?.[stop] : void 0;
  return /* @__PURE__ */ jsxs("div", { className: "uipack-deck-presenter", children: [
    /* @__PURE__ */ jsxs("div", { className: "uipack-deck-presenter__current", children: [
      stage,
      /* @__PURE__ */ jsxs("div", { className: "uipack-deck-presenter__under", children: [
        /* @__PURE__ */ jsxs("section", { className: "uipack-deck-presenter__press", children: [
          /* @__PURE__ */ jsx("h3", { children: "Next press" }),
          cue && /* @__PURE__ */ jsx("p", { className: "uipack-deck-presenter__cue", children: cue })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "uipack-deck-presenter__next", children: [
          /* @__PURE__ */ jsx("h3", { children: "Next slide" }),
          upcoming ? /* @__PURE__ */ jsx(SlideThumbnail, { slide: upcoming, index: index + 1, count: slides.length, theme }) : /* @__PURE__ */ jsx("p", { className: "uipack-deck-presenter__end", children: "End of deck" })
        ] }),
        /* @__PURE__ */ jsxs("section", { className: "uipack-deck-presenter__clock", children: [
          /* @__PURE__ */ jsxs("span", { role: "timer", children: [
            /* @__PURE__ */ jsx("span", { className: "uipack-deck-sr", children: "Elapsed time " }),
            clock(elapsed)
          ] }),
          budget > 0 && /* @__PURE__ */ jsxs("span", { className: "uipack-deck-presenter__budget", children: [
            /* @__PURE__ */ jsxs("span", { children: [
              /* @__PURE__ */ jsx("span", { className: "uipack-deck-sr", children: minutes ? "Time budget " : "Talk track length " }),
              "/ ",
              clock(budget)
            ] }),
            /* @__PURE__ */ jsxs(
              "span",
              {
                className: "uipack-deck-presenter__pace",
                "data-pace": Math.abs(drift) < 15 ? "on" : drift > 0 ? "behind" : "ahead",
                children: [
                  pace,
                  " \xB7 this slide ",
                  clock(start),
                  "\u2013",
                  clock(end)
                ]
              }
            ),
            /* @__PURE__ */ jsxs("span", { className: "uipack-deck-presenter__bar", "aria-hidden": "true", children: [
              /* @__PURE__ */ jsx("i", { style: { left: `${start / budget * 100}%`, width: `${(end - start) / budget * 100}%` } }),
              /* @__PURE__ */ jsx("b", { style: { left: `${Math.min(1, elapsed / budget) * 100}%` } })
            ] })
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => {
                setStarted(Date.now());
                setNow(Date.now());
              },
              children: "Reset clock"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("aside", { className: "uipack-deck-presenter__side", children: [
      /* @__PURE__ */ jsxs(
        "section",
        {
          ref: notesRef,
          className: "uipack-deck-presenter__notes",
          tabIndex: 0,
          "aria-label": "Talk track",
          "data-more": more ? "" : void 0,
          children: [
            role && /* @__PURE__ */ jsxs("p", { className: "uipack-deck-presenter__role", children: [
              /* @__PURE__ */ jsx("b", { children: SLIDE_ROLES[role].label }),
              " answers \u201C",
              SLIDE_ROLES[role].question,
              "\u201D"
            ] }),
            stopSay && notes ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("h3", { children: "Say at this stop" }),
              /* @__PURE__ */ jsx("p", { children: stopSay }),
              /* @__PURE__ */ jsxs("details", { className: "uipack-deck-presenter__track", children: [
                /* @__PURE__ */ jsx("summary", { children: "The whole slide's track" }),
                /* @__PURE__ */ jsx("p", { children: notes.say })
              ] })
            ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("h3", { children: "Say" }),
              /* @__PURE__ */ jsx("p", { children: notes?.say ?? "No talk track for this slide." })
            ] }),
            notes?.delivery && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("h3", { children: "Delivery" }),
              /* @__PURE__ */ jsx("p", { children: notes.delivery })
            ] }),
            notes?.next && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("h3", { children: "Bridge" }),
              /* @__PURE__ */ jsx("p", { children: notes.next })
            ] })
          ]
        }
      ),
      more && /* @__PURE__ */ jsx("p", { className: "uipack-deck-presenter__more", "aria-hidden": "true", children: "More below \u2193" })
    ] })
  ] });
}
export {
  Presenter,
  slidePlan
};
