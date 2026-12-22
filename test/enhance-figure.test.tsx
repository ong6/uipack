import { act, fireEvent } from "@testing-library/react";
import { Bus, Connector, Cross, Defs, Exploded, Group, Label, Lifeline, Message, Node, Packet, enhanceFigure } from "../src";
import { renderStatic } from "../src/static";

const line = (y: number): [number, number][] => [[60, y], [100, y]];
const drawing = (
  <>
    <Defs id="e" />
    <Group x={0} y={0} w={200} h={200} title="All">
      <Node x={0} y={0} w={60} h={40} label="A" flow={["one", "two"]} />
      <Node x={100} y={0} w={60} h={40} label="B" flow="one" />
      <Node x={100} y={80} w={60} h={40} label="C" flow="two" />
      <Connector points={line(20)} defs="e" kind="request" flow="one" />
      <Connector points={line(100)} defs="e" kind="change" flow="two" />
    </Group>
  </>
);

function mount(children = drawing) {
  const svg = renderStatic({ children, viewBox: "0 0 200 200" }, { frame: false, background: false });
  const root = document.createElement("div");
  root.innerHTML = `<div class="uipack-static">${svg}</div><div class="uipack-static">${svg}</div>`;
  document.body.append(root);
  return root;
}
const node = (root: Element, name: string) =>
  [...root.querySelectorAll('[data-uipack="node"]')].find((n) => n.textContent?.includes(name))!;
const state = (el: Element) => el.getAttribute("data-state");

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("enhanceFigure", () => {
  it("traces a hovered node's first flow, in that drawing only, and clears on leave", () => {
    const root = mount();
    enhanceFigure(root);
    const [first, second] = root.querySelectorAll(".uipack-static");
    fireEvent.pointerOver(node(first, "A"), { pointerType: "mouse" });
    expect(state(node(first, "A"))).toBe("hit");
    expect(state(node(first, "B"))).toBe("hit");
    expect(state(node(first, "C"))).toBe("dim");
    // The frame around the hit stays lit.
    expect(first.querySelector('[data-uipack="group"]')!.hasAttribute("data-state")).toBe(false);
    expect(second.querySelector("[data-state]")).toBeNull();
    first.dispatchEvent(new Event("pointerleave"));
    expect(root.querySelector("[data-state]")).toBeNull();
  });

  it("stops listening after cleanup", () => {
    const root = mount();
    enhanceFigure(root)();
    fireEvent.pointerOver(node(root, "A"), { pointerType: "mouse" });
    expect(root.querySelector("[data-state]")).toBeNull();
  });

  it("plays the entrance once, on the drawing that scrolls in", () => {
    vi.useFakeTimers();
    let fire: (e: { isIntersecting: boolean; target: Element }[]) => void = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: typeof fire) {
          fire = cb;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    const root = mount();
    root.getBoundingClientRect = () => ({ top: 5000, bottom: 5400, height: 400 }) as DOMRect;
    const page = window as { __UIPACK_ENTRANCE__?: boolean };
    const before = page.__UIPACK_ENTRANCE__;
    page.__UIPACK_ENTRANCE__ = false;
    const observe = vi.spyOn(IntersectionObserver.prototype, "observe");
    // The page turned entrances off: only a figure that asks for one gets it.
    enhanceFigure(root);
    expect(observe).not.toHaveBeenCalled();
    enhanceFigure(root, { entrance: true });
    expect(observe).toHaveBeenCalledTimes(2);
    const [first, second] = root.querySelectorAll(".uipack-static");
    act(() => fire([{ isIntersecting: true, target: first }]));
    expect(first.getAttribute("data-enter")).toBe("in");
    expect(second.hasAttribute("data-enter")).toBe(false);
    expect(disconnect).toHaveBeenCalled();
    vi.runAllTimers();
    expect(first.hasAttribute("data-enter")).toBe(false);
    page.__UIPACK_ENTRANCE__ = before;
    vi.useRealTimers();
  });
});

describe("tracing without named flows", () => {
  const box = (label: string, x: number, y: number) => <Node key={label} x={x} y={y} w={60} h={40} label={label} />;
  const lit = (root: Element, name: string) => {
    fireEvent.pointerOver(node(root, name), { pointerType: "mouse" });
    return [...root.querySelectorAll('.uipack-static:first-child [data-uipack="node"][data-state="hit"]')].map((n) => n.textContent);
  };

  it("lights a box's own connectors, their packets and the boxes at the other end", () => {
    const root = mount(
      <>
        <Defs id="t" />
        {box("A", 0, 0)}
        {box("B", 100, 0)}
        {box("C", 200, 0)}
        <Connector points={[[60, 20], [100, 20]]} defs="t" kind="request" />
        <Packet points={[[60, 20], [100, 20]]} kind="request" />
        <Connector points={[[160, 20], [200, 20]]} defs="t" kind="change" />
        <Packet points={[[160, 20], [200, 20]]} kind="change" />
      </>,
    );
    enhanceFigure(root);
    expect(lit(root, "A")).toEqual(["A", "B"]);
    const kinds = [...root.querySelectorAll('.uipack-static:first-child [data-state="hit"][data-kind]')].map((e) => e.getAttribute("data-kind"));
    expect(kinds).toEqual(["request", "request"]);
    expect(lit(root, "B")).toEqual(["A", "B", "C"]);
  });

  it("follows a bus to where it leads, not to the other senders", () => {
    const root = mount(
      <>
        <Defs id="b" />
        {box("A", 0, 0)}
        {box("B", 0, 80)}
        {box("S", 140, 40)}
        <Bus at={100} from={20} to={100} defs="b" kind="request" stubs={[{ at: 20, to: 60 }, { at: 100, to: 60 }, { at: 60, to: 140, arrow: true }]} />
      </>,
    );
    enhanceFigure(root);
    expect(lit(root, "A")).toEqual(["A", "S"]);
    expect(lit(root, "S")).toEqual(["A", "B", "S"]);
  });

  it("finds the source through branches that hang off one another", () => {
    const root = mount(
      <>
        <Defs id="h" />
        {box("S", 40, 0)}
        {box("A", 40, 80)}
        {box("B", 40, 160)}
        {box("C", 40, 240)}
        <Connector points={[[60, 40], [60, 60], [10, 60], [10, 100], [40, 100]]} defs="h" />
        <Connector points={[[10, 100], [10, 180], [40, 180]]} defs="h" />
        <Connector points={[[10, 180], [10, 260], [40, 260]]} defs="h" />
      </>,
    );
    enhanceFigure(root);
    expect(lit(root, "C")).toEqual(["S", "C"]);
    expect(lit(root, "S")).toEqual(["S", "A", "B", "C"]);
  });

  it("reads blank copies stacked behind a box as that box", () => {
    const root = mount(
      <>
        <Defs id="g" />
        <Node x={12} y={12} w={60} h={40} label="" dashed />
        {box("A", 0, 0)}
        {box("B", 140, 20)}
        <Connector points={[[72, 40], [140, 40]]} defs="g" />
      </>,
    );
    enhanceFigure(root);
    expect(lit(root, "B")).toEqual(["A", "B"]);
  });

  it("treats a lifeline as its header box", () => {
    const root = mount(
      <>
        <Defs id="l" />
        {box("A", 0, 0)}
        {box("B", 120, 0)}
        {box("C", 240, 0)}
        <Lifeline x={30} y1={40} y2={160} />
        <Lifeline x={150} y1={40} y2={160} />
        <Message id="l" from={30} to={150} y={80} n={1} kind="request" label="asks" />
      </>,
    );
    enhanceFigure(root);
    expect(lit(root, "B")).toEqual(["A", "B"]);
  });

  it("fades a label and a cross with the line they mark", () => {
    const root = mount(
      <>
        <Defs id="m" />
        {box("A", 0, 0)}
        {box("B", 160, 0)}
        {box("C", 0, 120)}
        <Connector points={[[60, 20], [160, 20]]} defs="m" />
        <Label x={110} y={12} text="go" anchor="middle" />
        <Connector points={[[60, 140], [150, 140]]} defs="m" />
        <Label x={105} y={132} text="blocked" anchor="middle" />
        <Cross x={156} y={140} />
      </>,
    );
    const stop = enhanceFigure(root);
    lit(root, "A");
    const states = (kind: string) => [...root.querySelectorAll(`.uipack-static:first-child [data-uipack="${kind}"]`)].map((e) => e.getAttribute("data-state"));
    expect(states("label")).toEqual(["hit", "dim"]);
    expect(states("cross")).toEqual(["dim"]);
    stop();
    expect(root.querySelector("[data-state]")).toBeNull();
  });

  it("dims nothing for a box with no connectors", () => {
    const root = mount(<>{box("A", 0, 0)}{box("B", 100, 0)}</>);
    enhanceFigure(root);
    lit(root, "A");
    expect(root.querySelector("[data-state]")).toBeNull();
  });
});

describe("static drawings carry what the hover rules read", () => {
  it("puts the accent and hover fill on the root", () => {
    expect(mount().querySelector("svg")!.getAttribute("style")).toMatch(/--uipack-accent:.+;--uipack-surface-raised:.+/);
  });
});

describe("Exploded groups", () => {
  const layers = [{ label: "One" }, { label: "Two" }, { label: "Three" }];
  const stack = (from: number, to: number) => (
    <Exploded x={200} y={80} w={80} d={60} gap={60} layers={layers} groups={[{ label: "Pair", sub: ["moves together"], from, to }]} />
  );
  it("brackets a run of layers and keeps every label on the other side", () => {
    const root = mount(stack(0, 1));
    const svg = root.querySelector("svg")!;
    expect(svg.querySelector(".uipack-exploded__group")!.textContent).toBe("Pairmoves together");
    const anchors = [...svg.querySelectorAll(".uipack-exploded__callout text")].map((t) => t.getAttribute("text-anchor"));
    expect(new Set(anchors)).toEqual(new Set(["start"]));
  });
  it("rejects a group that spans no layers", () => {
    expect(() => mount(stack(1, 5))).toThrow(/spans no layers/);
  });
});
