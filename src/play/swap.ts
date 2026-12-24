import { useRef, type RefObject } from "react";
import { entranceOff } from "../entrance";
import { prefersReducedMotion, useIsoLayoutEffect } from "../env";

/**
 * A very short crossfade when what an element says changes with `key`. The new words take their place
 * at once and the old ones fade over them, so nothing waits and nothing shifts. The element's parent
 * must be positioned and should reserve the height. Changes that come faster than the fade show at
 * once, so running a pointer over a figure stays sharp.
 */
export function useSwapFade(ref: RefObject<HTMLElement | null>, key: unknown, duration = 140) {
  const last = useRef<{ key: unknown; copy: HTMLElement } | null>(null);
  const finish = useRef<(() => void) | null>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const was = last.current;
    const changed = was !== null && was.key !== key;
    const busy = finish.current !== null;
    if (changed) finish.current?.();
    last.current = { key, copy: el.cloneNode(true) as HTMLElement };
    if (!changed || busy || typeof el.animate !== "function" || prefersReducedMotion() || entranceOff()) return;

    const { copy } = was;
    copy.setAttribute("aria-hidden", "true");
    copy.inert = true;
    Object.assign(copy.style, {
      position: "absolute",
      top: `${el.offsetTop}px`,
      left: `${el.offsetLeft}px`,
      width: `${el.offsetWidth}px`,
      pointerEvents: "none",
    });
    el.after(copy);
    const fades = [
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: "ease" }),
      copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: "ease", fill: "forwards" }),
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
