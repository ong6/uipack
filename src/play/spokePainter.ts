import { beat, clamp01, easeInOut, mix } from "./clock";
import {
  DIAL,
  DIAL_RIM,
  polar,
  ringPath,
  SPOKE_COOL,
  spokePieces,
  type SpokeLayout,
  type SpokePlan,
  type SpokeRing,
} from "./spokes";

/** Shared by the SVG and the canvas, so a run ends on exactly the picture that takes over. */
export const SPOKE_WIDTH = { stopped: 1.7, live: 2 } as const;

const MARK = 300;
const LEVELS = 6;
const MAX_PIXELS = 2048;
const MEASURE = 200;

type Segment = [number, number, number, number];

export interface SpokeCount {
  /** How many have left the rim. */
  left: number;
  /** How many have stopped, by ring. */
  stopped: number[];
  /** 0 to 1 as each sector's first spoke leaves. */
  sectors: number[];
}

/** Draws a run on a canvas laid over the dial. Each frame is drawn whole from the time alone. */
export function createSpokePainter(layout: SpokeLayout, rings: SpokeRing[]) {
  const round = (n: number) => Math.round(n * 10) / 10;
  const spokes = layout.spokes.map((s) => {
    const a = (s.angle * Math.PI) / 180;
    return { ...s, ux: -Math.sin(a), uy: Math.cos(a) };
  });
  const sectorOf = layout.groups.map((g) => layout.sectors.findIndex((s) => g.from <= s.from && g.to >= s.to));
  // The same rounding as the SVG path, so the lines sit on the same pixels.
  const pieces = spokes.map((s) =>
    spokePieces(rings[s.ring]).map(([a, b]): { a: number; b: number; line: Segment } => {
      const [x0, y0] = polar(a, s.angle);
      const [x1, y1] = polar(b, s.angle);
      return { a, b, line: [round(x0), round(y0), round(x1), round(y1)] };
    }),
  );
  let tracks: Path2D[] | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  /** Units of the drawing in one CSS pixel. */
  let unit = 1;
  let look = { tones: [] as string[], live: "", ink: "" };
  let size = 0;
  let measured = Number.NEGATIVE_INFINITY;

  /** Reads the size and the page's colours, a few times a second, before anything is written, and wipes the canvas. */
  function open(canvas: HTMLCanvasElement): boolean {
    if (ctx?.canvas !== canvas) ctx = canvas.getContext("2d");
    if (!ctx) return false;
    if (performance.now() - measured > MEASURE) {
      measured = performance.now();
      const css = getComputedStyle(canvas);
      const box = canvas.parentElement!;
      size = box.getBoundingClientRect().width;
      const ringEls = box.querySelectorAll("[data-ring]");
      look = { tones: Array.from(ringEls, (el) => getComputedStyle(el).color), live: css.color, ink: css.outlineColor };
    }
    const ratio = Math.min(3, window.devicePixelRatio || 1, MAX_PIXELS / Math.max(1, size));
    // Whole pixels, one to one with the screen, and the drawing at its exact size inside them.
    const px = Math.ceil(size * ratio);
    unit = DIAL / Math.max(1, size);
    if (canvas.width !== px) {
      canvas.width = canvas.height = px;
      canvas.style.width = canvas.style.height = `${px / ratio}px`;
    }
    clear();
    const scale = (size * ratio) / DIAL;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    return px > 0;
  }

  function clear() {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  function lines(segments: Segment[], colour: string, width: number, alpha = 1) {
    if (!ctx || !segments.length) return;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    // One stroke each: a browser draws lone lines much faster than one path of hundreds.
    for (const [x0, y0, x1, y1] of segments) {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }

  function dots(points: Array<[number, number]>, colour: string, r: number, alpha = 1) {
    if (!ctx || !points.length) return;
    ctx.beginPath();
    for (const [x, y] of points) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, 7);
    }
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colour;
    ctx.fill();
  }

  /** The part of spoke `i` between two radii, broken where it is drawn broken. */
  function part(i: number, from: number, to: number, into: Segment[]) {
    for (const { a, b, line } of pieces[i]) {
      const hi = Math.min(a, from);
      const lo = Math.max(b, to);
      if (hi <= lo) continue;
      if (hi === a && lo === b) {
        into.push(line);
        continue;
      }
      const [x0, y0, x1, y1] = line;
      const p = (a - hi) / (a - b);
      const q = (a - lo) / (a - b);
      into.push([x0 + (x1 - x0) * p, y0 + (y1 - y0) * p, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q]);
    }
  }

  const bins = <T>(n: number) => Array.from({ length: n }, (): T[] => []);
  const widthOf = (ring: number) => (rings[ring].live ? SPOKE_WIDTH.live : SPOKE_WIDTH.stopped);

  /** The run at `t` ms. `whole` also lights the rings, which one group on its own does not. */
  function play(plan: SpokePlan, t: number, whole = true): SpokeCount {
    const count: SpokeCount = { left: 0, stopped: rings.map(() => 0), sectors: layout.sectors.map(() => 0) };
    const still = bins<Segment>(rings.length);
    // Under way, in the colour of what is not decided yet, or already in the live one.
    const running = bins<Segment>(2);
    const tips = bins<Segment>(2);
    const heads = bins<[number, number]>(2);
    const crowd: Array<[number, number]> = [];
    const cooling = bins<Segment>(LEVELS);
    const marks = bins<Segment>(LEVELS);
    const rests = bins<[number, number]>(LEVELS);
    const since = rings.map(() => Number.POSITIVE_INFINITY);

    spokes.forEach((s, i) => {
      const age = t - plan.at[i];
      if (age < 0) return;
      count.left += 1;
      const sector = sectorOf[s.group];
      if (sector >= 0) count.sectors[sector] = Math.max(count.sectors[sector], clamp01(age / 300));
      const ring = rings[s.ring];
      const u = clamp01(age / plan.takes[i]);
      const depth = DIAL_RIM - ring.r;
      if (u < 1) {
        // A stopped spoke is cut off at full speed. A live one slows down by itself.
        const r = DIAL_RIM - depth * (ring.live ? 1 - (1 - u) ** 2.4 : u);
        const kind = ring.live ? 1 : 0;
        part(i, DIAL_RIM, r, running[kind]);
        part(i, Math.min(DIAL_RIM, r + 26), r, tips[kind]);
        (plan.solo[i] ? heads[kind] : crowd).push(polar(r, s.angle));
        return;
      }
      count.stopped[s.ring] += 1;
      part(i, DIAL_RIM, ring.r, still[s.ring]);
      const rested = age - plan.takes[i];
      since[s.ring] = Math.min(since[s.ring], rested);
      if (rested < SPOKE_COOL && !ring.live) {
        part(i, DIAL_RIM, ring.r, cooling[Math.floor((rested / SPOKE_COOL) * LEVELS)]);
      }
      const markFor = ring.live ? MARK * 2 : MARK;
      if (rested < markFor) {
        const level = Math.floor((rested / markFor) * LEVELS);
        const [x, y] = polar(ring.r, s.angle);
        if (ring.live) rests[level].push([x, y]);
        else {
          const w = 3 + 4 * Math.min(1, rested / 90);
          marks[level].push([x - s.uy * w, y + s.ux * w, x + s.uy * w, y - s.ux * w]);
        }
      }
    });

    if (!ctx) return count;
    if (whole) {
      tracks ??= rings.map((r) => new Path2D(ringPath(r.r)));
      since.forEach((ms, k) => {
        if (ms > 700) return;
        ctx!.globalAlpha = 0.5 * Math.exp(-ms / 180);
        ctx!.strokeStyle = rings[k].live ? look.live : look.ink;
        ctx!.lineWidth = 1.4;
        ctx!.stroke(tracks![k]);
      });
    }
    // The stopped ones step back while the live ones run, and return with the centre.
    const back = whole
      ? mix(1, 0.4, easeInOut(beat(t, plan.live - 60, plan.live + 420)) * (1 - easeInOut(beat(t, plan.answer, plan.duration))))
      : 1;
    still.forEach((s, k) => lines(s, look.tones[k], widthOf(k), rings[k].live ? 1 : back));
    cooling.forEach((s, k) => lines(s, look.ink, SPOKE_WIDTH.stopped, 0.8 * (1 - (k + 0.5) / LEVELS)));
    [look.ink, look.live].forEach((tone, kind) => {
      lines(running[kind], tone, SPOKE_WIDTH.stopped, 0.7);
      lines(tips[kind], tone, SPOKE_WIDTH.live);
    });
    marks.forEach((s, k) => lines(s, look.ink, 2.4, 1 - (k + 0.5) / LEVELS));
    rests.forEach((s, k) => dots(s, look.live, 3 + k * 0.9, 0.75 * (1 - (k + 0.5) / LEVELS)));
    dots(crowd, look.ink, Math.max(1.5, 0.9 * unit));
    [look.ink, look.live].forEach((tone, kind) => {
      dots(heads[kind], tone, Math.max(7, 4.5 * unit), 0.24);
      dots(heads[kind], look.ink, Math.max(2.7, 1.9 * unit));
    });
    ctx.globalAlpha = 1;
    return count;
  }

  /** Clearing before a run: every spoke goes back out to the rim. `q` is what is left of the picture. */
  function fade(q: number): SpokeCount {
    const still = bins<Segment>(rings.length);
    const stopped = rings.map(() => 0);
    spokes.forEach((s, i) => {
      stopped[s.ring] += 1;
      if (q > 0) part(i, DIAL_RIM, mix(DIAL_RIM, rings[s.ring].r, q), still[s.ring]);
    });
    still.forEach((s, k) => lines(s, look.tones[k], widthOf(k), mix(0.4, 1, q)));
    if (ctx) ctx.globalAlpha = 1;
    return { left: spokes.length, stopped, sectors: layout.sectors.map(() => q) };
  }

  return { open, clear, play, fade };
}
