"use client";
// src/play/swap.ts
import { useRef } from "react";
import { entranceOff } from "../entrance.js";
import { prefersReducedMotion, useIsoLayoutEffect } from "../env.js";
function useSwapFade(ref, key, duration = 140) {
  const last = useRef(null);
  const finish = useRef(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const was = last.current;
    const changed = was !== null && was.key !== key;
    const busy = finish.current !== null;
    if (changed) finish.current?.();
    last.current = { key, copy: el.cloneNode(true) };
    if (!changed || busy || typeof el.animate !== "function" || prefersReducedMotion() || entranceOff()) return;
    const { copy } = was;
    copy.setAttribute("aria-hidden", "true");
    copy.inert = true;
    Object.assign(copy.style, {
      position: "absolute",
      top: `${el.offsetTop}px`,
      left: `${el.offsetLeft}px`,
      width: `${el.offsetWidth}px`,
      pointerEvents: "none"
    });
    el.after(copy);
    const fades = [
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: "ease" }),
      copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: "ease", fill: "forwards" })
    ];
    finish.current = () => {
      finish.current = null;
      for (const fade of fades) fade.cancel();
      copy.remove();
    };
    fades[1].onfinish = () => finish.current?.();
  });
  useIsoLayoutEffect(() => () => finish.current?.(), []);
}
export {
  useSwapFade
};
