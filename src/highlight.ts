// Which parts of a drawing light up around one box, written straight to `data-state`. The static
// pages use it for every hover (enhanceFigure); a live Figure for a drawing that names one flow,
// where lighting the flow would light the whole figure.
import { marksOf, traceDrawing, type Mark, type Tracer } from "./trace";

/** The boxes that answer a pointer. */
export const BOXES = ["node", "sheet", "screen", "action", "decision", "outcome", "actor"]
  .map((kind) => `[data-uipack="${kind}"]`)
  .join(", ");
const LINES = '[data-uipack="connector"], [data-uipack="packet"]';
const PARTS = `[data-flow], [data-kind], [data-uipack="group"], [data-uipack="chip"], ${BOXES}, ${LINES}`;

/** The flow names used anywhere inside `el`. */
export const flowsIn = (el: Element) =>
  new Set([...el.querySelectorAll("[data-flow]")].flatMap((p) => (p.getAttribute("data-flow") ?? "").split(" ").filter(Boolean)));

/** What a drawing's hover needs, read from it once. */
export interface Reading {
  trace: Tracer;
  marks: Mark[];
  flows: Set<string>;
}
export const readDrawing = (drawing: Element): Reading => ({
  trace: traceDrawing(drawing),
  marks: marksOf(drawing),
  flows: flowsIn(drawing),
});

const partsOf = (drawing: Element, marks: Mark[]) => [...drawing.querySelectorAll(PARTS), ...marks.map((m) => m.el)];

/**
 * Light `box` and what it is wired to, and dim the rest; returns the undo. With several flows in the
 * drawing, the box's first flow lights too. With one, that would be everything, so only the direct
 * links light, and the boxes at their other ends are "near": undimmed, with their own border, so the
 * box under the pointer and the figure's emphasised one stay the only accents.
 */
export function highlight(drawing: Element, box: Element, { trace, marks, flows }: Reading = readDrawing(drawing)): () => void {
  const clear = () => {
    for (const p of partsOf(drawing, marks)) p.removeAttribute("data-state");
  };
  clear();
  const hits = new Set(trace(box));
  const flowsOf = (p: Element) => p.getAttribute("data-flow")?.split(" ") ?? [];
  const [flow] = flowsOf(box);
  if (flow && flows.size > 1) for (const p of drawing.querySelectorAll("[data-flow]")) if (flowsOf(p).includes(flow)) hits.add(p);
  if (!hits.size) return clear;
  const near = (p: Element) => flows.size === 1 && p !== box && !p.matches(LINES);
  for (const p of hits) p.setAttribute("data-state", near(p) ? "near" : "hit");
  // A label, cross or badge shares the fate of the line it marks.
  for (const m of marks)
    if (m.lines.some((l) => hits.has(l))) {
      hits.add(m.el);
      m.el.setAttribute("data-state", "hit");
    }
  for (const p of partsOf(drawing, marks)) {
    // A frame around a hit stays lit, as does what a lit frame holds; a part inside a dimmed one is
    // not dimmed twice.
    if (hits.has(p) || [...hits].some((h) => p.contains(h) || h.contains(p))) continue;
    if (p.parentElement?.closest('[data-state="dim"]')) continue;
    p.setAttribute("data-state", "dim");
  }
  return clear;
}
