"use client";
// src/play/Ticker.tsx
import { useEffect, useRef } from "react";
import { entranceOff } from "../entrance.js";
import { prefersReducedMotion, useLatest } from "../env.js";
import { easeOutQuint, mix, onFrame, playTiming } from "./clock.js";
import { jsx, jsxs } from "react/jsx-runtime";
var grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
var plain = (n) => grouped.format(n);
function Ticker({ value, format = plain, duration = playTiming.base, align = "end", className }) {
  const run = useRef(null);
  const shown = useRef(value);
  const latest = useLatest({ format, duration });
  useEffect(() => {
    const el = run.current;
    const from = shown.current;
    if (!el || from === value) return;
    const { duration: span } = latest.current;
    if (span <= 0 || prefersReducedMotion() || entranceOff()) {
      shown.current = value;
      return;
    }
    let spent = 0;
    const paint = (n) => {
      shown.current = n;
      el.dataset.value = latest.current.format(n);
    };
    paint(from);
    const stop = onFrame((_, dt) => {
      spent += dt;
      if (spent < span) return paint(mix(from, value, easeOutQuint(spent / span)));
      shown.current = value;
      delete el.dataset.value;
      stop();
    });
    return () => {
      stop();
      delete el.dataset.value;
    };
  }, [value, latest]);
  return /* @__PURE__ */ jsxs("span", { className: ["uipack-tick", className].filter(Boolean).join(" "), "data-align": align, children: [
    /* @__PURE__ */ jsx("span", { className: "uipack-tick__hold", children: format(value) }),
    /* @__PURE__ */ jsx("span", { ref: run, className: "uipack-tick__run", "aria-hidden": "true" })
  ] });
}
export {
  Ticker
};
