import { useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { entranceOff } from "../entrance";
import { prefersReducedMotion, useHydrated, useIsoLayoutEffect, useLatest } from "../env";
import { beat, clamp01, easeInOut, mix, playTiming, SETTLE, TRAVEL } from "./clock";
import { PlayButton } from "./PlayButton";
import { biggestColumn, dice, FLIGHT, HOLD, LINE, markX, pile, sortPlan, TALL, type SortPlan } from "./tally-sort";
import { usePlayback } from "./usePlayback";

/** Marks to a line in a cell of the table, and in the full-width rows of the narrow layout. */
const CELL = 40;
const ROW = 70;

export interface TallyRow {
  id: string;
  label: string;
}

export interface TallyColumn extends TallyRow {
  /** One line on what ending up here means. Hidden on a phone, where the host says it elsewhere. */
  note?: string;
  /** The colour of its marks. Default `var(--ui-ink-2)`. */
  tone?: string;
  /** Draws its marks broken, so it never depends on the tone alone. */
  broken?: boolean;
  /** Its width in the table, in px. Columns without one share what is left. */
  width?: number;
}

/** What is chosen: a whole row, a whole column, one cell (both), or everything (neither). */
export interface TallyPick {
  row: string | null;
  column: string | null;
}

export interface TallyMatrixProps {
  rows: TallyRow[];
  columns: TallyColumn[];
  cells: Array<{ row: string; column: string; count: number }>;
  /** Says what the table is and what choosing a count does, for a screen reader. */
  caption: string;
  /** Heads the column of row names. */
  corner: ReactNode;
  /** The line over the table, beside Replay. */
  hint?: ReactNode;
  picked: TallyPick;
  /** `count` is the number that was chosen, for `useCarry`. Choosing the same again asks for everything. */
  onPick: (next: TallyPick, count: HTMLElement | null) => void;
  /** Read after the word on the button. Default `the sorting`. */
  storyLabel?: string;
  /** Plays the sorting by itself when first seen. Default true. */
  auto?: boolean;
  /** Names this telling: it does not start by itself again when the reader comes back to the page. */
  once?: string;
  /** Said over the unsorted pile, before the sorting starts: `180 reports, unsorted`. */
  pileLabel?: string;
  /** In ms, without the moment the finished marks take to come loose. Default 3900. */
  duration?: number;
}

type Run = { column: number; count: number };

/** One mark per item, in fives, so a cell can be read at a glance and counted if you want to. */
function Marks({
  runs,
  columns,
  perLine,
  row,
  column,
  off,
}: {
  runs: Run[];
  columns: TallyColumn[];
  perLine: number;
  row: number;
  column?: number;
  off: (column: number) => boolean;
}) {
  const total = runs.reduce((n, r) => n + r.count, 0);
  const width = markX(Math.min(total, perLine) - 1) + 2;
  const height = Math.ceil(total / perLine) * LINE - (LINE - TALL);
  let next = 0;
  return (
    <svg
      className="uipack-tally__marks"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      data-row={row}
      data-column={column}
      aria-hidden="true"
    >
      {runs.map((run) => {
        const { id, tone, broken } = columns[run.column];
        const fives = new Map<number, string>();
        for (const end = next + run.count; next < end; next++) {
          const x = markX(next % perLine) + 1;
          const five = Math.floor(next / 5);
          fives.set(
            five,
            `${fives.get(five) ?? ""}M${x} ${Math.floor(next / perLine) * LINE}${broken ? "v4m0 1.5v4m0 1.5v4" : `v${TALL}`}`,
          );
        }
        return (
          <g
            key={id}
            data-off={off(run.column) ? "" : undefined}
            style={tone ? ({ "--play-tone": tone } as CSSProperties) : undefined}
          >
            {[...fives].map(([five, d]) => (
              <path key={five} d={d} data-five={five} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** A count that can run without moving anything: the real number holds the width. See `Ticker`. */
const Count = ({ of, n }: { of: string; n: number }) => (
  <span className="uipack-tick uipack-tally__n" data-align="start" data-of={of}>
    <span className="uipack-tick__hold">{n}</span>
    <span className="uipack-tick__run" aria-hidden="true" />
  </span>
);

interface Mark {
  row: number;
  column: number;
  /** Its middle in its cell, and how much that drawing is scaled. */
  x: number;
  y: number;
  k: number;
  /** Its middle in the pile, and its lean there in radians. */
  px: number;
  py: number;
  tilt: number;
  /** When it leaves the pile, and how late it came loose. */
  leave: number;
  late: number;
  /** Its strength: 1, or less while something else is chosen. */
  dim: number;
}

/** Everything a run draws with, measured once when it starts. */
interface Stage {
  pen: CanvasRenderingContext2D;
  width: number;
  height: number;
  plan: SortPlan;
  wide: boolean;
  /** The key of each column, whose colour its marks take: read as they are drawn, so a change of theme shows at once. */
  keys: Element[];
  broken: boolean[];
  /** Length of a loose mark. */
  tall: number;
  marks: Mark[];
  counts: Array<{ el: HTMLElement; read: (landed: Landed) => number }>;
  parts: Array<{ el: HTMLElement; opens: number }>;
}
type Landed = { cell: number[][]; row: number[]; column: number[] };

const shown = (el: Element) => el.getClientRects().length > 0;

/**
 * A tally sheet: what was counted, by row and by column, one mark each, in fives. Its story is the
 * sorting: every mark lies in one loose pile, then goes to its cell while the counts run up. The
 * marks are one set of objects throughout, drawn on a canvas while they fly and handed over to the
 * table's own drawing when they have landed. Choosing a count lifts its marks and dims the others.
 */
export function TallyMatrix({
  rows,
  columns,
  cells,
  caption,
  corner,
  hint,
  picked,
  onPick,
  storyLabel = "the sorting",
  auto = true,
  pileLabel,
  duration = 3900,
  once,
}: TallyMatrixProps) {
  const figure = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pileNote = useRef<HTMLParagraphElement>(null);
  const stage = useRef<Stage | null>(null);
  const last = useRef(1);
  const lifting = useRef<Animation[]>([]);
  const chose = useRef(false);
  const [touched, setTouched] = useState(false);
  const ready = useHydrated();

  const counts = useMemo(() => {
    const grid = rows.map(() => columns.map(() => 0));
    const rowAt = new Map(rows.map((r, i) => [r.id, i]));
    const columnAt = new Map(columns.map((c, i) => [c.id, i]));
    for (const cell of cells) {
      const r = rowAt.get(cell.row);
      const c = columnAt.get(cell.column);
      if (r !== undefined && c !== undefined) grid[r][c] += cell.count;
    }
    return grid;
  }, [rows, columns, cells]);
  const rowTotal = (r: number) => counts[r].reduce((n, c) => n + c, 0);
  const columnTotal = (c: number) => counts.reduce((n, r) => n + r[c], 0);

  const filtered = picked.row !== null || picked.column !== null;
  const off = (r: number, c: number) =>
    (picked.row !== null && picked.row !== rows[r].id) || (picked.column !== null && picked.column !== columns[c].id);
  const latest = useLatest({ counts, columns, off });

  function setUp(): Stage | null {
    const root = figure.current;
    const sky = canvas.current;
    const pen = sky?.getContext("2d");
    const body = root?.querySelector("tbody");
    if (!root || !sky || !pen || !body) return null;
    const { counts, columns, off } = latest.current;
    const base = root.getBoundingClientRect();
    const drawings = [...root.querySelectorAll<SVGSVGElement>(".uipack-tally__marks")].filter(shown);
    const wide = drawings.some((d) => d.dataset.column !== undefined);

    // In the table the pile lies from the biggest column on, so what is sorted before it lands in the
    // clear. Where that leaves too little room it lies over every column, and in the narrow layout over every row.
    const box = body.getBoundingClientRect();
    const edges = wide
      ? [...body.querySelector("tr")!.querySelectorAll("td")].map((td) => td.getBoundingClientRect().left)
      : [box.left];
    const from = edges[wide ? biggestColumn(counts) : 0];
    const left = box.right - from < (box.right - edges[0]) / 2 ? edges[0] : from;
    const area = { x: left - base.left, y: box.top - base.top, w: box.right - left, h: box.height };
    if (pileNote.current) pileNote.current.style.transform = `translate(${area.x + area.w / 2}px, ${area.y + area.h / 2}px) translate(-50%, -50%)`;
    const { slots, tall } = pile(
      counts.flat().reduce((n, c) => n + c, 0),
      area.w,
      area.h,
    );
    const plan = sortPlan(counts, wide ? "column" : "row", slots);

    // The browser paints a drawing from a whole device pixel, so the canvas has to aim for one too, or
    // every mark would sharpen by half a pixel as the drawings take over.
    const dpr = window.devicePixelRatio || 1;
    const snap = (v: number) => Math.round(v * dpr) / dpr;
    const places = new Map(
      drawings.map((d) => {
        const at = d.getBoundingClientRect();
        return [
          `${d.dataset.row}/${wide ? d.dataset.column : ""}`,
          { x: snap(at.left) - snap(base.left), y: snap(at.top) - snap(base.top), k: at.width / Number(d.getAttribute("width")) },
        ];
      }),
    );
    sky.width = Math.round(base.width * dpr);
    sky.height = Math.round(base.height * dpr);
    sky.style.width = `${sky.width / dpr}px`;
    sky.style.height = `${sky.height / dpr}px`;
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);

    const roll = dice(1);
    return {
      pen,
      width: base.width,
      height: base.height,
      plan,
      wide,
      tall,
      keys: [...root.querySelectorAll(".uipack-tally__key")],
      broken: columns.map((c) => !!c.broken),
      marks: plan.moves.map((m) => {
        const place = places.get(`${m.row}/${wide ? m.column : ""}`) ?? { x: 0, y: 0, k: 1 };
        const at = m.at + (wide ? 0 : counts[m.row].slice(0, m.column).reduce((n, c) => n + c, 0));
        const perLine = wide ? CELL : ROW;
        const slot = slots[m.slot];
        return {
          column: m.column,
          row: m.row,
          x: place.x + (markX(at % perLine) + 1) * place.k,
          y: place.y + (Math.floor(at / perLine) * LINE + TALL / 2) * place.k,
          k: place.k,
          px: area.x + slot.x,
          py: area.y + slot.y,
          tilt: slot.tilt,
          leave: m.leave,
          late: roll(),
          dim: off(m.row, m.column) ? 0.25 : 1,
        };
      }),
      counts: [...root.querySelectorAll<HTMLElement>("[data-of]")].map((el) => {
        const [r, c] = el.dataset.of!.split("/");
        return {
          el: el.querySelector<HTMLElement>(".uipack-tick__run")!,
          read: (n) => (r && c ? n.cell[+r][+c] : r ? n.row[+r] : n.column[+c]),
        };
      }),
      parts: [...body.querySelectorAll<HTMLElement>(wide ? "td" : "th")].map((el) => ({
        el,
        opens: plan.opens[+el.dataset.at!],
      })),
    };
  }

  /** The table's own drawing takes over, in the same frame. */
  function clear() {
    const s = stage.current;
    stage.current = null;
    if (!s) return;
    s.pen.clearRect(0, 0, s.width, s.height);
    for (const { el } of s.counts) delete el.dataset.value;
    for (const { el } of s.parts) delete el.dataset.out;
    delete figure.current?.dataset.sorting;
    delete figure.current?.dataset.pile;
  }

  function draw(p: number) {
    // The clock runs backwards before a run: then every mark comes loose at once, in no order.
    const loosening = p < last.current;
    last.current = p;
    if (p >= 1) return clear();
    if (!stage.current) {
      stage.current = setUp();
      if (!stage.current) return;
      figure.current!.dataset.sorting = "";
    }
    const s = stage.current;
    const { pen, marks, plan } = s;
    figure.current?.toggleAttribute("data-pile", loosening ? p < 0.4 : p < HOLD);
    const landed: Landed = {
      cell: latest.current.counts.map((r) => r.map(() => 0)),
      row: latest.current.counts.map(() => 0),
      column: s.keys.map(() => 0),
    };
    // Loose marks step back while the others are counted, and come forward again when they are all that is left.
    const back = loosening ? 1 : mix(1, 0.6, beat(p, HOLD, HOLD + 0.1) - beat(p, plan.thin, plan.thin + 0.1));

    const strokes = new Map<string, { path: Path2D; column: number; alpha: number; k: number }>();
    for (const m of marks) {
      const t = loosening ? 1 - easeInOut(clamp01((1 - p - m.late * 0.4) / 0.6)) : easeInOut(beat(p, m.leave, m.leave + FLIGHT));
      if (t >= 1) {
        landed.cell[m.row][m.column] += 1;
        landed.row[m.row] += 1;
        landed.column[m.column] += 1;
      }
      const alpha = Math.round(mix(s.wide || m.leave > plan.thin ? back : 1, 1, t) * m.dim * 20) / 20;
      const key = `${m.column}/${alpha}/${m.k}`;
      let stroke = strokes.get(key);
      if (!stroke) strokes.set(key, (stroke = { path: new Path2D(), column: m.column, alpha, k: m.k }));
      const bow = 0.55 * t * (1 - t);
      const x = mix(m.px, m.x, t) + (m.y - m.py) * bow;
      const y = mix(m.py, m.y, t) - (m.x - m.px) * bow * 0.5;
      const half = mix(s.tall, TALL * m.k, t) / 2;
      const lean = m.tilt * (1 - t);
      const dx = Math.sin(lean) * half;
      const dy = Math.cos(lean) * half;
      if (s.broken[m.column]) {
        // 4 on, 1.5 off, three times over 15, as the table draws it.
        for (const [a, b] of BROKEN) {
          stroke.path.moveTo(x + dx * a, y + dy * a);
          stroke.path.lineTo(x + dx * b, y + dy * b);
        }
      } else {
        stroke.path.moveTo(x - dx, y - dy);
        stroke.path.lineTo(x + dx, y + dy);
      }
    }
    const tones = s.keys.map((key) => getComputedStyle(key).color);
    pen.clearRect(0, 0, s.width, s.height);
    for (const { path, column, alpha, k } of strokes.values()) {
      pen.lineWidth = 2 * k;
      pen.globalAlpha = alpha;
      pen.strokeStyle = tones[column];
      pen.stroke(path);
    }
    for (const { el, read } of s.counts) {
      const value = String(read(landed));
      if (el.dataset.value !== value) el.dataset.value = value;
    }
    for (const { el, opens } of s.parts) {
      const out = loosening || p < opens;
      if (out !== (el.dataset.out !== undefined)) {
        if (out) el.dataset.out = "";
        else delete el.dataset.out;
      }
    }
  }

  const playback = usePlayback(figure, { duration, draw, auto: auto && !touched, threshold: 0.85, delay: 350, rewind: 760, once });

  /** Any touch ends the story, and it does not start by itself after that. */
  function settle() {
    if (!touched) setTouched(true);
    if (playback.phase !== "rest") playback.land();
  }

  // A new width moves every cell: finish at once and let the table answer.
  useIsoLayoutEffect(() => {
    const el = figure.current;
    if (!el || playback.phase === "rest" || typeof ResizeObserver === "undefined") return;
    const width = el.clientWidth;
    const ro = new ResizeObserver(() => el.clientWidth !== width && playback.land());
    ro.observe(el);
    return () => ro.disconnect();
  }, [playback.phase, playback.land]);

  // The chosen marks lift one five after another. Only for a choice made here, not for one the page arrived with.
  useIsoLayoutEffect(() => {
    for (const flight of lifting.current) flight.cancel();
    lifting.current = [];
    const root = figure.current;
    if (!chose.current || !root) return;
    chose.current = false;
    if (
      (picked.row === null && picked.column === null) ||
      prefersReducedMotion() ||
      entranceOff() ||
      typeof root.animate !== "function"
    )
      return;
    for (const drawing of [...root.querySelectorAll(".uipack-tally__marks")].filter(shown)) {
      const fives = drawing.querySelectorAll<SVGPathElement>("g:not([data-off]) > path");
      fives.forEach((five, i) => {
        lifting.current.push(
          five.animate([{ transform: "none" }, { transform: "translateY(-5px)", offset: 0.35 }, { transform: "none" }], {
            duration: 480,
            delay: Math.min(24, 240 / fives.length) * i,
            easing: SETTLE,
          }),
        );
      });
    }
  }, [picked.row, picked.column]);

  function pick(row: string | null, column: string | null, button: HTMLElement) {
    chose.current = true;
    const same = row === picked.row && column === picked.column;
    onPick(same ? { row: null, column: null } : { row, column }, same ? null : button.querySelector<HTMLElement>(".uipack-tick"));
  }
  const is = (row: string | null, column: string | null) => filtered && picked.row === row && picked.column === column;

  return (
    <div className="uipack-tally">
      <div className="uipack-tally__top">
        <p>{hint}</p>
        <PlayButton playback={playback} label={storyLabel} />
      </div>
      <div
        ref={figure}
        className="uipack-tally__figure"
        onPointerDownCapture={(e) => e.pointerType === "mouse" && settle()}
        onClickCapture={settle}
        onFocusCapture={settle}
      >
        <table data-filtered={filtered ? "" : undefined}>
          <caption>{caption}</caption>
          <colgroup>
            <col className="uipack-tally__names" />
            {columns.map((c) => (
              <col key={c.id} style={c.width ? { width: c.width } : undefined} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className="uipack-tally__corner">
                {corner}
              </th>
              {columns.map((c, ci) => (
                <th key={c.id} scope="col">
                  <button
                    type="button"
                    disabled={!ready}
                    aria-label={`${c.label}: ${columnTotal(ci)}`}
                    aria-pressed={is(null, c.id)}
                    onClick={(e) => pick(null, c.id, e.currentTarget)}
                  >
                    <span className="uipack-tally__label">
                      <span
                        className="uipack-tally__key"
                        data-broken={c.broken ? "" : undefined}
                        style={c.tone ? ({ "--play-tone": c.tone } as CSSProperties) : undefined}
                        aria-hidden="true"
                      />
                      <b>{c.label}</b> <Count of={`/${ci}`} n={columnTotal(ci)} />
                    </span>
                    {c.note ? <small>{c.note}</small> : null}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={r.id}>
                <th scope="row" data-at={ri}>
                  <button
                    type="button"
                    disabled={!ready}
                    aria-label={`${r.label}: ${rowTotal(ri)}`}
                    aria-pressed={is(r.id, null)}
                    onClick={(e) => pick(r.id, null, e.currentTarget)}
                  >
                    <b>{r.label}</b> <Count of={`${ri}/`} n={rowTotal(ri)} />
                    <span className="uipack-tally__stack">
                      <Marks
                        row={ri}
                        perLine={ROW}
                        columns={columns}
                        off={(c) => off(ri, c)}
                        runs={counts[ri].flatMap((count, column) => (count > 0 ? [{ column, count }] : []))}
                      />
                    </span>
                  </button>
                </th>
                {columns.map((c, ci) => {
                  const n = counts[ri][ci];
                  return (
                    <td key={c.id} data-at={ci} data-off={off(ri, ci) ? "" : undefined}>
                      {n === 0 ? (
                        <span className="uipack-tally__none">0</span>
                      ) : (
                        <button
                          type="button"
                          disabled={!ready}
                          aria-pressed={is(r.id, c.id)}
                          aria-label={`${r.label}, ${c.label.toLowerCase()}: ${n}`}
                          onClick={(e) => pick(r.id, c.id, e.currentTarget)}
                        >
                          <Marks
                            row={ri}
                            column={ci}
                            perLine={CELL}
                            columns={columns}
                            off={(column) => off(ri, column)}
                            runs={[{ column: ci, count: n }]}
                          />
                          <Count of={`${ri}/${ci}`} n={n} />
                        </button>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <canvas ref={canvas} className="uipack-tally__sky" aria-hidden="true" />
        {pileLabel ? (
          <p ref={pileNote} className="uipack-tally__pile" aria-hidden="true">
            {pileLabel}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** The three strokes of a broken mark, as shares of its half length from the middle. */
const BROKEN = [
  [-1, -1 + 8 / TALL],
  [-1 + 11 / TALL, -1 + 19 / TALL],
  [-1 + 22 / TALL, -1 + 30 / TALL],
];

/**
 * Carries a number from where it was chosen to where it is used, so the eye goes with it. Call the
 * returned function with the chosen element, then change `key`: a copy of its text travels to `to`
 * and is gone when it gets there. A new choice, or a change of `key` without one, ends a flight.
 */
export function useCarry(to: RefObject<HTMLElement | null>, key: unknown): (from: HTMLElement | null) => void {
  const from = useRef<{ box: DOMRect; text: string; size: number } | null>(null);
  const token = useRef<HTMLElement | null>(null);

  useIsoLayoutEffect(() => {
    const start = from.current;
    from.current = null;
    token.current?.remove();
    token.current = null;
    const end = to.current;
    if (!start || !end || prefersReducedMotion() || entranceOff() || typeof end.animate !== "function") return;
    // It wears the type of the number it becomes, at the size of the one it leaves.
    const type = getComputedStyle(end);
    const size = parseFloat(type.fontSize) || start.size;
    const el = document.createElement("span");
    el.className = "uipack-carry";
    el.setAttribute("aria-hidden", "true");
    el.textContent = start.text;
    Object.assign(el.style, {
      fontFamily: type.fontFamily,
      fontWeight: type.fontWeight,
      fontSize: type.fontSize,
      letterSpacing: type.letterSpacing,
    });
    document.body.append(el);
    token.current = el;
    const box = end.getBoundingClientRect();
    const own = el.getBoundingClientRect();
    const at = (x: number, y: number, k: number) => `translate(${x - own.left}px, ${y - own.top - own.height / 2}px) scale(${k})`;
    const there = at(box.right - own.width, box.top + box.height / 2, 1);
    el.animate(
      [{ transform: at(start.box.left, start.box.top + start.box.height / 2, start.size / size) }, { transform: there }],
      {
        duration: playTiming.slow,
        easing: TRAVEL,
        fill: "forwards",
      },
    );
    // It lies on the number for a moment, then the number is all that is left.
    const fade = el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: playTiming.base,
      delay: playTiming.slow,
      fill: "forwards",
    });
    fade.onfinish = () => {
      el.remove();
      if (token.current === el) token.current = null;
    };
  }, [key, to]);
  useIsoLayoutEffect(() => () => token.current?.remove(), []);

  return (chosen) => {
    from.current = chosen && {
      box: chosen.getBoundingClientRect(),
      text: chosen.textContent ?? "",
      size: parseFloat(getComputedStyle(chosen).fontSize),
    };
  };
}
