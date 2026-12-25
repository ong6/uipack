import { useMemo, useRef } from "react";
import { useIsoLayoutEffect } from "../env";
import { beat, clamp01, playTiming } from "./clock";
import { usePlayback } from "./usePlayback";

export interface RunwayProps {
  /** Steps that have happened. */
  done: number;
  /** Steps there will be. */
  total: number;
  /** Written after the count: `of 200 days`. Left out, no count is written. */
  unit?: string;
  /** Wait this long after the row is seen, in ms, so that rows seen together start in turn. Default 200. */
  delay?: number;
  /** How long the steps so far take to fill in, in ms. Default `playTiming.count`. */
  duration?: number;
  /** Names this telling: it does not start by itself again when the reader comes back to the page. */
  once?: string;
  className?: string;
}

const HEIGHT = 20;
/** Where a step that has not happened starts, from the top. */
const SHORT = 13;
/** The share of the story one step takes to stand up. */
const RISE = 0.16;
/** More steps than this are drawn thinner. */
const DENSE = 100;

const grouped = new Intl.NumberFormat("en-US");

/** Stands up a little too far, then settles. */
const stand = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/**
 * A row with one tick for every step planned: tall when it has happened, short when it has not, and
 * a mark at the end where the row is full. The story fills the row up to now, one tick at a time.
 */
export function Runway({ done, total, unit, delay = 200, duration = playTiming.count, once, className }: RunwayProps) {
  const row = useRef<HTMLDivElement>(null);
  const ticks = useRef<SVGPathElement[] | null>(null);
  const n = Math.max(1, total);
  const now = Math.min(Math.max(0, done), n);
  const width = n > DENSE ? 1.4 : 2;
  const todo = useMemo(() => {
    let d = "";
    for (let i = now; i < n; i += 1) d += `M${i + 0.5} ${SHORT}V${HEIGHT}`;
    return d;
  }, [now, n]);

  useIsoLayoutEffect(() => {
    ticks.current = null;
  }, [now]);

  const count = useRef<HTMLSpanElement>(null);
  const draw = (p: number) => {
    // The number is as many ticks as stand, so the two never disagree.
    const standing = ticks.current?.filter((_, i) => p > (i / now) * (1 - RISE)).length ?? 0;
    if (p >= 1) delete count.current?.dataset.value;
    else if (count.current) count.current.dataset.value = grouped.format(standing);
    ticks.current ??= [...(row.current?.querySelectorAll<SVGPathElement>(".uipack-runway__done > path") ?? [])];
    const low = (HEIGHT - SHORT) / HEIGHT;
    ticks.current.forEach((tick, i) => {
      const from = (i / now) * (1 - RISE);
      const s = low + (1 - low) * (p > from ? stand(clamp01(beat(p, from, from + RISE))) : 0);
      tick.toggleAttribute("data-todo", p <= from);
      if (p >= 1) tick.removeAttribute("transform");
      else tick.setAttribute("transform", `matrix(1 0 0 ${s.toFixed(3)} 0 ${(HEIGHT * (1 - s)).toFixed(2)})`);
    });
  };

  const playback = usePlayback(row, {
    duration,
    // Nothing to fill in, nothing to tell.
    auto: now > 0,
    delay,
    draw,
    once,
    threshold: 0.9,
  });

  const settle = () => playback.seek(1);

  return (
    <div
      className={["uipack-runway", className].filter(Boolean).join(" ")}
      // A finger that lands here may only be scrolling past, so touch answers to a tap.
      onPointerDown={(e) => e.pointerType !== "touch" && settle()}
      onClick={settle}
    >
      <div
        ref={row}
        className="uipack-runway__row"
        data-dense={n > DENSE ? "" : undefined}
        aria-hidden="true"
      >
        <svg viewBox={`0 0 ${n} ${HEIGHT}`} preserveAspectRatio="none" strokeWidth={width}>
          <path className="uipack-runway__todo" d={todo} />
          <g className="uipack-runway__done">
            {Array.from({ length: now }, (_, i) => (
              <path key={i} d={`M${i + 0.5} 0V${HEIGHT}`} />
            ))}
          </g>
        </svg>
        <i className="uipack-runway__end" />
      </div>
      {unit ? (
        <p className="uipack-runway__count">
          <b className="uipack-tick">
            <span className="uipack-tick__hold">{grouped.format(done)}</span>
            <span ref={count} className="uipack-tick__run" aria-hidden="true" />
          </b>{" "}
          {unit}
        </p>
      ) : null}
    </div>
  );
}
