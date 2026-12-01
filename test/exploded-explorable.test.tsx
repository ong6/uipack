import { act, fireEvent, render } from "@testing-library/react";
import { Exploded, Explorable, Figure, NARROW_SWITCH_MAX, explodedGeometry, type ExplodedLayer } from "../src";

const LAYERS: ExplodedLayer[] = [
  { label: "Top", tone: "accent" },
  { label: "Middle", sub: "what it does", texture: "dots" },
  { label: "Bottom", tone: "change", texture: "hatch" },
];

describe("explodedGeometry", () => {
  const plates = explodedGeometry({ x: 200, y: 100, w: 120, d: 80, gap: 90, layers: LAYERS, leader: 40 });

  it("spaces the plates one gap apart down a vertical axis", () => {
    expect(plates.map((p) => p.c)).toEqual([
      { x: 200, y: 100 },
      { x: 200, y: 190 },
      { x: 200, y: 280 },
    ]);
  });

  it("draws an isometric top face centred on the plate", () => {
    const [back, right, front, left] = plates[0].top;
    expect((back.x + front.x) / 2).toBeCloseTo(200);
    expect((right.y + left.y) / 2).toBeCloseTo(100);
    // Isometric: the face's edges rise at 30°, so it is tan(30°) as tall as it is wide.
    expect((front.y - back.y) / (right.x - left.x)).toBeCloseTo(Math.tan(Math.PI / 6));
  });

  it("alternates leaders right then left by default, each leaving its own corner", () => {
    expect(plates.map((p) => p.side)).toEqual(["right", "left", "right"]);
    expect(plates[0].from).toEqual(plates[0].top[1]);
    expect(plates[1].from).toEqual(plates[1].top[3]);
    expect(plates[0].to.x - plates[0].from.x).toBe(40);
    expect(plates[1].to.x - plates[1].from.x).toBe(-40);
  });

  it("puts every leader on one side when asked", () => {
    const right = explodedGeometry({ x: 0, y: 0, w: 10, d: 10, gap: 20, layers: LAYERS, labelSide: "right" });
    expect(right.every((p) => p.side === "right")).toBe(true);
  });
});

describe("Exploded", () => {
  it("names every layer in caps, with its sub-label, and fills textures from its own patterns", () => {
    const { container } = render(
      <Figure viewBox="0 0 400 400" alt="test">
        <Exploded x={200} y={80} w={120} d={80} gap={90} layers={LAYERS} />
      </Figure>,
    );
    const text = [...container.querySelectorAll(".uipack-exploded text")].map((t) => t.textContent);
    expect(text).toEqual(expect.arrayContaining(["TOP", "MIDDLE", "what it does", "BOTTOM"]));
    expect(container.querySelectorAll(".uipack-exploded__layer")).toHaveLength(3);
    const patterns = [...container.querySelectorAll(".uipack-exploded pattern")].map((p) => p.id);
    const fills = [...container.querySelectorAll(".uipack-exploded polygon")]
      .map((p) => p.getAttribute("fill") ?? "")
      .filter((f) => f.startsWith("url(#"));
    expect(fills).toHaveLength(2);
    for (const f of fills) expect(patterns).toContain(f.slice(5, -1));
  });

  it("gives each lower layer the distance it travels when the stack opens", () => {
    const { container } = render(
      <Figure viewBox="0 0 400 400" alt="test">
        <Exploded x={200} y={80} w={120} d={80} gap={90} thickness={10} layers={LAYERS} />
      </Figure>,
    );
    const layers = [...container.querySelectorAll<SVGGElement>(".uipack-exploded__layer")];
    const byIndex = new Map(layers.map((l) => [l.style.getPropertyValue("--i"), l.style.getPropertyValue("--collapse")]));
    expect(byIndex.get("0")).toBe("0px");
    expect(byIndex.get("2")).toBe("-160px");
  });
});

describe("Explorable", () => {
  it("redraws from the slider's value and reports the result to the slider", () => {
    const { container, getByLabelText } = render(
      <Explorable
        viewBox="0 0 400 200"
        alt="test"
        param={{ label: "Steps", min: 1, max: 10, initial: 3 }}
        readout={(n) => `${n * 10} done`}
        render={(n) => <text data-testid="v">{`n=${n}`}</text>}
      />,
    );
    const input = getByLabelText("Steps") as HTMLInputElement;
    expect(input.type).toBe("range");
    expect(container.querySelector("svg text")?.textContent).toBe("n=3");
    expect(input.getAttribute("aria-valuetext")).toBe("3: 30 done");
    fireEvent.change(input, { target: { value: "7" } });
    expect(container.querySelector("svg text")?.textContent).toBe("n=7");
    expect(container.querySelector("output")?.textContent).toBe("770 done");
    expect(container.querySelector(".uipack__foot")).not.toBeNull();
  });
});

describe("Figure layout", () => {
  let width = 0;
  const observers: (() => void)[] = [];
  const RO = globalThis.ResizeObserver;
  const rect = HTMLElement.prototype.getBoundingClientRect;

  beforeEach(() => {
    globalThis.ResizeObserver = class {
      cb: () => void;
      constructor(cb: () => void) {
        this.cb = cb;
        observers.push(() => this.cb());
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    } as unknown as typeof ResizeObserver;
    HTMLElement.prototype.getBoundingClientRect = function () {
      return { width, height: 100, top: 0, left: 0, right: width, bottom: 100, x: 0, y: 0, toJSON() {} } as DOMRect;
    };
  });
  afterEach(() => {
    globalThis.ResizeObserver = RO;
    HTMLElement.prototype.getBoundingClientRect = rect;
    observers.length = 0;
  });

  const ui = (props: { narrowBelow?: number } = {}) => (
    <Figure viewBox="0 0 960 400" narrow={<rect />} narrowViewBox="0 0 360 400" alt="test" {...props}>
      <rect />
    </Figure>
  );

  it("shows the narrow drawing whenever the frame is narrower than the wide drawing", () => {
    width = 1000;
    const { container } = render(ui());
    const fig = container.querySelector("figure")!;
    expect(fig.dataset.layout).toBe("wide");
    width = 940;
    act(() => observers.forEach((o) => o()));
    expect(fig.dataset.layout).toBe("narrow");
    expect(fig.style.getPropertyValue("--figure-narrow-width")).toBe("360px");
  });

  it("caps the switch at the figure grid's width and takes an override", () => {
    width = NARROW_SWITCH_MAX + 10;
    const wide = render(
      <Figure viewBox="0 0 1248 400" narrow={<rect />} narrowViewBox="0 0 360 400" alt="test">
        <rect />
      </Figure>,
    );
    expect(wide.container.querySelector("figure")!.dataset.layout).toBe("wide");
    width = 700;
    const { container } = render(ui({ narrowBelow: 640 }));
    expect(container.querySelector("figure")!.dataset.layout).toBe("wide");
  });

  it("leaves a figure without a narrow drawing to the stylesheet", () => {
    width = 300;
    const { container } = render(
      <Figure viewBox="0 0 960 400" alt="test">
        <rect />
      </Figure>,
    );
    expect(container.querySelector("figure")!.dataset.layout).toBeUndefined();
  });
});
