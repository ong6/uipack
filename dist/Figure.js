"use client";
// src/Figure.tsx
import { CanvasView } from "./CanvasView.js";
import { useFigureEntrance } from "./entrance.js";
import { useIsoLayoutEffect, useLatest, usePrefersReducedMotion } from "./env.js";
import { BOXES, flowsIn, highlight } from "./highlight.js";
import { SelectionContext } from "./selection.js";
import { useCallback, useContext, useEffect, useId, useMemo, useRef, useState, createElement } from "react";
import {
  FigureChromeContext,
  FigureLayoutWidthContext,
  FigureMotionContext
} from "./context.js";
import { Signature, SignatureContext } from "./FigureSignature.js";
import { Legend } from "./Legend.js";
import { FigureHoverContext, isPointer } from "./hover.js";
import { FigureScaleContext, DEFAULT_RENDER_WIDTH, NARROW_SWITCH_MAX, fontFloor, useCanvasWidth } from "./scale.js";
import { useRovingFocus } from "./roving.js";
import { watchSeen } from "./visibility.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
var vbWidth = (viewBox) => Number(viewBox.split(/\s+/)[2]) || 0;
var NOTE_GAP = 8;
function placeNote(canvas, note, anchor) {
  const box = anchor.querySelector(":scope > rect") ?? anchor;
  const c = canvas.getBoundingClientRect();
  const a = box.getBoundingClientRect();
  const w = note.offsetWidth;
  const h = note.offsetHeight;
  const x = a.left - c.left - canvas.clientLeft + canvas.scrollLeft;
  const y = a.top - c.top - canvas.clientTop + canvas.scrollTop;
  const minLeft = canvas.scrollLeft + NOTE_GAP;
  const maxLeft = canvas.scrollLeft + canvas.clientWidth - w - NOTE_GAP;
  const left = Math.max(minLeft, Math.min(x + a.width / 2 - w / 2, maxLeft));
  const above = y - NOTE_GAP - h;
  const top = above >= canvas.scrollTop + NOTE_GAP ? above : y + a.height + NOTE_GAP;
  return { left, top };
}
function useRenderedWidth(ref, fixed, layoutKey) {
  const [w, setW] = useState(fixed ?? DEFAULT_RENDER_WIDTH);
  useEffect(() => {
    if (fixed != null) return;
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const read = () => {
      const width = el.getBoundingClientRect().width;
      if (width > 0) setW(width);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, fixed, layoutKey]);
  return fixed ?? w;
}
var PauseGlyph = () => /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", children: [
  /* @__PURE__ */ jsx("rect", { x: "2", y: "1.5", width: "3", height: "9", rx: "0.5" }),
  /* @__PURE__ */ jsx("rect", { x: "7", y: "1.5", width: "3", height: "9", rx: "0.5" })
] });
var PlayGlyph = () => /* @__PURE__ */ jsx("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", children: /* @__PURE__ */ jsx("path", { d: "M3 1.5 L10.5 6 L3 10.5 Z" }) });
var ReplayGlyph = () => /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", children: [
  /* @__PURE__ */ jsx("path", { d: "M6 1.5a4.5 4.5 0 1 1-4.2 2.9", fill: "none", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }),
  /* @__PURE__ */ jsx("path", { d: "M1.5 1.5v3h3z" })
] });
var ExpandGlyph = () => /* @__PURE__ */ jsx("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", children: /* @__PURE__ */ jsx(
  "path",
  {
    d: "M7.25 1.5h3.25v3.25M10.5 1.5 7 5M4.75 10.5H1.5V7.25M1.5 10.5 5 7",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.4",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }
) });
function Figure({
  expandable: expandableProp,
  chrome: chromeProp,
  number,
  eyebrow,
  title,
  headingLevel = 3,
  caption,
  legend = [],
  controls = true,
  viewBox,
  children,
  narrow,
  narrowViewBox,
  narrowBelow,
  footer,
  alt,
  className,
  theme,
  uiStyle,
  background = "dots",
  minFont = 11,
  measuredWidth,
  static: still = false,
  id
}) {
  const pageChrome = useContext(FigureChromeContext);
  const hostWidth = useContext(FigureLayoutWidthContext);
  const site = useContext(SignatureContext);
  const chrome = chromeProp ?? pageChrome;
  const expandable = expandableProp ?? chrome === "full";
  const legendItems = chrome === "quiet" && legend.length < 2 ? [] : legend;
  const opener = useRef(null);
  const auto = useId();
  const figId = id ?? `uipack-${auto.replace(/:/g, "")}`;
  const prefersReduced = usePrefersReducedMotion();
  const reduced = prefersReduced || still;
  const [playing, setPlaying] = useState(true);
  const [cycle, setCycle] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const [hoverFlow, setHoverFlow] = useState(null);
  const [hoverKind, setHoverKind] = useState(null);
  const oneFlow = useCallback(() => !!canvasRef.current && flowsIn(canvasRef.current).size === 1, []);
  const setFlow = useCallback((flow) => setHoverFlow(flow && oneFlow() ? null : flow), [oneFlow]);
  const select = useCallback(
    (item) => setSelected(item?.flow && oneFlow() ? { ...item, flow: void 0 } : item),
    [oneFlow]
  );
  const hover = useMemo(
    () => ({ flow: selected?.flow ?? hoverFlow, kind: hoverKind, setFlow, setKind: setHoverKind }),
    [hoverFlow, hoverKind, selected, setFlow]
  );
  useFigureEntrance(canvasRef, reduced || expanded);
  const noteRef = useRef(null);
  const [notePos, setNotePos] = useState(null);
  const wideRef = useRef(null);
  const narrowRef = useRef(null);
  const canvasW = useCanvasWidth(canvasRef, expanded);
  const switchAt = narrowBelow ?? Math.min(vbWidth(viewBox), NARROW_SWITCH_MAX);
  const layout = !narrow || expanded || canvasW === 0 ? void 0 : canvasW < switchAt ? "narrow" : "wide";
  const wideW = useRenderedWidth(wideRef, measuredWidth ?? hostWidth, expanded);
  const narrowW = useRenderedWidth(narrowRef, measuredWidth ?? hostWidth, expanded);
  const wideScale = useMemo(
    () => ({ floor: fontFloor(vbWidth(viewBox), wideW, minFont), unitsPerPx: fontFloor(vbWidth(viewBox), wideW, 1) }),
    [viewBox, wideW, minFont]
  );
  const narrowScale = useMemo(
    () => ({
      floor: fontFloor(vbWidth(narrowViewBox ?? viewBox), narrowW, minFont),
      unitsPerPx: fontFloor(vbWidth(narrowViewBox ?? viewBox), narrowW, 1)
    }),
    [narrowViewBox, viewBox, narrowW, minFont]
  );
  const drawings = useCallback(() => [wideRef.current, narrowRef.current].filter((s) => !!s), []);
  const unseen = useRef(/* @__PURE__ */ new WeakSet());
  const playingRef = useLatest(playing);
  const run = useCallback(
    (s) => {
      if (typeof s.pauseAnimations !== "function") return;
      if (playingRef.current && !unseen.current.has(s)) s.unpauseAnimations();
      else s.pauseAnimations();
    },
    [playingRef]
  );
  useEffect(() => drawings().forEach(run), [playing, expanded, drawings, run]);
  const hasNarrow = !!narrow;
  useEffect(() => {
    if (reduced) return;
    const stops = drawings().map(
      (s) => watchSeen(s, (seen) => {
        if (seen) unseen.current.delete(s);
        else unseen.current.add(s);
        run(s);
      })
    );
    return () => stops.forEach((stop) => stop());
  }, [reduced, expanded, hasNarrow, drawings, run]);
  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const replay = useCallback(() => {
    for (const s of drawings()) if (typeof s.setCurrentTime === "function") s.setCurrentTime(0);
    setPlaying(true);
    setCycle((c) => c + 1);
  }, [drawings]);
  const lit = useRef(null);
  const trace = useCallback(
    (at) => {
      const box = at && canvasRef.current?.contains(at) && oneFlow() ? at.closest(BOXES) : null;
      if (box === (lit.current?.box ?? null)) return;
      lit.current?.clear();
      const drawing = box?.closest(".uipack__canvas > svg");
      lit.current = box && drawing ? { box, clear: highlight(drawing, box) } : null;
    },
    [oneFlow]
  );
  const pinned = selected?.anchor;
  useEffect(() => {
    if (!pinned?.matches(BOXES)) return;
    trace(pinned);
    return () => trace(null);
  }, [pinned, trace]);
  const onPoint = (e) => {
    if (isPointer(e) && !pinned) trace(e.type === "pointerleave" ? null : e.target);
  };
  const motion = useMemo(
    () => ({ playing: playing && !reduced, reduced, cycle, toggle, replay }),
    [playing, reduced, cycle, toggle, replay]
  );
  const note = selected?.detail ? selected : null;
  useIsoLayoutEffect(() => {
    setNotePos(null);
    const canvas = canvasRef.current;
    const el = noteRef.current;
    const anchor = note?.anchor;
    if (!canvas || !el || !anchor) return;
    const place = () => {
      if (anchor.isConnected) setNotePos(placeNote(canvas, el, anchor));
    };
    place();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(place);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [note, zoom, expanded]);
  useRovingFocus(canvasRef, expanded);
  const showControls = controls && !reduced;
  const showOpen = expandable && !expanded;
  const signature = site && !expanded && hostWidth === void 0 ? /* @__PURE__ */ jsx(Signature, { ...site }) : null;
  const key = /* @__PURE__ */ jsx(Legend, { items: legendItems });
  const hasHead = number || eyebrow || title || caption || showOpen || showControls;
  return /* @__PURE__ */ jsx(
    CanvasView,
    {
      restoreFocus: () => opener.current?.focus(),
      open: expanded,
      onClose: () => {
        setExpanded(false);
        setZoom(1);
        select(null);
      },
      title: title ?? eyebrow ?? "Figure canvas",
      theme,
      uiStyle,
      layout: "figure",
      zoom: { value: zoom, min: 1, max: 3, onChange: setZoom },
      children: /* @__PURE__ */ jsx(SelectionContext.Provider, { value: { enabled: true, selected, select }, children: /* @__PURE__ */ jsx(FigureMotionContext.Provider, { value: motion, children: /* @__PURE__ */ jsx(FigureHoverContext.Provider, { value: hover, children: /* @__PURE__ */ jsxs(
        "figure",
        {
          id: figId,
          className: ["uipack", narrow ? "uipack--has-narrow" : "", expanded ? "uipack--expanded" : "", className ?? ""].join(" ").trim(),
          "data-theme": theme,
          "data-ui-style": uiStyle,
          "data-layout": layout,
          "data-hover-flow": hoverFlow ?? void 0,
          "data-hover-kind": hoverKind ?? void 0,
          onKeyDown: (e) => {
            if (e.key === "Escape") select(null);
          },
          style: {
            // Opened, the canvas content is a flex column: auto centres it.
            margin: expanded ? "auto 0" : 0,
            "--figure-width": `${vbWidth(viewBox)}px`,
            ...narrow ? { "--figure-narrow-width": `${vbWidth(narrowViewBox ?? viewBox)}px` } : null
          },
          children: [
            hasHead ? /* @__PURE__ */ jsxs("div", { className: "uipack__head", children: [
              number || eyebrow ? /* @__PURE__ */ jsxs("p", { className: "uipack__eyebrow", children: [
                number,
                number && eyebrow ? " \xB7 " : "",
                eyebrow
              ] }) : null,
              title ? createElement(`h${headingLevel}`, { className: "uipack__title" }, title) : null,
              caption ? /* @__PURE__ */ jsx("p", { className: "uipack__caption", children: caption }) : null,
              showOpen || showControls ? /* @__PURE__ */ jsxs("div", { className: "uipack__controls", children: [
                showOpen ? /* @__PURE__ */ jsx(
                  "button",
                  {
                    type: "button",
                    className: "uipack__ctl",
                    ref: opener,
                    "aria-label": "Open canvas",
                    title: "Open canvas",
                    onClick: () => {
                      select(null);
                      setExpanded(true);
                    },
                    children: /* @__PURE__ */ jsx(ExpandGlyph, {})
                  }
                ) : null,
                showControls ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      className: "uipack__ctl uipack__ctl--motion",
                      "aria-label": "Replay",
                      title: "Replay",
                      onClick: replay,
                      children: /* @__PURE__ */ jsx(ReplayGlyph, {})
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      className: "uipack__ctl uipack__ctl--motion",
                      "aria-label": playing ? "Pause" : "Play",
                      title: playing ? "Pause" : "Play",
                      onClick: toggle,
                      "aria-pressed": !playing,
                      children: playing ? /* @__PURE__ */ jsx(PauseGlyph, {}) : /* @__PURE__ */ jsx(PlayGlyph, {})
                    }
                  )
                ] }) : null
              ] }) : null
            ] }) : null,
            /* @__PURE__ */ jsx("p", { className: "uipack__sr", role: "status", children: note ? `${note.label}: ${note.detail}` : "" }),
            /* @__PURE__ */ jsxs(
              "div",
              {
                ref: canvasRef,
                className: `uipack__canvas uipack__canvas--${background}`,
                onClick: () => select(null),
                onPointerOver: onPoint,
                onPointerLeave: onPoint,
                children: [
                  note ? /* @__PURE__ */ jsxs(
                    "div",
                    {
                      ref: noteRef,
                      className: "uipack__note",
                      "aria-hidden": "true",
                      "data-placed": notePos ? "true" : void 0,
                      style: notePos ?? void 0,
                      onClick: (e) => e.stopPropagation(),
                      children: [
                        /* @__PURE__ */ jsx("strong", { children: note.label }),
                        /* @__PURE__ */ jsx("span", { children: note.detail })
                      ]
                    }
                  ) : null,
                  /* @__PURE__ */ jsx(
                    "svg",
                    {
                      ref: wideRef,
                      className: "uipack--wide",
                      style: expanded ? { width: `max(${zoom * 100}%, ${800 * zoom}px)` } : void 0,
                      viewBox,
                      role: "group",
                      "aria-label": alt,
                      children: /* @__PURE__ */ jsx(FigureScaleContext.Provider, { value: wideScale, children })
                    }
                  ),
                  narrow ? /* @__PURE__ */ jsx(
                    "svg",
                    {
                      ref: narrowRef,
                      className: "uipack--narrow",
                      viewBox: narrowViewBox ?? viewBox,
                      role: "group",
                      "aria-label": alt,
                      children: /* @__PURE__ */ jsx(FigureScaleContext.Provider, { value: narrowScale, children: narrow })
                    }
                  ) : null
                ]
              }
            ),
            signature && !footer ? /* @__PURE__ */ jsxs("div", { className: "uipack__base", children: [
              key,
              signature
            ] }) : key,
            footer ? /* @__PURE__ */ jsx("div", { className: "uipack__foot", children: footer }) : null,
            signature && footer ? /* @__PURE__ */ jsx("div", { className: "uipack__base", children: signature }) : null
          ]
        }
      ) }) }) })
    }
  );
}
export {
  Figure,
  PauseGlyph,
  PlayGlyph,
  ReplayGlyph,
  placeNote
};
