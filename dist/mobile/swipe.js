"use client";

// src/mobile/swipe.ts
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../env.js";
var ARMED = 96;
var CLAIM = 10;
var EDGE = 24;
var DRAG = 0.2;
var FULL = 112;
var ROLL = 24;
var FLICK = 500;
var TURN = 200;
var REST = 50;
function home(x, v, write) {
  const [stiffness, damping] = [260, 30];
  let frame = 0;
  let then = performance.now();
  const step = (now) => {
    let left = Math.min(now - then, 64) / 1e3;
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
function useSwipe(act) {
  const row = useRef(null);
  const surface = useRef(null);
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
    swallow: false
  });
  const stop = useRef(void 0);
  useEffect(() => () => stop.current?.(), []);
  const write = (x) => {
    const li = row.current;
    if (!li || !surface.current) return;
    s.current.x = x;
    surface.current.style.transform = x ? `translateX(${x * s.current.dir}px)` : "";
    li.style.setProperty("--uipack-pull", Math.min(1, Math.max(0, x / ARMED)).toFixed(3));
    li.toggleAttribute("data-pulled", x > 0);
    if (!x) li.removeAttribute("data-armed");
  };
  const release = (acts, v) => {
    const g = s.current;
    g.id = -1;
    if (acts) act();
    else row.current?.removeAttribute("data-armed");
    if (prefersReducedMotion()) write(0);
    else if (g.x) stop.current = home(g.x, v, write);
  };
  const on = {
    onPointerDown: (e) => {
      const g = s.current;
      g.swallow = false;
      if (g.id !== -1 || !e.isPrimary || e.button) return;
      if (e.pointerType !== "mouse" && (e.clientX < EDGE || e.clientX > innerWidth - EDGE)) return;
      stop.current?.();
      g.dir = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
      Object.assign(g, {
        id: e.pointerId,
        claimed: false,
        from: e.clientX,
        x0: e.clientX,
        y0: e.clientY,
        base: g.x,
        button: !!e.target.closest?.("[data-act]"),
        v: 0,
        at: e.timeStamp,
        last: e.clientX
      });
    },
    onPointerMove: (e) => {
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
        g.v = (e.clientX - g.last) * g.dir / Math.max(e.timeStamp - g.at, 4) * 1e3;
        g.at = e.timeStamp;
        g.last = e.clientX;
      }
    },
    onPointerUp: (e) => {
      const g = s.current;
      if (e.pointerId !== g.id) return;
      if (!g.claimed) return release(false, 0);
      g.swallow = true;
      setTimeout(() => g.swallow = false, 60);
      const dx = Math.abs(e.clientX - g.from);
      const dy = Math.abs(e.clientY - g.y0);
      if (g.button && Math.max(dx, dy) < ROLL && g.base === 0) return release(true, 0);
      if (dy > dx) return release(false, 0);
      const v = e.timeStamp - g.at > REST ? 0 : g.v;
      release(v > -TURN && (g.x >= ARMED || v > FLICK && g.x > 32), v);
    },
    // The browser took over, to scroll or to go back.
    onPointerCancel: (e) => {
      if (e.pointerId === s.current.id) release(false, 0);
    },
    onClickCapture: (e) => {
      if (!s.current.swallow) return;
      s.current.swallow = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };
  return { row, surface, on };
}
export {
  ARMED,
  useSwipe
};
