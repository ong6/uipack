export interface AnnotationGeometry {
    lines: string[];
    box: {
        x: number;
        y: number;
        w: number;
        h: number;
    };
    /** Leader from the box edge (x1, y1) to the data point (x2, y2). */
    leader: {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    };
}
/**
 * Where a callout's text and leader go. The text block's top-left (or top-right with
 * `align: "end"`) sits at (tx, ty); the leader leaves the nearest edge of the block and ends on
 * the data point (x, y).
 */
export declare function annotationGeometry(point: {
    x: number;
    y: number;
}, at: {
    x: number;
    y: number;
}, text: string, maxWidth?: number, align?: "start" | "end", size?: number): AnnotationGeometry;
export interface AnnotationProps {
    /** The data point the leader ends on. */
    x: number;
    y: number;
    /** Top-left of the text (top-right with `align="end"`). */
    tx: number;
    ty: number;
    text: string;
    /** Wrap width in canvas pixels. */
    width?: number;
    align?: "start" | "end";
}
/** An annotation inside a chart's SVG: wrapped text, and a leader line that ends on the data point it explains. */
export declare function Annotation({ x, y, tx, ty, text, width, align }: AnnotationProps): import("react").JSX.Element;
/** Where to annotate a chart: offsets of the text block from the data point. */
export interface ChartCallout {
    text: string;
    /** Text block offset from the point, in canvas px. */
    dx: number;
    dy: number;
    width?: number;
    align?: "start" | "end";
}
