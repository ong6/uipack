import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import {
  SpokeDial,
  useSwapFade,
  type SpokeDialProps,
  type SpokeDialRing,
  type SpokeGroup,
} from "../src/play";
import {
  DIAL_CENTRE,
  DIAL_GOAL,
  DIAL_RIM,
  groupAt,
  layoutSpokes,
  planGroup,
  planStory,
  polar,
  shortestTurn,
} from "../src/play/spokes";
import { onServer } from "./on-server";

const rings: SpokeDialRing[] = [
  { id: "early", label: "Early", r: 280, count: 5, broken: true },
  { id: "middle", label: "Middle", r: 200, count: 60 },
  { id: "open", label: "Open", r: 120, count: 4, live: true },
];
const groups: SpokeGroup[] = [
  { id: "a", sector: "north", ring: "open", count: 1 },
  { id: "b", sector: "north", ring: "middle", count: 40 },
  { id: "c", sector: "south", ring: "middle", count: 20 },
  { id: "d", sector: "south", ring: "early", count: 5 },
  { id: "e", sector: "south", ring: "open", count: 3 },
];
const props = {
  groups,
  rings,
  sectors: [
    { id: "north", label: "North" },
    { id: "south", label: "South" },
  ],
  total: { label: "All", value: 69 },
  goal: { label: "Goal", value: 0 },
  home: 1,
  label: "Entries",
  describe: (i: number) => `entry ${groups[i].id}`,
  playLabel: "the count",
} satisfies Omit<SpokeDialProps, "value" | "onChange">;

describe("the spokes", () => {
  const layout = layoutSpokes(groups, rings);

  it("stand one per count inside three quarters of a circle, in order", () => {
    expect(layout.spokes).toHaveLength(69);
    const angles = layout.spokes.map((s) => s.angle);
    expect(angles).toEqual([...angles].sort((a, b) => b - a));
    expect(angles[0]).toBeLessThan(0);
    expect(angles.at(-1)).toBeGreaterThan(-270);
    expect(layout.sectors.map((s) => s.id)).toEqual(["north", "south"]);
  });

  it("are found under the pointer, and not in the open quarter, the centre or outside", () => {
    for (const s of [layout.spokes[0], layout.spokes[20], layout.spokes[68]]) {
      expect(groupAt(layout, ...polar(DIAL_RIM - 10, s.angle))).toBe(s.group);
    }
    expect(groupAt(layout, DIAL_CENTRE + 200, DIAL_CENTRE - 200)).toBe(-1);
    expect(groupAt(layout, DIAL_CENTRE - DIAL_GOAL / 2, DIAL_CENTRE)).toBe(-1);
    expect(groupAt(layout, 2, 2)).toBe(-1);
  });

  it("names a group that stops at a ring nobody drew", () => {
    expect(() => layoutSpokes([{ ...groups[0], ring: "gone" }], rings)).toThrow(/"a".*"gone"/);
  });

  it("turns the short way round", () => {
    expect(shortestTurn(-10, -40)).toBe(-30);
    expect(shortestTurn(-5, -265)).toBeCloseTo(100);
    expect(shortestTurn(-265, -5)).toBeCloseTo(-100);
  });
});

describe("the score", () => {
  const layout = layoutSpokes(groups, rings);
  const plan = planStory(layout, rings);
  const stop = (i: number) => plan.at[i] + plan.takes[i];
  const live = layout.spokes.flatMap((s, i) => (rings[s.ring].live ? [i] : []));
  const rest = layout.spokes.flatMap((s, i) => (rings[s.ring].live ? [] : [i]));

  it("lasts about four seconds, and every spoke has stopped before the centre answers", () => {
    expect(plan.duration).toBeGreaterThan(3700);
    expect(plan.duration).toBeLessThan(4600);
    for (const i of [...live, ...rest]) expect(stop(i)).toBeLessThanOrEqual(plan.answer + 1e-6);
    expect(Math.min(...plan.at)).toBe(0);
  });

  it("starts slowly and leaves the live ones for the end", () => {
    const gaps = rest.slice(1).map((i, k) => plan.at[i] - plan.at[rest[k]]);
    expect(gaps[0]).toBeGreaterThan(200);
    expect(gaps[0]).toBeGreaterThan(gaps[1]);
    expect(gaps[1]).toBeGreaterThan(gaps[2]);
    expect(Math.min(...live.map((i) => plan.at[i]))).toBeGreaterThan(Math.max(...rest.map(stop)));
  });

  it.each([1, 2, 3, 2000])("still works with %i spokes", (count) => {
    const some = layoutSpokes([{ id: "x", sector: "s", ring: "middle", count }], rings);
    const { at, takes, duration } = planStory(some, rings);
    expect([...at, ...takes].every((n) => Number.isFinite(n) && n >= 0)).toBe(true);
    expect(duration).toBeLessThan(6500);
  });

  it("runs one group alone, briefly", () => {
    const one = planGroup(layout, rings, 1);
    expect([...one.at].filter(Number.isFinite)).toHaveLength(40);
    expect(one.duration).toBeLessThan(1500);
  });
});

let frames: Map<number, FrameRequestCallback>;
let clock = 0;
let watchers: Array<{ cb: IntersectionObserverCallback; els: Set<Element> }>;
const run = (ms: number) =>
  act(() => {
    for (const end = clock + ms; clock < end;) {
      clock += 16;
      const due = [...frames.values()];
      frames.clear();
      for (const cb of due) cb(clock);
    }
  });
const see = (el: Element, ratio = 1) =>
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
              boundingClientRect: { top: 0 },
              rootBounds: null,
            } as never,
          ],
          {} as never,
        );
    vi.runAllTimers();
  });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  frames = new Map();
  watchers = [];
  let id = 0;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => (frames.set(++id, cb), id));
  vi.stubGlobal("cancelAnimationFrame", (n: number) => frames.delete(n));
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
      disconnect() {
        this.w.els.clear();
      }
    },
  );
  vi.stubGlobal("Path2D", class {});
  const nothing = () => {};
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement) {
    return new Proxy({ canvas: this } as never, { get: (t: Record<string, unknown>, k: string) => t[k] ?? nothing });
  } as never);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 720, height: 720 } as DOMRect);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  globalThis.__reduced = false;
});

function Host({ log = [] }: { log?: string[] }) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <SpokeDial
      {...props}
      value={value}
      onChange={(next, by) => {
        log.push(`${next} ${by}`);
        setValue(next);
      }}
    />
  );
}
const root = () => document.querySelector<HTMLElement>(".uipack-spoke-dial")!;
const written = () => [...document.querySelectorAll<HTMLElement>(".uipack-tick__run")].map((el) => el.dataset.value);
const button = () => screen.getByRole("button", { name: /the count$/ });

describe("SpokeDial", () => {
  it("is the finished picture on the server, with every count and no control to press", async () => {
    vi.useRealTimers();
    const html = await onServer(async (server) => {
      const { SpokeDial: Dial } = await import("../src/play");
      return server.renderToString(<Dial {...props} value={null} onChange={() => {}} />);
    });
    const box = document.createElement("div");
    box.innerHTML = html;
    expect([...box.querySelectorAll("dd")].map((d) => d.textContent)).toEqual(["69", "5", "60", "4", "0"]);
    expect(box.querySelectorAll("[data-group]")).toHaveLength(groups.length);
    expect(box.querySelector("[data-story], [data-value], .uipack-spoke-dial__pulses")).toBeNull();
    expect(box.querySelector("button")).toBeDisabled();
    expect(box.querySelector("input")).toBeDisabled();
  });

  it("clears, counts only what has stopped, keeps the goal at its value, and rests finished", () => {
    render(<Host />);
    see(root());
    // The spokes go back out before the first one leaves again.
    run(820);
    expect(root()).toHaveAttribute("data-story");
    expect(written()).toEqual(["1", "0", "0", "0"]);
    run(2300);
    const [left, ...stopped] = written().map(Number);
    expect(stopped.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(left);
    expect(stopped[1]).toBeGreaterThan(0);
    expect(stopped[2]).toBe(0);
    // The real numbers never leave the page.
    expect([...document.querySelectorAll(".uipack-tick__hold")].map((d) => d.textContent)).toEqual(["69", "5", "60", "4"]);
    expect(document.querySelector(".uipack-spoke-dial__centre")).toHaveTextContent("0");
    run(3500);
    expect(root()).not.toHaveAttribute("data-story");
    expect(written()).toEqual([undefined, undefined, undefined, undefined]);
    expect(document.querySelector<HTMLElement>(".uipack-spoke-dial__centre")!.style.opacity).toBe("");
  });

  it("ends the story when a group is picked, and does not start one afterwards", () => {
    render(<Host />);
    see(root());
    run(1500);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "3" } });
    expect(root()).not.toHaveAttribute("data-story");
    const line = document.querySelector<SVGElement>('[data-group="2"]')!;
    expect(line).toHaveAttribute("data-running");
    run(2000);
    expect(line).not.toHaveAttribute("data-running");
    see(root());
    run(1000);
    expect(root()).not.toHaveAttribute("data-story");
  });

  it("steps by slider and between sectors by keyboard, and lets go with Escape", () => {
    const log: string[] = [];
    render(<Host log={log} />);
    const slider = screen.getByRole("slider", { name: "Entries" });
    expect(slider).toHaveAttribute("aria-valuetext", "entry b");
    fireEvent.keyDown(slider, { key: "PageDown" });
    expect(slider).toHaveAttribute("aria-valuetext", "entry c");
    fireEvent.keyDown(slider, { key: "PageUp" });
    fireEvent.keyDown(slider, { key: "Escape" });
    expect(log).toEqual(["2 slider", "0 slider", "null slider"]);
    expect(slider).toHaveAttribute("aria-valuetext", "entry b");
  });

  it("sends one pulse down its live spokes after a run, and offers the story again", () => {
    const log: string[] = [];
    render(<Host log={log} />);
    const pulses = document.querySelector(".uipack-spoke-dial__pulses")!;
    expect(pulses.children).toHaveLength(4);
    expect(pulses).not.toHaveAttribute("data-on");
    see(root());
    run(7000);
    expect(pulses).toHaveAttribute("data-on");
    expect(button()).toHaveAccessibleName("Replay the count");
    fireEvent.change(screen.getByRole("slider"), { target: { value: "3" } });
    expect(pulses).not.toHaveAttribute("data-on");
    act(() => button().click());
    run(600);
    expect(log.at(-1)).toBe("null replay");
    expect(root()).toHaveAttribute("data-story");
    expect(button()).toHaveAccessibleName("Pause the count");
    act(() => button().click());
    const held = written();
    run(500);
    expect(written()).toEqual(held);
  });

  it("lets a mouse cross a running story, and ends it for one that stays and moves", () => {
    render(<Host />);
    see(root());
    run(1500);
    const at = (t: number, x: number) => {
      const move = new PointerEvent("pointermove", { bubbles: true, clientX: x, clientY: 0, pointerType: "mouse" });
      Object.defineProperty(move, "timeStamp", { value: t });
      act(() => void root().dispatchEvent(move));
    };
    at(1000, 0);
    at(1080, 500);
    expect(root()).toHaveAttribute("data-story");
    at(1400, 520);
    expect(root()).not.toHaveAttribute("data-story");
  });

  it("never moves under reduced motion", () => {
    globalThis.__reduced = true;
    render(<Host />);
    see(root());
    run(1000);
    expect(root()).not.toHaveAttribute("data-story");
    expect(document.querySelector(".uipack-spoke-dial__pulses")).toBeNull();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "3" } });
    expect(document.querySelector("[data-running]")).toBeNull();
    expect(frames.size).toBe(0);
  });

  it("stays finished where a canvas cannot be drawn on", () => {
    vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null);
    render(<Host />);
    see(root());
    run(1500);
    expect(root()).not.toHaveAttribute("data-story");
    expect(written()).toEqual([undefined, undefined, undefined, undefined]);
  });
});

describe("useSwapFade", () => {
  function Words({ text }: { text: string }) {
    const ref = useRef<HTMLParagraphElement>(null);
    useSwapFade(ref, text);
    return (
      <div>
        <p ref={ref}>{text}</p>
      </div>
    );
  }
  it("fades the old words over the new ones, out of reach of a screen reader, and cleans up", () => {
    const flights: Array<{ onfinish?: () => void; cancel: () => void }> = [];
    Element.prototype.animate = (() => {
      const flight = { cancel() {} };
      flights.push(flight);
      return flight;
    }) as never;
    const { container, rerender } = render(<Words text="one" />);
    expect(flights).toHaveLength(0);
    rerender(<Words text="two" />);
    const [now, old] = container.querySelectorAll("p");
    expect([now.textContent, old.textContent, old.getAttribute("aria-hidden")]).toEqual(["two", "one", "true"]);
    // A change during the fade shows at once.
    rerender(<Words text="three" />);
    expect(container.textContent).toBe("three");
    expect(flights).toHaveLength(2);
    rerender(<Words text="four" />);
    act(() => flights[3].onfinish?.());
    expect(container.textContent).toBe("four");
    delete (Element.prototype as { animate?: unknown }).animate;
  });
});
