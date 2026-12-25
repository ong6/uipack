export type Tracer = (node: Element) => Set<Element>;
/** Read the drawing once; the tracer then answers per box: itself, its lines, their packets and their other ends. */
export declare function traceDrawing(drawing: Element): Tracer;
export interface Mark {
    el: Element;
    /** The connectors it annotates. */
    lines: Element[];
}
/** The labels, crosses and badges that annotate a connector, each with the connector(s) nearest it. */
export declare function marksOf(drawing: Element): Mark[];
