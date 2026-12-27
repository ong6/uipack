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
  /**
   * The part that has to be on screen, where the figure is more than its story: the chart above a long
   * table. Asked once the figure is on the page. Default: the whole figure.
   */
  part?: () => Element | null;
  /** Wait this long after it is seen, in ms. Default 200. */
  delay?: number;
  /** How long the finished picture takes to clear before a run, in ms. 0 clears at once. */
  rewind?: number;
  /**
   * Names this telling, for a page the reader may come back to or load again: once it has played, it does
   * not start by itself again in this tab. `name@edition` is remembered across visits as well, until the
   * edition changes: a date, or a version of the data.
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

/**
 * A cleared figure is never left standing. After this long, in ms, it plays if half of what it asks for or
 * this share of a screen is showing. With less than that its story would be lost, so the finished picture
 * comes back and the story waits.
 */
const LINGER = 1000;
const ENOUGH = 0.3;
/** A story at least this long, in ms, has the page to itself. When another starts, it is over within `HURRY`. */
const LONG = 3000;
const HURRY = 500;
let telling: { late: boolean } | null = null;
/** The tellings this tab has already given. Storage can be switched off: then they last for the page load. */
const told = new Set<string>();
const TOLD = "uipack-told:";
function wasTold(once: string): boolean {
  const [name, edition] = once.split("@");
  try {
    return told.has(once) || (edition ? localStorage.getItem(TOLD + name) === edition : sessionStorage.getItem(TOLD + name) !== null);
  } catch {
    return told.has(once);
  }
}
function tell(once: string) {
  const [name, edition] = once.split("@");
  told.add(once);
  try {
    (edition ? localStorage : sessionStorage).setItem(TOLD + name, edition ?? "1");
  } catch {
    // Remembered above for as long as the page lives.
  }
}
/** Ratios at which the page is asked again how much of a figure is on screen. */
const RATIOS = Array.from({ length: 21 }, (_, i) => i / 20);

/**
 * The life of a figure that plays its story. The finished picture is what the server renders and
 * what paints first. Once enough of the figure is on screen it clears, plays from the start once,
 * and rests finished. One that scrolls up from below is cleared just before it can be seen, and one
 * that was partly on screen as the page opened clears with the first scroll, so nobody reads an answer
 * and then watches it being wiped. Scrolling it away mid-run lands it, and so does another long story
 * starting: a page tells one at a time. Under reduced motion, or with
 * `<html data-uipack-entrance="off">`, it never leaves the finished picture.
 */
export function usePlayback(
  ref: RefObject<Element | null>,
  { duration, draw, auto = true, threshold = 0.35, delay = 200, rewind = playTiming.rewind, once, from, part, wait, onLand }: PlaybackOptions,
): Playback {
  const reduced = usePrefersReducedMotion();
  const hydrated = useHydrated();
  const canPlay = hydrated && !reduced && !entranceOff();
  const [phase, setPhase] = useState<PlayPhase>("rest");
  const now = useRef(1);
  const stop = useRef<(() => void) | null>(null);
  const seen = useRef(false);
  /** Set while the finished picture clears: what happens once it has. */
  const clearing = useRef<{ then: () => void; start: number } | null>(null);
  const latest = useLatest({ draw, onLand, duration, rewind, from, part, wait });

  const halt = useCallback(() => {
    stop.current?.();
    stop.current = clearing.current = null;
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

  /** Clears the finished picture back to where a run starts. */
  const wipe = useCallback(
    (then: () => void) => {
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
    [halt, show, latest],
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
    // During rewind the forward clock still reads 1. Pause at the requested start instead.
    const position = clearing.current?.start ?? now.current;
    halt();
    setPhase(position >= 1 ? "rest" : "paused");
    show(position);
  }, [halt, show]);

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
    const figure = ref.current;
    if (!figure || !canPlay || typeof IntersectionObserver === "undefined") return;
    const el = latest.current.part?.() ?? figure;
    if (once && wasTold(once)) seen.current = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let entry: IntersectionObserverEntry | undefined;
    const start = (after: number) => {
      timer = setTimeout(() => !seen.current && play(), after);
    };
    /** Set once the finished picture has come back, until the figure is off screen again. */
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
      if (!entry?.isIntersecting || !auto || seen.current || (back && stop.current)) return;
      // A figure taller than the screen can never show `threshold` of itself, so there filling it counts.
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
      { threshold: RATIOS },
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
      ([entry]) => {
        near = entry.isIntersecting;
        clear();
      },
      { rootMargin: "0px 0px 40% 0px" },
    );
    soon.observe(el);
    // Until the reader scrolls, the page may be on its way to a preview or an archive, so it stays finished.
    window.addEventListener("scroll", clear, { passive: true });
    return () => {
      clearTimeout(timer);
      io.disconnect();
      whole?.disconnect();
      soon.disconnect();
      window.removeEventListener("scroll", clear);
    };
  }, [ref, canPlay, auto, threshold, delay, play, land, halt, show, wipe, once, latest]);

  // Reduced motion switched on mid-run: straight to the finished picture.
  useEffect(() => {
    if (!canPlay && (stop.current || now.current < 1)) land();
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
