"use client";
// src/flight.ts
import { useCallback, useEffect, useRef } from "react";
import { useLatest } from "./env.js";
function useLayerFlight(clearLayers) {
  const anims = useRef([]);
  const generation = useRef(0);
  const clearRef = useLatest(clearLayers);
  const settle = useCallback(() => {
    generation.current += 1;
    for (const a of anims.current) a.cancel();
    anims.current = [];
    clearRef.current();
  }, [clearRef]);
  const fly = useCallback((run, land) => {
    const at = ++generation.current;
    for (const a of anims.current) if (!run.includes(a)) a.cancel();
    anims.current = run;
    if (!run.length) return land();
    Promise.all(run.map((a) => a.finished)).then(
      () => {
        if (generation.current === at) land();
      },
      () => {
      }
    );
  }, []);
  useEffect(() => {
    const running = anims;
    return () => {
      generation.current += 1;
      for (const a of running.current) a.cancel();
    };
  }, []);
  return { anims, settle, fly };
}
export {
  useLayerFlight
};
