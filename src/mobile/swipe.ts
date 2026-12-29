"use client";
// The slide of a row under a finger. While it is held the row is the finger, 1:1; let go, a spring takes it home from the
// speed it had. Nothing happens before the finger lets go, so a row pulled too far can be pushed back.
import { type MouseEvent, type PointerEvent, useEffect, useRef } from "react";
import { prefersReducedMotion } from "../env";

/** Where letting go acts, in px. */
export const ARMED = 96;
/** The finger moves this far before the row answers, so a scroll that starts a little slanted stays a scroll. */
const CLAIM = 10;
/** The phone's own Back starts at the edges of the screen. */
const EDGE = 24;
/** A row that has gone far enough, or that goes the wrong way, follows at a fifth of the speed. */
const DRAG = 0.2;
const FULL = 112;
/** A thumb rolls this far on a button and still means the button, in px. */
const ROLL = 24;
/** In px a second: a quick flick acts early, and a flick back cancels. */
const FLICK = 500;
const TURN = 200;
/** A finger that rested this long before it let go has no speed, in ms. */
const REST = 50;

/** From x, at v px a second, to 0. Returns what stops it. */
function home(x: number, v: number, write: (x: number) => void) {
  // A row that acted and one that was let go too early come home alike: quick, and past 0 by about a pixel at most.
  const [stiffness, damping] = [260, 30];
  let frame = 0;
  let then = performance.now();
  const step = (now: number) => {
    // A tab that slept does not jump.
    let left = Math.min(now - then, 64) / 1000;
    then = now;
    for (; left > 0; left -= 1 / 240) {
      const t = Math.min(left, 1 / 240);
      v += (-stiffness * x - damping * v) * t;
      x += v * t;
    }
    if (Math.abs(x) < 0.4 && Math.abs(v) < 12) return write(0);
    write(x);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}

/**
 * Refs for an `<li>` and the surface in it that slides, and handlers for the `<li>`. It slides the way the language reads, writes how far to
 * `--uipack-pull` (0 to 1, where 1 acts) and sets `data-pulled` and `data-armed` on the `<li>`.
 */
export function useSwipe(act: () => void) {
  const row = useRef<HTMLLIElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const s = useRef({
    id: -1,
    claimed: false,
    from: 0,
    x0: 0,
    y0: 0,
    base: 0,
    x: 0,
    v: 0,
    at: 0,
    last: 0,
    dir: 1,
    button: false,
    swallow: false,
  });
  const stop = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stop.current?.(), []);

  const write = (x: number) => {
    const li = row.current;
    if (!li || !surface.current) return;
    s.current.x = x;
    surface.current.style.transform = x ? `translateX(${x * s.current.dir}px)` : "";
    li.style.setProperty("--uipack-pull", Math.min(1, Math.max(0, x / ARMED)).toFixed(3));
    li.toggleAttribute("data-pulled", x > 0);
    // What letting go did stays written under the row until the row is home.
    if (!x) li.removeAttribute("data-armed");
  };
  const release = (acts: boolean, v: number) => {
    const g = s.current;
    g.id = -1;
    if (acts) act();
    else row.current?.removeAttribute("data-armed");
    if (prefersReducedMotion()) write(0);
    else if (g.x) stop.current = home(g.x, v, write);
  };

  const on = {
    onPointerDown: (e: PointerEvent<HTMLLIElement>) => {
      const g = s.current;
      g.swallow = false;
      if (g.id !== -1 || !e.isPrimary || e.button) return;
      if (e.pointerType !== "mouse" && (e.clientX < EDGE || e.clientX > innerWidth - EDGE)) return;
      // Caught on its way home, it goes on from where it is.
      stop.current?.();
      g.dir = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
      Object.assign(g, {
        id: e.pointerId,
        claimed: false,
        from: e.clientX,
        x0: e.clientX,
        y0: e.clientY,
        base: g.x,
        button: !!(e.target as Element).closest?.("[data-act]"),
        v: 0,
        at: e.timeStamp,
        last: e.clientX,
      });
    },
    onPointerMove: (e: PointerEvent<HTMLLIElement>) => {
      const g = s.current;
      if (e.pointerId !== g.id) return;
      const dx = e.clientX - g.x0;
      const dy = Math.abs(e.clientY - g.y0);
      if (!g.claimed) {
        if (Math.abs(dx) >= CLAIM && Math.abs(dx) > 1.5 * dy) {
          g.claimed = true;
          row.current?.toggleAttribute("data-back", row.current.hasAttribute("data-done"));
          g.x0 += Math.sign(dx) * CLAIM;
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } else if (dy >= CLAIM) return release(false, 0);
        else return;
      }
      const far = g.base + (e.clientX - g.x0) * g.dir;
      write(far < 0 ? Math.max(far * DRAG, -16) : far > FULL ? FULL + (far - FULL) * DRAG : far);
      row.current?.toggleAttribute("data-armed", g.x >= ARMED);
      if (e.clientX !== g.last) {
        g.v = (((e.clientX - g.last) * g.dir) / Math.max(e.timeStamp - g.at, 4)) * 1000;
        g.at = e.timeStamp;
        g.last = e.clientX;
      }
    },
    onPointerUp: (e: PointerEvent<HTMLLIElement>) => {
      const g = s.current;
      if (e.pointerId !== g.id) return;
      if (!g.claimed) return release(false, 0);
      // The click that follows a slide is not a tap on the row. After a touch none follows, so this must not wait for one.
      g.swallow = true;
      setTimeout(() => (g.swallow = false), 60);
      // How far the finger went, and not the row, which follows a wrong way only a little.
      const dx = Math.abs(e.clientX - g.from);
      const dy = Math.abs(e.clientY - g.y0);
      if (g.button && Math.max(dx, dy) < ROLL && g.base === 0) return release(true, 0);
      // It turned into a scroll on the way.
      if (dy > dx) return release(false, 0);
      const v = e.timeStamp - g.at > REST ? 0 : g.v;
      release(v > -TURN && (g.x >= ARMED || (v > FLICK && g.x > 32)), v);
    },
    // The browser took over, to scroll or to go back.
    onPointerCancel: (e: PointerEvent<HTMLLIElement>) => {
      if (e.pointerId === s.current.id) release(false, 0);
    },
    onClickCapture: (e: MouseEvent<HTMLLIElement>) => {
      if (!s.current.swallow) return;
      s.current.swallow = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
  return { row, surface, on };
}
