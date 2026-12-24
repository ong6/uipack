import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { entranceOff } from "../entrance";
import { useHydrated, useLatest, usePrefersReducedMotion } from "../env";
import { easeInOut, onFrame, playTiming } from "./clock";

/** `rest` is the finished picture: before the first run, after every run, and wherever nothing moves. */
export type PlayPhase = "rest" | "playing" | "paused";

export interface PlaybackOptions {
  /** How long the story takes, in ms. */
  duration: number;
  /**
   * Draws the story at `p`, 0 (nothing has happened) to 1 (the finished picture). Called outside
   * React, once a frame, so write to refs. `p` also runs backwards, quickly, before a run.
   */
  draw: (p: number) => void;
  /** Plays by itself the first time the figure is seen. Default true. */
  auto?: boolean;
  /**
   * How much of the figure must be on screen before it plays by itself. Default 0.35. A figure too tall
   * for that plays once it fills most of the screen.
   */
  threshold?: number;
  /** Wait this long after it is seen, in ms. Default 200. */
  delay?: number;
  /** How long the finished picture takes to clear before a run, in ms. 0 clears at once. */
  rewind?: number;
  /**
   * Names this telling, for a page the reader may come back to or load again: once it has played, it does
   * not start by itself again in this tab.
   */
  once?: string;
  /** Where a run starts, for one that need not tell everything. Asked as it starts. Default 0. */
  from?: () => number;
  /** Asked before every frame of a run: true holds the story where it is, for what is not on screen yet. */
  wait?: (p: number) => boolean;
  /** Called when a run reaches its end, or is cut short to it. */
  onLand?: () => void;
}

export interface Playback {
  phase: PlayPhase;
  /** False on the server, under reduced motion and where the host turned entrances off: show no controls. */
  canPlay: boolean;
  /** From the start when at rest, else on from where it stopped. */
  play: () => void;
  pause: () => void;
  toggle: () => void;
  /** Stop and show the finished picture. */
  land: () => void;
  /** Stop at `p` and hold it there. */
  seek: (p: number) => void;
}

/** A cleared figure that is only partly on screen plays after this long, in ms, once there is this share of a screen to see. */
const LINGER = 1200;
const ENOUGH = 0.3;
/** The tellings this tab has already given. Storage can be switched off: then they last for the page load. */
const told = new Set<string>();
const TOLD = "uipack-told:";
function wasTold(name: string): boolean {
  try {
    return told.has(name) || sessionStorage.getItem(TOLD + name) !== null;
  } catch {
    return told.has(name);
  }
}
function tell(name: string) {
  told.add(name);
  try {
    sessionStorage.setItem(TOLD + name, "1");
  } catch {
    // Remembered above for as long as the page lives.
  }
}
/** Ratios at which the page is asked again how much of a figure is on screen. */
const RATIOS = Array.from({ length: 21 }, (_, i) => i / 20);

/**
 * The life of a figure that plays its story. The finished picture is what the server renders and
 * what paints first. Once enough of the figure is on screen it clears, plays from the start once,
 * and rests finished. One that scrolls up from below is cleared just before it can be seen, so
 * nobody watches an answer being wiped. Scrolling it away mid-run lands it. Under reduced motion, or with
 * `<html data-uipack-entrance="off">`, it never leaves the finished picture.
 */
export function usePlayback(
  ref: RefObject<Element | null>,
  { duration, draw, auto = true, threshold = 0.35, delay = 200, rewind = playTiming.rewind, once, from, wait, onLand }: PlaybackOptions,
): Playback {
  const reduced = usePrefersReducedMotion();
  const hydrated = useHydrated();
  const canPlay = hydrated && !reduced && !entranceOff();
  const [phase, setPhase] = useState<PlayPhase>("rest");
  const now = useRef(1);
  const stop = useRef<(() => void) | null>(null);
  const seen = useRef(false);
  const latest = useLatest({ draw, onLand, duration, rewind, from, wait });

  const halt = useCallback(() => {
    stop.current?.();
    stop.current = null;
  }, []);

  const show = useCallback(
    (p: number) => {
      now.current = p;
      latest.current.draw(p);
    },
    [latest],
  );

  const land = useCallback(() => {
    halt();
    show(1);
    setPhase("rest");
    latest.current.onLand?.();
  }, [halt, show, latest]);

  const run = useCallback(() => {
    halt();
    setPhase("playing");
    stop.current = onFrame((_, dt) => {
      if (latest.current.wait?.(now.current)) return;
      const p = now.current + dt / latest.current.duration;
      if (p >= 1) land();
      else show(p);
    });
  }, [halt, show, land, latest]);

  const play = useCallback(() => {
    if (!canPlay) return;
    seen.current = true;
    if (once) tell(once);
    if (now.current < 1) return run();
    const { rewind: span } = latest.current;
    const start = latest.current.from?.() ?? 0;
    if (span <= 0) {
      show(start);
      return run();
    }
    halt();
    setPhase("playing");
    let back = 0;
    stop.current = onFrame((_, dt) => {
      back += dt / span;
      if (back < 1) return latest.current.draw(1 - easeInOut(back) * (1 - start));
      show(start);
      run();
    });
  }, [canPlay, run, show, halt, latest, once]);

  const pause = useCallback(() => {
    halt();
    setPhase(now.current >= 1 ? "rest" : "paused");
    // Paused while it was still clearing: that is the start of the story, not a half-cleared end.
    latest.current.draw(now.current);
  }, [halt, latest]);

  const seek = useCallback(
    (p: number) => {
      halt();
      seen.current = true;
      show(p);
      setPhase(p >= 1 ? "rest" : "paused");
    },
    [halt, show],
  );

  const toggle = useCallback(() => (phase === "playing" ? pause() : play()), [phase, pause, play]);

  // Plays once when it is first seen, and lands if it is scrolled away while playing.
  useEffect(() => {
    const el = ref.current;
    if (!el || !canPlay || typeof IntersectionObserver === "undefined") return;
    if (once && wasTold(once)) seen.current = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          clearTimeout(timer);
          if (stop.current) land();
          return;
        }
        if (!auto || seen.current) return;
        // A figure taller than the screen can never show `threshold` of itself, so there filling it counts.
        const screen = entry.rootBounds?.height ?? Infinity;
        const fills = entry.boundingClientRect.height * threshold > screen && entry.intersectionRect.height >= 0.6 * screen;
        clearTimeout(timer);
        if (entry.intersectionRatio < threshold - 0.01 && !fills) {
          // Already cleared, so it is not left waiting half on screen.
          if (now.current < 1 && (entry.intersectionRatio >= threshold / 2 || entry.intersectionRect.height >= ENOUGH * screen)) timer = setTimeout(() => !seen.current && play(), LINGER);
          return;
        }
        timer = setTimeout(() => !seen.current && play(), delay);
      },
      { threshold: RATIOS },
    );
    io.observe(el);
    let near = false;
    const clear = () => {
      const below = el.getBoundingClientRect().top >= window.innerHeight;
      if (!auto || seen.current || stop.current || near === now.current < 1) return;
      if (!near) show(1);
      else if (below && window.scrollY > 0) show(latest.current.from?.() ?? 0);
    };
    const soon = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        clear();
      },
      { rootMargin: "0px 0px 40% 0px" },
    );
    soon.observe(el);
    // Until the reader scrolls, the page may be on its way to a preview or an archive, so it stays finished.
    window.addEventListener("scroll", clear, { once: true, passive: true });
    return () => {
      clearTimeout(timer);
      io.disconnect();
      soon.disconnect();
      window.removeEventListener("scroll", clear);
    };
  }, [ref, canPlay, auto, threshold, delay, play, land, show, once, latest]);

  // Reduced motion switched on mid-run: straight to the finished picture.
  useEffect(() => {
    if (!canPlay && now.current < 1) land();
  }, [canPlay, land]);
  useEffect(() => halt, [halt]);

  // Paper shows the finished picture, whatever the screen was doing.
  useEffect(() => {
    const finish = () => {
      // The page is copied as soon as this returns, so what the host renders has to be there already.
      if (stop.current || now.current < 1) flushSync(land);
    };
    window.addEventListener("beforeprint", finish);
    return () => window.removeEventListener("beforeprint", finish);
  }, [land]);

  return { phase, canPlay, play, pause, toggle, land, seek };
}
