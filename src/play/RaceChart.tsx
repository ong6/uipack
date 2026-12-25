import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { entranceOff } from "../entrance";
import { prefersReducedMotion, useIsoLayoutEffect, useLatest } from "../env";
import { clamp01, easeInOut, mix, onFrame, playTiming } from "./clock";
import { Ticker } from "./Ticker";
import { usePlayback, type PlayPhase } from "./usePlayback";

/* ---------- One position in time, shared by every part of the figure ---------- */

/** What the chart can tell the parts drawn from its lines, wherever they are in a change. */
export interface RaceLines {
  /** A line's value at any position, between two steps as well. */
  value: (id: string, at: number) => number;
  /** How far down the plot a line's head is now, 0 at the top to 1. */
  height: (id: string) => number;
  /** The same for the followed line, also while it travels from one to another. */
  focus: () => number;
}

/** Where the figure is now. Parts draw from it outside React, all in the same frame. */
export interface RaceStage {
  /** Position in steps, with a fraction between two of them. */
  readonly at: number;
  /** The picture is clearing before a run, so what it passes means nothing. */
  readonly clearing: boolean;
  /** False until the first frame: a page that opens on its own moment opens there, nothing travels. */
  readonly ready: boolean;
  readonly lines: RaceLines | null;
  readonly chart: HTMLElement | null;
  move: (at: number, clearing?: boolean) => void;
  open: () => void;
  /** The chart puts its lines and itself on the stage. */
  join: (lines: RaceLines, chart: HTMLElement | null) => void;
  /** Adds a painter. It is called once a frame while anything moves, with the ms since the last. */
  draw: (painter: (dt: number) => void) => () => void;
  /** Adds something that changes over time. It is called before the painters until it returns false. */
  run: (mover: (dt: number) => boolean) => () => void;
  /** Paint on the next frame. */
  touch: () => void;
  /** Paint at once, for a finger that must not wait for a frame. A long `dt` lands whatever is on its way. */
  paint: (dt?: number) => void;
}

function createStage(at: number): RaceStage {
  const painters = new Set<(dt: number) => void>();
  const movers = new Set<(dt: number) => boolean>();
  let stop: (() => void) | null = null;
  let due = false;
  const wake = () => {
    stop ??= onFrame((_, dt) => {
      due = false;
      for (const mover of [...movers]) if (!mover(dt)) movers.delete(mover);
      for (const paint of painters) paint(dt);
      if (due || movers.size) return;
      stop?.();
      stop = null;
    });
  };
  const now = { at, clearing: false, ready: false, lines: null as RaceLines | null, chart: null as HTMLElement | null };
  return {
    get at() {
      return now.at;
    },
    get clearing() {
      return now.clearing;
    },
    get ready() {
      return now.ready;
    },
    get lines() {
      return now.lines;
    },
    get chart() {
      return now.chart;
    },
    move(to, clearing = false) {
      now.at = to;
      now.clearing = clearing;
    },
    open() {
      now.ready = true;
    },
    join(lines, chart) {
      now.lines = lines;
      now.chart = chart;
    },
    draw(painter) {
      painters.add(painter);
      return () => {
        painters.delete(painter);
        if (painters.size) return;
        stop?.();
        stop = null;
        movers.clear();
      };
    },
    run(mover) {
      movers.add(mover);
      wake();
      return () => void movers.delete(mover);
    },
    touch() {
      due = true;
      wake();
    },
    paint(dt = 0) {
      if (dt) for (const mover of [...movers]) if (!mover(dt)) movers.delete(mover);
      for (const paint of painters) paint(dt);
    },
  };
}

/** Nothing may move by itself: reduced motion, or the host turned entrances off. */
const still = () => prefersReducedMotion() || entranceOff();

const NO_MARKS: readonly number[] = [];
const EPS = 1e-6;
/** How long a mark speaks once playback reaches it, in ms. */
const CUE = 1500;
/** One step at a time, where motion is reduced. */
const STEP_MS = 420;
/** Around each step, this share of the way to the next, a drag rests on the step itself. */
const GRIP = 0.18;

/** The way to a stop and the rest there take about this long together, in ms: time to travel, then to be read. */
const LEG = 2200;
/** Shares of a leg: the way itself, a rest, a rest at a mark, the start, and the end. */
const SHARE = { way: 0.45, rest: 0.85, mark: 1.3, start: 0.25, end: 1.1 };
/** The words answer a stop first, and the ranking this much of a leg later. */
const LATE = 0.08;

const smooth = (t: number) => t * t * (3 - 2 * t);
const unsmooth = (y: number) => 0.5 - Math.sin(Math.asin(1 - 2 * clamp01(y)) / 3);

/**
 * Turns a share of the running time into a position and back. A run goes from stop to stop and rests
 * at each: every mark, the last step, and as many in between as leave time to read. The lines travel
 * between stops; whatever answers them, a ranking or a sentence, changes as they arrive.
 */
export function racePace(last: number, marks: readonly number[] = NO_MARKS, span = 12_000) {
  const stride = Math.max(1, (last * LEG) / span);
  const fixed = [...new Set([...marks, last])].filter((m) => m > 0 && m <= last).sort((a, b) => a - b);
  const stops = [0];
  for (const to of fixed) {
    const from = stops[stops.length - 1];
    const legs = Math.max(1, Math.round((to - from) / stride));
    for (let i = 1; i <= legs; i += 1) stops.push(Math.round(from + ((to - from) * i) / legs));
  }
  let t: number = SHARE.start;
  const legs = stops.slice(1).map((to, i) => {
    const from = stops[i];
    const leave = t;
    const arrive = leave + SHARE.way * Math.max(0.7, Math.min(1.5, (to - from) / stride));
    t = arrive + (to === last ? SHARE.end : marks.includes(to) ? SHARE.mark : SHARE.rest);
    return { from, to, leave, arrive };
  });
  const total = t;
  /** The leg being travelled at a time, or the one that ended last. */
  const legAt = (time: number) => legs[legs.reduce((n, leg) => n + (time > leg.leave ? 1 : 0), 0) - 1];
  return {
    /** Where a run rests, the start included. */
    stops,
    /** Position, in steps, at `p` of the running time. */
    at(p: number): number {
      const time = clamp01(p) * total;
      const leg = legAt(time);
      return leg ? mix(leg.from, leg.to, smooth(clamp01((time - leg.leave) / (leg.arrive - leg.leave)))) : 0;
    },
    /** The stop a run is at, or the one it left last, for a part that answers `late` shares of a leg after it. */
    beat(p: number, late = 0): number {
      const time = clamp01(p) * total - late;
      const leg = legAt(time);
      return leg ? (time >= leg.arrive ? leg.to : leg.from) : 0;
    },
    /** Share of the running time at which a position is reached. */
    p(at: number): number {
      if (at >= last) return 1;
      const leg = legs.find((l) => at <= l.to);
      if (!leg || at <= 0) return 0;
      return (leg.leave + (leg.arrive - leg.leave) * unsmooth((at - leg.from) / (leg.to - leg.from))) / total;
    },
  };
}

/** Who moved time: the story, or the reader's hand. */
export type RaceHand = "play" | "hand";

export interface RaceOptions {
  /** The last step. Step 0 is where every line starts, and only a run ever shows it. */
  last: number;
  /** The step the words around the figure are about. When the host changes it, the picture travels there. */
  step: number;
  /** Time moved inside the figure. `step` is the last one completed, never one still being drawn. */
  onStep: (step: number, by: RaceHand) => void;
  /** Steps worth a moment. Playback slows a little at each, and `cue` names the one just reached. Memoise it. */
  marks?: readonly number[];
  /** How long a whole run takes, in ms. Default 12000. */
  duration?: number;
  /** Speed of the run: 2 is twice as fast. Default 1. */
  rate?: number;
  /** Play once by itself, the first time the chart is well in view and nothing was touched. Default true. */
  auto?: boolean;
  /** Where that first run starts: for a reader who is back, the step they saw last. Default 0, the start. */
  from?: number;
}

export interface Race {
  phase: PlayPhase;
  /** False on the server and where motion is reduced: `play` then goes one step at a time. */
  canPlay: boolean;
  dragging: boolean;
  /** The mark playback has just reached, for a moment. When a run arrives, its last step. */
  cue: number | null;
  /** How long a number beside the figure takes to roll, in ms: not at all while time runs, or under a finger. */
  roll: number;
  last: number;
  step: number;
  /**
   * The step the words are about: `step`, or while a run plays the stop it reached last. It changes a
   * few times a run, as the lines arrive, so there is time to read.
   */
  beat: number;
  /** The step a ranking is about, its order, numbers and label alike: `beat`, once the words have had their turn. */
  ranked: number;
  /** From the start when at the last step, else on from here. */
  play: () => void;
  /** Ends the run on the last completed step. Call it whenever the reader touches anything. */
  stop: () => void;
  /** `play` or `stop`, whichever is next. With `phase` and `canPlay` it is what `PlayButton` needs. */
  toggle: () => void;
  /** Goes to a step, passing quickly through what lies between. */
  go: (step: number) => void;
  /** Holds the position under a finger, `share` of the way across. */
  scrub: (share: number) => void;
  /** The finger is lifted: settle on the step the words already show. */
  release: () => void;
  stage: RaceStage;
}

/**
 * Time for a figure whose lines, ruler and ranking move together. The host keeps `step`, the last
 * completed one, for its words; the picture moves smoothly between steps without a render. `ref` is
 * the whole figure: a run ends finished when it is scrolled away.
 */
export function useRace(ref: RefObject<HTMLElement | null>, options: RaceOptions): Race {
  const { last, step, onStep, marks = NO_MARKS, duration = 12_000, rate = 1, auto = true, from = 0 } = options;
  const [stage] = useState(() => createStage(step));
  const [dragging, setDragging] = useState(false);
  const [stepping, setStepping] = useState(false);
  const [cue, setCue] = useState<number | null>(null);
  /** The stop a run reached last. */
  const [reached, setReached] = useState(last);
  const [ranked, setRanked] = useState(last);
  /** False while a run, or the clearing before one, has the picture. */
  const [home, setHome] = useState(true);
  const pace = useMemo(
    () => racePace(last, from > 0 && from < last ? [...marks, from] : marks, duration / rate),
    [last, marks, from, duration, rate],
  );
  /** Once the reader asks for a run, it is always the whole one. */
  const asked = useRef(false);
  const latest = useLatest({ onStep, pace, marks, last, from, span: duration / rate });

  // The step the figure last said or was given, and those said but not yet back from the host.
  const told = useRef(step);
  const pending = useRef<number[]>([]);
  const quiet = useRef(false);
  const drawn = useRef(1);
  const glide = useRef<(() => void) | null>(null);

  const tell = useCallback(
    (next: number, by: RaceHand) => {
      if (next === told.current) return;
      told.current = next;
      pending.current.push(next);
      latest.current.onStep(next, by);
    },
    [latest],
  );

  const playback = usePlayback(ref, {
    duration: duration / rate,
    auto,
    // The figure can be much taller than a screen, so the chart and its strips have to be in view.
    part: () => stage.chart,
    threshold: 0.78,
    delay: 450,
    from: () => (asked.current ? 0 : latest.current.pace.p(latest.current.from)),
    draw(p) {
      const before = drawn.current;
      drawn.current = p;
      if (quiet.current) return;
      const now = latest.current;
      const back = p < before;
      const start = asked.current ? 0 : now.from;
      const left = back ? (1 - p) / (1 - now.pace.p(start)) : 0;
      stage.move(back ? mix(now.last, start, left) : now.pace.at(p), back);
      stage.touch();
      setHome(p >= 1);
      setReached(back ? start || now.last : now.pace.beat(p));
      setRanked(back ? start || now.last : now.pace.beat(p, LATE));
      tell(Math.floor(stage.at + EPS), "play");
      let passed: number | null = null;
      for (const mark of now.marks) if (mark > start && mark <= stage.at && (p - now.pace.p(mark)) * now.span < CUE) passed = mark;
      if (stage.at >= now.last) passed = now.last;
      setCue(p < 1 && !back ? passed : null);
    },
  });
  const { seek, play: start, canPlay } = playback;
  const running = stepping || playback.phase === "playing";

  /** The run gives way, and carries on from `at` when it is next asked to. */
  const hold = useCallback(
    (at: number) => {
      quiet.current = true;
      seek(latest.current.pace.p(at));
      quiet.current = false;
      stage.move(stage.at);
      glide.current?.();
      glide.current = null;
      setStepping(false);
      setCue(null);
      setReached(Math.floor(at + EPS));
      setRanked(Math.floor(at + EPS));
    },
    [seek, latest, stage],
  );

  const travel = useCallback(
    (to: number) => {
      const from = stage.at;
      const gap = Math.abs(to - from);
      if (gap < EPS) return;
      if (still() || !stage.ready) {
        stage.move(to);
        return stage.paint();
      }
      // A few steps, or a key held down, answer at once; a longer way is swept through.
      const near = gap < 6;
      const span = near ? 200 : Math.min(640, 300 + 9 * gap);
      let t = 0;
      glide.current = stage.run((dt) => {
        t = Math.min(1, t + dt / span);
        stage.move(t === 1 ? to : mix(from, to, near ? 1 - (1 - t) ** 3 : easeInOut(t)));
        if (t === 1) glide.current = null;
        return t < 1;
      });
    },
    [stage],
  );

  const go = useCallback(
    (to: number) => {
      const next = Math.max(1, Math.min(latest.current.last, to));
      hold(next);
      travel(next);
      tell(next, "hand");
    },
    [hold, travel, tell, latest],
  );

  const stop = useCallback(() => {
    // Nothing is running, but the reader is here now, so nothing starts by itself any more.
    if (!running) return void (glide.current || hold(told.current));
    go(told.current);
  }, [running, hold, go]);

  const play = useCallback(() => {
    const end = latest.current.last;
    asked.current = true;
    if (canPlay) {
      hold(told.current >= end ? end : stage.at);
      return start();
    }
    hold(told.current);
    setStepping(true);
    if (told.current < end) return;
    stage.move(1);
    tell(1, "play");
    stage.paint();
  }, [canPlay, hold, start, stage, tell, latest]);

  const scrub = useCallback(
    (share: number) => {
      const raw = Math.max(1, Math.min(latest.current.last, share * latest.current.last));
      const whole = Math.floor(raw);
      const at = still() ? Math.round(raw) : whole + clamp01((raw - whole - GRIP) / (1 - 2 * GRIP));
      hold(at);
      setDragging(true);
      stage.move(at);
      stage.paint();
      tell(Math.floor(at + EPS), "hand");
    },
    [hold, stage, tell, latest],
  );

  const release = useCallback(() => {
    setDragging(false);
    hold(told.current);
    travel(told.current);
  }, [hold, travel]);

  // The host moved time itself: a link, Back, a button of its own.
  useIsoLayoutEffect(() => {
    const echo = pending.current.indexOf(step);
    if (step === told.current) pending.current = [];
    else if (echo >= 0) pending.current.splice(0, echo + 1);
    else {
      pending.current = [];
      told.current = step;
      hold(step);
      travel(step);
    }
  }, [step, hold, travel, stage]);

  useIsoLayoutEffect(() => {
    const id = requestAnimationFrame(stage.open);
    return () => cancelAnimationFrame(id);
  }, [stage]);

  useEffect(() => {
    if (!stepping) return;
    const id = setInterval(() => {
      const next = told.current + 1;
      if (next >= last) setStepping(false);
      if (next > last) return;
      stage.move(next);
      tell(next, "play");
      stage.paint();
    }, STEP_MS);
    return () => clearInterval(id);
  }, [stepping, last, stage, tell]);

  // `usePlayback` has landed the run by now. Rows and labels still on their way land with it.
  useEffect(() => {
    const finish = () => stage.paint(10_000);
    window.addEventListener("beforeprint", finish);
    return () => window.removeEventListener("beforeprint", finish);
  }, [stage]);

  const phase: PlayPhase = running ? "playing" : playback.phase;
  // Clearing, the ranking stays as it was until the picture is back at the start, where all are level.
  const beat = playback.phase === "playing" ? reached : step;
  const table = playback.phase === "playing" ? ranked : step;
  const toggle = useCallback(() => (running ? stop() : play()), [running, stop, play]);
  const roll = dragging || running || !home || !stage.ready ? 0 : playTiming.base;
  return useMemo(
    () => ({ phase, canPlay, dragging, cue, roll, last, step, beat, ranked: table, play, stop, toggle, go, scrub, release, stage }),
    [phase, canPlay, dragging, cue, roll, last, step, beat, table, play, stop, toggle, go, scrub, release, stage],
  );
}

/* ---------- Press, drag and tap, the same on the chart and on the ruler ---------- */

function useScrub(race: Race, onTap?: (step: number, event: PointerEvent<HTMLElement>) => void) {
  const press = useRef<{ x: number; y: number; from: number; live: boolean } | null>(null);
  const share = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return box.width ? (e.clientX - box.left) / box.width : 0;
  };
  const stepAt = (e: PointerEvent<HTMLElement>) => Math.max(1, Math.min(race.last, Math.round(share(e) * race.last)));
  return {
    pressed: () => press.current !== null,
    stepAt,
    handlers: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (e.button !== 0) return;
        press.current = { x: e.clientX, y: e.clientY, from: race.step, live: false };
        if (e.pointerType !== "mouse") return;
        e.currentTarget.setPointerCapture(e.pointerId);
        race.go(stepAt(e));
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const p = press.current;
        if (!p) return;
        if (!p.live) {
          // Wait for a clearly sideways move, so a vertical scroll never changes the time.
          const across = Math.abs(e.clientX - p.x);
          if (e.pointerType === "mouse" ? across < 3 : across < 8 || across < 1.5 * Math.abs(e.clientY - p.y)) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          p.live = true;
        }
        race.scrub(share(e));
      },
      onPointerUp(e: PointerEvent<HTMLElement>) {
        const p = press.current;
        press.current = null;
        if (!p) return;
        if (p.live) race.release();
        else if (onTap) onTap(stepAt(e), e);
        else race.go(stepAt(e));
      },
      /** The browser took the gesture for a scroll after all, so time goes back to where it was. */
      onPointerCancel() {
        const p = press.current;
        press.current = null;
        if (!p?.live) return;
        race.release();
        race.go(p.from);
      },
    },
  };
}

/* ---------- The chart ---------- */

export interface RaceLine {
  id: string;
  name: string;
  /** Shorter name for the label beside its head. Default `name`. */
  short?: string;
  /** The last step with a value of its own. After it the line is held and its head is drawn hollow. */
  end?: number;
  /** What the others are measured against, drawn in ink. */
  base?: boolean;
  /** CSS colour the line takes while it is in `group`. */
  tint?: string;
}

export interface RaceMeasure {
  /** One value a step for each line, by id. Index 0 is the common start. */
  values: Readonly<Record<string, readonly number[]>>;
  domain: readonly [number, number];
  grid: ReadonlyArray<{ at: number; text: string; base?: boolean }>;
  format: (value: number) => string;
}

/** The range a line could drift within by chance: `half` either side of `mid`, wider as time passes. */
export interface RaceBand {
  mid: readonly number[];
  half: (at: number) => number;
  end: number;
}

export interface RaceChartProps {
  race: Race;
  lines: readonly RaceLine[];
  /** Every measure the reader can choose. A change of `measure` bends the lines and the scale across. */
  measures: Readonly<Record<string, RaceMeasure>>;
  measure: string;
  /** The one line drawn in the accent, or null when `group` is followed instead. */
  follow: string | null;
  /** Lines followed together, each in its own tint. */
  group?: readonly string[];
  band?: RaceBand | null;
  /** Lines lifted for now: under the pointer, or the subject of a mark. One lifted alone during a run is named at its head. */
  lift?: readonly string[];
  onLift?: (id: string | null) => void;
  /** A tap on the chart: the step under it, and the line it was close to. Default: go to the step. */
  onPick?: (step: number, id: string | null) => void;
  /** Names a step in the reading under the pointer. */
  stepName: (step: number) => string;
  /** The host's words inside the plot, on the page colour. */
  notes?: ReactNode;
  /** `RaceStrip`s that share this time axis. */
  children?: ReactNode;
  className?: string;
}

const BOX = 1000;
/** Points a step along the band's edge, which bends most at the start. */
const FINE = 4;
/** Past this share of the time axis a label at the playhead hangs to its left. */
const FLIP = 0.55;
/** How much of the time axis the followed line's label covers, and the base line's shorter one. */
const WIDE = 0.34;
const NARROW = 0.16;

interface Shape {
  lo: number;
  hi: number;
  lines: Readonly<Record<string, readonly number[]>>;
  focus: string | null;
  focusOn: number;
  /** The line followed before, which fades while the new one is drawn over `drawn` of its way. */
  was: string | null;
  drawn: number;
  band: { mid: readonly number[]; half: readonly number[]; end: number } | null;
  bandOn: number;
}

const EDGES = [
  ["edge-hi", 1],
  ["edge-lo", -1],
] as const;

const mixList = (a: readonly number[], b: readonly number[], t: number) => b.map((v, i) => mix(a[i] ?? v, v, t));

function mixShape(a: Shape, b: Shape, t: number): Shape {
  if (t >= 1) return b;
  const swap = b.focus !== null && b.focus !== a.focus;
  const band =
    a.band && b.band && a.bandOn > 0
      ? { mid: mixList(a.band.mid, b.band.mid, t), half: mixList(a.band.half, b.band.half, t), end: mix(a.band.end, b.band.end, t) }
      : (b.band ?? a.band);
  return {
    lo: mix(a.lo, b.lo, t),
    hi: mix(a.hi, b.hi, t),
    lines:
      a.lines === b.lines
        ? b.lines
        : Object.fromEntries(Object.entries(b.lines).map(([id, list]) => [id, a.lines[id] ? mixList(a.lines[id], list, t) : list])),
    // Each line keeps its own values: one never bends into another, so no reading on the way is false.
    focus: b.focus ?? a.focus,
    focusOn: swap ? 1 : mix(a.focusOn, b.focusOn, t),
    was: swap && a.focusOn > 0 ? a.focus : null,
    drawn: swap ? t : mix(a.drawn, 1, t),
    band,
    bandOn: mix(a.bandOn, b.bandOn, t),
  };
}

const valueAt = (list: readonly number[], at: number) => {
  const i = Math.max(0, Math.min(list.length - 1, Math.floor(at)));
  const from = list[i] ?? 0;
  return from + ((list[i + 1] ?? from) - from) * (at - i);
};

/** How far down a value sits, in percent of the plot. */
const down = (value: number, lo: number, hi: number) => (1 - (value - lo) / (hi - lo || 1)) * 100;

function linePath(list: readonly number[], end: number, last: number, lo: number, hi: number): string {
  let d = "";
  for (let i = 0; i <= Math.min(end, list.length - 1); i += 1)
    d += `${i ? "L" : "M"}${((i / last) * BOX).toFixed(1)} ${(down(list[i], lo, hi) * 10).toFixed(1)}`;
  // Part of the way to the next step, for a line that is still being drawn.
  if (end < list.length - 1 && end % 1) d += `L${((end / last) * BOX).toFixed(1)} ${(down(valueAt(list, end), lo, hi) * 10).toFixed(1)}`;
  return d;
}

function bandPath({ band, lo, hi }: Shape, last: number): string {
  if (!band) return "";
  const n = band.mid.length - 1;
  const point = (i: number, side: number) =>
    `${(((i / n) * band.end * BOX) / last).toFixed(1)} ${(down(band.mid[i] + side * band.half[i], lo, hi) * 10).toFixed(1)}`;
  let d = `M${point(0, 1)}`;
  for (let i = 1; i <= n; i += 1) d += `L${point(i, 1)}`;
  for (let i = n; i >= 0; i -= 1) d += `L${point(i, -1)}`;
  return `${d}Z`;
}

/** The label rests beyond the furthest point of its own line across the width it covers. */
function clearOf(list: readonly number[], at: number, last: number, up: boolean, share: number, open: boolean, lo: number, hi: number) {
  const left = at > last * FLIP;
  // While playing, nothing is drawn to the right of the head yet.
  const reach = open && !left ? 0 : last * share;
  const from = left ? Math.max(0, at - reach) : at;
  const to = left ? at : Math.min(last, at + reach);
  let y = down(valueAt(list, from), lo, hi);
  const see = (v: number) => (y = up ? Math.min(y, down(v, lo, hi)) : Math.max(y, down(v, lo, hi)));
  see(valueAt(list, to));
  for (let i = Math.ceil(from); i <= to; i += 1) see(list[i]);
  return up ? Math.max(7, y) : Math.min(93, y);
}

/** Where a label at the playhead hangs: above its line, or below when it would cover the words at the top. */
function labelSpot(list: readonly number[], at: number, last: number, up: boolean, share: number, open: boolean, lo: number, hi: number) {
  const y = clearOf(list, at, last, up, share, open, lo, hi);
  return up && share === WIDE && y <= 15 ? { y: down(valueAt(list, at), lo, hi), up: false } : { y, up };
}

/** The band's edge at the playhead: where it is, and whether it is on the plot at all. */
function edgeSpot({ band, bandOn, lo, hi }: Shape, at: number, side: number) {
  if (!band) return { at: 0, y: 0, on: 0 };
  const when = Math.min(at, band.end);
  const slot = (when / (band.end || 1)) * (band.mid.length - 1);
  const y = down(valueAt(band.mid, slot) + side * valueAt(band.half, slot), lo, hi);
  return { at: when, y, on: y < 0 || y > 100 ? 0 : bandOn };
}

type FlagKey = "focus" | "base" | "lift";
/** Two heads nearer than this share of the plot would have their names on top of each other. */
const CLOSE = 0.16;

/** Two marks of one colour never swap who is on top, so no line is ever redrawn from scratch. */
const depth = (line: RaceLine) => (line.base ? 1 : line.tint ? 2 : 0);

const move = (el: HTMLElement | null | undefined, x: number, y: number, rest = "") => {
  if (el) el.style.transform = `translate(${x.toFixed(3)}cqw, ${y.toFixed(3)}cqh)${rest}`;
};

interface Parts {
  lines: Map<string, SVGPathElement[]>;
  heads: Map<string, HTMLElement>;
  guides: Map<string, HTMLElement>;
  grid: HTMLElement[];
  one: Map<string, HTMLElement[]>;
}

function collect(root: HTMLElement): Parts {
  const parts: Parts = { lines: new Map(), heads: new Map(), guides: new Map(), grid: [], one: new Map() };
  const add = <T,>(map: Map<string, T[]>, key: string, el: T) => void (map.get(key)?.push(el) ?? map.set(key, [el]));
  for (const el of root.querySelectorAll<HTMLElement>("[data-race]")) {
    const [kind, id] = [el.dataset.race!, el.dataset.id ?? ""];
    if (kind === "line") add(parts.lines, id, el as unknown as SVGPathElement);
    else if (kind === "head") parts.heads.set(id, el);
    else if (kind === "guide") parts.guides.set(id, el);
    else if (kind === "grid") parts.grid.push(el);
    else add(parts.one, kind, el);
  }
  return parts;
}

/**
 * Lines over time with a playhead. Behind it the lines are drawn; ahead of it they are faint, or not
 * there at all while a run plays. The followed line is in the accent colour, with a band, a label and
 * a rail. Following another draws that one from the start as the last one fades. Give the box a height with `--play-plot`,
 * and keep `lines`, `measures` and `band` the same objects between renders: a new one is a change to
 * bend towards.
 */
export function RaceChart({
  race,
  lines,
  measures,
  measure,
  follow,
  group,
  band = null,
  lift,
  onLift,
  onPick,
  stepName,
  notes,
  children,
  className,
}: RaceChartProps) {
  const { last, step, stage } = race;
  const root = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const parts = useRef<Parts | null>(null);
  const [tip, setTip] = useState<{ step: number; id: string | null } | null>(null);
  const scale = measures[measure];
  const ends = useMemo(() => new Map(lines.map((l) => [l.id, l.end ?? last])), [lines, last]);
  const base = lines.find((l) => l.base);
  const followed = lines.find((l) => l.id === follow) ?? null;

  const target = useMemo<Shape>(() => {
    const n = last * FINE;
    const focus = follow !== null && scale.values[follow] ? follow : null;
    return {
      lo: scale.domain[0],
      hi: scale.domain[1],
      lines: scale.values,
      focus,
      focusOn: focus ? 1 : 0,
      was: null,
      drawn: 1,
      band: band && {
        mid: Array.from({ length: n + 1 }, (_, i) => valueAt(band.mid, (i / n) * band.end)),
        half: Array.from({ length: n + 1 }, (_, i) => band.half((i / n) * band.end)),
        end: band.end,
      },
      bandOn: band ? 1 : 0,
    };
  }, [scale, follow, band, last]);

  const shape = useRef<Shape>(target);
  // Drawn once for the page the server sends. After that the painter owns every position.
  const [first] = useState(() => {
    const height = (list: readonly number[] | undefined, at: number) => down(valueAt(list ?? [], at), target.lo, target.hi);
    // The ranking is rendered after the chart and starts from the same heights.
    if (!stage.lines)
      stage.join(
        {
          value: (id, at) => valueAt(target.lines[id] ?? [], at),
          height: (id) => height(target.lines[id], stage.at) / 100,
          focus: () => height(target.lines[target.focus ?? ""], stage.at) / 100,
        },
        null,
      );
    const x = (step / last) * 100;
    const paths = new Map(lines.map((l) => [l.id, linePath(target.lines[l.id] ?? [], l.end ?? last, last, target.lo, target.hi)]));
    const label = (key: FlagKey, id: string, baseId?: string, followId?: string) => {
      const value = (of?: string) => valueAt(target.lines[of ?? ""] ?? [], step);
      const ahead = value(followId) >= value(baseId);
      const up = key === "base" ? !ahead : ahead;
      return labelSpot(target.lines[id] ?? [], step, last, up, key === "base" ? NARROW : WIDE, false, target.lo, target.hi);
    };
    return { step, x, paths, label, y: (id: string) => height(target.lines[id], step), band: bandPath(target, last), focus: height(target.lines[target.focus ?? ""], step), shape: target };
  });

  const live = useLatest({ ends, last, base: base?.id, open: race.phase === "playing", baseFlat: isFlat(scale, base?.id) });
  const painted = useRef<Shape>(target);
  const labels = useRef<Record<FlagKey, number | null>>({ focus: null, base: null, lift: null });

  const paint = useCallback(
    (dt: number) => {
      const el = parts.current;
      if (!el) return;
      const s = shape.current;
      const was = painted.current;
      const { ends, last, base, open, baseFlat } = live.current;
      const { at } = stage;
      const x = (at / last) * 100;
      const one = (key: string) => el.one.get(key) ?? [];
      const rescaled = s.lo !== was.lo || s.hi !== was.hi;
      const y = (list: readonly number[] | undefined, when: number) => down(valueAt(list ?? [], when), s.lo, s.hi);

      if (rescaled || s.lines !== was.lines)
        for (const [id, paths] of el.lines) {
          const d = linePath(s.lines[id] ?? [], ends.get(id) ?? last, last, s.lo, s.hi);
          for (const path of paths) path.setAttribute("d", d);
        }
      if (rescaled) for (const line of el.grid) move(line, 0, down(Number(line.dataset.at), s.lo, s.hi));
      const lineOf = (id: string | null) => (id === null ? undefined : s.lines[id]);
      const endOf = (id: string | null) => ends.get(id ?? "") ?? last;
      const bent = rescaled || s.lines !== was.lines;
      if (bent || s.focus !== was.focus || s.drawn !== was.drawn) {
        const d = linePath(lineOf(s.focus) ?? [], Math.min(endOf(s.focus), s.drawn * last), last, s.lo, s.hi);
        for (const path of one("focus")) path.setAttribute("d", d);
      }
      if (bent || s.was !== was.was) {
        const d = linePath(lineOf(s.was) ?? [], endOf(s.was), last, s.lo, s.hi);
        for (const path of one("was")) path.setAttribute("d", d);
      }
      for (const path of one("was")) path.style.opacity = String(s.was ? 1 - s.drawn : 0);
      if (rescaled || s.band !== was.band) {
        const d = bandPath(s, last);
        for (const path of one("band")) path.setAttribute("d", d);
      }
      for (const path of one("focus")) path.style.opacity = String(s.focusOn);
      for (const path of one("band")) path.style.opacity = String(s.bandOn);
      painted.current = s;

      // The drawn part is a window over the lines: it slides one way and they slide back.
      const [glass, view] = [one("glass")[0], one("view")[0]];
      if (glass) glass.style.transform = `translateX(${(x - 100).toFixed(3)}cqw)`;
      if (view) view.style.transform = `translateX(${(100 - x).toFixed(3)}cqw)`;
      for (const line of one("playhead")) line.style.transform = `translateX(${x.toFixed(3)}cqw)`;

      const head = (dot: HTMLElement | undefined, guide: HTMLElement | undefined, list: readonly number[] | undefined, end: number) => {
        const h = y(list, at);
        move(dot, (Math.min(at, end) / last) * 100, h);
        if (dot) dot.toggleAttribute("data-held", at > end + 0.01);
        move(guide, x, h, ` scaleX(${(1 - x / 100).toFixed(4)})`);
      };
      for (const [id, dot] of el.heads) head(dot, el.guides.get(id), s.lines[id], ends.get(id) ?? last);
      const focusHead = one("focus-head")[0];
      const focusGuide = one("focus-guide")[0];
      head(focusHead, focusGuide, lineOf(s.focus), endOf(s.focus));
      const reached = s.focusOn * clamp01(s.drawn * 4 - 3);
      for (const part of [focusHead, focusGuide]) if (part) part.style.opacity = String(reached);

      for (const [key, side] of EDGES) {
        const cap = one(key)[0];
        const spot = edgeSpot(s, at, side);
        move(cap, (spot.at / last) * 100, spot.y);
        if (cap) cap.style.opacity = String(spot.on);
      }

      // Labels at the playhead follow softly, so a line that turns does not make its name jump.
      const flag = (key: FlagKey, list: readonly number[] | undefined, up: boolean, share: number, on: number) => {
        const el = one(`flag-${key}`)[0];
        if (!el || !list) return void (labels.current[key] = null);
        const { y: to, up: above } = labelSpot(list, at, last, up, share, open, s.lo, s.hi);
        const from = share === WIDE && s.drawn < 1 ? null : labels.current[key];
        const next = from === null || still() || !stage.ready ? to : to + (from - to) * Math.exp(-dt / 90);
        labels.current[key] = Math.abs(next - to) < 0.05 ? to : next;
        if (labels.current[key] !== to) stage.touch();
        move(el, x, labels.current[key]!);
        el.style.setProperty("--_x", `${x.toFixed(2)}cqw`);
        el.style.opacity = String(on);
        el.toggleAttribute("data-up", above);
        el.toggleAttribute("data-left", at > last * FLIP);
      };
      const v = valueAt(lineOf(s.focus) ?? [], at);
      const ref = base ? valueAt(s.lines[base] ?? [], at) : 0;
      // The playhead on its way back is not at any step, so it says nothing.
      const says = stage.clearing ? 0 : 1;
      const other = s.lines[one("flag-lift")[0]?.dataset.id ?? ""];
      const w = valueAt(other ?? [], at);
      // Two names near each other part: the higher line's goes up and the lower one's down.
      const near = other && (Math.abs(w - v) / (s.hi - s.lo)) < CLOSE;
      flag("focus", lineOf(s.focus), near ? v > w : v >= ref, WIDE, reached * says);
      flag("lift", other, near ? w >= v : w >= ref, WIDE, says);
      flag("base", base && s.focus && !baseFlat ? s.lines[base] : undefined, v < ref, NARROW, says);
    },
    [stage, live],
  );

  useIsoLayoutEffect(() => {
    const height = (list: readonly number[] | null | undefined) =>
      down(valueAt(list ?? [], stage.at), shape.current.lo, shape.current.hi) / 100;
    stage.join(
      {
        value: (id, at) => valueAt(shape.current.lines[id] ?? [], at),
        height: (id) => height(shape.current.lines[id]),
        focus: () => {
          const { focus, was, drawn, lines } = shape.current;
          const to = height(lines[focus ?? ""]);
          return was ? mix(height(lines[was]), to, drawn) : to;
        },
      },
      root.current,
    );
    return stage.draw(paint);
  }, [stage, paint]);

  // A new measure, or another line to follow: everything bends from where it is now.
  useIsoLayoutEffect(() => {
    const from = shape.current;
    if (from === target) return;
    if (still() || !stage.ready) {
      shape.current = target;
      return;
    }
    const span = from.lines === target.lines ? playTiming.slow : playTiming.morph;
    let t = 0;
    return stage.run((dt) => {
      t = Math.min(1, t + dt / span);
      shape.current = mixShape(from, target, easeInOut(t));
      return t < 1;
    });
  }, [target, stage]);

  // Last, so every render is painted over before the browser shows it.
  useIsoLayoutEffect(() => {
    if (!root.current) return;
    parts.current = collect(root.current);
    paint(0);
  });

  /* ---------- hover reads, a press or a drag moves time ---------- */

  const nearest = (at: number, clientY: number): string | null => {
    const box = plot.current?.getBoundingClientRect();
    if (!box || clientY > box.bottom) return null;
    const { lo, hi, lines: now } = shape.current;
    let best: string | null = null;
    let least = 22;
    for (const { id, base } of lines) {
      const gap = Math.abs(box.top + (down(valueAt(now[id] ?? [], at), lo, hi) / 100) * box.height - clientY);
      if (!base && gap < least) [best, least] = [id, gap];
    }
    return best;
  };
  const scrub = useScrub(race, onPick && ((to, e) => onPick(to, nearest(to, e.clientY))));
  const read = (next: { step: number; id: string | null } | null) => {
    setTip((was) => (was?.step === next?.step && was?.id === next?.id ? was : next));
    if ((next?.id ?? null) !== (tip?.id ?? null)) onLift?.(next?.id ?? null);
  };

  const ordered = useMemo(() => [...lines].sort((a, b) => depth(a) - depth(b)), [lines]);
  const looks = (line: RaceLine, place?: CSSProperties) => ({
    "data-base": line.base ? "" : undefined,
    "data-lift": lift?.includes(line.id) ? "" : undefined,
    "data-tint": group?.includes(line.id) ? "" : undefined,
    style: { ...(line.tint ? { "--play-tint": line.tint } : null), ...place } as CSSProperties,
  });
  const drawing = (
    <>
      <path data-race="band" className="uipack-race__band" d={first.band} style={{ opacity: first.shape.bandOn }} />
      {ordered.map((line) => (
        <path key={line.id} data-race="line" data-id={line.id} className="uipack-race__line" d={first.paths.get(line.id)} {...looks(line)} />
      ))}
      <path data-race="was" className="uipack-race__focus" style={{ opacity: 0 }} />
      <path data-race="focus" className="uipack-race__focus" d={first.paths.get(first.shape.focus ?? "") ?? ""} style={{ opacity: first.shape.focusOn }} />
    </>
  );
  const svg = { viewBox: `0 0 ${BOX} ${BOX}`, preserveAspectRatio: "none", "aria-hidden": true } as const;
  const at = (x: number, y: number, rest = "") => ({ transform: `translate(${x.toFixed(3)}cqw, ${y.toFixed(3)}cqh)${rest}` });
  /** From the playhead to the plot's right edge. */
  const rest = ` scaleX(${(1 - first.x / 100).toFixed(4)})`;
  // Nothing ahead of a run is drawn yet, so nothing there can be read either.
  const shown = tip && !race.dragging && (race.phase !== "playing" || tip.step <= step) ? tip : null;
  const named = shown && lines.find((l) => l.id === (shown.id ?? follow));
  const lone = race.phase === "playing" && lift?.length === 1 ? lines.find((l) => l.id === lift[0] && l !== followed && !l.base) : undefined;
  const flag = (key: FlagKey, line: RaceLine) => {
    const spot = first.label(key, line.id, base?.id, followed?.id);
    return (
      <div
        key={line.id}
        data-race={`flag-${key}`}
        data-id={line.id}
        className="uipack-race__flag"
        data-left={first.step > last * FLIP ? "" : undefined}
        data-up={spot.up ? "" : undefined}
        style={{ ...at(first.x, spot.y), "--_x": `${first.x.toFixed(2)}cqw` } as CSSProperties}
      >
        <span>
          <span>{line.short ?? line.name}</span>{" "}
          <Ticker value={scale.values[line.id]?.[step] ?? 0} format={scale.format} duration={race.roll} align="start" />
        </span>
      </div>
    );
  };

  return (
    <div
      ref={root}
      className={["uipack-race", className].filter(Boolean).join(" ")}
      data-playing={race.phase === "playing" && race.canPlay ? "" : undefined}
      {...scrub.handlers}
      onPointerMove={(e) => {
        scrub.handlers.onPointerMove(e);
        if (e.pointerType !== "mouse" || scrub.pressed()) return;
        const to = scrub.stepAt(e);
        read({ step: to, id: nearest(to, e.clientY) });
      }}
      onPointerLeave={() => read(null)}
    >
      <div ref={plot} className="uipack-race__plot">
        <div className="uipack-race__grid" aria-hidden="true">
          {Object.entries(measures).flatMap(([key, m]) =>
            m.grid.map((line) => (
              <div
                key={`${key} ${line.at}`}
                data-race="grid"
                data-at={line.at}
                data-base={line.base ? "" : undefined}
                data-on={key === measure ? "" : undefined}
                style={at(0, down(line.at, first.shape.lo, first.shape.hi))}
              >
                <span>{line.text}</span>
              </div>
            )),
          )}
        </div>
        <svg className="uipack-race__ghost" {...svg}>
          {drawing}
        </svg>
        <div data-race="glass" className="uipack-race__glass" style={{ transform: `translateX(${(first.x - 100).toFixed(3)}cqw)` }}>
          <svg data-race="view" {...svg} style={{ transform: `translateX(${(100 - first.x).toFixed(3)}cqw)` }}>
            {drawing}
          </svg>
        </div>
        {notes}
        <div className="uipack-race__heads" aria-hidden="true">
          {ordered.map((line) => (
            <div key={line.id} data-race="guide" data-id={line.id} className="uipack-race__guide" {...looks(line, at(first.x, first.y(line.id), rest))} />
          ))}
          <div data-race="focus-guide" className="uipack-race__guide" data-focus="" style={{ ...at(first.x, first.focus, rest), opacity: first.shape.focusOn }} />
          {EDGES.map(([key, side]) => {
            const spot = edgeSpot(first.shape, first.step, side);
            return <i key={key} data-race={key} className="uipack-race__edge" style={{ ...at((spot.at / last) * 100, spot.y), opacity: spot.on }} />;
          })}
          {ordered.map((line) => (
            <i
              key={line.id}
              data-race="head"
              data-id={line.id}
              className="uipack-race__head"
              data-held={(line.end ?? last) < first.step ? "" : undefined}
              {...looks(line, at((Math.min(first.step, line.end ?? last) / last) * 100, first.y(line.id)))}
            />
          ))}
          <i data-race="focus-head" className="uipack-race__head" data-focus="" style={{ ...at(first.x, first.focus), opacity: first.shape.focusOn }} />
          {base && followed && !isFlat(scale, base.id) ? flag("base", base) : null}
          {followed ? flag("focus", followed) : null}
          {lone ? flag("lift", lone) : null}
        </div>
      </div>
      {children}
      <div data-race="playhead" className="uipack-race__playhead" style={{ transform: `translateX(${first.x.toFixed(3)}cqw)` }} aria-hidden="true" />
      {shown ? (
        <div className="uipack-race__tip" style={{ transform: `translateX(${((shown.step / last) * 100).toFixed(3)}cqw)` }} data-left={shown.step > last * FLIP ? "" : undefined} aria-hidden="true">
          <span>
            {stepName(shown.step)}
            {named ? (
              <>
                {" · "}
                {named.name} <b>{scale.format(scale.values[named.id]?.[shown.step] ?? 0)}</b>
              </>
            ) : null}
          </span>
        </div>
      ) : null}
    </div>
  );
}

const isFlat = (scale: RaceMeasure, id: string | undefined) => !id || (scale.values[id] ?? []).every((v) => v === 0);

/* ---------- A thin line under the chart ---------- */

export interface RaceStripProps {
  race: Race;
  values: readonly number[];
  /** The last step with a value of its own. */
  end?: number;
  domain: readonly [number, number];
  /** From this step on the line stops meaning anything, so the rest is hatched out. */
  voidFrom?: number | null;
  /** Its name and reading, in the host's words, above the line. */
  children: ReactNode;
}

/** One more line on the chart's time axis, with its own scale. Goes inside `RaceChart`. */
export function RaceStrip({ race, values, end = race.last, domain, voidFrom = null, children }: RaceStripProps) {
  const { last, stage, step } = race;
  const root = useRef<HTMLDivElement>(null);
  const [lo, hi] = domain;
  const line = linePath(values, end, last, lo, hi);
  const zero = (down(0, lo, hi) * 10).toFixed(1);
  const [x] = useState((step / last) * 100);
  const [dot] = useState(() => ({ x: (Math.min(step, end) / last) * 100, y: down(valueAt(values, Math.min(step, end)), lo, hi) }));

  const paint = useCallback(() => {
    const [glass, view, head] = root.current?.querySelectorAll<HTMLElement>("[data-strip]") ?? [];
    if (!head) return;
    const now = (stage.at / last) * 100;
    const at = Math.min(stage.at, end);
    glass.style.transform = `translateX(${(now - 100).toFixed(3)}cqw)`;
    view.style.transform = `translateX(${(100 - now).toFixed(3)}cqw)`;
    move(head, (at / last) * 100, down(valueAt(values, at), lo, hi));
  }, [stage, values, end, last, lo, hi]);
  useIsoLayoutEffect(() => {
    paint();
    return stage.draw(paint);
  }, [stage, paint]);

  const drawing = (
    <>
      <path className="uipack-race__area" d={`${line}L${((end / last) * BOX).toFixed(1)} ${zero}L0 ${zero}Z`} />
      <path className="uipack-race__zero" d={`M0 ${zero}H${BOX}`} />
      <path className="uipack-race__strip-line" d={line} />
    </>
  );
  const hatch = voidFrom === null ? null : <div className="uipack-race__void" style={{ left: `${(voidFrom / last) * 100}%` }} />;
  const svg = { viewBox: `0 0 ${BOX} ${BOX}`, preserveAspectRatio: "none" } as const;
  return (
    <div className="uipack-race__strip">
      <div className="uipack-race__strip-head">{children}</div>
      <div ref={root} className="uipack-race__strip-plot" aria-hidden="true">
        {hatch}
        <div className="uipack-race__ghost">
          <svg {...svg}>{drawing}</svg>
        </div>
        <div data-strip="glass" className="uipack-race__glass" style={{ transform: `translateX(${(x - 100).toFixed(3)}cqw)` }}>
          <div data-strip="view" style={{ transform: `translateX(${(100 - x).toFixed(3)}cqw)` }}>
            {hatch}
            <svg {...svg}>{drawing}</svg>
          </div>
        </div>
        <i data-strip="head" className="uipack-race__head" data-strip-head="" style={{ transform: `translate(${dot.x.toFixed(3)}cqw, ${dot.y.toFixed(3)}cqh)` }} />
      </div>
    </div>
  );
}

/* ---------- The ruler ---------- */

export interface RaceRulerProps {
  race: Race;
  /** What the slider moves, for a screen reader: `Day`. */
  label: string;
  /** Names a step, on the knob under a finger. */
  stepName: (step: number) => string;
  /** The slider's reading. Default `stepName`. */
  valueText?: (step: number) => string;
  /** Written along the ruler, in order. One without room for its words is left out. */
  labels: ReadonlyArray<{ at: number; text: string }>;
  /** Points worth a visit, each with a flag that lifts as playback reaches it. */
  marks?: ReadonlyArray<{ at: number; text: string }>;
  className?: string;
}

/** Time as a ruler with a knob: drag it, press anywhere on it, or use the arrow keys. */
export function RaceRuler({ race, label, stepName, valueText = stepName, labels, marks = [], className }: RaceRulerProps) {
  const { last, step, stage } = race;
  const knob = useRef<HTMLDivElement>(null);
  const [x] = useState((step / last) * 100);
  const shown = Math.max(1, step);
  const scrub = useScrub(race);
  const paint = useCallback(() => {
    const now = (stage.at / last) * 100;
    if (!knob.current) return;
    knob.current.style.transform = `translateX(${now.toFixed(3)}cqw)`;
    (knob.current.lastElementChild as HTMLElement).style.transform = `translateX(${(-now).toFixed(2)}%)`;
  }, [stage, last]);
  useIsoLayoutEffect(() => {
    paint();
    return stage.draw(paint);
  }, [stage, paint]);
  // A flag that is up covers part of some words. Half a word is worse than none, so those step aside.
  const words = useRef<HTMLDivElement>(null);
  const flags = useRef<HTMLDivElement>(null);
  const { cue } = race;
  useIsoLayoutEffect(() => {
    const up = flags.current?.querySelector<HTMLElement>("[data-up]");
    const flag = up?.firstElementChild as HTMLElement | null | undefined;
    const from = up && flag ? up.getBoundingClientRect().left + flag.offsetLeft - 3 : 0;
    const to = flag ? from + flag.offsetWidth + 6 : 0;
    const boxes = [...(words.current?.children ?? [])].map((el) => ({ el, box: el.getBoundingClientRect() }));
    for (const { el, box } of boxes) el.toggleAttribute("data-under", box.right > from && box.left < to);
  }, [cue, labels]);
  const long = new Set(labels.map((l) => l.at));
  const left = (at: number) => `${(at / last) * 100}%`;
  return (
    <div className={["uipack-ruler", className].filter(Boolean).join(" ")} data-dragging={race.dragging ? "" : undefined} {...scrub.handlers}>
      <div className="uipack-ruler__track" aria-hidden="true">
        {Array.from({ length: last }, (_, i) => (
          <i key={i} data-long={long.has(i + 1) ? "" : undefined} style={{ left: left(i + 1) }} />
        ))}
      </div>
      <div ref={words} className="uipack-ruler__labels" aria-hidden="true">
        {labels.map((l, i) => (
          <span
            key={l.at}
            data-end={l.at === last ? "" : undefined}
            data-before-end={labels[i + 1]?.at === last ? "" : undefined}
            style={{ left: left(l.at), "--room": (((labels[i + 1]?.at ?? 2 * last) - l.at) / last) * 100 } as CSSProperties}
          >
            {l.text}
          </span>
        ))}
      </div>
      <div ref={flags} className="uipack-ruler__marks" aria-hidden="true">
        {marks.map((m) => (
          <b key={`${m.at} ${m.text}`} data-up={race.cue === m.at ? "" : undefined} data-left={m.at > last * 0.7 ? "" : undefined} style={{ left: left(m.at) }}>
            <span>{m.text}</span>
          </b>
        ))}
      </div>
      <input
        type="range"
        min={1}
        max={last}
        step={1}
        value={shown}
        aria-label={label}
        aria-valuetext={valueText(shown)}
        onChange={(e) => race.go(Number(e.target.value))}
      />
      <div ref={knob} className="uipack-ruler__knob" style={{ transform: `translateX(${x.toFixed(3)}cqw)` }} aria-hidden="true">
        <i />
        {/* Under a thumb whatever names the step elsewhere is out of sight, so its name travels along too. */}
        <b style={{ transform: `translateX(${(-x).toFixed(2)}%)` }}>{stepName(shown)}</b>
      </div>
    </div>
  );
}
