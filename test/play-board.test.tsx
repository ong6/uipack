import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { GapBoard, Runway, useFlip, type GapRow } from "../src/play";
import { gapCovered } from "../src/play/GapBoard";
import { onServer } from "./on-server";

let reduced = false;
let frames: Map<number, FrameRequestCallback>;
let clock = 0;
let watchers: Array<{ cb: IntersectionObserverCallback; els: Set<Element> }>;

/** Runs `ms` of animation frames, 16ms apart. */
const run = (ms: number) =>
  act(() => {
    for (const end = clock + ms; clock < end;) {
      clock += 16;
      const due = [...frames.values()];
      frames.clear();
      for (const cb of due) cb(clock);
    }
  });
const see = (el: Element, ratio = 1, top = 100) =>
  act(() => {
    for (const w of watchers)
      if (w.els.has(el))
        w.cb(
          [
            {
              target: el,
              isIntersecting: ratio > 0,
              intersectionRatio: ratio,
              intersectionRect: { height: 0 },
              boundingClientRect: { top },
              rootBounds: null,
            } as never,
          ],
          {} as never,
        );
  });
/** Seen for the first time, the wait before it over, and the finished picture cleared. */
const start = (el: Element) => {
  see(el);
  act(() => void vi.runAllTimers());
  run(440);
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  reduced = false;
  frames = new Map();
  watchers = [];
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => (frames.set(++id, cb), id));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => frames.delete(n));
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduced && query.includes("reduce"),
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      w = { cb: (() => {}) as IntersectionObserverCallback, els: new Set<Element>() };
      constructor(cb: IntersectionObserverCallback) {
        this.w.cb = cb;
        watchers.push(this.w);
      }
      observe(el: Element) {
        this.w.els.add(el);
      }
      unobserve(el: Element) {
        this.w.els.delete(el);
      }
      disconnect() {
        this.w.els.clear();
      }
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const rows: GapRow[] = [
  { id: "a", name: "Ash", gap: 8, value: "12", href: "/a" },
  { id: "b", name: "Birch", gap: 2, value: "6", href: "/b" },
  { id: "c", name: "Cedar", gap: 1, value: "5", href: "/c" },
  { id: "d", name: "Elm", gap: null, value: "4" },
  { id: "e", name: "Fir", gap: -0.5, value: "3.5", href: "/e" },
  { id: "f", name: "Hazel", gap: -3, value: "1", href: "/f" },
];
const board = {
  rows,
  reference: "Elm",
  headings: { name: "Tree", gap: "vs Elm", value: "Height", basis: "From the first year" },
  format: (n: number) => n.toFixed(1),
};
/** How far each row that is still on its way has come, as a share of its own gap. */
const running = () =>
  [...document.querySelectorAll<HTMLElement>(".uipack-gaps__gap")].flatMap((el) => /scaleX\((.+)\)/.exec(el.style.transform)?.[1] ?? []).map(Number);

describe("GapBoard", () => {
  it("is complete in server HTML, without a warning", async () => {
    const warn = vi.spyOn(console, "error").mockImplementation(() => {});
    const html = await onServer(async ({ renderToString }) => {
      const { GapBoard: Board } = await import("../src/play");
      return renderToString(<Board {...board} />);
    });
    expect(html).not.toMatch(/data-value|transform:/);
    for (const text of ["Ash", "8.0", "-3.0", "From the first year"]) expect(html).toContain(text);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it("draws every gap from the line at zero, to scale", () => {
    const { container } = render(<GapBoard {...board} />);
    // The scale runs from -5 to 10, so zero is a third of the way along.
    const line = (at: number) => container.querySelectorAll<HTMLElement>(".uipack-gaps__gap")[at];
    expect(parseFloat(line(0).style.left)).toBeCloseTo(33.33, 1);
    expect(parseFloat(line(0).style.width)).toBeCloseTo((8 / 15) * 100, 1);
    expect(line(4).dataset.side).toBe("under");
    expect(parseFloat(line(4).style.left) + parseFloat(line(4).style.width)).toBeCloseTo(33.33, 1);
    expect(container.querySelector("[data-zero]")).toHaveTextContent("Elm");
  });

  it("sends every row off together, and the widest gap lands last", () => {
    const { container } = render(<GapBoard {...board} />);
    start(container.firstElementChild!);
    run(64);
    const gaps = rows.flatMap((r) => r.gap ?? []);
    expect(new Set(running().map((share, i) => (share * Math.abs(gaps[i])).toFixed(3))).size).toBe(1);
    // A number on its way would be one that never was, so there is none until the row has stopped.
    const number = () => container.querySelector<HTMLElement>(".uipack-gaps__num")!;
    expect(number().style.opacity).toBe("0");
    expect(number()).toHaveTextContent("8.0");
    run(680);
    expect(running().filter((share) => share < 1)).toHaveLength(1);
    expect(running()[0]).toBeGreaterThan(0.4);
    run(700);
    expect(running()).toEqual([]);
    expect(container.querySelector("[style*='transform: ']")).toBeNull();
  });

  it("opens each row's band before anything leaves the line, and says which side of it the row is", () => {
    const banded = rows.map((r) => (r.gap === null ? r : { ...r, range: r.id === "a" ? 6 : 12 }));
    const { container } = render(<GapBoard {...board} rows={banded} headings={{ ...board.headings, range: "Usual spread" }} />);
    const band = container.querySelector<HTMLElement>(".uipack-gaps__range")!;
    expect(parseFloat(band.style.left) + parseFloat(band.style.width) / 2).toBeCloseTo(50, 3);
    expect(container.querySelectorAll("li")[0]).toHaveTextContent("outside its usual spread");
    expect(container.querySelectorAll("li")[1]).toHaveTextContent("inside its usual spread");
    start(container.firstElementChild!);
    run(500);
    expect(band.style.transform).toMatch(/^scaleX\(0\.\d+\)$/);
    expect(new Set(running())).toEqual(new Set([0]));
    run(900);
    expect(band.style.transform).toBe("scaleX(1)");
    expect(running().some((share) => share > 0)).toBe(true);
    run(1400);
    expect(container.querySelector("[style*='transform: ']")).toBeNull();
  });

  it("answers the keyboard at once, and does not play after that", () => {
    const { container } = render(<GapBoard {...board} />);
    const root = container.firstElementChild!;
    start(root);
    run(64);
    expect(running()).not.toEqual([]);
    act(() => screen.getByRole("link", { name: /Birch/ }).focus());
    expect(running()).toEqual([]);
    expect(frames.size).toBe(0);
  });

  it("goes to paper finished, whatever the screen was doing", () => {
    const { container } = render(<GapBoard {...board} />);
    start(container.firstElementChild!);
    run(64);
    act(() => void window.dispatchEvent(new Event("beforeprint")));
    expect(running()).toEqual([]);
  });

  it("touched before its story starts, never starts it", () => {
    const { container } = render(<GapBoard {...board} />);
    const root = container.firstElementChild!;
    see(root);
    fireEvent.pointerDown(root);
    act(() => void vi.runAllTimers());
    run(200);
    expect(running()).toEqual([]);
  });

  it("folds only the rows between the two ends, never the reference", () => {
    const { container } = render(<GapBoard {...board} ends={1} more={(n) => `${n} more`} />);
    const folded = [...container.querySelectorAll("[data-middle] .uipack-gaps__name")].map((el) => el.textContent);
    expect(folded).toEqual(["Birch", "Cedar", "Fir"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "3 more" }));
    run(96);
    expect(running().filter((share) => share < 1)).toHaveLength(3);
    run(900);
    expect(running()).toEqual([]);
  });

  it("leaves the checkbox out when nothing is folded", () => {
    render(<GapBoard {...board} />);
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("never moves with reduced motion", () => {
    reduced = true;
    const { container } = render(<GapBoard {...board} ends={1} />);
    see(container.firstElementChild!);
    act(() => void vi.runAllTimers());
    fireEvent.click(screen.getByRole("checkbox"));
    run(200);
    expect(running()).toEqual([]);
  });

  it("crosses a gap at the pace of the front, and slows down only near the end of it", () => {
    expect(gapCovered(4, 2)).toBeCloseTo(0.5);
    expect(gapCovered(-4, 2)).toBeCloseTo(0.5);
    expect(gapCovered(4, 4)).toBeLessThan(1);
    expect(gapCovered(4, 5.2)).toBe(1);
    expect(gapCovered(0, 0)).toBe(1);
  });
});

describe("Runway", () => {
  const ticks = () => [...document.querySelectorAll(".uipack-runway__done > path")];
  const up = () => ticks().filter((t) => !t.hasAttribute("data-todo")).length;
  const row = () => document.querySelector(".uipack-runway__row")!;

  it("is complete in server HTML: one tick for every step", async () => {
    const html = await onServer(async ({ renderToString }) => {
      const { Runway: Row } = await import("../src/play");
      return renderToString(<Row done={3} total={8} unit="of 8 weeks" />);
    });
    document.body.innerHTML = html;
    expect(ticks()).toHaveLength(3);
    expect(document.querySelector(".uipack-runway__todo")!.getAttribute("d")!.match(/M/g)).toHaveLength(5);
    expect(document.querySelector(".uipack-runway__count")).toHaveTextContent("3 of 8 weeks");
    expect(html).not.toMatch(/data-todo|data-value/);
    document.body.innerHTML = "";
  });

  it("fills one step at a time, beside a count that stands still", () => {
    render(<Runway done={4} total={10} unit="of 10" />);
    start(row());
    const seen = new Set<number>();
    for (let i = 0; i < 90; i += 1) {
      seen.add(up());
      expect(document.querySelector(".uipack-runway__count")).toHaveTextContent("4 of 10");
      run(16);
    }
    expect([...seen]).toEqual([...seen].sort((a, b) => a - b));
    expect(Math.max(...seen)).toBe(4);
  });

  it("is full once more steps have happened than were planned", () => {
    render(<Runway done={12} total={10} />);
    expect(ticks()).toHaveLength(10);
    start(row());
    run(1400);
    expect(up()).toBe(10);
  });

  it("never moves with reduced motion", () => {
    reduced = true;
    render(<Runway done={4} total={10} unit="of 10" />);
    see(row());
    act(() => void vi.runAllTimers());
    run(400);
    expect(up()).toBe(4);
  });
});

describe("moving what the page already shows", () => {
  let flights: Array<{ el: Element; frames: Keyframe[]; delay?: number; onfinish?: () => void }>;
  beforeEach(() => {
    flights = [];
    Element.prototype.animate = function (this: Element, keys: Keyframe[], options: KeyframeAnimationOptions) {
      const flight = { el: this, frames: keys, delay: options.delay, playState: "running", cancel() {} };
      flights.push(flight);
      return flight as unknown as Animation;
    } as never;
  });
  afterEach(() => {
    delete (Element.prototype as { animate?: unknown }).animate;
    document.body.innerHTML = "";
  });

  it("useFlip staggers a sort and says which way each item is going", () => {
    function List() {
      const [ids, setIds] = useState(["a", "b", "c"]);
      const ref = useRef<HTMLUListElement>(null);
      useFlip(ref, ids, { stagger: 20 });
      return (
        <ul ref={ref} onClick={() => setIds(["c", "b", "a"])}>
          {ids.map((id) => (
            <li key={id} data-flip={id} id={id} />
          ))}
        </ul>
      );
    }
    const place = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const at = this.tagName === "LI" ? [...this.parentElement!.children].indexOf(this) * 20 : 0;
      return { left: 0, right: 10, top: at, bottom: at + 20 } as DOMRect;
    });
    const { container } = render(<List />);
    fireEvent.click(container.firstElementChild!);
    expect(flights.map((f) => [f.el.id, f.delay])).toEqual([
      ["c", 0],
      ["a", 40],
    ]);
    const way = (id: string) => document.getElementById(id)!.dataset.flying;
    expect([way("c"), way("b"), way("a")]).toEqual(["up", undefined, "down"]);
    flights[0].onfinish!();
    expect(way("c")).toBeUndefined();
    place.mockRestore();
  });
});
