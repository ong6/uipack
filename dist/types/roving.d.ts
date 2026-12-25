import { type RefObject } from "react";
/**
 * Roving tabindex for the drawings inside `ref`: each drawing is one Tab stop, however many parts
 * it has. The stop is the part last focused, else the selected part, else the first. Inside a
 * drawing the arrow keys move between parts in document order (Right and Down forward, Left and
 * Up back), Home and End go to the first and last, and Enter or Space still activates a part.
 * Parts that mount later (a drill level, a re-render) join on the next mutation. Pass `key` to
 * rebind when the drawings move to a new element (the figure opened in its canvas).
 */
export declare function useRovingFocus(ref: RefObject<HTMLElement | null>, key?: unknown): void;
