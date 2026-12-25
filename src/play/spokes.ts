// Where every spoke of a SpokeDial stands and when it runs. No React and no DOM, so a server can draw
// the same dial into a picture.

/** Side of the square drawing. */
export const DIAL = 720;
export const DIAL_CENTRE = DIAL / 2;
/** Every spoke leaves from here. */
export const DIAL_RIM = 318;
/** The goal: the circle in the middle that a spoke runs towards. */
export const DIAL_GOAL = 84;

const C = DIAL_CENTRE;
const RIM = DIAL_RIM;

/** The rings take three quarters of the circle. In the open one they straighten into a small table. */
const SWEEP = 270;
const LEAD = 1.6;
const SECTOR_GAP = 2.6;
const GROUP_GAP = 0.34;

export interface SpokeRing {
  id: string;
  /** Radius where its spokes stop, between `DIAL_GOAL` and `DIAL_RIM`. */
  r: number;
  /** Drawn as three short dashes from the rim, so it never depends on tone alone. */
  broken?: boolean;
  /** Its spokes have not been stopped: they run last, slow down on their own and keep their colour. */
  live?: boolean;
}

export interface SpokeGroup {
  id: string;
  /** Neighbours with the same sector stand together under one label. */
  sector: string;
  /** Id of the ring where all of its spokes stop. */
  ring: string;
  /** One spoke each. */
  count: number;
}

export interface SpokeArc {
  id: string;
  /** Degrees clockwise from 12 o'clock, both negative: the dial fills anticlockwise. */
  from: number;
  to: number;
}

export interface SpokeLayout {
  groups: Array<SpokeArc & { ring: string; d: string }>;
  sectors: SpokeArc[];
  /** In draw order. `group` and `ring` are indexes. */
  spokes: Array<{ angle: number; group: number; ring: number }>;
}

/** A point at radius `r`, `deg` clockwise from 12 o'clock. */
export function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
}

const f = (n: number) => n.toFixed(1);

/** The drawn pieces of one spoke, as pairs of radii from the rim inwards. */
export const spokePieces = (ring: SpokeRing): Array<[number, number]> =>
  ring.broken
    ? [0, 1, 2].map((n): [number, number] => [RIM - n * 13, Math.max(ring.r, RIM - n * 13 - 8)]).filter(([a, b]) => a > b)
    : [[RIM, ring.r]];

export function layoutSpokes(groups: SpokeGroup[], rings: SpokeRing[]): SpokeLayout {
  const ringAt = new Map(rings.map((r, i) => [r.id, i]));
  const total = groups.reduce((n, g) => n + g.count, 0);
  const sectorBreaks = groups.filter((g, i) => i > 0 && g.sector !== groups[i - 1].sector).length;
  const groupBreaks = Math.max(0, groups.length - 1 - sectorBreaks);
  const pitch = (SWEEP - 2 * LEAD - sectorBreaks * SECTOR_GAP - groupBreaks * GROUP_GAP) / Math.max(1, total);

  let cursor = LEAD;
  const out: SpokeLayout = { groups: [], sectors: [], spokes: [] };
  groups.forEach((g, i) => {
    const ring = ringAt.get(g.ring);
    if (ring === undefined) throw new Error(`SpokeDial: group "${g.id}" stops at an unknown ring "${g.ring}"`);
    if (i > 0) cursor += g.sector === groups[i - 1].sector ? GROUP_GAP : SECTOR_GAP;
    const from = -cursor;
    const pieces = spokePieces(rings[ring]);
    let d = "";
    for (let n = 0; n < g.count; n += 1) {
      const angle = -(cursor + pitch / 2);
      for (const [a, b] of pieces) {
        const [x0, y0] = polar(a, angle);
        const [x1, y1] = polar(b, angle);
        d += `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`;
      }
      out.spokes.push({ angle, group: i, ring });
      cursor += pitch;
    }
    out.groups.push({ id: g.id, ring: g.ring, d, from, to: -cursor });
    const last = out.sectors.at(-1);
    if (last?.id === g.sector) last.to = -cursor;
    else out.sectors.push({ id: g.sector, from, to: -cursor });
  });
  return out;
}

/** A ring: three quarters of a circle that leaves 12 o'clock as a straight table rule. */
export const ringPath = (r: number) => `M${C + r} ${C}A${r} ${r} 0 1 1 ${C} ${C - r}H${DIAL - 8}`;

/** The goal's line in one stroke: in along its table rule, then once round the centre. */
export const goalPath = (r = DIAL_GOAL) =>
  `M${DIAL - 8} ${C - r}H${C}A${r} ${r} 0 0 0 ${C} ${C + r}A${r} ${r} 0 0 0 ${C} ${C - r}`;

/** Arc between two of the dial's (negative) angles. `flip` reverses it so text below the centre stays upright. */
export function arcPath(r: number, from: number, to: number, flip = false): string {
  const [ax, ay] = polar(r, flip ? from : to);
  const [bx, by] = polar(r, flip ? to : from);
  const large = Math.abs(from - to) > 180 ? 1 : 0;
  return `M${f(ax)} ${f(ay)}A${r} ${r} 0 ${large} ${flip ? 0 : 1} ${f(bx)} ${f(by)}`;
}

/** Group under a point given in dial coordinates, or -1 when the point is in the open quarter. */
export function groupAt(layout: SpokeLayout, x: number, y: number): number {
  const dx = x - C;
  const dy = y - C;
  const r = Math.hypot(dx, dy);
  if (r < DIAL_GOAL || r > RIM + 40) return -1;
  let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  if (deg > 0) deg -= 360;
  if (deg < -SWEEP - 1) return -1;
  let best = -1;
  let gap = Number.POSITIVE_INFINITY;
  for (const s of layout.spokes) {
    const g = Math.abs(s.angle - deg);
    if (g < gap) {
      gap = g;
      best = s.group;
    }
  }
  return best;
}

/** The smallest turn that takes one angle to another, between -180 and 180. */
export const shortestTurn = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

/** When each spoke leaves the rim and how long it runs, in ms, by spoke index. */
export interface SpokePlan {
  at: Float64Array;
  takes: Float64Array;
  /** 1 for a spoke that runs with room around it, and gets a larger head. */
  solo: Uint8Array;
  /** The first live spoke leaves: the stopped ones step back while these run alone. */
  live: number;
  /** The last live spoke has come to rest: the centre answers from here. */
  answer: number;
  duration: number;
}

/** The whole story, and the parts of it after the last spoke has left. */
const STORY = 4000;
const REST = 140;
const LIVE_SPREAD = 460;
const LIVE_RUN = 950;
/** One beat of silence, then the centre's own line. */
const ANSWER = 640;
/** At full speed a spoke crosses one unit of the drawing in this long, whichever ring it stops at. */
const PACE = 3.6;
/** In the rush each one leaves this much before or after its turn, so it reads as many and not as one sweep. */
const SCATTER = 70;
/** The same scatter on every page and every run: -1 to 1 by index. */
const scatter = (i: number) => ((i * 0.61803398875) % 1) + ((i * 0.38196601125 * 7) % 1) - 1;

/**
 * The story's score. Spokes leave one after another round the dial, by position: the first few far
 * apart and slowly, so it is plain what one is, then a rush that eases off at the end. Every one runs
 * at the same speed, so the ones that stop sooner stop sooner. Live rings wait for silence, then come
 * in together.
 */
export function planStory(layout: SpokeLayout, rings: SpokeRing[]): SpokePlan {
  const { spokes } = layout;
  const at = new Float64Array(spokes.length);
  const takes = new Float64Array(spokes.length);
  const solo = new Uint8Array(spokes.length);
  const live: number[] = [];
  const rush: number[] = [];
  spokes.forEach((s, i) => (rings[s.ring].live ? live : rush).push(i));

  const depth = (i: number) => RIM - rings[spokes[i].ring].r;
  const tail = (live.length ? REST + LIVE_SPREAD + LIVE_RUN : 0) + ANSWER;
  const window = STORY - tail - (rush.length ? depth(rush[rush.length - 1]) * PACE : 0);
  // Extra silence after the first launches and before the last ones, over an even rush.
  const extra = rush.slice(1).map((_, k) => 250 * 0.62 ** k + 46 * 0.72 ** (rush.length - 2 - k));
  const slow = extra.reduce((a, b) => a + b, 0);
  const fit = Math.min(1, window / Math.max(1, slow));
  const even = Math.max(0, window - slow * fit) / Math.max(1, rush.length - 1);
  let t = 0;
  let stopped = 0;
  rush.forEach((i, k) => {
    if (k > 0) t += even + extra[k - 1] * fit;
    // Never before the first, and none at all while they still run alone.
    const crowd = Math.min(1, k / 24, (rush.length - 1 - k) / 24);
    at[i] = t + scatter(k) * SCATTER * crowd;
    takes[i] = depth(i) * PACE * (1 + 0.9 * 0.78 ** k);
    solo[i] = k < 9 || even > 40 ? 1 : 0;
    stopped = Math.max(stopped, at[i] + takes[i]);
  });
  live.forEach((i, k) => {
    at[i] = stopped + (rush.length ? REST : 0) + (k / Math.max(1, live.length - 1)) * LIVE_SPREAD;
    takes[i] = LIVE_RUN;
    solo[i] = 1;
  });
  const answer = live.length ? at[live[live.length - 1]] + LIVE_RUN : stopped;
  return { at, takes, solo, live: live.length ? at[live[0]] : answer, answer, duration: answer + ANSWER };
}

/** One group on its own: the same run, short enough to answer a click. Other spokes never leave. */
export function planGroup(layout: SpokeLayout, rings: SpokeRing[], group: number): SpokePlan {
  const { spokes } = layout;
  const at = new Float64Array(spokes.length).fill(Number.POSITIVE_INFINITY);
  const takes = new Float64Array(spokes.length);
  const solo = new Uint8Array(spokes.length);
  const mine = spokes.flatMap((s, i) => (s.group === group ? [i] : []));
  const spread = Math.min(360, mine.length * 34);
  let end = 0;
  mine.forEach((i, k) => {
    const ring = rings[spokes[i].ring];
    at[i] = (k / Math.max(1, mine.length - 1)) * spread;
    takes[i] = (RIM - ring.r) * PACE * (ring.live ? 1 : 0.9);
    solo[i] = mine.length <= 12 ? 1 : 0;
    end = Math.max(end, at[i] + takes[i]);
  });
  return { at, takes, solo, live: end, answer: end, duration: end + SPOKE_COOL };
}

/** A stopped spoke loses the running colour over this long, in ms. */
export const SPOKE_COOL = 420;
