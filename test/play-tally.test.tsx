import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { TallyMatrix, useCarry, type TallyMatrixProps, type TallyPick } from "../src/play";
import { biggestColumn, FLIGHT, markX, pile, sortPlan } from "../src/play/tally-sort";
import { onServer } from "./on-server";

const rows = [
  { id: "north", label: "North" },
  { id: "south", label: "South" },
];
const columns = [
  { id: "lost", label: "Lost", note: "Never came back.", broken: true },
  { id: "late", label: "Late", tone: "var(--ui-ink)" },
  { id: "kept", label: "Kept" },
];
const cells = [
  { row: "north", column: "lost", count: 3 },
  { row: "north", column: "late", count: 40 },
  { row: "north", column: "late", count: 12 },
  { row: "south", column: "late", count: 7 },
  { row: "south", column: "kept", count: 2 },
];
const grid = [
  [3, 52, 0],
  [0, 7, 2],
];
const none: TallyPick = { row: null, column: null };
const props: TallyMatrixProps = { rows, columns, cells, caption: "Parcels", corner: "Where", picked: none, onPick: () => {} };

let reduced = false;
let frames: Map<number, FrameRequestCallback>;
let clock = 0;
const run = (ms: number) =>
  act(() => {
    for (const end = clock + ms; clock < end;) {
      clock += 16;
      const due = [...frames.values()];
      frames.clear();
      for (const cb of due) cb(clock);
    }
  });

beforeEach(() => {
  reduced = false;
  frames = new Map();
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => (frames.set(++id, cb), id));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => frames.delete(n));
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduced && query.includes("reduce"),
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the sorting", () => {
  it.each(["column", "row"] as const)("by %s gives every mark one place, one slot and time to land", (by) => {
    const { slots } = pile(64, 600, 300);
    const { moves, thin } = sortPlan(grid, by, slots);
    expect(new Set(moves.map((m) => m.slot)).size).toBe(64);
    grid.forEach((line, r) =>
      line.forEach((n, c) => {
        const its = moves.filter((m) => m.row === r && m.column === c).sort((a, b) => a.at - b.at);
        expect(its.map((m) => m.at)).toEqual(Array.from({ length: n }, (_, i) => i));
        // A tally fills from its first mark to its last.
        expect(its.map((m) => m.leave)).toEqual(its.map((m) => m.leave).sort((a, b) => a - b));
      }),
    );
    expect(Math.max(...moves.map((m) => m.leave)) + FLIGHT).toBeLessThanOrEqual(1);
    // What comes after the biggest column is still loose when everything else has left.
    for (const m of moves) expect(m.column > 1 ? m.leave > thin : m.leave < thin).toBe(true);
  });

  it("copes with nothing to sort, and with nothing after the biggest column", () => {
    expect(sortPlan([[0, 0]], "column", []).moves).toEqual([]);
    expect(pile(0, 100, 100).slots).toEqual([]);
    const { moves } = sortPlan([[1, 9]], "column", pile(10, 100, 100).slots);
    expect(moves).toHaveLength(10);
    expect(Math.max(...moves.map((m) => m.leave)) + FLIGHT).toBeLessThanOrEqual(1);
    expect(biggestColumn(grid)).toBe(1);
  });

  it("spreads the pile over the whole box, with no line left short", () => {
    const { slots } = pile(392, 700, 380);
    const lines = new Map<number, number>();
    for (const { line, x, y } of slots) {
      lines.set(line, (lines.get(line) ?? 0) + 1);
      expect(x > 0 && x < 700 && y > 0 && y < 380).toBe(true);
    }
    expect(slots).toHaveLength(392);
    expect(Math.max(...lines.values()) - Math.min(...lines.values())).toBeLessThanOrEqual(1);
  });

  it("counts marks in fives", () => expect([0, 4, 5, 9, 10].map(markX)).toEqual([0, 16, 23, 39, 46]));
});

describe("TallyMatrix", () => {
  it("renders the finished sheet on a server, one mark per item", async () => {
    const complaint = vi.spyOn(console, "error");
    const html = await onServer(async ({ renderToStaticMarkup }) => {
      const { TallyMatrix: Fresh } = await import("../src/play");
      return renderToStaticMarkup(<Fresh {...props} />);
    });
    expect(complaint).not.toHaveBeenCalled();
    const page = document.createElement("div");
    page.innerHTML = html;
    const drawn = [...page.querySelectorAll("td path")].map((p) => p.getAttribute("d")).join("");
    // A broken mark is one move and two short ones, which are lower case.
    expect(drawn.match(/M/g)).toHaveLength(64);
    expect([...page.querySelectorAll("td")].map((td) => td.textContent)).toEqual(["3", "52", "0", "0", "7", "2"]);
    expect(page.querySelector("[data-sorting], [data-out], [data-value], [data-off]:not(.uipack-play-btn)")).toBeNull();
  });

  it("asks for a cell, a row or a column, and for everything when the same is chosen again", () => {
    const asked = vi.fn();
    const { rerender } = render(<TallyMatrix {...props} onPick={asked} />);
    fireEvent.click(screen.getByRole("button", { name: "North, late: 52" }));
    expect(asked).toHaveBeenLastCalledWith({ row: "north", column: "late" }, expect.any(HTMLElement));
    expect(asked.mock.lastCall![1].textContent).toBe("52");
    fireEvent.click(screen.getByRole("button", { name: "Late: 59" }));
    expect(asked).toHaveBeenLastCalledWith({ row: null, column: "late" }, expect.any(HTMLElement));
    rerender(<TallyMatrix {...props} onPick={asked} picked={{ row: "north", column: null }} />);
    const north = screen.getByRole("button", { name: "North: 55" });
    expect(north).toHaveAttribute("aria-pressed", "true");
    // The other row steps back, in the table and in the stack.
    expect(document.querySelectorAll('[data-row="1"] g:not([data-off])')).toHaveLength(0);
    expect(document.querySelectorAll('[data-row="0"] g[data-off]')).toHaveLength(0);
    fireEvent.click(north);
    expect(asked).toHaveBeenLastCalledWith(none, null);
  });

  /** jsdom has no canvas and no layout: enough of both to run the story. */
  function stage() {
    const pen = { setTransform: vi.fn(), clearRect: vi.fn(), stroke: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(pen as never);
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([{}] as never);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
      left: 0,
      right: 900,
      top: 0,
      width: 900,
      height: 300,
    } as never);
    vi.stubGlobal(
      "Path2D",
      class {
        moveTo() {}
        lineTo() {}
      },
    );
    return pen;
  }
  const total = () => document.querySelector<HTMLElement>('[data-of="/1"] .uipack-tick__run')!.dataset.value;

  it("counts up from an unsorted pile, and hands over the finished sheet", () => {
    const pen = stage();
    render(<TallyMatrix {...props} auto={false} />);
    const figure = document.querySelector<HTMLElement>(".uipack-tally__figure")!;
    fireEvent.click(screen.getByRole("button", { name: "Replay the sorting" }));
    run(800);
    expect(figure.dataset.sorting).toBe("");
    expect(total()).toBe("0");
    expect(screen.getByRole("button", { name: "Late: 59" })).toHaveTextContent("Late 59");
    run(2300);
    expect(Number(total())).toBeGreaterThan(0);
    expect(Number(total())).toBeLessThanOrEqual(59);
    expect(pen.stroke).toHaveBeenCalled();
    run(2000);
    expect(figure.dataset.sorting).toBeUndefined();
    expect(document.querySelector("[data-value], [data-out]")).toBeNull();
    expect(frames.size).toBe(0);
  });

  it("ends the story on a choice and on focus, and answers the choice", () => {
    stage();
    const asked = vi.fn();
    render(<TallyMatrix {...props} auto={false} onPick={asked} />);
    const replay = () => (fireEvent.click(screen.getByRole("button", { name: "Replay the sorting" })), run(1200));
    replay();
    expect(document.querySelector("[data-sorting]")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Kept: 2" }));
    expect(document.querySelector("[data-sorting]")).toBeNull();
    expect(asked).toHaveBeenCalledOnce();
    replay();
    act(() => screen.getByRole("button", { name: "Kept: 2" }).focus());
    expect(document.querySelector("[data-sorting]")).toBeNull();
  });

  it("keeps the finished sheet where there is no canvas, and offers no story under reduced motion", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { unmount } = render(<TallyMatrix {...props} auto={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Replay the sorting" }));
    run(2000);
    expect(document.querySelector("[data-sorting]")).toBeNull();
    unmount();
    reduced = true;
    render(<TallyMatrix {...props} />);
    expect(document.querySelector(".uipack-play-btn")).toBeDisabled();
  });
});

describe("useCarry", () => {
  function Host() {
    const [n, setN] = useState(0);
    const to = useRef<HTMLSpanElement>(null);
    const carry = useCarry(to, n);
    return (
      <>
        <button type="button" onClick={(e) => (carry(e.currentTarget), setN(n + 1))}>
          12
        </button>
        <button type="button" onClick={() => setN(0)}>
          Reset
        </button>
        <span ref={to} />
      </>
    );
  }
  const tokens = () => [...document.querySelectorAll(".uipack-carry")];

  it("carries one number at a time, and none under reduced motion", () => {
    Element.prototype.animate = (() => ({ cancel() {} })) as never;
    const { unmount } = render(<Host />);
    fireEvent.click(screen.getByText("12"));
    expect(tokens().map((t) => t.textContent)).toEqual(["12"]);
    expect(tokens()[0]).toHaveAttribute("aria-hidden", "true");
    const [first] = tokens();
    fireEvent.click(screen.getAllByText("12")[0]);
    expect(tokens()).toHaveLength(1);
    expect(tokens()[0]).not.toBe(first);
    fireEvent.click(screen.getByText("Reset"));
    expect(tokens()).toEqual([]);
    fireEvent.click(screen.getByText("12"));
    unmount();
    expect(tokens()).toEqual([]);
    reduced = true;
    render(<Host />);
    fireEvent.click(screen.getByText("12"));
    expect(tokens()).toEqual([]);
    delete (Element.prototype as { animate?: unknown }).animate;
  });
});
