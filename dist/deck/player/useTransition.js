"use client";
// src/deck/player/useTransition.ts
import { useIsoLayoutEffect, useLatest } from "../../env.js";
import { resolveTransition, runTransition } from "../transitions.js";
function useDeckTransition({
  view,
  viewRef,
  commit,
  fromRef,
  toRef,
  scale,
  slides,
  transition,
  reducedMotion,
  fly,
  settle
}) {
  const latestRef = useLatest({ view, scale, slides, transition, reducedMotion });
  useIsoLayoutEffect(() => {
    const { view: view2, scale: scale2, slides: slides2, transition: transition2, reducedMotion: reducedMotion2 } = latestRef.current;
    if (!view2.from) return;
    const from = fromRef.current;
    const to = toRef.current;
    const seq = view2.seq;
    const done = () => {
      settle();
      if (from) from.style.visibility = "hidden";
      if (viewRef.current.seq === seq) commit({ ...viewRef.current, from: null });
    };
    if (!from || !to || !scale2) return done();
    const resolved = resolveTransition(view2.from.index, view2.index, (i) => slides2[i]?.transition, transition2);
    const started = runTransition({
      transition: resolved,
      from,
      to,
      direction: view2.index > view2.from.index ? 1 : -1,
      scale: scale2,
      reducedMotion: reducedMotion2
    });
    fly(started, done);
  }, [view.seq, latestRef, fromRef, toRef, viewRef, commit, fly, settle]);
}
export {
  useDeckTransition
};
