import { useEffect, useRef } from "react";
import { entranceOff } from "../entrance";
import { prefersReducedMotion, useLatest } from "../env";
import { easeOutQuint, mix, onFrame, playTiming } from "./clock";

export interface TickerProps {
  value: number;
  /** Formats every frame's number. Default: grouped, with no decimals. */
  format?: (n: number) => string;
  /** How long a change takes, in ms. Default `playTiming.base`. */
  duration?: number;
  /** Which edge the running number keeps to. Default `end`, for a column of figures. */
  align?: "start" | "end";
  className?: string;
}

const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const plain = (n: number) => grouped.format(n);

/**
 * A number that rolls to its new value whenever `value` changes. The new value is in the page at
 * once and holds the width; the rolling copy is drawn over it, so nothing beside it moves and a
 * screen reader only ever meets the real number.
 */
export function Ticker({ value, format = plain, duration = playTiming.base, align = "end", className }: TickerProps) {
  const run = useRef<HTMLSpanElement>(null);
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
    const paint = (n: number) => {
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

  return (
    <span className={["uipack-tick", className].filter(Boolean).join(" ")} data-align={align}>
      <span className="uipack-tick__hold">{format(value)}</span>
      <span ref={run} className="uipack-tick__run" aria-hidden="true" />
    </span>
  );
}
