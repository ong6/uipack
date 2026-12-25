import { render } from "@testing-library/react";
import { createRef } from "react";
import {
  Courier,
  type CourierHandle,
  courierPlan,
  type CourierRoute,
  type CourierState,
  Telling,
  type TellingHandle,
} from "../src/play";
import { courierAt } from "../src/play/Courier";
import { onServer } from "./on-server";

// Three boxes in a row, 40 wide and 40 apart, and a gate the token passes on the way to the third.
const legs: CourierRoute["legs"] = [
  {
    points: [
      [0, 0],
      [40, 0],
    ],
  },
  {
    points: [
      [80, 0],
      [120, 0],
    ],
  },
  {
    points: [
      [160, 0],
      [200, 0],
    ],
  },
];
const stops: CourierRoute["stops"] = [
  { id: "a", at: [60, 0] },
  { id: "b", at: [140, 0], hold: 500 },
  { id: "gate", at: [180, 0], hold: 0 },
  { id: "c", at: [220, 0] },
];
const through = courierPlan({
  legs: [
    ...legs,
    {
      points: [
        [200, 0],
        [220, 0],
      ],
    },
  ],
  stops,
});
const refusedAt = (mark?: "cross" | "bar") =>
  courierPlan({
    legs: legs.slice(0, 2).concat({
      points: [
        [160, 0],
        [180, 0],
      ],
    }),
    stops: stops!.slice(0, 2),
    refused: { at: [190, 0], mark },
  });
const frames = (plan: ReturnType<typeof courierPlan>) =>
  Array.from({ length: 401 }, (_, i) => courierAt(plan, (i / 400) * plan.duration));

describe("courierPlan", () => {
  it("joins the legs through what stands between them", () => {
    expect(through.length).toBe(220);
    expect(through.spans).toEqual([
      [0, 40],
      [80, 120],
      [160, 200],
      [200, 220],
    ]);
  });

  it("holds at a stop and passes a gate without slowing", () => {
    const [a, b, gate, c] = through.stops;
    expect([b.leave - b.arrive, gate.leave - gate.arrive]).toEqual([500, 0]);
    expect(a.leave).toBeLessThan(b.arrive);
    expect(gate.arrive).toBeGreaterThan(b.leave);
    expect(gate.arrive).toBeLessThan(c.arrive);
    expect(courierAt(through, gate.arrive).at[0]).toBeCloseTo(180, 0);
    expect(courierAt(through, b.arrive + 250).at).toEqual([140, 0]);
  });

  it("stops the token's edge at the mark, not its middle", () => {
    const plan = refusedAt();
    expect(plan.length).toBe(190 - 6 - 4);
    expect(through.hit).toBeUndefined();
  });
});

describe("courierAt", () => {
  it("lights the way and never unlights it, recoil included", () => {
    for (const plan of [through, refusedAt()]) {
      frames(plan).reduce((before, f) => {
        expect(f.lit).toBeGreaterThanOrEqual(before.lit);
        return f;
      });
    }
    const plan = refusedAt();
    const after = courierAt(plan, plan.hit! + 200);
    expect(after.lit).toBe(plan.length);
    expect(after.at[0]).toBeLessThan(plan.length);
    expect(Math.max(...frames(plan).map((f) => f.at[0]))).toBeLessThanOrEqual(plan.length);
  });

  it("draws a cross with the blow, and has a bar shut before it", () => {
    const cross = refusedAt("cross");
    const bar = refusedAt("bar");
    expect(courierAt(cross, cross.hit! - 1).mark).toBe(0);
    expect(courierAt(cross, cross.hit! + 240).mark).toBe(1);
    expect(courierAt(bar, bar.stops[1].arrive).mark).toBe(0);
    expect(courierAt(bar, bar.stops[1].leave).mark).toBe(1);
  });

  it("says nothing of the refusal until it happens", () => {
    const plan = refusedAt();
    expect(courierAt(plan, plan.hit! - 1).refused).toBe(false);
    expect(courierAt(plan, plan.hit!).refused).toBe(true);
  });
});

describe("<Courier>", () => {
  it("serves the lit way and the mark, with no token", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const html = await onServer(async ({ renderToString }) => {
      const { Courier: Fresh, courierPlan: plan } = await import("../src/play");
      return renderToString(
        <svg>
          <Fresh plan={plan({ legs, refused: { at: [230, 0] } })} />
        </svg>,
      );
    });
    expect(html.match(/data-uipack="connector"/g)).toHaveLength(3);
    expect(html).toContain('data-uipack="cross"');
    expect(html).toMatch(/uipack-courier__token" visibility="hidden"/);
    expect(html).not.toContain("dasharray:");
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it("reports each stop once, in order, and backwards when drawn backwards", () => {
    const ref = createRef<CourierHandle>();
    const seen: CourierState[] = [];
    const { container } = render(
      <svg>
        <Courier ref={ref} plan={through} onStop={(state) => seen.push(state)} />
      </svg>,
    );
    const rest = container.innerHTML;
    for (let i = 0; i <= 400; i++) ref.current!.draw(i / 400);
    expect(seen.map((s) => s.here).filter(Boolean)).toEqual(["a", "b", "gate", "c"]);
    expect(seen.at(-1)).toEqual({ reached: ["a", "b", "gate", "c"], here: null, refused: false, done: true });
    // At rest nothing the run wrote is left behind but empty attributes.
    expect(container.querySelector(".uipack-courier__token")!.getAttribute("visibility")).toBe("hidden");
    expect(
      [...container.querySelectorAll<SVGElement>("path")].every((p) => !p.style.strokeDasharray && !p.hasAttribute("pathLength")),
    ).toBe(true);
    ref.current!.draw(0);
    expect(seen.at(-1)).toEqual({ reached: [], here: null, refused: false, done: false });
    expect(container.innerHTML).not.toBe(rest);
  });

  it("shows an arrowhead only once the token has reached it", () => {
    const ref = createRef<CourierHandle>();
    const { container } = render(
      <svg>
        <Courier ref={ref} plan={through} defs="d" />
      </svg>,
    );
    const [first, second] = container.querySelectorAll<SVGElement>("path");
    ref.current!.draw(through.stops[0].arrive / through.duration);
    expect([first.style.strokeDasharray, second.style.strokeDasharray]).toEqual(["", "0 1"]);
    expect(second.style.markerEnd).toBe("none");
  });

  // The way often ends exactly where the mark stands, so its last step must not be a point.
  it.each([
    [
      "across",
      [
        [0, 0],
        [40, 0],
      ],
      [40, -13],
    ],
    [
      "down",
      [
        [0, 0],
        [0, 40],
      ],
      [-13, 40],
    ],
  ] as const)("shuts a bar square to a token going %s", (_, points, end) => {
    const plan = courierPlan({
      legs: [{ points: points.map(([x, y]) => [x, y]) }],
      refused: { at: [...points[1]], mark: "bar" },
    });
    const { container } = render(
      <svg>
        <Courier plan={plan} />
      </svg>,
    );
    const line = container.querySelector(".uipack-courier__bar line")!;
    expect([Number(line.getAttribute("x1")), Number(line.getAttribute("y1"))]).toEqual(end);
  });
});

describe("<Telling>", () => {
  it("keeps every word in the page while it is told", () => {
    const ref = createRef<TellingHandle>();
    const { container } = render(<Telling ref={ref} phrases={["It left,", "it was stopped."]} end="Refused." />);
    const all = "It left, it was stopped. Refused.";
    const untold = () => [...container.querySelectorAll("[data-untold]")].map((el) => el.textContent!.trim());
    expect([container.textContent, untold()]).toEqual([all, []]);
    ref.current!.draw(1);
    expect([container.textContent, untold()]).toEqual([all, ["it was stopped.", "Refused."]]);
    ref.current!.draw(3);
    expect(untold()).toEqual([]);
  });
});
