"use client";
// src/deck/player/useDeckSync.ts
import { useEffect, useRef } from "react";
import { useLatest } from "../../env.js";
function useDeckSync({ id, view, viewRef, commit, go, slides, onPositionChange }) {
  const channel = useRef(null);
  const remote = useRef(false);
  const reported = useRef({ index: view.index, step: view.step });
  const countRef = useLatest(slides.length);
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const ch = new BroadcastChannel(`uipack-deck:${id}`);
    channel.current = ch;
    ch.onmessage = (e) => {
      const msg = e.data;
      const v = viewRef.current;
      if (msg.type === "hello") {
        ch.postMessage({ type: "go", index: v.index, step: v.step });
      } else if (msg.type === "go" && typeof msg.index === "number") {
        const index = Math.min(Math.max(msg.index, 0), countRef.current - 1);
        const step = msg.step ?? 0;
        if (v.index === index && v.step === step) return;
        remote.current = true;
        if (v.index === index) commit({ ...v, step });
        else go(index, step);
      }
    };
    ch.postMessage({ type: "hello" });
    return () => {
      ch.close();
      channel.current = null;
    };
  }, [id, go, commit, viewRef, countRef]);
  const reportRef = useLatest({ slides, onPositionChange });
  useEffect(() => {
    const last = reported.current;
    if (last.index === view.index && last.step === view.step) return;
    reported.current = { index: view.index, step: view.step };
    const { slides: slides2, onPositionChange: onPositionChange2 } = reportRef.current;
    onPositionChange2?.({ index: view.index, step: view.step, id: slides2[view.index].id });
    if (remote.current) {
      remote.current = false;
      return;
    }
    channel.current?.postMessage({ type: "go", index: view.index, step: view.step });
  }, [view.index, view.step, reportRef]);
}
export {
  useDeckSync
};
