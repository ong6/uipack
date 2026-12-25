import { useEffect, useMemo, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { useIsoLayoutEffect } from "../env";
import { beat, clamp01, easeInOut, onFrame, playTiming } from "./clock";
import { usePlayback } from "./usePlayback";

export interface GapRow {
  id: string;
  name: ReactNode;
  /** How far the row stands from the reference. `null` marks the reference's own row. */
  gap: number | null;
  /** How far it could stand from the reference and mean nothing: a band on both sides of the line. */
  range?: number;
  /** A second number at the end of the row. It never moves. */
  value?: ReactNode;
  /** Makes the row a link. */
  href?: string;
}

export interface GapBoardProps {
  /** In the order they are listed. */
  rows: GapRow[];
  /** What the line at zero is, as short as it can be: it labels the line. */
  reference: string;
  /** Column headings. `basis` stands over the numbers and says what they count from; `range` names the bands. */
  headings: { name: string; gap: string; value?: string; basis?: string; range?: string };
  /** Writes a gap. */
  format: (gap: number) => string;
  /** Writes a mark on the scale. Default `format`. */
  formatTick?: (gap: number) => string;
  /** Distance between two marks on the scale, in the unit of the gaps. Default 5. */
  step?: number;
  /** Rows shown at each end of a narrow board. The rest wait behind a checkbox. Default 3. */
  ends?: number;
  /** The words beside that checkbox. */
  more?: (hidden: number) => string;
  /** Draws a row that has an `href`. Default `a`. */
  link?: ElementType<{ href: string; className?: string; children?: ReactNode }>;
  /** How long the story takes, in ms. Default `playTiming.count`, and as long again where there are bands to draw first. */
  duration?: number;
  /** Names this telling: it does not start by itself again when the reader comes back to the page. */
  once?: string;
  className?: string;
}

/** How early a row starts to slow down before its own gap, as a share of it. */
const SOFT = 0.3;
/** The share of the story in which the bands open, where there are any. */
const BANDS = 0.45;
/** A pointer that moved less than this is resting on the board, not reading it. */
const STILL = 6;

/**
 * How much of its gap a row has covered once the board has reached `front`. Every row leaves at
 * once and at one speed, so a wide gap takes longer to cross than a narrow one, and lands softly.
 */
export function gapCovered(gap: number, front: number): number {
  const u = gap === 0 ? Infinity : front / Math.abs(gap);
  if (u <= 1 - SOFT) return Math.max(0, u);
  if (u >= 1 + SOFT) return 1;
  return 1 - (1 + SOFT - u) ** 2 / (4 * SOFT);
}

interface Parts {
  gap: number;
  at: number;
  middle: boolean;
  line: HTMLElement;
  carrier: HTMLElement;
  dot: HTMLElement;
  num: HTMLElement;
  band: HTMLElement | null;
}

/** Draws a row with this much of its gap covered. All of it is the row as the server sent it. */
function place({ at, line, carrier, dot, num }: Parts, done: number) {
  if (done >= 1) {
    for (const el of [line, carrier, dot]) el.style.removeProperty("transform");
    num.style.removeProperty("opacity");
    dot.removeAttribute("data-level");
    return;
  }
  line.style.transform = `scaleX(${done})`;
  carrier.style.transform = `translateX(${at * (done - 1)}%)`;
  // Small while it travels, full size where it stops. Its number comes with it, so none is shown that is not true.
  dot.style.transform = `scale(${0.6 + 0.4 * clamp01((done - 0.7) / 0.3)})`;
  // On the line it is neither ahead nor behind, so it has no colour yet.
  dot.toggleAttribute("data-level", done <= 0.02);
  num.style.opacity = clamp01((done - 0.8) / 0.2).toFixed(3);
}

/**
 * Everything on a list measured from one reference: a line at zero, and each row's distance from it.
 * The story is the distance. Where rows have a range, those bands open first; then all rows leave the
 * line together and each stops at its own gap, inside its band or past it.
 */
export function GapBoard({
  rows,
  reference,
  headings,
  format,
  formatTick = format,
  step = 5,
  ends = 3,
  more = (hidden) => `Show the ${hidden} in between`,
  link: RowLink = "a",
  duration,
  once,
  className,
}: GapBoardProps) {
  const root = useRef<HTMLDivElement>(null);
  const parts = useRef<Parts[] | null>(null);
  const opening = useRef<(() => void) | null>(null);
  const moved = useRef(0);
  const banded = rows.some((r) => r.range);

  const { x, ticks } = useMemo(() => {
    const gaps = rows.flatMap((r) => [r.gap ?? 0, r.range ?? 0, -(r.range ?? 0)]);
    const lo = Math.floor(Math.min(0, ...gaps) / step) * step;
    const hi = Math.max(lo + step, Math.ceil(Math.max(0, ...gaps) / step) * step);
    return {
      x: (v: number) => ((v - lo) / (hi - lo)) * 100,
      ticks: Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step),
    };
  }, [rows, step]);
  // A narrow board starts with both ends and the reference, so the weakest rows are never the hidden ones.
  const middle = (at: number) => at >= ends && at < rows.length - ends && rows[at].gap !== null;
  const hidden = rows.filter((_, at) => middle(at)).length;

  useIsoLayoutEffect(() => {
    parts.current = null;
  }, [rows, step, ends]);

  const draw = (p: number, only?: (part: Parts) => boolean) => {
    parts.current ??= [...(root.current?.querySelectorAll<HTMLElement>("[data-gap]") ?? [])].map((row) => {
      const get = (name: string) => row.querySelector<HTMLElement>(name)!;
      const gap = Number(row.dataset.gap);
      return {
        gap,
        at: x(gap) - x(0),
        middle: "middle" in row.dataset,
        line: get(".uipack-gaps__gap"),
        carrier: get(".uipack-gaps__carrier"),
        dot: get(".uipack-gaps__dot"),
        num: get(".uipack-gaps__num"),
        band: row.querySelector<HTMLElement>(".uipack-gaps__range"),
      };
    });
    const moving = only ? parts.current.filter(only) : parts.current;
    const start = banded ? BANDS : 0;
    const front = Math.max(...moving.map((part) => Math.abs(part.gap))) * (1 + SOFT) * beat(p, start, 1) ** 1.6;
    const open = easeInOut(beat(p, 0, start));
    for (const part of moving) {
      place(part, p >= 1 ? 1 : gapCovered(part.gap, front));
      if (p >= 1) part.band?.style.removeProperty("transform");
      else if (part.band) part.band.style.transform = `scaleX(${open})`;
    }
  };

  const playback = usePlayback(root, { duration: duration ?? playTiming.count * (banded ? 2 : 1), draw, once, threshold: 0.6 });
  useEffect(() => () => opening.current?.(), []);

  const settle = () => {
    opening.current?.();
    playback.seek(1);
  };

  /** The rows that were folded away leave the line as they open. */
  const open = (on: boolean) => {
    settle();
    if (!on || !playback.canPlay) return;
    let spent = 0;
    const stop = onFrame((_, dt) => {
      spent += dt;
      draw(Math.min(1, spent / playTiming.morph), (part) => part.middle);
      if (spent >= playTiming.morph) opening.current?.();
    });
    opening.current = () => {
      stop();
      opening.current = null;
    };
  };

  return (
    <div
      ref={root}
      className={["uipack-gaps", className].filter(Boolean).join(" ")}
      style={{ "--zero": `${x(0)}%` } as CSSProperties}
      // A finger that lands here may only be scrolling past, so touch answers to a tap.
      onPointerDown={(e) => e.pointerType !== "touch" && settle()}
      onClick={(e) => !(e.target as Element).closest(".uipack-gaps__more") && settle()}
      onFocus={settle}
      onPointerMove={(e) => {
        if (playback.phase !== "playing" || e.pointerType === "touch") return;
        moved.current += Math.abs(e.movementX) + Math.abs(e.movementY);
        if (moved.current > STILL) settle();
      }}
    >
      <div className="uipack-gaps__head" aria-hidden="true">
        <span>{headings.name}</span>
        {headings.range ? <span className="uipack-gaps__key">{headings.range}</span> : null}
        <span className="uipack-gaps__scale">
          {ticks.map((v) => (
            <i key={v} style={{ left: `${x(v)}%` }} data-zero={v === 0 ? "" : undefined}>
              {v === 0 ? reference : formatTick(v)}
            </i>
          ))}
        </span>
        {headings.basis ? <span className="uipack-gaps__basis">{headings.basis}</span> : null}
        <span>{headings.gap}</span>
        <span className="uipack-gaps__value">{headings.value}</span>
      </div>
      <ol>
        {rows.map((row, at) => {
          const { gap } = row;
          const body = (
            <>
              <span className="uipack-gaps__name">{row.name}</span>
              <span className="uipack-gaps__track" aria-hidden="true">
                {gap === null ? null : (
                  <>
                    {row.range ? (
                      <i
                        className="uipack-gaps__range"
                        style={{ left: `${x(-row.range)}%`, width: `${x(row.range) - x(-row.range)}%` }}
                      />
                    ) : null}
                    <i
                      className="uipack-gaps__gap"
                      data-side={gap < 0 ? "under" : "over"}
                      style={{ left: `${Math.min(x(gap), x(0))}%`, width: `${Math.abs(x(gap) - x(0))}%` }}
                    />
                    <span className="uipack-gaps__carrier">
                      <i className="uipack-gaps__dot" style={{ left: `${x(gap)}%` }} />
                    </span>
                  </>
                )}
              </span>
              <span className="uipack-gaps__num">
                {gap === null ? (
                  "—"
                ) : (
                  <>
                    <span className="uipack-gaps__say">against {reference} </span>
                    <span className="uipack-gaps__sum">{format(gap)}</span>
                    {row.range && headings.range ? (
                      <span className="uipack-gaps__say">
                        , {Math.abs(gap) > row.range ? "outside" : "inside"} its {headings.range.toLowerCase()}
                      </span>
                    ) : null}
                  </>
                )}
              </span>
              <span className="uipack-gaps__num uipack-gaps__value">
                {headings.value ? <span className="uipack-gaps__say">{headings.value.toLowerCase()} </span> : null}
                {row.value}
              </span>
            </>
          );
          return (
            <li
              key={row.id}
              data-gap={gap ?? undefined}
              data-sign={gap === null || format(gap) === format(0) ? undefined : gap < 0 ? "neg" : "pos"}
              data-middle={middle(at) ? "" : undefined}
            >
              {row.href ? (
                <RowLink href={row.href} className="uipack-gaps__row">
                  {body}
                </RowLink>
              ) : (
                <div className="uipack-gaps__row" data-reference={gap === null ? "" : undefined}>
                  {body}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {hidden > 0 ? (
        <label className="uipack-gaps__more">
          <input type="checkbox" onChange={(e) => open(e.target.checked)} /> {more(hidden)}
        </label>
      ) : null}
    </div>
  );
}
