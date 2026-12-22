import { act, fireEvent } from "@testing-library/react";
import { Connector, Defs, Exploded, Group, Node, enhanceFigure } from "../src";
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
