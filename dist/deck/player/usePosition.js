"use client";
// src/deck/player/usePosition.ts
import { useCallback, useRef, useState } from "react";
import { useIsoLayoutEffect } from "../../env.js";
function startIndexOf(slides, slide) {
  const i = typeof slide === "number" ? slide : slide ? slides.findIndex((x) => x.id === slide) : 0;
  return Math.min(Math.max(i, 0), Math.max(slides.length - 1, 0));
}
function buildsOn(layer) {
  return Array.from(layer.querySelectorAll("[data-build], [data-steps]")).reduce(
    (m, el) => Math.max(m, Number(el.getAttribute("data-build") ?? el.getAttribute("data-steps")) || 0),
    0
  );
}
function useDeckPosition({ slides, initial, toRef, settle }) {
  const count = slides.length;
  const [view, setView] = useState(() => ({
    index: startIndexOf(slides, initial?.slide),
    step: initial?.step ?? 0,
    from: null,
    seq: 0
  }));
  const viewRef = useRef(view);
  const commit = useCallback((next2) => {
    viewRef.current = next2;
    setView(next2);
  }, []);
  let shown = view;
  if (view.index >= count || view.from && view.from.index >= count) {
    const index = Math.min(view.index, count - 1);
    shown = { index, step: index === view.index ? view.step : 0, from: null, seq: view.seq + 1 };
    setView(shown);
  }
  useIsoLayoutEffect(() => {
    viewRef.current = view;
  }, [view]);
  const [maxStep, setMaxStep] = useState(0);
  useIsoLayoutEffect(() => {
    const layer = toRef.current;
    if (layer) setMaxStep(buildsOn(layer));
  }, [shown.index, slides, toRef]);
  const go = useCallback(
    (index, step = 0) => {
      const target = Math.min(Math.max(index, 0), count - 1);
      settle();
      const v = viewRef.current;
      commit(
        v.index === target ? { ...v, step, from: null } : { index: target, step, from: { index: v.index, step: v.step }, seq: v.seq + 1 }
      );
    },
    [count, settle, commit]
  );
  const next = useCallback(() => {
    const v = viewRef.current;
    if (v.step < maxStep) commit({ ...v, step: v.step + 1 });
    else if (v.index < count - 1) go(v.index + 1, 0);
  }, [count, go, maxStep, commit]);
  const prev = useCallback(() => {
    const v = viewRef.current;
    const step = Math.min(v.step, maxStep);
    if (step > 0) commit({ ...v, step: step - 1 });
    else if (v.index > 0) go(v.index - 1, Infinity);
  }, [go, maxStep, commit]);
  return { view: shown, viewRef, commit, go, next, prev, maxStep };
}
export {
  startIndexOf,
  useDeckPosition
};
