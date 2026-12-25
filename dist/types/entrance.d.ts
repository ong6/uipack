import { type RefObject } from "react";
/**
 * A host turns the entrance off for the whole page with
 * `<html data-uipack-entrance="off">` (or `window.__UIPACK_ENTRANCE__ = false`
 * before the figures mount, as the browser tests do).
 */
export declare function entranceOff(): boolean;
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
export declare function enterOnScroll(frames: Element[], partsOf: string): () => void;
/** A live figure's entrance on its canvas: off under reduced motion, in the open canvas, or when the host turned it off. */
export declare function useFigureEntrance(ref: RefObject<HTMLElement | null>, disabled: boolean): void;
