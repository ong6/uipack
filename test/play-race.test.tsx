import { act, fireEvent, render, screen } from "@testing-library/react";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { RaceChart, RaceRuler, RaceStrip, RankTower, useRace, type Race } from "../src/play";
import { racePace } from "../src/play/RaceChart";

let reduced = false;
let frames: Map<number, FrameRequestCallback>;
let clock = 0;
const run = (ms: number) =>
  act(() => {
    for (const end = clock + ms; clock < end; ) {
      clock += 16;
      const due = [...frames.values()];
      frames.clear();
      for (const cb of due) cb(clock);
    }
  });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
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
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }) as DOMRect;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete (Element.prototype as { setPointerCapture?: unknown }).setPointerCapture;
});

const LAST = 10;
// North leads early, south overtakes for good between steps 5 and 6. East is level.
const values = {
  north: [0, 1, 2, 3, 4, 4, 3, 2, 1, 1, 1],
  south: [0, -1, -2, -1, 1, 3, 5, 6, 7, 8, 9],
  east: Array.from({ length: LAST + 1 }, () => 0),
};
const lines = [
  { id: "north", name: "North" },
  { id: "south", name: "South", end: 9 },
  { id: "east", name: "East", base: true },
];
const measures = {
  points: { values, domain: [-10, 10] as const, grid: [{ at: 0, text: "level", base: true }, { at: 10, text: "+10" }], format: (v: number) => v.toFixed(1) },
  double: {
    values: { ...values, north: values.north.map((v) => v * 2), south: values.south.map((v) => v * 2) },
    domain: [-20, 20] as const,
    grid: [{ at: 20, text: "+20" }],
    format: (v: number) => `${v.toFixed(1)}x`,
  },
};
const marks = [4];
const ranked = (at: number) => (Object.keys(values) as Array<keyof typeof values>).sort((a, b) => values[b][at] - values[a][at]);

let race: Race;
let steps: string[];
function Figure({ start = LAST, auto = false, from, lift }: { start?: number; auto?: boolean; from?: number; lift?: string[] }) {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(start);
  const [follow, setFollow] = useState("south");
  const [measure, setMeasure] = useState<keyof typeof measures>("points");
  const onStep = useCallback((next: number, by: string) => {
    steps.push(`${by} ${next}`);
    setStep(next);
  }, []);
  const now = useRace(ref, { last: LAST, step, onStep, marks, auto, from, duration: 2000 });
  useLayoutEffect(() => {
    race = now;
  });
  const band = useMemo(() => ({ mid: values.east, half: (at: number) => 2 * Math.sqrt(at), end: 9 }), []);
  const pick = (id: string) => {
    now.stop();
    setFollow(id);
  };
  return (
    <section ref={ref} data-testid="figure">
      <button type="button" onClick={() => setStep(3)}>
        Third
      </button>
      <button type="button" onClick={() => setMeasure("double")}>
        Double
      </button>
      <output>{step}</output>
      <p data-testid="words">
        step {now.beat}
      </p>
      <RaceRuler race={now} label="Day" stepName={(at) => `day ${at}`} labels={[{ at: 1, text: "day 1" }]} marks={[{ at: 4, text: "Turn" }]} />
      <RaceChart race={now} lines={lines} measures={measures} measure={measure} follow={follow} band={band} lift={lift} stepName={(at) => `day ${at}`}>
        <RaceStrip race={now} values={values.north} domain={[-5, 5]}>
          <span>North alone</span>
        </RaceStrip>
      </RaceChart>
      <RankTower
        race={now}
        label="Ranking"
        head={<span role="columnheader">Name</span>}
        rows={lines.map((l) => ({ id: l.id, base: l.base, action: l.base ? undefined : `Follow ${l.name}`, cells: <span role="cell">{l.name}</span> }))}
        order={ranked(now.ranked || LAST)}
        follow={follow}
        onFollow={pick}
        rail={{ width: 60, plot: 200, row: 30 }}
      />
    </section>
  );
}
beforeEach(() => {
  steps = [];
});

const one = (name: string) => document.querySelector<HTMLElement>(`[data-race="${name}"]`)!;
/** Where the playhead is, in steps. */
const at = () => (Number(/translateX\((.+)cqw\)/.exec(one("playhead").style.transform)![1]) / 100) * LAST;
const place = (id: string) => Number(/calc\((.+) \*/.exec(document.querySelector<HTMLElement>(`[data-rank="${id}"]`)!.style.transform)![1]);
const inDocument = () => [...document.querySelectorAll<HTMLElement>("[data-rank]")].map((el) => el.dataset.rank);

describe("racePace", () => {
  const marks = [8, 18, 22, 25, 41];
  it("covers the whole way, never goes back, and undoes itself", () => {
    const pace = racePace(47, marks);
    expect([pace.at(0), pace.at(1), pace.p(47)]).toEqual([0, 47, 1]);
    const spots = Array.from({ length: 401 }, (_, i) => pace.at(i / 400));
    expect(spots.every((x, i) => !i || x >= spots[i - 1])).toBe(true);
    for (const x of [0.4, 7, 20.5, 46.9]) expect(pace.at(pace.p(x))).toBeCloseTo(x, 3);
  });

  it("rests at every mark and at the end, long enough to be read, and longer at a mark", () => {
    for (const [span, least] of [[12_000, 300], [6_000, 200]]) {
      const pace = racePace(47, marks, span);
      expect(pace.stops).toEqual(expect.arrayContaining([0, ...marks, 47]));
      const still = (stop: number) => Array.from({ length: span / 10 }, (_, i) => pace.at((i * 10) / span)).filter((x) => x === stop).length * 10;
      const rests = pace.stops.slice(1).map((stop) => ({ stop, ms: still(stop) }));
      expect(rests.filter(({ ms }) => ms < least)).toEqual([]);
      const plain = rests.filter(({ stop }) => !marks.includes(stop) && stop !== 47).map(({ ms }) => ms);
      expect(Math.min(...rests.filter(({ stop }) => marks.includes(stop)).map(({ ms }) => ms))).toBeGreaterThan(Math.max(0, ...plain));
    }
  });

  it("names the stop it reached last until it arrives at the next", () => {
    const pace = racePace(47, marks);
    for (let i = 0; i <= 400; i += 1) {
      const [at, beat] = [pace.at(i / 400), pace.beat(i / 400)];
      expect(pace.stops).toContain(beat);
      expect(beat).toBeLessThanOrEqual(at);
      if (pace.stops.includes(at)) continue;
      expect(beat).toBe(Math.max(...pace.stops.filter((stop) => stop < at)));
    }
  });
});

describe("the figure", () => {
  it("is finished on the server, with every rail starting at its line's head", () => {
    const error = vi.spyOn(console, "error");
    const html = renderToString(<Figure />);
    const page = new DOMParser().parseFromString(html, "text/html");
    expect(error).not.toHaveBeenCalled();
    expect(page.querySelector<HTMLElement>('[data-race="glass"]')!.style.transform).toBe("translateX(0.000cqw)");
    for (const [i, id] of ranked(LAST).entries()) {
      expect(page.querySelector(`[data-race="line"][data-id="${id}"]`)!.getAttribute("d")).toMatch(/^M0\.0 500\.0L/);
      const head = (1 - (values[id][LAST] + 10) / 20) * 200;
      expect(page.querySelector(`[data-rail="${id}"]`)!.getAttribute("d")).toMatch(new RegExp(`^M0 ${head.toFixed(1)}H8.* ${(i * 30 + 15).toFixed(1)}H60$`));
    }
    expect(page.querySelector('[data-race="head"][data-id="south"]')!.hasAttribute("data-held")).toBe(true);
    // Drawn as far as its own last value and no further.
    expect(page.querySelector('[data-race="line"][data-id="south"]')!.getAttribute("d")!.split("L")).toHaveLength(10);
  });

  it("plays between the steps, says only completed ones, and rests on the last", () => {
    render(<Figure />);
    act(() => race.play());
    const spots: number[] = [];
    for (let i = 0; i < 200 && race.phase === "playing"; i += 1) {
      run(16);
      spots.push(at());
      if (!race.stage.clearing) expect(Number(screen.getByRole("status").textContent)).toBeLessThanOrEqual(race.stage.at + 1e-6);
    }
    // Back with the playhead first, then on from the start, one at a time.
    const start = steps.indexOf("play 0");
    expect(steps.slice(0, start)).toEqual([...steps.slice(0, start)].sort().reverse());
    expect(steps.slice(start)).toEqual(Array.from({ length: LAST + 1 }, (_, i) => `play ${i}`));
    expect(spots.filter((x) => Math.abs(x - Math.round(x)) > 0.05).length).toBeGreaterThan(30);
    expect(at()).toBe(LAST);
    expect(race.phase).toBe("rest");
    run(600);
    expect(ranked(LAST).map(place)).toEqual([0, 1, 2]);
    expect(frames.size).toBe(0);
  });

  it("keeps the ranking, its order and its words alike, on the last stop until the lines arrive", () => {
    render(<Figure />);
    act(() => race.play());
    let rests = 0;
    let behind = 0;
    for (let i = 0; i < 700 && race.phase === "playing"; i += 1) {
      run(16);
      const { at, clearing } = race.stage;
      expect(screen.getByTestId("words")).toHaveTextContent(`step ${race.beat}`);
      if (clearing) {
        expect(race.beat).toBe(LAST);
        continue;
      }
      expect(race.beat).toBeLessThanOrEqual(at);
      // The words first, then the ranking, and it never runs ahead of them.
      expect(race.ranked).toBeLessThanOrEqual(race.beat);
      if (race.ranked < race.beat) behind += 1;
      if (at === race.step && at === race.beat) rests += 1;
      const heads = [...document.querySelectorAll<HTMLElement>(".uipack-tower__place > span")];
      expect(heads.every((el) => (race.ranked === 0) === (el.textContent === ""))).toBe(true);
    }
    expect(rests).toBeGreaterThan(30);
    expect(behind).toBeGreaterThan(5);
  });

  it("names a line lifted alone during a run, and only then", () => {
    render(<Figure lift={["north"]} />);
    const name = () => document.querySelector('[data-race="flag-lift"]');
    expect(name()).toBeNull();
    act(() => race.play());
    run(400);
    expect(name()).toHaveTextContent("North");
    act(() => race.toggle());
    expect(race.phase).not.toBe("playing");
    expect(name()).toBeNull();
  });

  it("shows a reader who is back only what is new, and the whole run when asked", () => {
    let near: IntersectionObserverCallback[] = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: IntersectionObserverCallback) {
          near.push(cb);
        }
        observe() {}
        disconnect() {}
      },
    );
    const lowest = () => Math.min(...steps.map((s) => Number(s.split(" ")[1])));
    render(<Figure auto from={8} />);
    const seen = () => act(() => near.forEach((cb) => cb([{ isIntersecting: true, intersectionRatio: 1, boundingClientRect: {}, intersectionRect: {} } as never], {} as never)));
    seen();
    seen();
    act(() => void vi.advanceTimersByTime(500));
    expect(race.phase).toBe("playing");
    run(4000);
    expect([race.phase, lowest(), at()]).toEqual(["rest", 8, LAST]);
    act(() => race.play());
    run(600);
    expect(lowest()).toBe(0);
    near = [];
  });

  it("lifts the flag of a mark it reaches, then lowers it", () => {
    render(<Figure start={2} />);
    const flag = document.querySelector(".uipack-ruler__marks > b")!;
    act(() => race.play());
    while (race.stage.at < 4) run(16);
    run(32);
    expect(flag.hasAttribute("data-up")).toBe(true);
    act(() => race.stop());
    expect(flag.hasAttribute("data-up")).toBe(false);
  });

  it("stops on the last completed step at a touch, and plays on from there", () => {
    render(<Figure start={2} />);
    act(() => race.play());
    while (race.stage.at < 5.5) run(16);
    fireEvent.click(screen.getByRole("button", { name: "Follow North" }));
    expect(race.phase).toBe("paused");
    run(700);
    expect(at()).toBe(5);
    expect(screen.getByRole("status")).toHaveTextContent("5");
    act(() => race.play());
    run(48);
    expect(race.stage.at).toBeGreaterThan(5);
  });

  it("travels to a step the host sets, and bends the lines to a new measure", () => {
    render(<Figure />);
    run(16);
    fireEvent.click(screen.getByRole("button", { name: "Third" }));
    run(160);
    expect(at()).toBeGreaterThan(3);
    expect(at()).toBeLessThan(LAST);
    run(600);
    expect(at()).toBe(3);
    const d = () => document.querySelector('[data-race="grid"][data-at="10"]')!.getAttribute("style")!;
    const before = d();
    fireEvent.click(screen.getByRole("button", { name: "Double" }));
    run(380);
    const between = d();
    run(500);
    // +10 slides from the top of the old scale to three quarters up the new one.
    expect([before, d()]).toEqual([expect.stringContaining("0.000cqh"), expect.stringContaining("25.000cqh")]);
    expect([before, d()]).not.toContain(between);
    expect(steps).toEqual([]);
  });

  it("stays under the finger, says the last completed step, and settles on it", () => {
    render(<Figure />);
    run(16);
    const ruler = document.querySelector(".uipack-ruler")!;
    const drag = (type: "pointerDown" | "pointerMove" | "pointerUp", x: number, y = 0) =>
      fireEvent(ruler, new MouseEvent(type.toLowerCase(), { bubbles: true, clientX: x, clientY: y, button: 0 }));
    drag("pointerDown", 90);
    // A finger that is scrolling the page changes nothing.
    drag("pointerMove", 88, 30);
    expect(at()).toBe(LAST);
    for (const x of [80, 75, 65, 45]) {
      drag("pointerMove", x);
      expect(Math.abs(at() - x / 10)).toBeLessThan(0.19);
    }
    expect(race.dragging).toBe(true);
    expect(screen.getByRole("status")).toHaveTextContent("4");
    drag("pointerUp", 45);
    run(300);
    expect(at()).toBe(4);
    expect(steps[steps.length - 1]).toBe("hand 4");
  });

  it("keeps the keyboard where it is through a reorder, and re-reads once it leaves", () => {
    render(<Figure />);
    run(16);
    expect(inDocument()).toEqual(["south", "north", "east"]);
    const south = screen.getByRole("button", { name: "Follow South" });
    south.focus();
    fireEvent.click(screen.getByRole("button", { name: "Third" }));
    run(1200);
    act(() => void vi.advanceTimersByTime(1000));
    expect(["north", "east", "south"].map(place)).toEqual([0, 1, 2]);
    expect(south).toHaveFocus();
    expect(inDocument()).toEqual(["south", "north", "east"]);
    fireEvent.keyDown(south, { key: "ArrowUp" });
    expect(screen.getByRole("button", { name: "Follow North" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Follow North" })).toHaveAttribute("aria-pressed", "true");
    act(() => (document.activeElement as HTMLElement).blur());
    act(() => void vi.advanceTimersByTime(1000));
    expect(inDocument()).toEqual(["north", "east", "south"]);
  });

  it("goes one whole step at a time where motion is reduced", () => {
    reduced = true;
    render(<Figure />);
    act(() => race.play());
    expect(race.canPlay).toBe(false);
    expect([at(), race.phase]).toEqual([1, "playing"]);
    act(() => void vi.advanceTimersByTime(850));
    expect([at(), place("north")]).toEqual([3, 0]);
    act(() => void vi.advanceTimersByTime(5000));
    expect([at(), race.phase]).toEqual([LAST, "rest"]);
    expect(frames.size).toBeLessThanOrEqual(1);
  });
});
