// Rows are placed by transform so they can travel, which drops native table semantics in some
// browsers, so the table roles are explicit.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { entranceOff } from "../entrance";
import { prefersReducedMotion, useIsoLayoutEffect, useLatest } from "../env";
import { clamp01, easeInOut, mix, playTiming } from "./clock";
import type { Race } from "./RaceChart";

export interface RankRow {
  id: string;
  /** Its cells after the place, as `role="cell"` elements. */
  cells: ReactNode;
  /** Names the button that follows this row: `Follow North`. Without it the row cannot be followed. */
  action?: string;
  /** What the others are measured against: a quiet ground of its own. */
  base?: boolean;
  /** CSS colour of its mark and rail while it is in `group`. */
  tint?: string;
}

export interface RankTowerProps {
  race: Race;
  /** Names the table: `Ranking on 4 May`. */
  label: string;
  /** Column heads after the place, as `role="columnheader"` elements. */
  head: ReactNode;
  rows: readonly RankRow[];
  /** Ids, best first, by the values at `race.ranked`. The numbers in the cells and `label` belong to that step too. */
  order: readonly string[];
  follow: string | null;
  /** Rows followed together, each in its own tint. */
  group?: readonly string[];
  /** Rows lifted for now. */
  lift?: readonly string[];
  onFollow: (id: string) => void;
  onLift?: (id: string | null) => void;
  /**
   * Hairlines from each line's head to its row, in the space the host leaves to the left. `plot` and
   * `row` are the heights set in CSS by `--play-plot` and `--play-row`; the first row starts level
   * with the top of the plot.
   */
  rail?: { width: number; plot: number; row: number };
  className?: string;
}

/** How quickly a row settles into its place, per second. */
const PULL = 18;
/** The followed and lifted rows set off first. The others wait this long, in ms, and this much more for each place down. */
const HOLD = 35;
const STAGGER = 4;
/** The lines are on their way to the next stop and the table is not: its rails let go after this long, in ms. */
const LET_GO = 260;
/** Further than this from its place, in rows, a row is still on its way (1-2 place shifts keep their numbers). */
const AWAY = 2.2;
/** How far a row's name, its first cell, fades while another row passes over it. */
const DIM = 0.5;
/** The reading order waits this long after the last change, in ms. */
const SETTLE_MS = 450;

const still = () => prefersReducedMotion() || entranceOff();
/** Writes a style only when it changed: most rows stand still in most frames. */
const written = new WeakMap<Element, Record<string, string>>();
function write(el: HTMLElement, name: "transform" | "opacity" | "zIndex", value: string) {
  let was = written.get(el);
  if (!was) written.set(el, (was = {}));
  if (was[name] === value) return;
  was[name] = value;
  el.style[name] = value;
}
const rowAt = (place: number) => `translateY(calc(${place.toFixed(3)} * var(--play-row)))`;

/**
 * A ranked table whose rows travel past each other as leads change, each joined to the head of its
 * line. The places on the left stand still. The document keeps its order while anything moves, and
 * takes the new one once things settle and the keyboard is elsewhere, so focus is never lost.
 */
export function RankTower({
  race,
  label,
  head,
  rows,
  order,
  follow,
  group,
  lift,
  onFollow,
  onLift,
  rail,
  className,
}: RankTowerProps) {
  const { stage } = race;
  /** At the start every line is level, so nobody has a place yet. */
  const level = race.ranked === 0;
  const busy = race.phase === "playing" || race.dragging;
  const body = useRef<HTMLDivElement>(null);
  const [reading, setReading] = useState(order);
  const [first] = useState(() => new Map(order.map((id, i) => [id, i])));
  const latest = useLatest({ order, follow, group, lift, rail, ranked: race.ranked, running: race.phase === "playing" });

  /* ---------- drawing ---------- */

  const spots = useRef(new Map(order.map((id, i) => [id, { y: i, v: 0 }])));
  /** The accent bar, one object that travels from the old row to the new. */
  const mark = useRef({ id: follow, from: 0, t: 1, y: 0, on: follow ? 1 : 0 });

  /** Off the screen, a run leaves the rows alone. They are in place again before they can be seen. */
  const away = useRef(false);
  const slept = useRef(false);
  /** The order the rows are travelling to, for how long, and how long the lines have been ahead of it. */
  const trip = useRef({ to: order.join(), ms: Number.POSITIVE_INFINITY, loose: 0 });
  useEffect(() => {
    if (!body.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        away.current = !entry.isIntersecting;
        if (slept.current && !away.current) stage.touch();
      },
      { rootMargin: "10% 0px" },
    );
    io.observe(body.current);
    return () => io.disconnect();
  }, [stage]);

  const paint = useCallback(
    (dt: number) => {
      const el = body.current;
      if (!el) return;
      const { order, follow, group, lift, rail, ranked, running } = latest.current;
      if (away.current && running) {
        slept.current = true;
        return;
      }
      const place = new Map(order.map((id, i) => [id, i]));
      const jump = still() || !stage.ready || slept.current;
      slept.current = false;
      const way = trip.current;
      const wanted = order.join();
      if (way.to !== wanted) [way.to, way.ms] = [wanted, 0];
      else way.ms += dt;
      // Between two stops the table is about the one before, so it steps back and its rails let go.
      const loose = running && Math.abs(stage.at - ranked) > 1e-6;
      way.loose = loose ? way.loose + dt : 0;
      el.toggleAttribute("data-loose", loose);
      const s = dt / 1000;
      const e = Math.exp(-PULL * s);
      let moving = false;
      const lanes: Array<{ row: HTMLElement; y: number; front: number; solid: boolean }> = [];
      for (const row of el.querySelectorAll<HTMLElement>("[data-rank]")) {
        const id = row.dataset.rank!;
        const to = place.get(id) ?? 0;
        let spot = spots.current.get(id);
        if (!spot) spots.current.set(id, (spot = { y: to, v: 0 }));
        const leads = id === follow || lift?.includes(id) || group?.includes(id);
        if (running && !jump && !leads && way.ms < HOLD + STAGGER * to) {
          moving ||= spot.y !== to;
          write(row, "transform", rowAt(spot.y));
          row.toggleAttribute("data-away", Math.abs(spot.y - to) > AWAY);
          lanes.push({ row, y: spot.y, front: spot.y - to, solid: row.hasAttribute("data-base") });
          continue;
        }
        // A critically damped spring: a new place mid-way bends the row's path, it never restarts it.
        const off = spot.y - to;
        const push = spot.v + PULL * off;
        spot.y = to + (off + push * s) * e;
        spot.v = (spot.v - PULL * push * s) * e;
        if (jump || (Math.abs(spot.y - to) < 0.004 && Math.abs(spot.v) < 0.02)) [spot.y, spot.v] = [to, 0];
        else moving = true;
        write(row, "transform", rowAt(spot.y));
        // During a run its numbers wait until it is there, so none is read in another row's place.
        row.toggleAttribute("data-away", Math.abs(spot.y - to) > AWAY);
        // The further a row still has to climb, the further in front it is. The followed row leads.
        lanes.push({ row, y: spot.y, front: id === follow ? 1e3 : spot.y - to, solid: id === follow || row.hasAttribute("data-base") });
      }
      for (const lane of lanes) {
        let over = 0;
        if (!lane.solid) for (const other of lanes) if (other.front > lane.front + 0.02) over = Math.max(over, 1 - Math.abs(other.y - lane.y));
        // Its ground stays solid, so two names are never read through each other.
        const name = lane.row.children[1] as HTMLElement | undefined;
        if (name) write(name, "opacity", over > 0.02 ? (1 - DIM * clamp01(over * 1.6)).toFixed(2) : "");
        write(lane.row, "zIndex", String(Math.round(Math.max(-rows.length, Math.min(rows.length, lane.front)) * 2) + 2 * rows.length + 1));
      }

      const was = mark.current;
      // From nothing there is nowhere to travel from, so it appears in place.
      if (was.id !== follow) mark.current = { id: follow, from: was.y, t: was.id && follow && !jump ? 0 : 1, y: was.y, on: follow ? 1 : 0 };
      const { id: marked, from, on } = mark.current;
      const t = (mark.current.t = Math.min(1, mark.current.t + dt / playTiming.slow));
      if (marked) mark.current.y = mix(from, spots.current.get(marked)?.y ?? 0, easeInOut(t));
      const { y } = mark.current;
      const bar = el.querySelector<HTMLElement>("[data-rank-mark]");
      if (bar) {
        write(bar, "transform", rowAt(y));
        write(bar, "opacity", String(on));
      }

      if (rail && stage.lines && way.loose < LET_GO) {
        for (const path of el.querySelectorAll<SVGPathElement>("[data-rail]")) {
          const id = path.dataset.rail!;
          path.setAttribute("d", railPath(rail, id ? stage.lines.height(id) : stage.lines.focus(), id ? (spots.current.get(id)?.y ?? 0) : y));
          if (!id) path.style.opacity = String(on);
        }
      }
      if (moving || t < 1) stage.touch();
    },
    [stage, latest, rows.length],
  );
  useIsoLayoutEffect(() => stage.draw(paint), [stage, paint]);
  useIsoLayoutEffect(() => {
    paint(0);
  });

  /* ---------- reading order and keyboard ---------- */

  const settle = useCallback(() => {
    if (body.current?.contains(document.activeElement)) return;
    setReading((was) => (was.join() === latest.current.order.join() ? was : latest.current.order));
  }, [latest]);
  const wanted = order.join();
  useEffect(() => {
    if (busy) return;
    const id = setTimeout(settle, SETTLE_MS);
    return () => clearTimeout(id);
  }, [busy, wanted, settle]);

  const byId = new Map(rows.map((r) => [r.id, r]));
  const listed = [...reading.filter((id) => byId.has(id)), ...rows.map((r) => r.id).filter((id) => !reading.includes(id))];
  const canFollow = order.filter((id) => byId.get(id)?.action);
  const entry = follow && canFollow.includes(follow) ? follow : (canFollow.find((id) => group?.includes(id)) ?? canFollow[0]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const at = canFollow.indexOf(id);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: canFollow.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = canFollow[to];
    if (!next) return;
    onFollow(next);
    const row = [...(body.current?.querySelectorAll<HTMLElement>("[data-rank]") ?? [])].find((el) => el.dataset.rank === next);
    row?.querySelector("button")?.focus();
  };

  const looks = (row: RankRow | undefined, style?: CSSProperties) => ({
    "data-base": row?.base ? "" : undefined,
    "data-lift": row && lift?.includes(row.id) ? "" : undefined,
    "data-tint": row && group?.includes(row.id) ? "" : undefined,
    style: { ...(row?.tint ? { "--play-tint": row.tint } : null), ...style } as CSSProperties,
  });
  const height = (id: string) => stage.lines?.height(id) ?? 0;
  const [rails] = useState(() => {
    if (!rail || !stage.lines) return null;
    const d = new Map(order.map((id, i) => [id, railPath(rail, height(id), i)]));
    return { d, focus: follow ? railPath(rail, stage.lines.focus(), first.get(follow) ?? 0) : "" };
  });

  return (
    <div className={["uipack-tower", className].filter(Boolean).join(" ")} data-playing={race.phase === "playing" ? "" : undefined} role="table" aria-label={label}>
      <div role="rowgroup">
        <div className="uipack-tower__head" role="row">
          <span role="columnheader" aria-label="Place">
            #
          </span>
          {head}
        </div>
      </div>
      <div
        ref={body}
        className="uipack-tower__body"
        role="rowgroup"
        style={{ "--play-rows": rows.length } as CSSProperties}
        onPointerLeave={() => onLift?.(null)}
        onBlur={(e) => {
          if (!busy && !e.currentTarget.contains(e.relatedTarget)) setTimeout(settle);
        }}
      >
        {rail ? (
          <svg
            className="uipack-tower__rails"
            width={rail.width}
            height={rail.row * rows.length}
            viewBox={`0 0 ${rail.width} ${rail.row * rows.length}`}
            aria-hidden="true"
          >
            {rows.map((row) => (
              <path key={row.id} data-rail={row.id} d={rails?.d.get(row.id)} {...looks(row)} />
            ))}
            <path data-rail="" data-focus="" d={rails?.focus} style={{ opacity: first.has(follow ?? "") ? 1 : 0 }} />
          </svg>
        ) : null}
        {listed.map((id) => {
          const row = byId.get(id)!;
          return (
            <div
              key={id}
              role="row"
              className="uipack-tower__row"
              data-rank={id}
              data-follow={id === follow ? "" : undefined}
              {...looks(row, { transform: rowAt(first.get(id) ?? 0) })}
              onPointerEnter={(e) => e.pointerType === "mouse" && row.action && onLift?.(id)}
            >
              <span role="cell" className="uipack-tower__place">
                <span>{level ? null : order.indexOf(id) + 1}</span>
                {row.action ? (
                  <button
                    type="button"
                    className="uipack-tower__hit"
                    tabIndex={id === entry ? 0 : -1}
                    aria-pressed={id === follow}
                    aria-label={row.action}
                    onClick={() => onFollow(id)}
                    onKeyDown={(e) => onKey(e, id)}
                  />
                ) : null}
              </span>
              {row.cells}
            </div>
          );
        })}
        <div data-rank-mark="" className="uipack-tower__mark" style={{ transform: rowAt(first.get(follow ?? "") ?? 0), opacity: first.has(follow ?? "") ? 1 : 0 }} aria-hidden="true" />
        <div className="uipack-tower__places" data-level={level ? "" : undefined} aria-hidden="true">
          {rows.map((row, i) => (
            <span key={row.id}>{i + 1}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** From a head's height on the plot's right edge to the middle of its row. */
function railPath({ width, plot, row }: { width: number; plot: number; row: number }, height: number, place: number): string {
  const from = (height * plot).toFixed(1);
  const to = ((place + 0.5) * row).toFixed(1);
  return `M0 ${from}H8C${width / 2} ${from} ${width / 2} ${to} ${width - 8} ${to}H${width}`;
}
