import { ENTRANCE_SETTLE_MS, entranceOff, markSweep } from "./entrance";
import { isPointer } from "./hover";
import { marksOf, traceDrawing, type Mark, type Tracer } from "./trace";

/** The wrapper class theme.css reads: put it on the element whose child is the inlined `<svg>`. */
export const STATIC_FIGURE_CLASS = "uipack-static";

export interface EnhanceFigureOptions {
  /** Play the scroll-in entrance. Default: unless the page turned entrances off. */
  entrance?: boolean;
}

/** The share of a figure in view that counts as seen: past it the entrance starts, or is skipped at load. */
const SEEN = 0.2;

const PARTS = '[data-flow], [data-kind], [data-uipack="node"], [data-uipack="group"], [data-uipack="connector"], [data-uipack="packet"], [data-uipack="chip"]';

function light(drawing: Element, hits: Set<Element>, marks: Mark[] = []) {
  const parts = [...drawing.querySelectorAll(PARTS), ...marks.map((m) => m.el)];
  for (const p of parts) p.removeAttribute("data-state");
  if (!hits.size) return;
  // A label, cross or badge shares the fate of the line it marks.
  for (const m of marks) if (m.lines.some((l) => hits.has(l))) hits.add(m.el);
  for (const p of hits) p.setAttribute("data-state", "hit");
  for (const p of parts) {
    // A frame around a hit stays lit, and a part inside a dimmed one is not dimmed twice.
    if (hits.has(p) || [...hits].some((h) => p.contains(h) || (h.contains(p) && h.getAttribute("data-uipack") === "group"))) continue;
    if (p.parentElement?.closest('[data-state="dim"]')) continue;
    p.setAttribute("data-state", "dim");
  }
}

/** What a node's connectors reach, plus the parts sharing its first named flow. */
function hitsOf(drawing: Element, node: Element, trace: Tracer): Set<Element> {
  const flow = node.getAttribute("data-flow")?.split(" ")[0];
  const hits = new Set(trace(node));
  if (flow) for (const p of drawing.querySelectorAll("[data-flow]")) if (p.getAttribute("data-flow")?.split(" ").includes(flow)) hits.add(p);
  return hits;
}

/**
 * Bring drawings made with `uipack/static` to life on a page that inlines them. `root` holds one
 * figure's drawings (light, dark, wide, narrow), each inside a `.uipack-static` element. Adds what a
 * live `Figure` has: hovering a node traces its connectors to the boxes they reach (and its named `flow`, if it has one), and a figure not yet in view at
 * load plays the entrance once. The hover looks themselves are CSS (`uipack/theme.css`). Returns a cleanup.
 */
export function enhanceFigure(root: HTMLElement, { entrance = !entranceOff() }: EnhanceFigureOptions = {}): () => void {
  const drawings = [...root.querySelectorAll<HTMLElement>(`.${STATIC_FIGURE_CLASS}`)];
  const nodeOf = (t: EventTarget | null) => (t instanceof Element ? t.closest('[data-uipack="node"]') : null);
  const tracers = new Map<Element, { trace: Tracer; marks: Mark[] }>();
  const over = (e: PointerEvent) => {
    if (!isPointer(e)) return;
    const drawing = e.currentTarget as Element;
    const node = nodeOf(e.target);
    if (node && node === nodeOf(e.relatedTarget)) return;
    if (!node) return leave(e);
    let read = tracers.get(drawing);
    if (!read) tracers.set(drawing, (read = { trace: traceDrawing(drawing), marks: marksOf(drawing) }));
    light(drawing, hitsOf(drawing, node, read.trace), read.marks);
  };
  const leave = (e: PointerEvent) => {
    const drawing = e.currentTarget as Element;
    light(drawing, new Set(), tracers.get(drawing)?.marks);
  };
  for (const d of drawings) {
    d.addEventListener("pointerover", over);
    d.addEventListener("pointerleave", leave);
  }

  let stopEntrance = () => {};
  const box = root.getBoundingClientRect();
  const inView = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0);
  const onScreen = inView > box.height * SEEN;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (!onScreen && !reduced && entrance && typeof IntersectionObserver !== "undefined") {
    let clear = () => {};
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver((entries) => {
      const seen = entries.find((e) => e.isIntersecting)?.target as HTMLElement | undefined;
      if (!seen) return;
      // One entrance per figure: switching theme later must not replay it on the other drawing.
      io.disconnect();
      const svg = seen.querySelector<SVGSVGElement>(":scope > svg");
      const unmark = markSweep(svg, [...seen.querySelectorAll<SVGElement>(":scope > svg > g > *")]);
      seen.setAttribute("data-enter", "in");
      clear = () => {
        seen.removeAttribute("data-enter");
        unmark();
      };
      timer = setTimeout(clear, ENTRANCE_SETTLE_MS);
    }, { threshold: SEEN });
    for (const d of drawings) io.observe(d);
    stopEntrance = () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
      clear();
    };
  }

  return () => {
    for (const d of drawings) {
      d.removeEventListener("pointerover", over);
      d.removeEventListener("pointerleave", leave);
      light(d, new Set(), tracers.get(d)?.marks);
    }
    stopEntrance();
  };
}
