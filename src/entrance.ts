import { useEffect, type RefObject } from "react";
import { watchSeen } from "./visibility";

/**
 * A host turns the entrance off for the whole page with
 * `<html data-uipack-entrance="off">` (or `window.__UIPACK_ENTRANCE__ = false`
 * before the figures mount, as the browser tests do).
 */
export function entranceOff(): boolean {
  const g = globalThis as { __UIPACK_ENTRANCE__?: boolean; document?: Document };
  return g.__UIPACK_ENTRANCE__ === false || g.document?.documentElement?.dataset.uipackEntrance === "off";
}

/** The whole drawing is revealed within this window, top edge first, in ms. */
const ENTRANCE_SWEEP = 240;
/**
 * When the marks come off, in ms: past the longest part (theme.css, under any style's durations).
 * Late is harmless, since a finished entrance holds nothing.
 */
const ENTRANCE_SETTLE_MS = ENTRANCE_SWEEP + 1200;
/**
 * The share of a figure (or of the window, if that is shorter) in view at the first intersection
 * past which it was jumped to, not scrolled to. The reader has already been shown it, so it stays.
 */
const ENTRANCE_LATE = 0.25;

/** The displayed drawing among a frame's own `<svg>`s. */
const shownDrawing = (frame: Element) => {
  const all = [...frame.querySelectorAll<SVGSVGElement>(":scope > svg")];
  return all.find((s) => s.getClientRects().length > 0) ?? all[0];
};

/**
 * Wash a drawing in as its `frame` scrolls into view: each part gets `data-enter="in"` and a delay
 * from where its top edge sits (`--uipack-d`, 0 at the top to ENTRANCE_SWEEP at the bottom), and
 * both come off once it settles. Only a part still outside the window takes part: the others have
 * been painted, and nothing painted is hidden again. Returns the undo.
 */
function wash(frame: Element, partsOf: string): () => void {
  const view = window.innerHeight;
  const box = frame.getBoundingClientRect();
  const inView = Math.min(box.bottom, view) - Math.max(box.top, 0);
  if (inView > Math.min(box.height, view) * ENTRANCE_LATE) return () => {};
  const svg = shownDrawing(frame);
  if (!svg) return () => {};
  const drawn = svg.getBoundingClientRect();
  // Every box is read before anything is written, so the page lays out once.
  const unseen = [...svg.querySelectorAll<SVGElement>(partsOf)].flatMap((part) => {
    const r = part.getBoundingClientRect();
    // No box (defs, a title): nothing to show. In the window: already shown.
    if ((!r.width && !r.height) || (r.top < view && r.bottom > 0)) return [];
    const at = drawn.height > 0 ? Math.min(1, Math.max(0, (r.top - drawn.top) / drawn.height)) : 0;
    return [{ part, delay: Math.round(at * ENTRANCE_SWEEP) }];
  });
  for (const { part, delay } of unseen) {
    part.style.setProperty("--uipack-d", `${delay}ms`);
    part.setAttribute("data-enter", "in");
  }
  const clear = () => {
    for (const { part } of unseen) {
      part.style.removeProperty("--uipack-d");
      part.removeAttribute("data-enter");
    }
  };
  const timer = setTimeout(clear, ENTRANCE_SETTLE_MS);
  return () => {
    clearTimeout(timer);
    clear();
  };
}

/**
 * One scroll-in entrance for a figure, layered on a drawing that is always there. The finished
 * drawing is what paints first, whatever happens next: a full-page capture, a jump straight to the
 * bottom, a slow scroll or no scroll at all. Only a figure that starts outside the window animates,
 * once, when it first meets the window, and not at all when much of it is already in view by then.
 * Nothing is ever hidden while waiting, so a missed or late observer callback costs the animation,
 * never the drawing. `frames` holds the elements whose children are the figure's drawings (its
 * light and dark copies, say): the first one seen plays, the others never do. `partsOf` selects a
 * drawing's parts from its `<svg>`. Returns the cleanup.
 */
export function enterOnScroll(frames: Element[], partsOf: string): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  const inView = (el: Element) => {
    const box = el.getBoundingClientRect();
    return box.top < window.innerHeight && box.bottom > 0;
  };
  if (frames.some(inView)) return () => {};
  let undo = () => {};
  const stops = frames.map((frame) =>
    watchSeen(frame, (seen) => {
      if (!seen) return;
      stop();
      undo = wash(frame, partsOf);
    }),
  );
  const stop = () => stops.forEach((s) => s());
  return () => {
    stop();
    undo();
  };
}

/** A live figure's entrance on its canvas: off under reduced motion, in the open canvas, or when the host turned it off. */
export function useFigureEntrance(ref: RefObject<HTMLElement | null>, disabled: boolean) {
  useEffect(() => {
    if (!ref.current || disabled || entranceOff()) return;
    return enterOnScroll([ref.current], ":scope > *");
  }, [ref, disabled]);
}
