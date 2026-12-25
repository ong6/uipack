"use client";
// src/deck/DeckPlayer.tsx
import { useMemo, useRef, useState } from "react";
import { toneOf } from "./tone.js";
import { DeckBackdropContext } from "./parts.js";
import { usePrefersReducedMotion } from "../env.js";
import { useLayerFlight } from "../flight.js";
import { Controls } from "./player/Controls.js";
import { useNextCue } from "./player/cue.js";
import { Layer, useCanvasScale } from "./player/Layer.js";
import { Overview } from "./player/Overview.js";
import { Presenter } from "./player/Presenter.js";
import { PrintJob, Printout } from "./player/Print.js";
import { Reader } from "./player/Reader.js";
import { useDeckKeys, useSwipe } from "./player/useDeckKeys.js";
import { useDeckSync } from "./player/useDeckSync.js";
import { useFullscreen } from "./player/useFullscreen.js";
import { useHeadlineCheck } from "./player/headline.js";
import { startIndexOf, useDeckPosition } from "./player/usePosition.js";
import { useDeckTransition } from "./player/useTransition.js";
import { lintDeck } from "./storyline.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
function DeckPlayer(props) {
  if (props.slides.length === 0) return /* @__PURE__ */ jsx(EmptyDeck, { ...props });
  return /* @__PURE__ */ jsx(Player, { ...props });
}
function EmptyDeck({ title, theme, uiStyle, className }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: ["uipack-deck", className].filter(Boolean).join(" "),
      "data-theme": theme,
      "data-ui-style": uiStyle,
      role: "region",
      "aria-label": title,
      "aria-roledescription": "slide deck",
      children: /* @__PURE__ */ jsx("div", { className: "uipack-deck-stage uipack-deck-empty", children: /* @__PURE__ */ jsx("p", { children: "No slides" }) })
    }
  );
}
function Player({
  slides,
  id,
  title,
  theme,
  uiStyle,
  transition = "advance",
  backdrop = null,
  motion = "auto",
  mode = "audience",
  initial,
  onPositionChange,
  presenterHref,
  keyboard = "focus",
  view: initialView = "present",
  onViewChange,
  printNotes = false,
  lint = false,
  minutes,
  className
}) {
  const count = slides.length;
  const printTheme = theme ?? "light";
  const [overview, setOverview] = useState(false);
  const [reading, setReading] = useState(initialView === "read");
  const [readOpen, setReadOpen] = useState(
    () => startIndexOf(slides, initial?.slide) > 0 ? { focus: false } : null
  );
  const [printing, setPrinting] = useState(false);
  const prefersReduced = usePrefersReducedMotion();
  const reducedMotion = motion === "none" || prefersReduced;
  const { ref: stageRef, el: stageEl, scale } = useCanvasScale();
  const rootRef = useRef(null);
  const fromRef = useRef(null);
  const toRef = useRef(null);
  const overviewButtonRef = useRef(null);
  const lintKey = lint ? JSON.stringify(lint === true ? {} : lint) : "";
  const findings = useMemo(
    () => overview && lintKey ? lintDeck(slides, JSON.parse(lintKey)) : void 0,
    [overview, slides, lintKey]
  );
  const { settle, fly } = useLayerFlight(
    () => stageEl.current?.querySelectorAll(".uipack-deck-layer").forEach((el) => {
      el.style.zIndex = "";
      el.style.visibility = "";
      el.style.backfaceVisibility = "";
    })
  );
  const { view, viewRef, commit, go, next, prev, maxStep } = useDeckPosition({ slides, initial, toRef, settle });
  const { cue, stop } = useNextCue(mode === "presenter", toRef, view.index, view.step, maxStep, slides);
  useDeckTransition({ view, viewRef, commit, fromRef, toRef, scale, slides, transition, reducedMotion, fly, settle });
  useDeckSync({ id, view, viewRef, commit, go, slides, onPositionChange });
  const fullscreen = useFullscreen(rootRef);
  const openPresenter = () => {
    let href = presenterHref;
    if (!href) {
      const url = new URL(location.href);
      url.searchParams.set("presenter", "1");
      url.searchParams.set("slide", slides[view.index].id);
      href = url.toString();
    }
    window.open(href, `uipack-deck-speaker-${id}`, "popup,width=1280,height=820");
  };
  const openReader = () => {
    setReadOpen({ focus: true });
    setReading(true);
    onViewChange?.("read");
  };
  const closeOverview = () => {
    setOverview(false);
    requestAnimationFrame(() => overviewButtonRef.current?.focus());
  };
  const onKeyDown = useDeckKeys({
    rootRef,
    keyboard,
    enabled: !overview && !reading,
    actions: {
      next,
      prev,
      first: () => go(0, 0),
      last: () => go(count - 1, Infinity),
      overview: () => setOverview(true),
      fullscreen: fullscreen.toggle,
      presenter: mode === "presenter" ? void 0 : openPresenter
    }
  });
  const swipe = useSwipe(next, prev);
  const current = slides[view.index];
  useHeadlineCheck(toRef, current);
  const from = view.from ? slides[view.from.index] : null;
  const stepNow = Math.min(view.step, maxStep);
  const atStart = view.index === 0 && stepNow === 0;
  const atEnd = view.index === count - 1 && view.step >= maxStep;
  const stage = /* @__PURE__ */ jsx("div", { ref: stageRef, className: "uipack-deck-stage", "data-tone": toneOf(current), ...swipe, children: /* @__PURE__ */ jsxs("div", { className: "uipack-deck-canvas", style: { transform: `scale(${scale})`, visibility: scale ? void 0 : "hidden" }, children: [
    from && view.from && /* @__PURE__ */ jsx(
      Layer,
      {
        ref: fromRef,
        slide: from,
        index: view.from.index,
        count,
        step: view.from.step,
        active: false,
        theme,
        reducedMotion
      },
      `layer-${view.from.index}`
    ),
    /* @__PURE__ */ jsx(
      Layer,
      {
        ref: toRef,
        slide: current,
        index: view.index,
        count,
        step: view.step,
        active: true,
        theme,
        reducedMotion
      },
      `layer-${view.index}`
    )
  ] }) });
  const controls = /* @__PURE__ */ jsx(
    Controls,
    {
      slides,
      index: view.index,
      atStart,
      atEnd,
      mode,
      canFullscreen: fullscreen.available,
      fullscreen: fullscreen.fullscreen,
      overviewButtonRef,
      onPrev: prev,
      onNext: next,
      onRead: openReader,
      onPrint: () => setPrinting(true),
      onOverview: () => setOverview(true),
      onPresenter: openPresenter,
      onFullscreen: fullscreen.toggle
    }
  );
  return /* @__PURE__ */ jsx(DeckBackdropContext.Provider, { value: backdrop, children: /* @__PURE__ */ jsxs(
    "div",
    {
      ref: rootRef,
      className: ["uipack-deck", className].filter(Boolean).join(" "),
      "data-theme": initialView === "print" ? printTheme : theme,
      "data-ui-style": uiStyle,
      "data-mode": mode,
      "data-motion": reducedMotion ? "none" : "auto",
      "data-index": view.index,
      "data-step": Number.isFinite(view.step) ? view.step : "all",
      "data-transitioning": view.from ? "" : void 0,
      role: "region",
      "aria-label": title,
      "aria-roledescription": "slide deck",
      "aria-keyshortcuts": "ArrowLeft ArrowRight Space Home End G F S",
      tabIndex: 0,
      onKeyDown,
      children: [
        initialView === "print" ? /* @__PURE__ */ jsx(Printout, { slides, theme: printTheme, notes: printNotes, inPlace: true }) : reading ? /* @__PURE__ */ jsx(
          Reader,
          {
            slides,
            theme,
            index: view.index,
            open: readOpen,
            onPresent: (i) => {
              setReading(false);
              onViewChange?.("present");
              go(i, 0);
              requestAnimationFrame(() => {
                const root = rootRef.current;
                if (!root) return;
                root.focus({ preventScroll: true });
                const { top, bottom } = root.getBoundingClientRect();
                if (top < 0 || bottom > window.innerHeight)
                  root.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
              });
            }
          }
        ) : /* @__PURE__ */ jsxs(Fragment, { children: [
          mode === "audience" && // Shown on a phone only (deck.css): a 1920px slide is drawn at a fifth of its size there.
          /* @__PURE__ */ jsxs("p", { className: "uipack-deck-phone-hint", children: [
            "Slides are small on a phone; the read view is easier.",
            " ",
            /* @__PURE__ */ jsx("button", { type: "button", onClick: openReader, children: "Read view" })
          ] }),
          mode === "presenter" ? /* @__PURE__ */ jsx(
            Presenter,
            {
              slides,
              index: view.index,
              theme,
              stage,
              cue,
              stop,
              minutes: minutes ?? (typeof lint === "object" ? lint.minutes : void 0)
            }
          ) : stage,
          controls
        ] }),
        printing && /* @__PURE__ */ jsx(
          PrintJob,
          {
            uiStyle,
            slides,
            theme: printTheme,
            title,
            notes: printNotes,
            onDone: () => {
              setPrinting(false);
              rootRef.current?.focus({ preventScroll: true });
            }
          }
        ),
        /* @__PURE__ */ jsxs("p", { className: "uipack-deck-sr", "aria-live": "polite", children: [
          "Slide ",
          view.index + 1,
          " of ",
          count,
          ": ",
          current.title
        ] }),
        overview && /* @__PURE__ */ jsx(
          Overview,
          {
            slides,
            index: view.index,
            theme,
            findings,
            onPick: (i) => {
              go(i, 0);
              setOverview(false);
              requestAnimationFrame(() => rootRef.current?.focus({ preventScroll: true }));
            },
            onClose: closeOverview
          }
        )
      ]
    }
  ) });
}
export {
  DeckPlayer
};
