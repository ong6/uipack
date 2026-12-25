import { act, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import { PlayButton, type PlaybackOptions, playTiming, Ticker, useFlip, usePlayback } from "../src/play";

let reduced = false;
let frames: Map<number, FrameRequestCallback>;
let clock = 0;
let watchers: Array<{ cb: IntersectionObserverCallback; els: Set<Element> }>;

/** Runs `ms` of animation frames, 16ms apart. */
const run = (ms: number) =>
  act(() => {
    for (const end = clock + ms; clock < end; ) {
      clock += 16;
      const due = [...frames.values()];
      frames.clear();
      for (const cb of due) cb(clock);
    }
  });
const see = (el: Element, ratio: number, top = 0) =>
  act(() => {
    for (const w of watchers)
      if (w.els.has(el))
        w.cb(
          [{ target: el, isIntersecting: ratio > 0, intersectionRatio: ratio, intersectionRect: { height: ratio * 400 }, boundingClientRect: { top, height: 400 }, rootBounds: null } as never],
          {} as never,
        );
  });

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
  delete document.documentElement.dataset.uipackEntrance;
});

function Story({ log, ...options }: { log: number[] } & Partial<PlaybackOptions>) {
  const ref = useRef<HTMLDivElement>(null);
  const playback = usePlayback(ref, { duration: 1000, delay: 0, rewind: 100, draw: (p) => log.push(p), ...options });
  return (
    <div ref={ref} data-testid="fig" data-phase={playback.phase}>
      <PlayButton playback={playback} label="the story" />
    </div>
  );
}

describe("usePlayback", () => {
  it("rests finished, clears, plays once when seen, and rests again", () => {
    const log: number[] = [];
    render(<Story log={log} />);
    const fig = screen.getByTestId("fig");
    expect(log).toEqual([]);
    expect(screen.getByRole("button", { name: "Replay the story" })).toBeEnabled();
    see(fig, 0.1);
    act(() => void vi.runAllTimers());
    expect(fig.dataset.phase).toBe("rest");
    see(fig, 0.5);
    act(() => void vi.runAllTimers());
    expect(fig.dataset.phase).toBe("playing");
    run(96);
    expect(log.at(-1)).toBeLessThan(0.2);
    run(600);
    expect(log.at(-1)).toBeGreaterThan(0.4);
    run(600);
    expect(log.at(-1)).toBe(1);
    expect(fig.dataset.phase).toBe("rest");
    const { length } = log;
    see(fig, 0.6);
    act(() => void vi.runAllTimers());
    run(200);
    expect(log).toHaveLength(length);
    expect(frames.size).toBe(0);
  });

  it("is cleared while it is still below the screen, and never left waiting half on it", () => {
    const log: number[] = [];
    render(<Story log={log} />);
    const fig = screen.getByTestId("fig");
    const near = watchers[watchers.length - 1];
    const soon = (isIntersecting: boolean) => act(() => near.cb([{ isIntersecting } as never], {} as never));
    fig.getBoundingClientRect = () => ({ top: 2000 }) as DOMRect;
    // Nobody has scrolled: this may be a picture of the page being taken, so it stays finished.
    soon(true);
    expect(log).toEqual([]);
    vi.stubGlobal("scrollY", 20);
    act(() => void window.dispatchEvent(new Event("scroll")));
    expect(log.at(-1)).toBe(0);
    expect(fig.dataset.phase).toBe("rest");
    // Gone again without being seen: finished, as the page was sent.
    soon(false);
    expect(log.at(-1)).toBe(1);
    soon(true);
    // A strip of it is not being watched yet, so its opening is not spent there. Nobody is left looking at an
    // empty one either: the finished picture comes back.
    see(fig, 0.05);
    act(() => void vi.runAllTimers());
    run(600);
    expect([log.at(-1), fig.dataset.phase]).toEqual([1, "rest"]);
    act(() => void window.dispatchEvent(new Event("scroll")));
    run(600);
    expect(log.at(-1)).toBe(1);
    // With enough of it on screen it winds back and plays.
    see(fig, 0.5);
    act(() => void vi.runAllTimers());
    expect(fig.dataset.phase).toBe("playing");
    run(600);
    expect(log.at(-1)).toBeLessThan(0.5);
    run(1400);
    expect(log.at(-1)).toBe(1);
  });

  it("clears what was partly on screen with the first scroll, not once it is being read", () => {
    const log: number[] = [];
    render(<Story log={log} threshold={0.8} />);
    const fig = screen.getByTestId("fig");
    const near = watchers[watchers.length - 1];
    fig.getBoundingClientRect = () => ({ top: 500, height: 600 }) as DOMRect;
    act(() => near.cb([{ isIntersecting: true } as never], {} as never));
    see(fig, 0.5);
    act(() => void vi.runAllTimers());
    // Nobody has scrolled yet: the finished picture stays.
    expect(log).toEqual([]);
    vi.stubGlobal("scrollY", 20);
    act(() => void window.dispatchEvent(new Event("scroll")));
    run(200);
    expect(log.at(-1)).toBe(0);
    // It is not left there cleared.
    act(() => void vi.runAllTimers());
    expect(fig.dataset.phase).toBe("playing");
    run(1400);
    expect([log.at(-1), fig.dataset.phase]).toEqual([1, "rest"]);
  });

  it("remembers a story by its edition across visits, and tells it again once that changes", () => {
    const visit = (once: string) => {
      const log: number[] = [];
      const { unmount } = render(<Story log={log} once={once} />);
      see(screen.getByTestId("fig"), 1);
      act(() => void vi.runAllTimers());
      run(1400);
      unmount();
      return log.length > 0;
    };
    expect(visit("counted@4 May")).toBe(true);
    sessionStorage.clear();
    expect(visit("counted@4 May")).toBe(false);
    expect(visit("counted@5 May")).toBe(true);
    expect(localStorage.getItem("uipack-told:counted")).toBe("5 May");
  });

  it("tells one long story at a time: when another starts, the first is soon over", () => {
    const first: number[] = [];
    const second: number[] = [];
    render(
      <>
        <Story log={first} duration={6000} />
        <Story log={second} duration={6000} />
      </>,
    );
    const [a, b] = screen.getAllByTestId("fig");
    act(() => a.querySelector("button")!.click());
    run(1200);
    expect(first.at(-1)).toBeLessThan(0.4);
    act(() => b.querySelector("button")!.click());
    run(800);
    expect([first.at(-1), a.dataset.phase]).toEqual([1, "rest"]);
    expect(second.at(-1)).toBeLessThan(0.4);
    expect(b.dataset.phase).toBe("playing");
    act(() => b.querySelector("button")!.click());
  });

  it("tells a named story once in a tab, however often the page is loaded", () => {
    sessionStorage.clear();
    const log: number[] = [];
    const visit = (once?: string) => {
      log.length = 0;
      const { unmount } = render(<Story log={log} once={once} />);
      see(screen.getByTestId("fig"), 0.5);
      act(() => void vi.runAllTimers());
      run(1400);
      unmount();
      return log.length;
    };
    expect(visit("intro")).toBeGreaterThan(0);
    expect(visit("intro")).toBe(0);
    expect(visit("another")).toBeGreaterThan(0);
    expect(visit()).toBeGreaterThan(0);
    expect(sessionStorage).toHaveLength(2);
  });

  it("clears back only as far as a run starts", () => {
    const log: number[] = [];
    render(<Story log={log} from={() => 0.6} />);
    act(() => screen.getByRole("button").click());
    run(1400);
    expect(Math.min(...log)).toBe(0.6);
    expect(log.at(-1)).toBe(1);
  });

  it("waits for most of a figure that fits the screen, and for a full screen of one that does not", () => {
    const seen = (tall: number, shown: number) => {
      const log: number[] = [];
      const { unmount } = render(<Story log={log} threshold={0.8} />);
      const el = screen.getByTestId("fig");
      act(() => {
        for (const w of watchers)
          if (w.els.has(el))
            w.cb(
              [{ isIntersecting: true, intersectionRatio: shown / tall, intersectionRect: { height: shown }, boundingClientRect: { height: tall }, rootBounds: { height: 800 } } as never],
              {} as never,
            );
      });
      act(() => void vi.runAllTimers());
      const { phase } = el.dataset;
      unmount();
      return phase;
    };
    expect(seen(700, 540)).toBe("rest");
    expect(seen(700, 580)).toBe("playing");
    expect(seen(1600, 400)).toBe("rest");
    expect(seen(1600, 500)).toBe("playing");
  });

  it("pauses, carries on from there, and lands when it is scrolled away", () => {
    const log: number[] = [];
    render(<Story log={log} />);
    const fig = screen.getByTestId("fig");
    act(() => screen.getByRole("button").click());
    run(500);
    act(() => screen.getByRole("button", { name: "Pause the story" }).click());
    const held = log.at(-1)!;
    run(300);
    expect(log.at(-1)).toBe(held);
    act(() => screen.getByRole("button", { name: "Play the story" }).click());
    run(100);
    expect(log.at(-1)).toBeGreaterThan(held);
    see(fig, 0);
    expect(log.at(-1)).toBe(1);
    expect(fig.dataset.phase).toBe("rest");
  });

  it("lands for the printer, running or paused", () => {
    const log: number[] = [];
    render(<Story log={log} />);
    const print = () => act(() => void window.dispatchEvent(new Event("beforeprint")));
    print();
    expect(log).toEqual([]);
    act(() => screen.getByRole("button").click());
    run(500);
    print();
    expect([log.at(-1), screen.getByTestId("fig").dataset.phase]).toEqual([1, "rest"]);
    act(() => screen.getByRole("button").click());
    run(500);
    act(() => screen.getByRole("button").click());
    print();
    expect([log.at(-1), screen.getByTestId("fig").dataset.phase]).toEqual([1, "rest"]);
  });

  it.each([
    ["reduced motion", () => (reduced = true)],
    ["entrances off", () => (document.documentElement.dataset.uipackEntrance = "off")],
  ])("never moves with %s", (_, set) => {
    set();
    const log: number[] = [];
    render(<Story log={log} />);
    see(screen.getByTestId("fig"), 1);
    act(() => void vi.runAllTimers());
    run(400);
    expect(log).toEqual([]);
    expect(document.querySelector(".uipack-play-btn")).toBeDisabled();
  });
});

describe("Ticker", () => {
  it("holds the real number while the drawn one rolls to it", () => {
    const { rerender, container } = render(<Ticker value={100} />);
    rerender(<Ticker value={1200} />);
    const run1 = container.querySelector<HTMLElement>(".uipack-tick__run")!;
    expect(container.textContent).toBe("1,200");
    expect(run1.dataset.value).toBe("100");
    run(100);
    const mid = Number(run1.dataset.value!.replace(",", ""));
    expect(mid).toBeGreaterThan(100);
    expect(mid).toBeLessThan(1200);
    run(playTiming.base);
    expect(run1.dataset.value).toBeUndefined();
  });
});

describe("useFlip", () => {
  function List() {
    const [ids, setIds] = useState(["a", "b"]);
    const ref = useRef<HTMLUListElement>(null);
    useFlip(ref, ids.join());
    return (
      <>
        <ul ref={ref}>
          {ids.map((id) => (
            <li key={id} data-flip={id}>
              {id}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setIds(["c", "b", "a"])}>
          Sort
        </button>
      </>
    );
  }
  it("moves items to their new places and fades new ones in", () => {
    const calls: Array<[string, Keyframe[]]> = [];
    const place = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const at = this.tagName === "LI" ? [...this.parentElement!.children].indexOf(this) * 20 : 0;
      return { left: 0, right: 10, top: at, bottom: at + 20 } as DOMRect;
    });
    Element.prototype.animate = function (this: Element, k: Keyframe[]) {
      calls.push([this.textContent!, k]);
      return { playState: "finished", cancel() {} } as unknown as Animation;
    } as never;
    render(<List />);
    expect(calls).toEqual([]);
    act(() => screen.getByRole("button").click());
    expect(calls.map(([id, k]) => [id, k[0].transform ?? k[0].opacity])).toEqual([
      ["c", "translateY(6px)"],
      ["a", "translate(0px, -40px)"],
    ]);
    place.mockRestore();
    delete (Element.prototype as { animate?: unknown }).animate;
  });
});
