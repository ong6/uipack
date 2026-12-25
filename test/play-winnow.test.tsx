import { render } from "@testing-library/react";
import { createRef } from "react";
import { Winnow, type WinnowField, type WinnowFlow, type WinnowHandle } from "../src/play";
import { winnowFrame } from "../src/play/Winnow";
import { onServer } from "./on-server";

const field: WinnowField = {
  lines: 20,
  start: 10,
  step: 5,
  from: 0,
  to: 300,
  gates: [
    { at: 50, first: 0, keep: 20 },
    { at: 100, first: 0, keep: 8 },
    { at: 200, first: 3, keep: 2, openings: [80] },
  ],
};

/** `M0 10H96` to its numbers. */
const segments = (d: string) =>
  [...d.matchAll(/M([\d.-]+) ([\d.-]+)[HV]([\d.-]+)/g)].map((m) => m.slice(1).map(Number) as [number, number, number]);

describe("the finished field", () => {
  const { keep, out, tip, fall, flow } = winnowFrame(field, 1);

  it("draws every line to where it stopped", () => {
    const strong = new Map(segments(keep).map(([, y, x]) => [y, x]));
    const faint = new Map(segments(out).map(([x1, y, x2]) => [y, [x1, x2]]));
    for (let i = 0; i < field.lines; i++) {
      const y = field.start + i * field.step;
      if (i === 3 || i === 4) expect([strong.get(y), faint.get(y)]).toEqual([300, undefined]);
      // Strong up to the gate that let it through, then faint to the face of the one that did not.
      else if (i < 8) expect([strong.get(y), faint.get(y)]).toEqual([100, [100, 196]]);
      // A gate that refuses nobody thins nothing, so it leaves no trace on the lines.
      else expect([strong.get(y), faint.get(y)]).toEqual([undefined, [0, 96]]);
    }
  });

  it("has nothing left in motion, and every count complete", () => {
    expect([tip, fall]).toEqual(["", ""]);
    expect(flow).toEqual({ entered: 1, gates: [1, 1, 1].map((n) => ({ passed: n, refused: n })) });
  });
});

describe("the field in motion", () => {
  const steps = Array.from({ length: 101 }, (_, i) => winnowFrame(field, i / 100));

  it("starts empty and only ever counts up", () => {
    expect([steps[0].keep, steps[0].out, steps[0].tip, steps[0].flow.entered]).toEqual(["", "", "", 0]);
    const counts = (f: WinnowFlow) => [f.entered, ...f.gates.slice(1).flatMap((g) => [g.passed, g.refused])];
    steps.reduce((before, frame) => {
      counts(frame.flow).forEach((n, k) => expect(n).toBeGreaterThanOrEqual(counts(before.flow)[k]));
      return frame;
    });
    // It has all landed before the end, so the last frame changes nothing the reader is watching.
    expect(counts(steps[100].flow).every((n) => n === 1)).toBe(true);
    expect(steps[99].keep.length).toBe(steps[100].keep.length);
  });

  it("never lets a refused line past its gate, and drops it along the gate's face", () => {
    for (const { keep, out, tip, fall } of steps) {
      for (const [, y, x] of [...segments(keep), ...segments(out), ...segments(tip)]) {
        const i = (y - field.start) / field.step;
        expect(x).toBeLessThanOrEqual(i >= 8 ? 96 : i === 3 || i === 4 ? 300 : 196);
      }
      for (const [x, y1, y2] of segments(fall)) {
        expect((x < 100 && x > 80) || (x < 200 && x > 180)).toBe(true);
        expect(y2).toBeGreaterThanOrEqual(y1);
        expect(y2).toBeLessThanOrEqual(10 + 19 * 5 + 12);
      }
    }
  });
});

describe("<Winnow>", () => {
  it("serves the finished picture, on its side too", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const html = await onServer(async ({ renderToString }) => {
      const { Winnow: Fresh } = await import("../src/play");
      return renderToString(
        <svg>
          <Fresh {...field} axis="v" />
        </svg>,
      );
    });
    const frame = winnowFrame({ ...field, axis: "v" }, 1);
    expect(html).toContain(`d="${frame.keep}"`);
    expect(html).toContain(`d="${frame.out}"`);
    expect(frame.keep).toMatch(/^M10 0V100/);
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it("opens each gate where its run passes, and for what goes round it", () => {
    const { container } = render(
      <svg>
        <Winnow {...field} />
      </svg>,
    );
    const slabs = [...container.querySelectorAll('[data-uipack="wall"]')].map((wall) =>
      [...wall.querySelectorAll("rect")].map((r) => [
        Number(r.getAttribute("y")),
        Number(r.getAttribute("y")) + Number(r.getAttribute("height")),
      ]),
    );
    // Lines 3 and 4 lie at 25 and 30; the other opening is at 80.
    expect(slabs[2]).toEqual([
      [-2, 22],
      [33, 74.5],
      [85.5, 117],
    ]);
  });

  it("draws any moment through its ref and comes back to the same picture", () => {
    const ref = createRef<WinnowHandle>();
    const flows: WinnowFlow[] = [];
    const { container } = render(
      <svg>
        <Winnow {...field} ref={ref} onFlow={(flow) => flows.push(flow)} />
      </svg>,
    );
    const rest = container.innerHTML;
    ref.current!.draw(0);
    expect(container.querySelector(".uipack-winnow__keep")!.getAttribute("d")).toBe("");
    ref.current!.draw(0.5);
    expect(container.querySelector(".uipack-winnow__tip")!.getAttribute("d")).not.toBe("");
    ref.current!.draw(1);
    expect(container.innerHTML).toBe(rest);
    expect(flows.map((f) => f.entered)).toEqual([0, expect.any(Number), 1]);
  });
});
