import { entranceOff, enterOnScroll } from "./entrance";
import { prefersReducedMotion } from "./env";
import { BOXES, highlight, readDrawing, type Reading } from "./highlight";
import { isPointer } from "./hover";
import { watchSeen } from "./visibility";

/** The wrapper class theme.css reads: put it on the element whose child is the inlined `<svg>`. */
export const STATIC_FIGURE_CLASS = "uipack-static";

export interface EnhanceFigureOptions {
  /** Play the scroll-in entrance. Default: unless the page turned entrances off. */
  entrance?: boolean;
}

/**
 * Hold a drawing's packets while nobody can see them. A page's own pause wins: a drawing it has
 * paused is left alone, and one inside `data-paused="true"` does not start again when it comes back.
 */
function holdUnseen(svg: SVGSVGElement): () => void {
  if (typeof svg.pauseAnimations !== "function") return () => {};
  let held = false;
  const release = () => {
    if (held && !svg.closest('[data-paused="true"]')) svg.unpauseAnimations();
    held = false;
  };
  const stop = watchSeen(svg, (seen) => {
    if (seen) return release();
    if (svg.animationsPaused()) return;
    svg.pauseAnimations();
    held = true;
  });
  return () => {
    stop();
    release();
  };
}

/**
 * Bring drawings made with `uipack/static` to life on a page that inlines them. `root` holds one
 * figure's drawings (light, dark, wide, narrow), each inside a `.uipack-static` element. Adds what a
 * live `Figure` has: hovering a box traces its connectors to the boxes they reach (and, in a drawing
 * of several flows, its own first one), packets rest while the drawing is out of sight, and a figure
 * not yet in view at load plays the entrance once. The hover looks themselves are CSS
 * (`uipack/theme.css`). Returns a cleanup.
 */
export function enhanceFigure(root: HTMLElement, { entrance = !entranceOff() }: EnhanceFigureOptions = {}): () => void {
  const drawings = [...root.querySelectorAll<HTMLElement>(`.${STATIC_FIGURE_CLASS}`)];
  const boxOf = (t: EventTarget | null) => (t instanceof Element ? t.closest(BOXES) : null);
  const readings = new Map<Element, Reading>();
  const lit = new Map<Element, () => void>();
  const over = (e: PointerEvent) => {
    if (!isPointer(e)) return;
    const drawing = e.currentTarget as Element;
    const box = boxOf(e.target);
    if (box && box === boxOf(e.relatedTarget)) return;
    if (!box) return leave(e);
    let reading = readings.get(drawing);
    if (!reading) readings.set(drawing, (reading = readDrawing(drawing)));
    lit.set(drawing, highlight(drawing, box, reading));
  };
  const leave = (e: PointerEvent) => lit.get(e.currentTarget as Element)?.();
  for (const d of drawings) {
    d.addEventListener("pointerover", over);
    d.addEventListener("pointerleave", leave);
  }
  const svgs = drawings.flatMap((d) => [...d.querySelectorAll<SVGSVGElement>(":scope > svg")]);
  const releases = svgs.map(holdUnseen);
  // One entrance per figure: switching theme later must not replay it on the other drawing.
  const stopEntrance = entrance && !prefersReducedMotion() ? enterOnScroll(drawings, ":scope > g > *") : () => {};

  return () => {
    for (const d of drawings) {
      d.removeEventListener("pointerover", over);
      d.removeEventListener("pointerleave", leave);
      lit.get(d)?.();
    }
    for (const release of releases) release();
    stopEntrance();
  };
}
