import { forwardRef, useImperativeHandle, useRef } from "react";
import { Wall } from "../Wall";
import { clamp01, mix } from "./clock";

export interface WinnowGate {
  /** Where the gate stands along the way the lines travel. */
  at: number;
  /** The run of lines it lets through: the index of the first, and how many. */
  first: number;
  keep: number;
  /** Centres of openings for something that is not in the field, the size of the main one. */
  openings?: number[];
}

export interface WinnowField {
  /** `h`: the lines travel right and lie one under another. `v`: they travel down, side by side. */
  axis?: "h" | "v";
  /** How many lines come in. Give each the same number of items and the picture is to scale. */
  lines: number;
  /** Where line 0 lies across the way of travel, and the distance to the next. */
  start: number;
  step: number;
  /** Where the lines come in, and where the last survivors stop. */
  from: number;
  to: number;
  /** In the order the lines meet them. Each keeps a run of what the one before it kept. */
  gates: WinnowGate[];
  /** The gates' thickness. Default 8. */
  thickness?: number;
  /** How far a gate stands out past the field at both ends. Default 12. */
  overhang?: number;
}

/** How much of each gate's work is done, 0 to 1, for a host that counts along. */
export interface WinnowFlow {
  entered: number;
  gates: { passed: number; refused: number }[];
}

export interface WinnowHandle {
  /** 0: nothing has come in. 1: the finished picture. */
  draw: (q: number) => void;
}

export interface WinnowProps extends WinnowField {
  onFlow?: (flow: WinnowFlow) => void;
}

// Shares of the story: when the last line sets off, how long one takes to cross, how long a refused
// line takes to be drawn into the gate, and how long the longest fall takes.
const SPREAD = 0.4;
const CROSS = 0.4;
const DRAIN = 0.1;
const FALL = 0.26;

/** Low-discrepancy, so neighbours never set off together and every picture is the same. */
const spread = (i: number, by: number) => (i * by) % 1;
const n1 = (n: number) => Math.round(n * 10) / 10;

interface Line {
  /** Where it lies across the way of travel. */
  across: number;
  /** The gate that refuses it, or -1. */
  gate: number;
  /** Where it stops, and up to where it is drawn at full strength once it has. */
  end: number;
  solid: number;
  delay: number;
}

function fieldLines({ lines, start, step, from, to, gates, thickness = 8 }: WinnowField): Line[] {
  return Array.from({ length: lines }, (_, i) => {
    const gate = gates.findIndex((g) => i < g.first || i >= g.first + g.keep);
    let solid = from;
    // A line stays strong up to the last gate that thinned the field and let it through.
    for (const [k, g] of gates.entries()) if (k < gate && g.keep < (k ? gates[k - 1].keep : lines)) solid = g.at;
    return {
      across: start + i * step,
      gate,
      end: gate < 0 ? to : gates[gate].at - thickness / 2,
      solid: gate < 0 ? to : solid,
      delay: spread(i, 0.618034) * SPREAD,
    };
  });
}

export interface WinnowFrame {
  /** Path data: lines still going, what a refused line leaves behind, the leading ends, and what falls. */
  keep: string;
  out: string;
  tip: string;
  fall: string;
  flow: WinnowFlow;
}

/** The field at `q`, as path data. Pure, so a server and a test draw the same picture. */
export function winnowFrame(field: WinnowField, q: number, laid = fieldLines(field)): WinnowFrame {
  const { axis = "h", from, to, gates, overhang = 12 } = field;
  const along = (a: number, b: number, across: number) =>
    axis === "h" ? `M${n1(a)} ${n1(across)}H${n1(b)}` : `M${n1(across)} ${n1(a)}V${n1(b)}`;
  const acrossWay = (a: number, b: number, at: number) =>
    axis === "h" ? `M${n1(at)} ${n1(a)}V${n1(b)}` : `M${n1(a)} ${n1(at)}H${n1(b)}`;

  const travel = to - from;
  const floor = laid[laid.length - 1].across + overhang;
  const pull = (2 * (floor - laid[0].across)) / FALL ** 2;
  const tipLength = travel * 0.05;
  const ramp = travel * 0.06;
  const rest = q >= 1;
  const frame = { keep: "", out: "", tip: "", fall: "" };
  let entered = 0;
  const passed = gates.map(() => 0);
  const refused = gates.map(() => 0);

  laid.forEach(({ across, gate, end, solid, delay }, i) => {
    const run = from + ((q - delay) / CROSS) * travel;
    const head = rest ? end : Math.min(end, run);
    if (head <= from) return;
    entered += rest ? 1 : clamp01((run - from) / ramp);
    gates.forEach((g, k) => {
      if (gate < 0 || k < gate) passed[k] += rest ? 1 : clamp01((run - g.at) / ramp);
    });
    if (gate < 0) frame.keep += along(from, head, across);
    else {
      const since = rest ? 1 : q - (delay + ((end - from) / travel) * CROSS);
      if (solid > from) frame.keep += along(from, Math.min(solid, head), across);
      if (head > solid) frame.out += along(solid, head, across);
      if (since >= DRAIN) refused[gate] += 1;
      else {
        // Until the gate answers, nothing marks this line out. Then what is left of it is drawn in.
        const drained = clamp01(since / DRAIN);
        const tail = mix(solid, end, drained ** 2);
        if (head > tail) frame.keep += along(Math.max(solid, tail), head, across);
        refused[gate] += drained;
      }
      if (since > 0 && !rest) {
        const reach = across + (pull * since ** 2) / 2;
        const back = Math.max(across, reach - Math.min(tipLength * 1.4, tipLength * 0.3 + (reach - across) * 0.4));
        if (back < floor) frame.fall += acrossWay(back, Math.min(reach, floor), end - 1.5 - spread(i, 0.754878) * travel * 0.024);
      }
    }
    if (!rest && head < end) frame.tip += along(Math.max(from, head - tipLength), head, across);
  });

  const kept = gates.map((g) => g.keep);
  return {
    ...frame,
    flow: {
      entered: entered / laid.length,
      gates: gates.map((_, k) => {
        const lost = (k ? kept[k - 1] : laid.length) - kept[k];
        return { passed: kept[k] ? passed[k] / kept[k] : 1, refused: lost ? refused[k] / lost : 1 };
      }),
    },
  };
}

/**
 * A field of items thinning out as it passes through gates, to scale. Every line is the same number
 * of items. Goes inside an SVG, takes no pointer, and draws its finished picture until `draw` is
 * called through its ref: then lines stream in, each gate lets its run through, and what it refuses
 * is drawn into it and falls away along its face.
 */
export const Winnow = /*#__PURE__*/ forwardRef<WinnowHandle, WinnowProps>(function Winnow({ onFlow, ...field }, ref) {
  const { axis = "h", lines, start, step, gates, thickness = 8, overhang = 12 } = field;
  const laid = fieldLines(field);
  const rest = winnowFrame(field, 1, laid);
  const keep = useRef<SVGPathElement>(null);
  const out = useRef<SVGPathElement>(null);
  const tip = useRef<SVGPathElement>(null);
  const fall = useRef<SVGPathElement>(null);

  useImperativeHandle(ref, () => ({
    // One path per tone, redrawn whole: a canvas in all but name, that keeps the page's colours and scale.
    draw(q) {
      const frame = q >= 1 ? rest : winnowFrame(field, q, laid);
      keep.current?.setAttribute("d", frame.keep);
      out.current?.setAttribute("d", frame.out);
      tip.current?.setAttribute("d", frame.tip);
      fall.current?.setAttribute("d", frame.fall);
      onFlow?.(frame.flow);
    },
  }));

  return (
    <g className="uipack-winnow" data-uipack="winnow" aria-hidden="true">
      <path ref={out} className="uipack-winnow__out" d={rest.out} />
      <path ref={keep} className="uipack-winnow__keep" d={rest.keep} />
      <path ref={tip} className="uipack-winnow__tip" d="" />
      <path ref={fall} className="uipack-winnow__fall" d="" />
      {gates.map((g) => (
        <Wall
          key={g.at}
          axis={axis === "h" ? "v" : "h"}
          at={g.at}
          from={start - overhang}
          to={start + (lines - 1) * step + overhang}
          holes={[start + (g.first + (g.keep - 1) / 2) * step, ...(g.openings ?? [])]}
          gap={((g.keep - 1) * step) / 2 + 3}
          thickness={thickness}
        />
      ))}
    </g>
  );
});
