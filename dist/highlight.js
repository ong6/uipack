// src/highlight.ts
import { marksOf, traceDrawing } from "./trace.js";
var BOXES = ["node", "sheet", "screen", "action", "decision", "outcome", "actor"].map((kind) => `[data-uipack="${kind}"]`).join(", ");
var LINES = '[data-uipack="connector"], [data-uipack="packet"]';
var PARTS = `[data-flow], [data-kind], [data-uipack="group"], [data-uipack="chip"], ${BOXES}, ${LINES}`;
var flowsIn = (el) => new Set([...el.querySelectorAll("[data-flow]")].flatMap((p) => (p.getAttribute("data-flow") ?? "").split(" ").filter(Boolean)));
var readDrawing = (drawing) => ({
  trace: traceDrawing(drawing),
  marks: marksOf(drawing),
  flows: flowsIn(drawing)
});
var partsOf = (drawing, marks) => [...drawing.querySelectorAll(PARTS), ...marks.map((m) => m.el)];
function highlight(drawing, box, { trace, marks, flows } = readDrawing(drawing)) {
  const clear = () => {
    for (const p of partsOf(drawing, marks)) p.removeAttribute("data-state");
  };
  clear();
  const hits = new Set(trace(box));
  const flowsOf = (p) => p.getAttribute("data-flow")?.split(" ") ?? [];
  const [flow] = flowsOf(box);
  if (flow && flows.size > 1) {
    for (const p of drawing.querySelectorAll("[data-flow]")) if (flowsOf(p).includes(flow)) hits.add(p);
  }
  if (!hits.size) return clear;
  const near = (p) => flows.size === 1 && p !== box && !p.matches(LINES);
  for (const p of hits) p.setAttribute("data-state", near(p) ? "near" : "hit");
  for (const m of marks)
    if (m.lines.some((l) => hits.has(l))) {
      hits.add(m.el);
      m.el.setAttribute("data-state", "hit");
    }
  for (const p of partsOf(drawing, marks)) {
    if (hits.has(p) || [...hits].some((h) => p.contains(h) || h.contains(p))) continue;
    if (p.parentElement?.closest('[data-state="dim"]')) continue;
    p.setAttribute("data-state", "dim");
  }
  return clear;
}
export {
  BOXES,
  flowsIn,
  highlight,
  readDrawing
};
