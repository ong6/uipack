// The arithmetic behind TallyMatrix: where a mark sits in its tally, where it lies in the unsorted
// pile, and when it leaves. No DOM, so the picture can be checked without drawing it.

/** Height of a mark, and from one line of marks to the next, in the drawing's own pixels. */
export const TALL = 15;
export const LINE = TALL + 4;
/** Left edge of mark `at` in a line, counted in fives. */
export const markX = (at: number) => at * 4 + Math.floor(at / 5) * 3;

/** The same "random" numbers every run, so a replay is the same story. */
export function dice(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], roll: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface PileSlot {
  /** Centre of the mark, from the pile's top left. */
  x: number;
  y: number;
  /** How far it leans, in radians. */
  tilt: number;
  /** Which line of the pile it is in. */
  line: number;
}

/** `n` loose marks spread over a box, line by line, each a little out of place. `tall` is their length. */
export function pile(n: number, width: number, height: number): { slots: PileSlot[]; tall: number } {
  if (n <= 0 || width <= 0 || height <= 0) return { slots: [], tall: TALL };
  const roll = dice(n);
  // About twice as tall as wide for each mark, which is the room a leaning one needs.
  const lines = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * height) / (width * 2)))));
  const down = height / lines;
  const slots: PileSlot[] = [];
  for (let line = 0; line < lines; line++) {
    // Every line is full: the odd marks are shared out, so no line is left short.
    const from = Math.round((line * n) / lines);
    const across = width / (Math.round(((line + 1) * n) / lines) - from);
    for (let i = from; i < Math.round(((line + 1) * n) / lines); i++) {
      slots.push({
        x: (i - from + 0.5 + (roll() - 0.5) * 0.8) * across,
        y: (line + 0.5 + (roll() - 0.5) * 0.9) * down,
        tilt: (roll() - 0.5) * 2.1,
        line,
      });
    }
  }
  return { slots, tall: Math.min(TALL * 2, down * 0.72) };
}

/** Shares of the whole story. */
export const HOLD = 0.07;
export const FLIGHT = 0.17;
const BREATH = 0.08;
/** By column, the ones before the biggest set off this far into the one before them. */
const LAP = 0.45;

export interface SortMove {
  row: number;
  column: number;
  /** Its place in its cell. */
  at: number;
  /** Its place in the pile. */
  slot: number;
  /** When it leaves, 0 to 1. It lands `FLIGHT` later. */
  leave: number;
}

export interface SortPlan {
  moves: SortMove[];
  /** When each column (or each row) of the empty sheet comes back: as its first mark arrives. */
  opens: number[];
  /** From here on, only what comes after the biggest column is still loose. */
  thin: number;
}

/** The first of the columns that hold the most. */
export function biggestColumn(cells: number[][]): number {
  const totals = (cells[0] ?? []).map((_, c) => cells.reduce((n, row) => n + row[c], 0));
  return Math.max(0, totals.indexOf(Math.max(...totals)));
}

/**
 * Who leaves the pile when. `column` sorts one column after another, every row of it at once, so a
 * long tally is the last to finish. `row` is for stacked rows that the pile itself lies over: it is
 * used up from the top, so each row has its place free. Either way what comes after the biggest
 * column goes last, after a breath in which it lies there alone.
 */
export function sortPlan(cells: number[][], by: "column" | "row", slots: PileSlot[]): SortPlan {
  const roll = dice(slots.length + 1);
  const rows = cells.map((_, r) => r);
  const columns = (cells[0] ?? []).map((_, c) => c);
  const biggest = biggestColumn(cells);

  type Lane = { cells: Array<[number, number]>; opens?: number; mixed: boolean };
  const down = (c: number): Lane => ({ cells: rows.map((r) => [r, c]), opens: by === "column" ? c : undefined, mixed: false });
  const lanes: Lane[] =
    by === "column"
      ? columns.map(down)
      : [
          ...rows.map((r): Lane => ({ cells: columns.slice(0, biggest + 1).map((c) => [r, c]), opens: r, mixed: true })),
          ...columns.slice(biggest + 1).map(down),
        ];
  const before = by === "column" ? biggest + 1 : rows.length;

  const queue = lanes.map((l) =>
    l.mixed ? l.cells.reduce((n, [r, c]) => n + cells[r][c], 0) : Math.max(0, ...l.cells.map(([r, c]) => cells[r][c])),
  );
  const rest = queue.slice(before).some((n) => n > 0);
  const span = 1 - HOLD - FLIGHT - (rest ? BREATH : 0);
  // Not in step with the count, so a lane of four is still seen beside one of a hundred.
  const share = (n: number) => (n > 0 ? Math.sqrt(n) + 1.5 : 0);
  const step = (l: number) => (by === "column" && l < biggest ? LAP : 1);
  const weight = queue.reduce((n, q, l) => n + share(q) * step(l), 0) || 1;

  // What goes last is scattered through the pile. By row, the others are used up from the top.
  const loose = shuffle(
    slots.map((_, i) => i),
    roll,
  );
  const last = lanes.slice(before).reduce((n, l) => n + l.cells.reduce((m, [r, c]) => m + cells[r][c], 0), 0);
  // They lie to the right, clear of the rows' names and of the column that fills before them.
  const middle = Math.max(0, ...slots.map((s) => s.x)) * 0.55;
  const lastSlots = [...loose].sort((a, b) => Number(slots[b].x > middle) - Number(slots[a].x > middle)).slice(0, last);
  const taken = new Set(lastSlots);
  loose.splice(0, loose.length, ...loose.filter((i) => !taken.has(i)));
  if (by === "row") {
    const key = new Map(loose.map((i) => [i, slots[i].line + roll() * 1.6]));
    loose.sort((a, b) => key.get(a)! - key.get(b)!);
  }

  const near = 0.35 * Math.max(0, ...slots.map((s) => s.x));
  const moves: SortMove[] = [];
  const opens: number[] = by === "column" ? columns.map(() => 0) : rows.map(() => 0);
  let start = HOLD;
  let thin = 1;
  lanes.forEach((lane, l) => {
    if (l === before && rest) {
      thin = start;
      start += BREATH;
    }
    const long = span * (share(queue[l]) / weight);
    if (lane.opens !== undefined) opens[lane.opens] = start + (queue[l] ? FLIGHT * 0.6 : 0);
    const from = l < before ? loose : lastSlots;
    if (lane.mixed) {
      const seats = shuffle(
        lane.cells.flatMap(([r, c]) => Array.from({ length: cells[r][c] }, () => [r, c] as const)),
        roll,
      );
      const taken = new Map<number, number>();
      seats.forEach(([row, column], i) => {
        const at = taken.get(column) ?? 0;
        taken.set(column, at + 1);
        moves.push({ row, column, at, slot: from.shift()!, leave: start + (long * i) / queue[l] });
      });
    } else {
      // Higher marks go to higher rows, so the flights run side by side and not through each other.
      const mine = from
        .splice(
          0,
          lane.cells.reduce((n, [r, c]) => n + cells[r][c], 0),
        )
        .sort((a, b) => slots[a].line - slots[b].line);
      for (const [row, column] of lane.cells) {
        // From the left, near enough: the pile starts over the biggest column, which has to be free first.
        const key = new Map(mine.splice(0, cells[row][column]).map((i) => [i, slots[i].x + roll() * near]));
        const its = [...key.keys()].sort((a, b) => key.get(a)! - key.get(b)!);
        its.forEach((slot, at) => moves.push({ row, column, at, slot, leave: start + (long * at) / queue[l] }));
      }
    }
    start += long * step(l);
  });
  return { moves, opens, thin };
}
