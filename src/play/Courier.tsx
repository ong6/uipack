import { forwardRef, useImperativeHandle, useRef } from "react";
import { Connector } from "../Connector";
import { Cross } from "../Cross";
import { pointAlong, polylineLength, type Point } from "../geometry";
import { Token } from "../tokens";
import { beat, clamp01, easeInOut, easeOutQuint, mix } from "./clock";

/** One connector on the way: the same points, arrow and inset as the quiet one drawn under it. */
export interface CourierLeg {
  points: Point[];
  arrow?: boolean;
  inset?: number | [number, number];
}

export interface CourierStop {
  id: string;
  /** Where it is. The nearest place on the way counts. */
  at: Point;
  /** How long the token waits here, in ms. 0 passes through without slowing. Default 200. */
  hold?: number;
}

export interface CourierRefusal {
  /** Where the mark stands. The way ends just short of it. */
  at: Point;
  /** `cross` is drawn by the blow. `bar` has shut by the time the token leaves its last stop. Default `cross`. */
  mark?: "cross" | "bar";
  /** Half the mark's width. Default 5 for a cross, 13 for a bar. */
  r?: number;
}

export interface CourierRoute {
  legs: CourierLeg[];
  stops?: CourierStop[];
  /** Set when the token is turned back at the end of its way. */
  refused?: CourierRefusal;
  /** Units per ms between stops. Default 0.55. */
  speed?: number;
  /** Half the token's width. Default 6. */
  r?: number;
}

export interface CourierPlan extends CourierRoute {
  /** The whole way: the legs, joined straight through whatever stands between them. */
  points: Point[];
  length: number;
  /** In ms, for the host's clock. */
  duration: number;
  /** When the token meets the mark that refuses it, and when a bar starts to shut. */
  hit?: number;
  shut: number;
  /** Each stop with the time the token gets there and the time it goes on. */
  stops: (CourierStop & { arrive: number; leave: number })[];
  /** How far along the way each leg starts and ends. */
  spans: [number, number][];
  moves: { t0: number; t1: number; s0: number; s1: number; blow: boolean }[];
}

/** What the courier is doing, for the host: the parts to light and the words to show. */
export interface CourierState {
  /** Stops reached so far, in order. */
  reached: string[];
  /** The stop it is at now. */
  here: string | null;
  refused: boolean;
  /** At rest: the finished picture. */
  done: boolean;
}

export interface CourierHandle {
  /** `q` is the share of the plan's duration. 0: not set off. 1: the finished picture. */
  draw: (q: number) => void;
}

export interface CourierProps {
  plan: CourierPlan;
  /** The figure's `<Defs id>`, for the arrowheads. */
  defs?: string;
  /** False lights the way without a token: a signal, not a thing that travels. Default true. */
  token?: boolean;
  /** Called when a stop is reached or left, and when the token is refused. Also when drawn backwards. */
  onStop?: (state: CourierState) => void;
}

const POP = 240;
const RECOIL = 460;
const RECOIL_BY = 9;
/** A ring runs out from where it was refused, this far and this long. */
const RING = 24;
const RING_MS = 460;
const FADE = 260;
const SETTLE_IN = 320;
/** A stop it passes through still counts as "here" for this long. */
const GLANCE = 200;
const BAR = 220;
const CROSS_STROKE = 110;

/** How far along a polyline its nearest place to `at` is. */
function distanceTo(points: Point[], [x, y]: Point): number {
  let best = Infinity;
  let found = 0;
  let walked = 0;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [dx, dy] = [points[i][0] - ax, points[i][1] - ay];
    const len = Math.hypot(dx, dy);
    const t = len ? clamp01(((x - ax) * dx + (y - ay) * dy) / len ** 2) : 0;
    const off = Math.hypot(x - ax - t * dx, y - ay - t * dy);
    if (off < best) [best, found] = [off, walked + t * len];
    walked += len;
  }
  return found;
}

/** Works out the way and its timing once, so a frame is only a lookup. */
export function courierPlan(route: CourierRoute): CourierPlan {
  const { legs, refused, speed = 0.55, r = 6 } = route;
  const points: Point[] = [];
  const add = (p: Point) => {
    const last = points[points.length - 1];
    if (!last || last[0] !== p[0] || last[1] !== p[1]) points.push(p);
    return polylineLength(points);
  };
  const spans = legs.map((leg): [number, number] => {
    const ends = leg.points.map(add);
    return [ends[0], ends[ends.length - 1]];
  });
  if (refused) add(refused.at);
  // The token's edge meets the mark, not its middle.
  const length = polylineLength(points) - (refused ? r + (refused.mark === "bar" ? 2 : (refused.r ?? 5) - 1) : 0);

  let t = POP;
  let s = 0;
  const moves: CourierPlan["moves"] = [];
  const go = (to: number, blow = false) => {
    if (to <= s) return;
    const span = Math.max(160, (to - s) / speed);
    moves.push({ t0: t, t1: t + span, s0: s, s1: to, blow });
    t += span;
    s = to;
  };
  const placed = (route.stops ?? [])
    .map((stop) => ({ ...stop, s: Math.min(length, distanceTo(points, stop.at)) }))
    .sort((a, b) => a.s - b.s);
  const held = new Map<string, number>();
  for (const stop of placed) {
    const { hold = 200 } = stop;
    if (!hold) continue;
    go(stop.s);
    held.set(stop.id, t);
    t += hold;
  }
  go(length, Boolean(refused));
  const hit = refused ? t : undefined;
  const stops = placed.map(({ s: at, ...stop }) => {
    const arrive = held.get(stop.id) ?? timeAt(moves, at);
    return { ...stop, arrive, leave: arrive + (stop.hold ?? 200) };
  });
  const shut = held.size ? Math.max(...held.values()) + 60 : 0;
  return { ...route, points, length, spans, moves, stops, hit, shut, duration: t + (refused ? RECOIL + FADE : SETTLE_IN) };
}

/** It leaves and arrives gently, but runs into what refuses it. */
const ease = (t: number, blow: boolean) => (blow ? t * t * (1.6 - 0.6 * t) : easeInOut(t));

function placeAt(moves: CourierPlan["moves"], ms: number): number {
  let s = 0;
  for (const m of moves) {
    if (ms < m.t0) break;
    s = mix(m.s0, m.s1, ease(beat(ms, m.t0, m.t1), m.blow));
  }
  return s;
}

/** The first moment the token is at `s`, by halving: the easing has no neat inverse. */
function timeAt(moves: CourierPlan["moves"], s: number): number {
  let lo = 0;
  let hi = moves[moves.length - 1]?.t1 ?? 0;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (placeAt(moves, mid) < s - 0.01) lo = mid;
    else hi = mid;
  }
  return hi;
}

export interface CourierFrame extends CourierState {
  /** Where the token is, how far the way is lit, and how the token is drawn. */
  at: Point;
  lit: number;
  size: number;
  /** Below 1 while the blow flattens it, along the way it was going. */
  squash: number;
  opacity: number;
  /** How much of the mark is drawn. */
  mark: number;
  /** How far the ring of the blow has run, 0 to 1. */
  ring: number;
}

/** The courier at `ms`. Pure: any moment, in any order. */
export function courierAt(plan: CourierPlan, ms: number): CourierFrame {
  const { hit, length, moves, points, stops, refused, duration } = plan;
  const lit = placeAt(moves, ms);
  const since = hit === undefined ? -1 : ms - hit;
  const back = since > 0 ? RECOIL_BY * (1 - Math.exp(-since / 60) * Math.cos(since / 55)) : 0;
  const whole = polylineLength(points);
  const met = stops.filter((stop) => stop.arrive <= ms);
  const last = met[met.length - 1];
  const end = duration - (hit === undefined ? SETTLE_IN : FADE);
  return {
    at: pointAlong(points, whole ? (lit - back) / whole : 0),
    lit: Math.min(lit, length),
    size: easeOutQuint(beat(ms, 0, POP)) * (hit === undefined ? 1 - beat(ms, end, end + 200) : 1),
    squash: since > 0 ? 1 - 0.4 * Math.sin(Math.PI * beat(since, 0, 130)) : 1,
    opacity: hit === undefined ? 1 : 1 - beat(ms, end, duration),
    mark: refused?.mark === "bar" ? easeInOut(beat(ms, plan.shut, plan.shut + BAR)) : beat(since, 0, CROSS_STROKE * 2),
    ring: beat(since, 0, RING_MS),
    reached: met.map((stop) => stop.id),
    here: last && ms < Math.max(last.leave, last.arrive + GLANCE) ? last.id : null,
    refused: since >= 0,
    done: ms >= duration,
  };
}

/** Draws a line up to `share` of itself, its arrowhead with the last of it. `1` hands it back to the page. */
function reveal(line: SVGElement | null | undefined, share: number) {
  if (!line) return;
  if (share >= 1) {
    line.removeAttribute("pathLength");
    line.style.strokeDasharray = line.style.markerEnd = line.style.visibility = "";
    return;
  }
  line.setAttribute("pathLength", "1");
  line.style.strokeDasharray = `${share} 1`;
  line.style.markerEnd = "none";
  // A round end draws a dot for a line of no length.
  line.style.visibility = share <= 0 ? "hidden" : "";
}

/**
 * A token that takes a route through a drawing, lighting the way behind it. It waits at each stop
 * and can be refused at the end: it hits the mark, recoils and is gone. Goes inside an SVG, over the
 * quiet connectors and under the boxes, so it passes behind each box. Draws the finished picture,
 * the lit way and the mark with no token, until `draw` is called through its ref.
 */
export const Courier = /*#__PURE__*/ forwardRef<CourierHandle, CourierProps>(function Courier(
  { plan, defs, token = true, onStop },
  ref,
) {
  const { legs, points, refused, r = 6 } = plan;
  const lines = useRef<(SVGGElement | null)[]>([]);
  const mark = useRef<SVGGElement>(null);
  const rider = useRef<SVGGElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const told = useRef("");
  const [from, to] = [points[points.length - 2], points[points.length - 1]];
  const upright = Boolean(from && to) && Math.abs(to[0] - from[0]) >= Math.abs(to[1] - from[1]);

  useImperativeHandle(ref, () => ({
    draw(q) {
      const ms = q * plan.duration;
      const f = courierAt(plan, ms);
      const done = q >= 1;
      plan.spans.forEach(([a, b], i) => {
        reveal(
          lines.current[i]?.querySelector<SVGElement>("path"),
          done ? 1 : q <= 0 ? 0 : beat(f.lit, a, Math.min(b, plan.length)),
        );
      });
      const strokes = [...(mark.current?.querySelectorAll<SVGElement>("line") ?? [])];
      strokes.forEach((line, i) => {
        // A cross is two strokes, one after the other. A bar shuts from both ends at once.
        reveal(line, done ? 1 : refused?.mark === "bar" ? f.mark : beat(f.mark, i / strokes.length, (i + 1) / strokes.length));
      });
      if (refused && refused.mark !== "bar") {
        // It lands large and closes on its place, so the blow reads even at a glance.
        const [x, y] = refused.at;
        const k = done ? 1 : mix(2, 1, easeOutQuint(f.mark));
        mark.current?.setAttribute(
          "transform",
          k === 1 ? "" : `translate(${x} ${y}) scale(${k.toFixed(3)}) translate(${-x} ${-y})`,
        );
      }
      if (ring.current) {
        const on = !done && f.ring > 0 && f.ring < 1;
        ring.current.setAttribute("visibility", on ? "visible" : "hidden");
        ring.current.setAttribute("r", (r + RING * easeOutQuint(f.ring)).toFixed(1));
        ring.current.setAttribute("opacity", (1 - f.ring).toFixed(3));
      }
      const el = rider.current;
      if (el) {
        const show = q > 0 && !done && f.size > 0 && f.opacity > 0;
        el.setAttribute("visibility", show ? "visible" : "hidden");
        if (show) {
          const [along, wide] = [f.size * f.squash, f.size * (2 - f.squash)];
          el.setAttribute(
            "transform",
            `translate(${f.at[0].toFixed(2)} ${f.at[1].toFixed(2)}) scale(${upright ? along : wide} ${upright ? wide : along})`,
          );
          el.setAttribute("opacity", String(f.opacity));
        }
      }
      const state: CourierState = {
        reached: q <= 0 ? [] : f.reached,
        here: done || q <= 0 ? null : f.here,
        refused: f.refused,
        done,
      };
      const key = JSON.stringify(state);
      if (key === told.current) return;
      told.current = key;
      onStop?.(state);
    },
  }));

  const half = refused?.r ?? (refused?.mark === "bar" ? 13 : 5);
  return (
    <g className="uipack-courier" data-uipack="courier" aria-hidden="true">
      {legs.map((leg, i) => (
        <g
          key={leg.points.join(" ")}
          ref={(el) => {
            lines.current[i] = el;
          }}
        >
          <Connector {...leg} defs={defs} kind="accent" strokeWidth={2} />
        </g>
      ))}
      {refused ? <circle ref={ring} className="uipack-courier__ring" cx={refused.at[0]} cy={refused.at[1]} r={r} visibility="hidden" /> : null}
      {refused ? (
        <g ref={mark} className={refused.mark === "bar" ? "uipack-courier__bar" : undefined}>
          {refused.mark === "bar" ? (
            [-1, 1].map((side) => {
              const [x, y] = refused.at;
              return upright ? (
                <line key={side} x1={x} x2={x} y1={y + side * half} y2={y} />
              ) : (
                <line key={side} x1={x + side * half} x2={x} y1={y} y2={y} />
              );
            })
          ) : (
            <Cross x={refused.at[0]} y={refused.at[1]} r={half} kind="accent" />
          )}
        </g>
      ) : null}
      {token ? (
        <g ref={rider} className="uipack-courier__token" visibility="hidden">
          <Token kind="accent" shape="square" r={r} />
        </g>
      ) : null}
    </g>
  );
});

export interface TellingHandle {
  /** Shows this many phrases. The ending counts as the last one. */
  draw: (told: number) => void;
}

export interface TellingProps {
  phrases: string[];
  /** How it ends, in strong type after the rest. */
  end?: string;
  className?: string;
}

/**
 * Words that appear a phrase at a time as a story reaches them, so they never give the ending away.
 * The whole text is in the page from the start and holds its place: a screen reader reads all of it
 * at once, and nothing around it moves. All of it shows until `draw` is called through the ref.
 */
export const Telling = /*#__PURE__*/ forwardRef<TellingHandle, TellingProps>(function Telling({ phrases, end, className }, ref) {
  const root = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => ({
    draw(told) {
      [...(root.current?.children ?? [])].forEach((el, i) => el.toggleAttribute("data-untold", i >= told));
    },
  }));
  return (
    <span ref={root} className={["uipack-telling", className].filter(Boolean).join(" ")}>
      {phrases.map((phrase, i) => (
        <span key={i}>{phrase} </span>
      ))}
      {end ? <strong>{end}</strong> : null}
    </span>
  );
});
