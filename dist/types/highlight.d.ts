import { type Mark, type Tracer } from "./trace";
/** The boxes that answer a pointer. */
export declare const BOXES: string;
/** The flow names used anywhere inside `el`. */
export declare const flowsIn: (el: Element) => Set<string>;
/** What a drawing's hover needs, read from it once. */
export interface Reading {
    trace: Tracer;
    marks: Mark[];
    flows: Set<string>;
}
export declare const readDrawing: (drawing: Element) => Reading;
/**
 * Light `box` and what it is wired to, and dim the rest; returns the undo. With several flows in the
 * drawing, the box's first flow lights too. With one, that would be everything, so only the direct
 * links light, and the boxes at their other ends are "near": undimmed, with their own border, so the
 * box under the pointer and the figure's emphasised one stay the only accents.
 */
export declare function highlight(drawing: Element, box: Element, { trace, marks, flows }?: Reading): () => void;
