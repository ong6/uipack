"use client";
// src/deck/bento.tsx
import { Children, isValidElement, useRef, useState } from "react";
import { useIsoLayoutEffect, useLatest, usePrefersReducedMotion } from "../env.js";
import { useDeckSlide } from "./parts.js";
import { cubicBezier } from "../math.js";
import { deckMotion } from "./transitions.js";
import { jsx, jsxs } from "react/jsx-runtime";
function BentoCell(_) {
  return null;
}
function bentoCamera(cell, view, maxScale = 3, fill = 0.94) {
  const s = Math.max(1, Math.min(view.w * fill / cell.w, view.h * fill / cell.h, maxScale));
  return {
    s,
    tx: view.w / 2 - s * (cell.x + cell.w / 2),
    ty: view.h / 2 - s * (cell.y + cell.h / 2)
  };
}
function cameraOf(transform) {
  if (!transform || transform === "none" || typeof DOMMatrixReadOnly === "undefined") return { s: 1, tx: 0, ty: 0 };
  const m = new DOMMatrixReadOnly(transform);
  return { s: m.a, tx: m.e, ty: m.f };
}
function insideOpacity(words, view, from, to, duration, ease, holdUntil = 0, ramp = 120, stepMs = 10) {
  const n = Math.round(duration / stepMs);
  const edge = 3;
  const inside = [];
  for (let i = 0; i <= n; i++) {
    const t = i * stepMs;
    const p = ease(Math.min(1, t / duration));
    const s = from.s + (to.s - from.s) * p;
    const x = from.tx + (to.tx - from.tx) * p + s * words.x;
    const y = from.ty + (to.ty - from.ty) * p + s * words.y;
    inside.push(
      t >= holdUntil && x >= -edge && y >= -edge && x + s * words.w <= view.w + edge && y + s * words.h <= view.h + edge
    );
  }
  return inside.map((v, i) => {
    if (!v) return 0;
    let before = Infinity;
    let after = Infinity;
    for (let j = i; j >= 0; j--) if (!inside[j]) before = (i - j) * stepMs, j = -1;
    for (let j = i; j <= n; j++) if (!inside[j]) after = (j - i) * stepMs, j = n + 1;
    return Math.min(1, before / ramp, after / ramp);
  });
}
var framesOf = (opacity) => opacity.every((o) => o === opacity[0]) ? null : opacity.map((o, i) => ({ offset: i / (opacity.length - 1), opacity: Number(o.toFixed(3)) }));
function faceFrames(...args) {
  return framesOf(insideOpacity(...args));
}
function wordsBox(cell, part = "face") {
  const layer = cell.querySelector(`:scope > .uipack-deck-bento__${part}`);
  const kids = layer ? Array.from(layer.children).filter((k) => k instanceof HTMLElement) : [];
  if (!layer || !kids.length) return boxOf(cell);
  const base = part === "detail" ? { x: layer.offsetLeft, y: layer.offsetTop } : { x: 0, y: 0 };
  const boxes = kids.map((k) => ({ x: k.offsetLeft ?? 0, y: k.offsetTop ?? 0, w: k.offsetWidth ?? 0, h: k.offsetHeight ?? 0 }));
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.w));
  const y1 = Math.max(...boxes.map((b) => b.y + b.h));
  return { x: cell.offsetLeft + base.x + x0, y: cell.offsetTop + base.y + y0, w: x1 - x0, h: y1 - y0 };
}
function detailLines(cell) {
  const detail = cell.querySelector(":scope > .uipack-deck-bento__detail");
  if (!detail) return [];
  const c = cell.getBoundingClientRect();
  const k = cell.offsetWidth && c.width ? c.width / cell.offsetWidth : 1;
  return Array.from(detail.children).flatMap((child) => /^(UL|OL|DL)$/.test(child.tagName) ? Array.from(child.children) : [child]).map((el) => {
    const r = el.getBoundingClientRect();
    return {
      el,
      box: {
        x: cell.offsetLeft + (r.left - c.left) / k,
        y: cell.offsetTop + (r.top - c.top) / k,
        w: r.width / k,
        h: r.height / k
      }
    };
  });
}
var boxOf = (cell) => ({ x: cell.offsetLeft, y: cell.offsetTop, w: cell.offsetWidth, h: cell.offsetHeight });
var inBox = (b, cam, view) => {
  const x = cam.tx + cam.s * b.x;
  const y = cam.ty + cam.s * b.y;
  return x >= -3 && y >= -3 && x + cam.s * b.w <= view.w + 3 && y + cam.s * b.h <= view.h + 3;
};
var DETAIL_HOLD = 420;
var DETAIL_FADE = 200;
var OUT_DETAIL_HOLD = 90;
var OUT_DETAIL_FADE = 160;
var CELL_DETAIL_IN = 300;
var DIMMED = 0.4;
var bentoFocusAt = (step, tour) => step >= 1 && step <= tour.length ? tour[step - 1] : null;
function Bento({ columns = 6, rows = 4, tour = [], maxScale = 3, className, style, children }) {
  const { step, thumbnail } = useDeckSlide();
  const focus = bentoFocusAt(step, tour);
  const [trail, setTrail] = useState({ focus, leaving: null });
  if (trail.focus !== focus) setTrail({ focus, leaving: trail.focus });
  const leaving = trail.focus === focus ? trail.leaving : trail.focus;
  const gridRef = useRef(null);
  const [camera, setCamera] = useState(null);
  const fromRef = useRef({ s: 1, tx: 0, ty: 0 });
  const facesRef = useRef([]);
  const shownRef = useRef(false);
  const prefersReduced = usePrefersReducedMotion();
  useIsoLayoutEffect(() => {
    const grid = gridRef.current;
    if (grid && shownRef.current) fromRef.current = cameraOf(getComputedStyle(grid).transform);
    if (!grid || !focus) return setCamera(null);
    const cell = grid.querySelector(`[data-bento-cell="${CSS.escape(focus)}"]`);
    if (!cell) return setCamera(null);
    setCamera(
      bentoCamera(
        { x: cell.offsetLeft, y: cell.offsetTop, w: cell.offsetWidth, h: cell.offsetHeight },
        { w: grid.offsetWidth, h: grid.offsetHeight },
        maxScale
      )
    );
  }, [focus, maxScale]);
  const latestRef = useLatest({ focus, leaving, thumbnail, prefersReduced });
  useIsoLayoutEffect(() => {
    const { focus: focus2, leaving: leaving2, thumbnail: thumbnail2, prefersReduced: prefersReduced2 } = latestRef.current;
    const grid = gridRef.current;
    if (!grid) return;
    facesRef.current.forEach((a) => a.cancel());
    facesRef.current = [];
    const view = { w: grid.offsetWidth, h: grid.offsetHeight };
    const to = camera ?? { s: 1, tx: 0, ty: 0 };
    const from = fromRef.current;
    fromRef.current = to;
    const first = !shownRef.current;
    shownRef.current = true;
    const moving = !first && !thumbnail2 && !prefersReduced2 && grid.closest('[data-motion="none"]') === null && typeof grid.animate === "function" && (from.s !== to.s || from.tx !== to.tx || from.ty !== to.ty);
    const ease = cubicBezier(...deckMotion.travelCurve);
    const duration = deckMotion.pan;
    const steps = (values) => Array.from({ length: Math.round(duration / 10) + 1 }, (_, i) => values(i * 10));
    const out = !focus2;
    const dimBg = getComputedStyle(grid).getPropertyValue("--uipack-bento-dim-bg").trim();
    const dimRule = getComputedStyle(grid).getPropertyValue("--uipack-bento-dim-rule").trim();
    const run = (el, frames) => {
      if (frames) facesRef.current.push(el.animate(frames, { duration, easing: "linear" }));
    };
    const drive = (cell, timed) => {
      const detail = cell.querySelector(":scope > .uipack-deck-bento__detail");
      if (!detail) return null;
      detail.style.transition = "none";
      const anim = detail.animate(
        timed.map((o, i) => ({ offset: i / (timed.length - 1), opacity: Number(o.toFixed(3)) })),
        { duration, easing: "linear" }
      );
      const restore = () => detail.style.transition = "";
      anim.addEventListener("finish", restore);
      anim.addEventListener("cancel", restore);
      facesRef.current.push(anim);
      const lines = detailLines(cell).map(({ el, box }) => {
        const edge = insideOpacity(box, view, from, to, duration, ease);
        run(el, framesOf(edge));
        return edge;
      });
      return timed.map((o, i) => o * Math.max(0, ...lines.map((l) => l[i])));
    };
    for (const cell of Array.from(grid.querySelectorAll(":scope > [data-bento-cell]"))) {
      const id = cell.dataset.bentoCell;
      const words = wordsBox(cell);
      const wasCut = cell.hasAttribute("data-cut");
      cell.toggleAttribute("data-clipped", Boolean(focus2 && id !== focus2 && !inBox(words, to, view)));
      cell.toggleAttribute("data-cut", Boolean(focus2 && id !== focus2 && !inBox(boxOf(cell), to, view)));
      if (!moving) continue;
      if (id === focus2) {
        if (leaving2)
          drive(
            cell,
            steps((t) => Math.max(0, Math.min(1, (t - CELL_DETAIL_IN) / 260)))
          );
        continue;
      }
      let detailGone = 0;
      let detailShown = null;
      if (id === leaving2) {
        const [hold, fade] = out ? [OUT_DETAIL_HOLD, OUT_DETAIL_FADE] : [DETAIL_HOLD, DETAIL_FADE];
        detailShown = drive(
          cell,
          steps((t) => Math.max(0, Math.min(1, 1 - (t - hold) / fade)))
        );
        if (detailShown) {
          const shown = detailShown;
          const gone = shown.findIndex((o, i) => o === 0 && shown.slice(i).every((v) => v === 0));
          detailGone = gone < 0 ? duration : gone * 10;
        }
      }
      const faceOpacity = insideOpacity(words, view, from, to, duration, ease, detailGone);
      const face = cell.querySelector(":scope > .uipack-deck-bento__face");
      if (face) run(face, framesOf(faceOpacity));
      const start = id === leaving2 || !leaving2 ? 1 : wasCut ? 0 : DIMMED;
      const cut = cell.hasAttribute("data-cut");
      const back = faceOpacity.findIndex((o) => o > 0);
      const opacity = faceOpacity.map((o, i) => {
        const t = i * 10;
        if (out && id === leaving2) return 1;
        if (out) {
          const pale = start + (DIMMED - start) * Math.min(1, t / 300);
          return back < 0 || i < back ? pale : Math.max(pale, DIMMED + (1 - DIMMED) * o);
        }
        if (id === leaving2) {
          const dim2 = detailShown ? Math.max(DIMMED, detailShown[i]) : t < detailGone ? 1 : DIMMED;
          return !cut || t <= 560 ? dim2 : dim2 * Math.max(0, 1 - (t - 560) / 240);
        }
        const dim = start + ((cut && start === 0 ? 0 : DIMMED) - start) * Math.min(1, t / 300);
        return !cut || t <= 560 ? dim : dim * Math.max(0, 1 - (t - 560) / 240);
      });
      run(cell, framesOf(opacity));
      if (!out && id === leaving2 && cell.hasAttribute("data-tone") && detailShown) {
        const fading = detailShown.findIndex((o) => o < 1);
        const at = Math.max(0, fading) / (detailShown.length - 1);
        const tone = getComputedStyle(cell);
        const own = {
          backgroundColor: tone.getPropertyValue("--deck-bg").trim(),
          boxShadow: `0 0 0 1.5px color-mix(in srgb, ${tone.getPropertyValue("--deck-fg").trim()} 9%, transparent)`
        };
        const pale = { backgroundColor: dimBg, boxShadow: `0 0 0 1.5px ${dimRule}` };
        run(cell, [own, { ...own, offset: at }, { ...pale, offset: Math.max(at, detailGone / duration) }, pale]);
      }
      if (out && id !== leaving2 && cell.hasAttribute("data-tone") && back > 0) {
        const cs = getComputedStyle(cell);
        const at = back * 10 / duration;
        const pale = { backgroundColor: dimBg, boxShadow: `0 0 0 1.5px ${dimRule}` };
        const own = { backgroundColor: cs.backgroundColor, boxShadow: cs.boxShadow };
        run(cell, [pale, { ...pale, offset: at }, { ...own, offset: Math.min(1, at + 120 / duration) }, own]);
      }
    }
  }, [camera, latestRef]);
  useIsoLayoutEffect(() => () => facesRef.current.forEach((a) => a.cancel()), []);
  const cells = Children.toArray(children).filter(
    (c) => isValidElement(c) && c.type === BentoCell
  );
  const detailStops = tour.map((id, i) => cells.some((c) => c.props.id === id && c.props.detail) ? i + 1 : 0).filter(Boolean);
  return /* @__PURE__ */ jsx(
    "div",
    {
      className: ["uipack-deck-bento", className].filter(Boolean).join(" "),
      "data-steps": tour.length ? tour.length + 1 : void 0,
      "data-tour": tour.length ? tour.join(" ") : void 0,
      "data-detail-stops": detailStops.length ? detailStops.join(" ") : void 0,
      "data-still": thumbnail ? "" : void 0,
      "data-focus": focus ?? void 0,
      "data-move": focus && leaving ? "cell" : focus ? "in" : leaving ? "out" : void 0,
      style,
      children: /* @__PURE__ */ jsx(
        "div",
        {
          ref: gridRef,
          className: "uipack-deck-bento__grid",
          style: {
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
            transform: camera ? `translate(${camera.tx}px, ${camera.ty}px) scale(${camera.s})` : void 0,
            transition: `transform ${deckMotion.pan}ms ${deckMotion.travel}`
          },
          children: cells.map(({ props: p }) => {
            const focused = focus === p.id;
            return /* @__PURE__ */ jsxs(
              "div",
              {
                className: ["uipack-deck-bento__cell", p.className].filter(Boolean).join(" "),
                "data-bento-cell": p.id,
                "data-morph": p.id,
                "data-tone": p.tone && p.tone !== "surface" ? p.tone : void 0,
                "data-focused": focused ? "" : void 0,
                "data-dimmed": focus && !focused ? "" : void 0,
                "data-leaving": leaving === p.id && !focused ? "" : void 0,
                style: { gridColumn: `span ${p.col ?? 2}`, gridRow: `span ${p.row ?? 1}` },
                children: [
                  /* @__PURE__ */ jsx("div", { className: "uipack-deck-bento__face", "aria-hidden": focused && p.detail ? true : void 0, children: p.children }),
                  p.detail && /* @__PURE__ */ jsx("div", { className: "uipack-deck-bento__detail", "aria-hidden": focused ? void 0 : true, children: p.detail })
                ]
              },
              p.id
            );
          })
        }
      )
    }
  );
}
export {
  Bento,
  BentoCell,
  bentoCamera,
  bentoFocusAt,
  faceFrames,
  insideOpacity
};
