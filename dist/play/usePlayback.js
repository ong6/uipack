"use client";
// src/play/usePlayback.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { entranceOff } from "../entrance.js";
import { useHydrated, useLatest, usePrefersReducedMotion } from "../env.js";
import { easeInOut, onFrame, playTiming } from "./clock.js";
var LINGER = 1e3;
var ENOUGH = 0.3;
var LONG = 3e3;
var HURRY = 500;
var telling = null;
var told = /* @__PURE__ */ new Set();
var TOLD = "uipack-told:";
function wasTold(once) {
  const [name, edition] = once.split("@");
  try {
    return told.has(once) || (edition ? localStorage.getItem(TOLD + name) === edition : sessionStorage.getItem(TOLD + name) !== null);
  } catch {
    return told.has(once);
  }
}
function tell(once) {
  const [name, edition] = once.split("@");
  told.add(once);
  try {
    (edition ? localStorage : sessionStorage).setItem(TOLD + name, edition ?? "1");
  } catch {
  }
}
var RATIOS = Array.from({ length: 21 }, (_, i) => i / 20);
function usePlayback(ref, { duration, draw, auto = true, threshold = 0.35, delay = 200, rewind = playTiming.rewind, once, from, part, wait, onLand }) {
  const reduced = usePrefersReducedMotion();
  const hydrated = useHydrated();
  const canPlay = hydrated && !reduced && !entranceOff();
  const [phase, setPhase] = useState("rest");
  const now = useRef(1);
  const stop = useRef(null);
  const seen = useRef(false);
  const clearing = useRef(null);
  const latest = useLatest({ draw, onLand, duration, rewind, from, part, wait });
  const halt = useCallback(() => {
    stop.current?.();
    stop.current = clearing.current = null;
  }, []);
  const show = useCallback(
    (p) => {
      now.current = p;
      latest.current.draw(p);
    },
    [latest]
  );
  const land = useCallback(() => {
    halt();
    show(1);
    setPhase("rest");
    latest.current.onLand?.();
  }, [halt, show, latest]);
  const run = useCallback(() => {
    halt();
    const turn = { late: false };
    if (latest.current.duration >= LONG) {
      if (telling) telling.late = true;
      telling = turn;
    }
    setPhase("playing");
    stop.current = onFrame((_, dt) => {
      if (!turn.late && latest.current.wait?.(now.current)) return;
      const p = now.current + dt / (turn.late ? HURRY : latest.current.duration);
      if (p >= 1) land();
      else show(p);
    });
  }, [halt, show, land, latest]);
  const wipe = useCallback(
    (then) => {
      if (clearing.current) {
        clearing.current.then = then;
        return;
      }
      halt();
      const { rewind: span } = latest.current;
      const start = latest.current.from?.() ?? 0;
      const job = { then, start };
      const cleared = () => {
        halt();
        show(start);
        job.then();
      };
      if (span <= 0) return cleared();
      clearing.current = job;
      let back = 0;
      stop.current = onFrame((_, dt) => {
        back += dt / span;
        if (back < 1) latest.current.draw(1 - easeInOut(back) * (1 - start));
        else cleared();
      });
    },
    [halt, show, latest]
  );
  const play = useCallback(() => {
    if (!canPlay) return;
    seen.current = true;
    if (once) tell(once);
    if (now.current < 1) return run();
    setPhase("playing");
    wipe(run);
  }, [canPlay, run, wipe, once]);
  const pause = useCallback(() => {
    const position = clearing.current?.start ?? now.current;
    halt();
    setPhase(position >= 1 ? "rest" : "paused");
    show(position);
  }, [halt, show]);
  const seek = useCallback(
    (p) => {
      halt();
      seen.current = true;
      show(p);
      setPhase(p >= 1 ? "rest" : "paused");
    },
    [halt, show]
  );
  const toggle = useCallback(() => phase === "playing" ? pause() : play(), [phase, pause, play]);
  useEffect(() => {
    const figure = ref.current;
    if (!figure || !canPlay || typeof IntersectionObserver === "undefined") return;
    const el = latest.current.part?.() ?? figure;
    if (once && wasTold(once)) seen.current = true;
    let timer;
    let entry;
    const start = (after) => {
      timer = setTimeout(() => !seen.current && play(), after);
    };
    let back = false;
    const settle = () => {
      if (seen.current || stop.current || now.current >= 1) return;
      back = true;
      stop.current = onFrame((_, dt) => {
        const p = now.current + dt / HURRY;
        show(Math.min(1, p));
        if (p < 1) return;
        halt();
        consider();
      });
    };
    const consider = () => {
      clearTimeout(timer);
      if (!entry?.isIntersecting || !auto || seen.current || back && stop.current) return;
      const screen = entry.rootBounds?.height ?? Infinity;
      const fills = entry.boundingClientRect.height * threshold > screen && entry.intersectionRect.height >= 0.6 * screen;
      if (entry.intersectionRatio >= threshold - 0.01 || fills) return start(delay);
      if (now.current >= 1) return;
      if (entry.intersectionRatio >= threshold / 2 || entry.intersectionRect.height >= ENOUGH * screen) start(LINGER);
      else timer = setTimeout(settle, LINGER);
    };
    const gone = () => {
      if (stop.current) land();
    };
    const io = new IntersectionObserver(
      (entries) => {
        entry = entries[entries.length - 1];
        consider();
        if (el === figure && !entry.isIntersecting) gone();
      },
      { threshold: RATIOS }
    );
    io.observe(el);
    const whole = el === figure ? null : new IntersectionObserver(([all]) => !all.isIntersecting && gone());
    whole?.observe(figure);
    let near = false;
    const clear = () => {
      if (!near) back = false;
      if (!auto || back || seen.current || stop.current || near === now.current < 1) return;
      if (!near) show(1);
      else if (window.scrollY <= 0) return;
      else if (el.getBoundingClientRect().top >= window.innerHeight) show(latest.current.from?.() ?? 0);
      else wipe(consider);
    };
    const soon = new IntersectionObserver(
      ([entry2]) => {
        near = entry2.isIntersecting;
        clear();
      },
      { rootMargin: "0px 0px 40% 0px" }
    );
    soon.observe(el);
    window.addEventListener("scroll", clear, { passive: true });
    return () => {
      clearTimeout(timer);
      io.disconnect();
      whole?.disconnect();
      soon.disconnect();
      window.removeEventListener("scroll", clear);
    };
  }, [ref, canPlay, auto, threshold, delay, play, land, halt, show, wipe, once, latest]);
  useEffect(() => {
    if (!canPlay && (stop.current || now.current < 1)) land();
  }, [canPlay, land]);
  useEffect(() => halt, [halt]);
  useEffect(() => {
    const finish = () => {
      if (stop.current || now.current < 1) flushSync(land);
    };
    window.addEventListener("beforeprint", finish);
    return () => window.removeEventListener("beforeprint", finish);
  }, [land]);
  return { phase, canPlay, play, pause, toggle, land, seek };
}
export {
  usePlayback
};
